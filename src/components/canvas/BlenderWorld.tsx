'use client';

import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { ensureMeshUVs, getSharedSanctuaryPBR } from '@/lib/sanctuaryPBR';
import { useSceneStore } from '@/store/useSceneStore';
import { worldRuntime } from './WorldState';

// Keep original meshes available for the ground and collision raycasters.
// Small spatial groups let the camera cull distant clusters independently.
function instanceScenery(root: THREE.Object3D) {
  const groups = new Map<string, THREE.Mesh[]>();
  const local = root.matrixWorld.clone().invert();
  const matrix = new THREE.Matrix4();
  const pos = new THREE.Vector3();
  root.traverseVisible((obj) => {
    if (!(obj instanceof THREE.Mesh) || obj.children.length || obj instanceof THREE.InstancedMesh ||
        obj instanceof THREE.SkinnedMesh || obj.morphTargetInfluences ||
        Array.isArray(obj.material) || obj.material.transparent ||
        obj.matrixWorld.determinant() <= 0) return;
    pos.setFromMatrixPosition(obj.matrixWorld);
    const key = [obj.geometry.uuid, obj.material.uuid, obj.castShadow, obj.receiveShadow,
      obj.renderOrder, Math.floor(pos.x / 24), Math.floor(pos.z / 24)].join('/');
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(obj);
  });

  const cleanup: Array<() => void> = [];
  groups.forEach((meshes) => {
    if (meshes.length < 3) return;
    const first = meshes[0];
    const batch = new THREE.InstancedMesh(first.geometry, first.material, meshes.length);
    batch.castShadow = first.castShadow;
    batch.receiveShadow = first.receiveShadow;
    batch.renderOrder = first.renderOrder;
    meshes.forEach((mesh, i) => {
      batch.setMatrixAt(i, matrix.multiplyMatrices(local, mesh.matrixWorld));
      mesh.visible = false;
    });
    batch.computeBoundingSphere();
    root.add(batch);
    cleanup.push(() => {
      root.remove(batch);
      batch.dispose();
      meshes.forEach(mesh => { mesh.visible = true; });
    });
  });
  return () => cleanup.forEach(restore => restore());
}

const RX_MODEL_PATH = '/models/rx.glb';

// Surgically remove ONLY the front-center doorway triangles from a pavilion's facade
// geometry (keeping all side walls, side windows, roof beams & upper transoms intact!).
// Because Three.js raycasts against the geometry index, removing these triangles also
// automatically opens the collision doorway so the drone can fly straight inside!
function carvePavilionDoorway(mesh: THREE.Mesh, halfDoorWidth = 2.65, doorHeight = 3.55, minZ = 3.7) {
  const geo = mesh.geometry;
  if (!geo || geo.userData.__rxDoorCarved) return;
  const pos = geo.getAttribute('position');
  if (!pos) return;

  const index = geo.getIndex();
  const isTriInDoor = (i0: number, i1: number, i2: number) => {
    const cx = (pos.getX(i0) + pos.getX(i1) + pos.getX(i2)) / 3;
    const cy = (pos.getY(i0) + pos.getY(i1) + pos.getY(i2)) / 3;
    const cz = (pos.getZ(i0) + pos.getZ(i1) + pos.getZ(i2)) / 3;
    return Math.abs(cx) < halfDoorWidth && cy < doorHeight && cz > minZ;
  };

  if (index) {
    const src = index.array;
    const kept: number[] = [];
    for (let i = 0; i < src.length; i += 3) {
      const a = src[i];
      const b = src[i + 1];
      const c = src[i + 2];
      if (!isTriInDoor(a, b, c)) {
        kept.push(a, b, c);
      }
    }
    if (kept.length !== src.length) {
      geo.setIndex(kept);
      geo.computeBoundingSphere();
      geo.computeBoundingBox();
    }
  }
  geo.userData.__rxDoorCarved = true;
}

