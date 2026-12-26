'use client';

import { Suspense, useEffect, useMemo } from 'react';
import { Clone, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const TEMPLE_PATH = '/models/chinese_temple.glb';
const MAPLE_PATH = '/models/japanese_maple_tree.glb';

// Compute normalized scale + ground Y offset so imported GLBs sit flush on the ground
function normalizeGLB(scene: THREE.Object3D, targetHeight: number) {
  scene.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(scene);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  const safeH = Math.max(0.01, size.y);
  const scale = targetHeight / safeH;
  return {
    scale,
    offsetX: -center.x * scale,
    offsetY: -box.min.y * scale,
    offsetZ: -center.z * scale,
  };
}

function ChineseTempleLandmark({ isMobile }: { isMobile: boolean }) {
  const { scene } = useGLTF(TEMPLE_PATH);
  const norm = useMemo(() => {
    scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        // Keep shadow-casting off for this 349k-triangle hero landmark so GPU stays blazing fast!
        mesh.castShadow = false;
        mesh.receiveShadow = !isMobile;
      }
    });
    return normalizeGLB(scene, 22);
  }, [scene, isMobile]);

  return (
    <group position={[0, -0.36, -102]} rotation={[0, 0, 0]}>
      <primitive
        object={scene}
        position={[norm.offsetX, norm.offsetY, norm.offsetZ]}
        scale={norm.scale}
      />

    </group>
  );
}

// Merges japanese_maple_tree.glb's 2,700 individual leaf/branch meshes into just 3 draw calls total!
function JapaneseMapleGroves({ isMobile }: { isMobile: boolean }) {
  const { scene } = useGLTF(MAPLE_PATH);

  const merged = useMemo(() => {
    scene.updateMatrixWorld(true);
    const buckets = new Map<string, { mat: THREE.Material; geos: THREE.BufferGeometry[] }>();

    scene.traverse((obj) => {
      if (!(obj as THREE.Mesh).isMesh) return;
      const mesh = obj as THREE.Mesh;
      const mat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
      if (!mat) return;

      const geo = mesh.geometry.clone();
      geo.applyMatrix4(mesh.matrixWorld);
      // Normalize to non-indexed with consistent attributes so mergeGeometries always succeeds
      const nonIdx = geo.index ? geo.toNonIndexed() : geo;
      if (nonIdx !== geo) geo.dispose();
      // Keep only position, normal, uv so attributes match identically across all 2,700 leaf meshes
      for (const attr of Object.keys(nonIdx.attributes)) {
        if (attr !== 'position' && attr !== 'normal' && attr !== 'uv') {
          nonIdx.deleteAttribute(attr);
        }
      }
      if (!nonIdx.getAttribute('normal')) nonIdx.computeVertexNormals();
      if (!nonIdx.getAttribute('uv')) {
        const count = nonIdx.getAttribute('position').count;
        nonIdx.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(count * 2), 2));
      }

      const key = mat.uuid;
      if (!buckets.has(key)) {
        const matClone = mat.clone();
        if (matClone instanceof THREE.MeshStandardMaterial) {
          if (matClone.name === 'Leaves') {
            matClone.alphaTest = 0.42;
            matClone.transparent = false;
            matClone.side = THREE.DoubleSide;
          } else {
            matClone.side = THREE.DoubleSide;
          }
          matClone.needsUpdate = true;
        }
        buckets.set(key, { mat: matClone, geos: [] });
      }
      buckets.get(key)!.geos.push(nonIdx);
    });

    const group = new THREE.Group();
    buckets.forEach(({ mat, geos }) => {
      const mGeo = mergeGeometries(geos, false);
      geos.forEach((g) => g.dispose());
      if (mGeo) {
        const m = new THREE.Mesh(mGeo, mat);
        m.castShadow = false;
        m.receiveShadow = false;
        group.add(m);
      }
    });

    const norm = normalizeGLB(group, 8.8);
    return { group, norm };
  }, [scene]);

  useEffect(() => {
    return () => {
      merged.group.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.geometry.dispose();
          const mat = mesh.material;
          if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
          else mat?.dispose();
        }
      });
    };
  }, [merged]);

  // Elegantly frame the wide open Central Plaza sightline & North Temple (zero crowding!)
  const placements: Array<{ pos: [number, number, number]; rotY: number; s: number }> = isMobile
    ? [{ pos: [-14.5, -0.25, 18.2], rotY: 0.4, s: 1.0 }]
    : [
        { pos: [-14.5, -0.25, 18.2], rotY: 0.4, s: 0.96 },
        { pos: [15.2, -0.25, 19.2], rotY: -1.1, s: 1.04 },
        { pos: [-23.5, -0.36, -88], rotY: 2.1, s: 1.26 },
      ];

  return (
    <group>
      {placements.map((p, i) => (
        <group key={i} position={p.pos} rotation={[0, p.rotY, 0]} scale={p.s}>
          <Clone
            object={merged.group}
            position={[merged.norm.offsetX, merged.norm.offsetY, merged.norm.offsetZ]}
            scale={merged.norm.scale}
          />
        </group>
      ))}
    </group>
  );
}

export default function HeroAssets({ isMobile = false }: { isMobile?: boolean }) {
  return (
    <>
      {/* Keep the light count stable while the temple model streams in. */}
      {!isMobile && <pointLight position={[0, 6.64, -88]} intensity={42} distance={36} color="#FFBE82" />}
      <Suspense fallback={null}>
        <JapaneseMapleGroves isMobile={isMobile} />
      </Suspense>
      {!isMobile && (
        <Suspense fallback={null}>
          <ChineseTempleLandmark isMobile={isMobile} />
        </Suspense>
      )}
    </>
  );
}