export default function BlenderWorld({ isMobile = false }: { isMobile?: boolean }) {
  const { scene } = useGLTF(RX_MODEL_PATH);
  const timeOfDay = useSceneStore((s) => s.timeOfDay);
  const waterMatsRef = useRef<THREE.MeshStandardMaterial[]>([]);
  const waterfallMatsRef = useRef<THREE.MeshStandardMaterial[]>([]);
  const emissiveRefs = useRef<{
    redNeon: THREE.MeshStandardMaterial[];
    lantern: THREE.MeshStandardMaterial[];
    screen: THREE.MeshStandardMaterial[];
    dna: THREE.MeshStandardMaterial[];
  }>({ redNeon: [], lantern: [], screen: [], dna: [] });

  useEffect(() => {
    const pbr = getSharedSanctuaryPBR();
    const groundMeshes: THREE.Object3D[] = [];
    const obstacleMeshes: THREE.Object3D[] = [];
    const obstacleBounds: Array<{ obj: THREE.Object3D; cx: number; cz: number; r: number }> = [];
    const waterMats: THREE.MeshStandardMaterial[] = [];
    const waterfallMats: THREE.MeshStandardMaterial[] = [];
    const redNeonMats: THREE.MeshStandardMaterial[] = [];
    const lanternMats: THREE.MeshStandardMaterial[] = [];
    const screenMats: THREE.MeshStandardMaterial[] = [];
    const dnaMats: THREE.MeshStandardMaterial[] = [];
    const _box = new THREE.Box3();
    const _center = new THREE.Vector3();

    scene.updateMatrixWorld(true);

    scene.traverse((obj) => {
      const name = obj.name || '';

      // Hide Blender asset-library template prototypes & volume haze cube!
      if (
        name.startsWith('LIB_') ||
        name === 'RX_Atmosphere_Haze' ||
        name === 'Drone_Rig'
      ) {
        obj.visible = false;
        return;
      }

      // Remove stray tree(s) blocking the center Plaza / Gateway Arch doorway!
      if (name.startsWith('Tree_')) {
        _box.setFromObject(obj);
        _box.getCenter(_center);
        const onCenterPlaza = Math.hypot(_center.x, _center.z) < 7.5;
        const inGatewayPath = Math.abs(_center.x) < 4.5 && _center.z > -13 && _center.z < 5;
        if (onCenterPlaza || inGatewayPath) {
          obj.visible = false;
          return;
        }
      }

      // Hide outer-rim rx.glb trees/rocks/grass/bushes that sat on the original raised
      // terrain skirt (which tapers smoothly down to -0.4 so the expanded Sanctuary blends seamlessly!)
      if (
        name.startsWith('Tree') ||
        name.startsWith('Rock') ||
        name.startsWith('Grass') ||
        name.startsWith('Bush') ||
        name.startsWith('Flower')
      ) {
        _box.setFromObject(obj);
        _box.getCenter(_center);
        if (Math.abs(_center.x) > 47 || _center.z < -49 || _center.z > 33) {
          obj.visible = false;
          return;
        }
      }

      if ((obj as THREE.Mesh).isMesh) {
        // Respect hidden parent groups (like hidden LIB_* or removed center tree!)
        let parent: THREE.Object3D | null = obj;
        while (parent) {
          if (!parent.visible) return;
          parent = parent.parent;
        }

        const mesh = obj as THREE.Mesh;

        // Smoothly taper Terrain_Ground's outer skirt (outside the sanctuary core) flush down
        // to the flat city boulevard level (y = -0.38) so roads, crosswalks, hoardings, and
        // cruising ring-road cars are NEVER buried or clipped by outer hill edges!
        if (name.includes('Terrain') && !mesh.geometry.userData.__rxRimFlattened) {
          const geo = mesh.geometry;
          const pos = geo.getAttribute('position');
          if (pos) {
            for (let i = 0; i < pos.count; i++) {
              const vx = pos.getX(i);
              const vy = pos.getY(i);
              const vz = pos.getZ(i);
              // Protect central sanctuary (|x| <= 46, z in [-48, +32]) 100% untouched!
              const overX = Math.max(0, Math.abs(vx) - 46);
              const overZ = Math.max(0, Math.max(-48 - vz, vz - 32));
              const d = Math.hypot(overX, overZ);
              if (d > 0) {
                const t = Math.min(1, d / 18);
                const s = t * t * (3 - 2 * t);
                pos.setY(i, THREE.MathUtils.lerp(vy, -0.4, s));
              }
            }
            pos.needsUpdate = true;
            geo.computeVertexNormals();
            geo.computeBoundingBox();
            geo.computeBoundingSphere();
          }
          geo.userData.__rxRimFlattened = true;
        }

        // Collect walkable terrain/plaza/path surfaces for live drone height sampling
        const initMatArr = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        const initMatName = initMatArr[0]?.name || '';
        const isGlassMesh = initMatName === 'MAT_Glass' || initMatName === 'MAT_GlassWarm';

        if (
          name.includes('Terrain') ||
          name.includes('Plaza_Floor') ||
          name.includes('Paths_Cobble') ||
          name.includes('PlazaStones') ||
          name.includes('PathStones') ||
          name.includes('ZonePad_') ||
          name.includes('Dock') ||
          name.includes('Foundation')
        ) {
          groundMeshes.push(mesh);
          mesh.receiveShadow = !isMobile;
        } else {
          // Never cast opaque shadows from transparent glass panes (fixes diagonal shadow cuts inside rooms!)
          mesh.castShadow =
            !isMobile &&
            !isGlassMesh &&
            !name.includes('Pond_Water') &&
            !name.includes('Waterfall');
          mesh.receiveShadow = !isMobile && !isGlassMesh;
        }

        // Open the front-center studio room gates on all 4 main pavilions!
        // (Removes only the center doorway glass + sliding wood slats, leaving side walls & upper transom intact)
        const parentName = obj.parent?.name || '';
        const key = `${name} ${parentName}`;
        const isPavilionFacade =
          key.includes('Gallery_Facade') ||
          key.includes('StudioDNA_Facade') ||
          key.includes('Works_Facade') ||
          key.includes('Capabilities_Facade');
        if (isPavilionFacade) {
          const matArr = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          const matName = matArr[0]?.name || '';
          if (matName === 'MAT_Glass' || matName === 'MAT_WoodWarm' || matName === 'MAT_BlackMetal') {
            carvePavilionDoorway(mesh, 2.75, 3.55, 3.7);
          }
        }

        // Collect solid obstacle meshes for real drone collision detection!
        const isSolidObstacle =
          key.includes('_Facade') ||
          key.includes('_Interior') ||
          key.includes('_Feature') ||
          key.includes('_Roof') ||
          key.includes('Launchpad_Hangar') ||
          key.includes('Launchpad_Cabin') ||
          key.includes('Launchpad_Gantry') ||
          key.includes('Gateway_Arch') ||
          key.includes('Tree_') ||
          key.includes('TreeV2_') ||
          key.includes('Rock_') ||
          key.includes('Banner') ||
          key.includes('Lantern');
        if (isSolidObstacle) {
          obstacleMeshes.push(mesh);
          mesh.geometry.computeBoundingSphere();
          const bs = mesh.geometry.boundingSphere;
          if (bs) {
            const wc = bs.center.clone().applyMatrix4(mesh.matrixWorld);
            const ws = new THREE.Vector3();
            mesh.getWorldScale(ws);
            const maxS = Math.max(ws.x, ws.y, ws.z);
            obstacleBounds.push({ obj: mesh, cx: wc.x, cz: wc.z, r: bs.radius * maxS });
          }
        }

        // Generate box-projected UVs on untextured Blender meshes so PBR maps wrap crisply
        ensureMeshUVs(mesh, name.includes('Terrain') ? 0.08 : 0.35);

        // Enhance Blender PBR materials with rich textures, depth, damp dusk sheen & deep natural colors!
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        mats.forEach((m) => {
          if (!(m instanceof THREE.MeshStandardMaterial)) return;
          const mName = m.name || '';

          if (mName === 'MAT_RedNeon') {
            m.emissive.set('#E11D2E');
            m.emissiveIntensity = isMobile ? 1.8 : 2.6;
            m.toneMapped = false;
            if (!redNeonMats.includes(m)) redNeonMats.push(m);
          } else if (mName === 'MAT_LanternGlow') {
            m.emissive.set('#FFA652');
            m.emissiveIntensity = isMobile ? 1.45 : 2.0;
            m.toneMapped = false;
            if (!lanternMats.includes(m)) lanternMats.push(m);
          } else if (mName === 'MAT_ScreenGlow' || mName === 'MAT_DnaGlow') {
            if (mName === 'MAT_ScreenGlow') {
              m.color.set('#5C3E2B');
              m.emissive.set('#D48E4E');
              m.emissiveIntensity = isMobile ? 0.3 : 0.42;
              if (!screenMats.includes(m)) screenMats.push(m);
            } else {
              m.emissiveIntensity = isMobile ? 0.7 : 0.95;
              if (!dnaMats.includes(m)) dnaMats.push(m);
            }
            m.toneMapped = true;
          } else if (mName === 'MAT_Screen') {
            // Tone down rx.glb's flat cyan screen glow so branded hero displays dominate cleanly
            m.color.set('#10131A');
            m.emissive.set('#182438');
            m.emissiveIntensity = 0.16;
            m.roughness = 0.25;
            m.needsUpdate = true;
          } else if (mName === 'MAT_WhiteGloss') {
            m.emissive.set('#000000');
            m.emissiveIntensity = 0;
            m.color.set('#D8D4D0');
            m.roughness = 0.28;
            m.metalness = 0.08;
            m.envMapIntensity = 0.9;
            m.needsUpdate = true;
          } else if (mName === 'MAT_Terrain_v2') {
            m.map = pbr.terrainMap;
            m.bumpMap = pbr.terrainBump;
            m.bumpScale = 0.22;
            m.color.set('#FFFFFF');
            m.roughness = 0.96;
            m.metalness = 0.02;
            m.needsUpdate = true;
          } else if (mName === 'MAT_StonePath' || mName === 'MAT_Cobble') {
            m.map = pbr.stoneMap;
            m.roughnessMap = pbr.stoneRough;
            m.bumpMap = pbr.stoneBump;
            m.bumpScale = 0.045;
            m.color.set(mName === 'MAT_Cobble' ? '#D6B8A4' : '#FFE9D0');
            m.roughness = 0.62;
            m.metalness = 0.03;
            m.envMapIntensity = 1.25;
            m.needsUpdate = true;
          } else if (mName === 'MAT_Trunk') {
            m.map = pbr.barkMap;
            m.bumpMap = pbr.barkBump;
            m.bumpScale = 0.18;
            m.color.set('#FFFFFF');
            m.roughness = 0.92;
            m.metalness = 0.02;
            m.needsUpdate = true;
          } else if (mName === 'MAT_WoodWarm' || mName === 'MAT_LanternWood' || mName === 'MAT_WoodDark') {
            m.map = pbr.woodMap;
            m.bumpMap = pbr.woodBump;
            m.bumpScale = 0.08;
            m.color.set(mName === 'MAT_WoodDark' ? '#4C362B' : '#A87654');
            m.roughness = 0.72;
            m.needsUpdate = true;
          } else if (mName === 'MAT_Rock') {
            m.map = pbr.rockMap;
            m.bumpMap = pbr.rockBump;
            m.bumpScale = 0.2;
            m.color.set('#FFFFFF');
            m.roughness = 0.85;
            m.metalness = 0.08;
            m.needsUpdate = true;
          } else if (mName === 'MAT_GrassGold') {
            // Clear Blender's flat grey emissive (0.35,0.35,0.35) so vertex colors shine!
            m.emissive.set('#000000');
            m.emissiveIntensity = 0;
            m.map = pbr.organicDetailMap;
            m.bumpMap = pbr.foliageBump;
            m.bumpScale = 0.08;
            m.color.set('#C5CC89'); // warm dusk golden-olive grass
            m.roughness = 0.92;
            m.metalness = 0;
            m.envMapIntensity = 0.45;
            m.needsUpdate = true;
          } else if (mName === 'MAT_Blossom') {
            m.emissive.set('#000000');
            m.emissiveIntensity = 0;
            m.map = pbr.organicDetailMap;
            m.color.set('#C94E72');
            m.bumpMap = pbr.foliageBump;
            m.bumpScale = 0.14;
            m.roughness = 0.78;
            m.envMapIntensity = 0.55;
            m.needsUpdate = true;
          } else if (mName === 'MAT_BlossomLight') {
            m.emissive.set('#000000');
            m.emissiveIntensity = 0;
            m.map = pbr.organicDetailMap;
            m.color.set('#E88EA6');
            m.bumpMap = pbr.foliageBump;
            m.bumpScale = 0.12;
            m.roughness = 0.76;
            m.envMapIntensity = 0.55;
            m.needsUpdate = true;
          } else if (mName === 'MAT_GoldLeaf') {
            m.emissive.set('#000000');
            m.emissiveIntensity = 0;
            m.map = pbr.organicDetailMap;
            m.color.set('#C4661E');
            m.bumpMap = pbr.foliageBump;
            m.bumpScale = 0.14;
            m.roughness = 0.76;
            m.envMapIntensity = 0.55;
            m.needsUpdate = true;
          } else if (mName === 'MAT_Pine') {
            m.emissive.set('#000000');
            m.emissiveIntensity = 0;
            m.map = pbr.organicDetailMap;
            m.color.set('#1C3F2A');
            m.bumpMap = pbr.foliageBump;
            m.bumpScale = 0.16;
            m.roughness = 0.88;
            m.envMapIntensity = 0.45;
            m.needsUpdate = true;
          } else if (mName === 'MAT_BushV2' || mName === 'MAT_TreeV2') {
            // Clear Blender's flat grey emissive (0.12 / 0.22) and preserve COLOR_0!
            // TreeV2 stores bark + blossom/gold/pine hues in COLOR_0; BushV2 stores green/crimson/gold.
            m.emissive.set('#000000');
            m.emissiveIntensity = 0;
            m.color.set('#FFFFFF');
            m.map = pbr.organicDetailMap;
            m.bumpMap = pbr.foliageBump;
            m.bumpScale = 0.18;
            m.roughness = 0.86;
            m.metalness = 0;
            m.envMapIntensity = 0.55;
            m.needsUpdate = true;
          } else if (mName === 'MAT_FlowerV2' || mName === 'MAT_Lotus') {
            // Clear Blender's bright white emissive (0.60,0.60,0.60) that made stems glow pure white!
            m.emissive.set('#000000');
            m.emissiveIntensity = 0;
            m.color.set(mName === 'MAT_Lotus' ? '#D9587E' : '#FFFFFF');
            m.bumpMap = pbr.foliageBump;
            m.bumpScale = 0.06;
            m.roughness = 0.72;
            m.envMapIntensity = 0.5;
            m.needsUpdate = true;
          } else if (mName === 'MAT_LilyPad') {
            m.color.set('#254F2D');
            m.roughness = 0.58;
            m.needsUpdate = true;
          } else if (mName === 'MAT_RoofDark') {
            m.color.set('#1A1A20');
            m.roughness = 0.34;
            m.metalness = 0.55;
            m.envMapIntensity = 1.2;
          } else if (mName === 'MAT_Water') {
            m.color.set('#162B32');
            m.roughness = 0.05;
            m.metalness = 0.78;
            m.transparent = true;
            m.opacity = 0.9;
            m.envMapIntensity = 1.5;
            m.polygonOffset = true;
            m.polygonOffsetFactor = -1;
            waterMats.push(m);
          } else if (mName === 'MAT_Waterfall') {
            m.transparent = true;
            m.opacity = 0.8;
            m.emissive.set('#A5D8F0');
            m.emissiveIntensity = 0.45;
            waterfallMats.push(m);
          } else if (mName === 'MAT_Glass' || mName === 'MAT_GlassWarm') {
            m.transparent = true;
            m.depthWrite = false;
            m.opacity = mName === 'MAT_GlassWarm' ? 0.62 : 0.14;
            m.roughness = mName === 'MAT_GlassWarm' ? 0.14 : 0.06;
            m.metalness = mName === 'MAT_GlassWarm' ? 0.05 : 0.22;
            m.envMapIntensity = mName === 'MAT_GlassWarm' ? 0.8 : 1.45;
            m.needsUpdate = true;
          } else if (mName === 'MAT_PadDark') {
            m.roughness = 0.3;
            m.metalness = 0.6;
          }
        });
      }
    });

    const restoreScenery = instanceScenery(scene);
    worldRuntime.groundMeshes = groundMeshes;
    worldRuntime.obstacleMeshes = obstacleMeshes;
    worldRuntime.obstacleBounds = obstacleBounds;
    waterMatsRef.current = waterMats;
    waterfallMatsRef.current = waterfallMats;
    emissiveRefs.current = {
      redNeon: redNeonMats,
      lantern: lanternMats,
      screen: screenMats,
      dna: dnaMats,
    };

    return () => {
      restoreScenery();
      worldRuntime.groundMeshes = [];
      worldRuntime.obstacleMeshes = [];
      worldRuntime.obstacleBounds = [];
    };
  }, [scene, isMobile]);

  // Smoothly retune glowing architectural accents for Daylight, Golden Hour, and Night!
  useEffect(() => {
    const mult = timeOfDay === 'day' ? 0.48 : timeOfDay === 'night' ? 1.38 : 1.0;
    const refs = emissiveRefs.current;
    refs.redNeon.forEach((m) => {
      m.emissiveIntensity = (isMobile ? 1.8 : 2.6) * mult;
    });
    refs.lantern.forEach((m) => {
      m.emissiveIntensity = (isMobile ? 1.45 : 2.0) * mult;
    });
    refs.screen.forEach((m) => {
      m.emissiveIntensity = (isMobile ? 0.3 : 0.42) * (timeOfDay === 'day' ? 0.45 : timeOfDay === 'night' ? 1.25 : 1.0);
    });
    refs.dna.forEach((m) => {
      m.emissiveIntensity = (isMobile ? 0.7 : 0.95) * mult;
    });
  }, [timeOfDay, isMobile]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    // Subtle alive shimmer on pond water & waterfall
    waterMatsRef.current.forEach((m) => {
      m.roughness = 0.07 + Math.sin(t * 1.4) * 0.025;
    });
    waterfallMatsRef.current.forEach((m) => {
      m.emissiveIntensity = 0.42 + Math.sin(t * 3.8) * 0.14;
    });
  });

  return (
    <group>
      {/* The User's Real Blender Environment (rx.glb) — sky & GI now driven by renderx_dusk_sunset.hdr! */}
      <primitive object={scene} />
    </group>
  );
}

useGLTF.preload(RX_MODEL_PATH);
