'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ThreeEvent, useFrame, useThree } from '@react-three/fiber';
import gsap from 'gsap';
import * as THREE from 'three';
import { getWorldMaterials } from '../materials';
import { GARMENT_SPECS, type GarmentSpec } from '../worldConfig';
import { useWorldStore } from '@/store/useWorldStore';
import { sound } from '@/lib/sound';
import {
  applyCollarPinnedSway,
  buildShirtDecal,
  loadGLBShirtBundle,
  type GLBShirtBundle,
} from './glbShirtLoader';

// ---------------------------------------------------------------------------
// Wardrobe Architectural Constants (local space, resting on y = 0, facing +Z)
// ---------------------------------------------------------------------------
const PLINTH_W = 4.4;
const PLINTH_D = 2.8;
const PLINTH_H = 0.14;

const CAB_W = 3.2;
const CAB_H = 2.9;
const CAB_D = 1.15;
const CAB_Z_CENTER = -0.35; // front face at +0.225, back face at -0.925
const CAB_BASE_Y = PLINTH_H;
const WALL_T = 0.095;
const DOOR_W = 1.48;
const DOOR_H = 2.66;
const DOOR_T = 0.055;
const DOOR_HINGE_X = 1.48;
const DOOR_FRONT_Z = CAB_Z_CENTER + CAB_D / 2 - 0.015;
const DOOR_OPEN_ANGLE = Math.PI * 0.62;

const RAIL_Y = 2.26;
const RAIL_Z = CAB_Z_CENTER + 0.04;

// Inspect showcase position (centered comfortably above bottom dock)
const INSPECT_POS: [number, number, number] = [-0.12, 2.02, 1.98];
const INSPECT_SCALE = 1.08;

// Prototype gate: show ONLY the single hero GLB T-shirt until user approves all 4 sides
const PROTOTYPE_SINGLE_TEE = true;

// Natural slight hanging angle (radians)
const HANG_ANGLE_Y = 0.12;
const MAX_SWAY_RAD = 0.095;

// ---------------------------------------------------------------------------
// Coupled Rail Pendulum State (shared mutably inside ref — zero re-renders)
// ---------------------------------------------------------------------------
interface RailPhysicsState {
  angles: [number, number, number];
  vels: [number, number, number];
  yawAngles: [number, number, number];
  yawVels: [number, number, number];
}

// ---------------------------------------------------------------------------
// Texture Post-Processing (trims bevel borders & feathers alpha cleanly)
// ---------------------------------------------------------------------------
type KeyMode = 'none' | 'dark' | 'light' | 'light-neutral';

interface ProcessedTextureOptions {
  cropInset?: number;
  featherFraction?: number;
  keyMode?: KeyMode;
}

function loadProcessedTexture(
  url: string,
  options: ProcessedTextureOptions,
  onReady: (tex: THREE.Texture) => void,
  cancelledRef: { cancelled: boolean },
): void {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    if (cancelledRef.cancelled) return;

    const crop = options.cropInset ?? 0;
    const sx = Math.floor(img.naturalWidth * crop);
    const sy = Math.floor(img.naturalHeight * crop);
    const sw = Math.max(1, Math.floor(img.naturalWidth * (1 - crop * 2)));
    const sh = Math.max(1, Math.floor(img.naturalHeight * (1 - crop * 2)));

    const canvas = document.createElement('canvas');
    canvas.width = sw;
    canvas.height = sh;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);

    const keyMode = options.keyMode ?? 'none';
    const feather = options.featherFraction ?? 0;

    if (keyMode !== 'none' || feather > 0) {
      const imgData = ctx.getImageData(0, 0, sw, sh);
      const data = imgData.data;
      const fx = Math.max(1, sw * feather);
      const fy = Math.max(1, sh * feather);

      for (let y = 0; y < sh; y++) {
        const dy = Math.min(y, sh - 1 - y);
        const vy = feather > 0 ? Math.min(1, dy / fy) : 1;
        for (let x = 0; x < sw; x++) {
          const dx = Math.min(x, sw - 1 - x);
          const vx = feather > 0 ? Math.min(1, dx / fx) : 1;
          const idx = (y * sw + x) * 4;
          const r = data[idx];
          const g = data[idx + 1];
          const b = data[idx + 2];
          let a = data[idx + 3] / 255;

          const edgeAlpha = Math.sin(vx * Math.PI * 0.5) * Math.sin(vy * Math.PI * 0.5);
          a *= edgeAlpha;

          if (keyMode === 'dark') {
            const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
            a *= THREE.MathUtils.smoothstep(lum, 0.14, 0.36);
          } else if (keyMode === 'light') {
            const maxC = Math.max(r, g, b);
            const minC = Math.min(r, g, b);
            const sat = (maxC - minC) / 255;
            const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
            if (sat < 0.22) {
              a *= 1 - THREE.MathUtils.smoothstep(lum, 0.48, 0.68);
            }
          } else if (keyMode === 'light-neutral') {
            // Aggressively knock out light grey / off-white cotton grain backdrop around graphic
            // while deepening warm gold/cream lettering & ink contrast for crisp white-tee reads
            const maxC = Math.max(r, g, b);
            const minC = Math.min(r, g, b);
            const sat = maxC > 0 ? (maxC - minC) / 255 : 0;
            const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
            const warmth = r - b;
            // Neutral-to-faint-warm light background pixels key cleanly transparent
            const isNeutralLight = sat < 0.11 && warmth < 24;
            if (isNeutralLight && lum > 0.70) {
              const satWeight = 1 - THREE.MathUtils.smoothstep(sat, 0.04, 0.11);
              const lumWeight = THREE.MathUtils.smoothstep(lum, 0.70, 0.84);
              a *= 1 - satWeight * lumWeight;
            }
            // Gently deepen pale beige/gold lettering & midtones so M/E/L pop cleanly on white cotton
            if (a > 0.08) {
              const isPaleGold = warmth > 10 && lum > 0.58 && sat < 0.38;
              const gain = isPaleGold ? 0.74 : 0.90;
              data[idx] = Math.round(Math.max(0, Math.min(255, ((r / 255 - 0.5) * 1.12 + 0.5) * 255 * gain)));
              data[idx + 1] = Math.round(Math.max(0, Math.min(255, ((g / 255 - 0.5) * 1.12 + 0.5) * 255 * gain)));
              data[idx + 2] = Math.round(Math.max(0, Math.min(255, ((b / 255 - 0.5) * 1.12 + 0.5) * 255 * (isPaleGold ? 0.64 : gain))));
            }
          }

          data[idx + 3] = Math.round(Math.max(0, Math.min(1, a)) * 255);
        }
      }
      ctx.putImageData(imgData, 0, 0);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.needsUpdate = true;
    onReady(tex);
  };
  img.src = url;
}

function makeContactShadowTexture(size = 256): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const half = size * 0.5;
  const grad = ctx.createRadialGradient(half, half, size * 0.08, half, half, half);
  grad.addColorStop(0.0, 'rgba(0, 0, 0, 0.72)');
  grad.addColorStop(0.45, 'rgba(0, 0, 0, 0.42)');
  grad.addColorStop(0.75, 'rgba(0, 0, 0, 0.14)');
  grad.addColorStop(1.0, 'rgba(0, 0, 0, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createShakerDoorGeometries() {
  const stileW = 0.135;
  const railH = 0.14;
  const innerW = DOOR_W - stileW * 2;
  const innerH = DOOR_H - railH * 2;

  const brassInlayShape = new THREE.Shape();
  const bw = innerW * 0.5 - 0.012;
  const bh = innerH * 0.5 - 0.012;
  brassInlayShape.moveTo(-bw, -bh);
  brassInlayShape.lineTo(bw, -bh);
  brassInlayShape.lineTo(bw, bh);
  brassInlayShape.lineTo(-bw, bh);
  brassInlayShape.closePath();

  const hole = new THREE.Path();
  const hw = bw - 0.008;
  const hh = bh - 0.008;
  hole.moveTo(-hw, -hh);
  hole.lineTo(hw, -hh);
  hole.lineTo(hw, hh);
  hole.lineTo(-hw, hh);
  hole.closePath();
  brassInlayShape.holes.push(hole);

  const brassInlayGeo = new THREE.ExtrudeGeometry(brassInlayShape, {
    depth: 0.006,
    bevelEnabled: false,
  });
  brassInlayGeo.computeVertexNormals();

  return { stileW, railH, innerW, innerH, brassInlayGeo };
}

// ---------------------------------------------------------------------------
// Real GLB Hanging / Inspectable Garment
// ---------------------------------------------------------------------------
interface GarmentTextures {
  xrLogo: THREE.Texture | null;
  lovingWisdomBack: THREE.Texture | null;
  flowerBack: THREE.Texture | null;
  cinematicBlackBack: THREE.Texture | null;
  cinematicWhiteBack: THREE.Texture | null;
  cinematicBlackCrest: THREE.Texture | null;
  cinematicWhiteCrest: THREE.Texture | null;
}

interface GLBHangingShirtProps {
  spec: GarmentSpec;
  slotIndex: number;
  rackX: number;
  phase: number;
  glb: GLBShirtBundle;
  textures: GarmentTextures;
  sharedMats: ReturnType<typeof getWorldMaterials>;
  railPhysicsRef: React.MutableRefObject<RailPhysicsState>;
  onRailImpulse: (sourceIndex: number, strength: number) => void;
}

function GLBHangingShirt({
  spec,
  slotIndex,
  rackX,
  phase,
  glb,
  textures,
  sharedMats,
  railPhysicsRef,
  onRailImpulse,
}: GLBHangingShirtProps) {
  const railAnchorRef = useRef<THREE.Group>(null);
  const spinGroupRef = useRef<THREE.Group>(null);
  const prevSelectedRef = useRef(false);
  const waveTimerRef = useRef(0);

  const selectedGarment = useWorldStore((s) => s.selectedGarment);
  const garmentFacing = useWorldStore((s) => s.garmentFacing);
  const archiveColor = useWorldStore((s) => s.archiveColor);
  const wardrobeOpen = useWorldStore((s) => s.wardrobeOpen);
  const activeZone = useWorldStore((s) => s.activeZone);
  const reducedMotion = useWorldStore((s) => s.reducedMotion);
  const selectGarment = useWorldStore((s) => s.selectGarment);
  const setWardrobeOpen = useWorldStore((s) => s.setWardrobeOpen);
  const setHoverLabel = useWorldStore((s) => s.setHoverLabel);

  const { gl } = useThree();
  const [hovered, setHovered] = useState(false);

  const isSelected = selectedGarment === spec.id;
  const isDimmed = selectedGarment !== null && !isSelected;
  const isWhiteVariant = spec.id === 'cinematic-archive' && archiveColor === 'white';

  const dragState = useRef({
    dragging: false,
    lastX: 0,
    lastY: 0,
    rotY: HANG_ANGLE_Y,
    rotX: 0,
    velY: 0,
    velX: 0,
    zoom: 1,
    targetZoom: 1,
  });

  // Clone GLB shirt geometry + project exact-aspect front & back DecalGeometry onto real folds
  const assets = useMemo(() => {
    const shirtGeo = glb.shirtGeo.clone();
    shirtGeo.computeBoundingBox();
    const minY = shirtGeo.boundingBox!.min.y;

    // Front left chest crest (wearer's left = +X) projected strictly onto +Z front folds
    const crestAspect = spec.id === 'cinematic-archive' ? 1.26 : 1.305;
    const crestH = spec.id === 'cinematic-archive' ? 0.088 : 0.072;
    const crestW = crestH * crestAspect;
    const frontDecalGeo = buildShirtDecal(
      shirtGeo,
      new THREE.Vector3(0.088, -0.255, 0.08),
      new THREE.Euler(0, 0, 0),
      new THREE.Vector3(crestW, crestH, 0.16),
      1,
    );

    // Back graphic decal projected strictly onto -Z back folds (ZERO front bleed-through or mirroring!)
    let backH = 0.36;
    let backAspect = 0.895;
    let backY = -0.39;
    if (spec.id === 'loving-wisdom') {
      backH = 0.38;
      backAspect = 0.811;
      backY = -0.38;
    } else if (spec.id === 'flower-tee') {
      backH = 0.38;
      backAspect = 110 / 230;
      backY = -0.39;
    }
    const backW = backH * backAspect;
    const backDecalGeo = buildShirtDecal(
      shirtGeo,
      new THREE.Vector3(0, backY, -0.085),
      new THREE.Euler(0, Math.PI, 0),
      new THREE.Vector3(backW, backH, 0.24),
      -1,
    );

    const snapshot = (g: THREE.BufferGeometry) =>
      new Float32Array((g.getAttribute('position') as THREE.BufferAttribute).array);

    const basePositions = {
      shirt: snapshot(shirtGeo),
      frontDecal: snapshot(frontDecalGeo),
      backDecal: snapshot(backDecalGeo),
    };

    // High-roughness combed cotton PBR material with fine normal map, soft sheen & baked vertex AO
    const fabricMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#060608'),
      roughness: 0.91,
      metalness: 0.0,
      normalMap: glb.cottonNormal,
      normalScale: new THREE.Vector2(0.28, 0.28),
      sheen: 0.28,
      sheenRoughness: 0.65,
      sheenColor: new THREE.Color('#464a56'),
      envMapIntensity: 0.24,
      vertexColors: true,
      side: THREE.DoubleSide,
    });

    // Satin walnut hanger material matching wardrobe doors
    const hangerMat = sharedMats.walnutTimber.clone();
    hangerMat.color.set('#b88966');
    hangerMat.roughness = 0.44;
    hangerMat.metalness = 0.04;

    return {
      shirtGeo,
      frontDecalGeo,
      backDecalGeo,
      basePositions,
      minY,
      fabricMat,
      hangerMat,
    };
  }, [glb, sharedMats.walnutTimber, spec.id]);

  useEffect(() => {
    return () => {
      assets.shirtGeo.dispose();
      assets.frontDecalGeo.dispose();
      assets.backDecalGeo.dispose();
      assets.fabricMat.dispose();
      assets.hangerMat.dispose();
    };
  }, [assets]);

  // True Black / True White fabric tuning with cool-neutral rim sheen so black shirts pop cleanly
  useEffect(() => {
    const baseHex = isWhiteVariant ? '#f2f0eb' : '#060608';
    const targetColor = new THREE.Color(baseHex);
    if (isDimmed) {
      targetColor.multiplyScalar(0.65);
    } else if (hovered && !isSelected) {
      targetColor.offsetHSL(0, 0, 0.025);
    }

    const targetSheen = new THREE.Color(isWhiteVariant ? '#ffffff' : '#464a56');
    gsap.to(assets.fabricMat.color, {
      r: targetColor.r,
      g: targetColor.g,
      b: targetColor.b,
      duration: 0.38,
      ease: 'power2.out',
    });
    assets.fabricMat.sheenColor.copy(targetSheen);
    assets.fabricMat.sheen = isWhiteVariant ? 0.26 : 0.28;
    assets.fabricMat.sheenRoughness = isWhiteVariant ? 0.8 : 0.65;
    assets.fabricMat.roughness = isWhiteVariant ? 0.89 : 0.91;
    assets.fabricMat.envMapIntensity = isWhiteVariant ? 0.48 : 0.24;
  }, [assets.fabricMat, isWhiteVariant, isDimmed, hovered, isSelected]);

  // Cursor management
  useEffect(() => {
    if (!hovered) return;
    document.body.style.cursor = isSelected ? 'grab' : 'pointer';
    return () => {
      document.body.style.cursor = '';
    };
  }, [hovered, isSelected]);

  // Glide to inspect showcase position or return to rail slot
  useEffect(() => {
    const anchor = railAnchorRef.current;
    const spin = spinGroupRef.current;
    if (!anchor || !spin) return;

    const wasSelected = prevSelectedRef.current;
    prevSelectedRef.current = isSelected;

    gsap.killTweensOf(anchor.position);
    gsap.killTweensOf(anchor.rotation);
    gsap.killTweensOf(anchor.scale);

    const dur = reducedMotion ? 0.01 : 0.88;
    if (isSelected) {
      if (!reducedMotion) onRailImpulse(slotIndex, 0.85);
      dragState.current.targetZoom = 1;
      dragState.current.zoom = 1;
      dragState.current.velX = 0;
      dragState.current.velY = 0;
      gsap.to(anchor.position, {
        x: INSPECT_POS[0],
        y: INSPECT_POS[1],
        z: INSPECT_POS[2],
        duration: dur,
        ease: 'power3.out',
      });
      gsap.to(anchor.rotation, { x: 0, y: 0, z: 0, duration: dur * 0.7, ease: 'power2.out' });
    } else {
      if (wasSelected && !reducedMotion) onRailImpulse(slotIndex, -0.78);
      const restScale = isDimmed ? 0.93 : 1.0;
      gsap.to(anchor.position, {
        x: rackX,
        y: RAIL_Y - glb.hookRailOffsetY,
        z: isDimmed ? RAIL_Z - 0.14 : RAIL_Z,
        duration: dur,
        ease: 'power3.inOut',
      });
      gsap.to(anchor.scale, {
        x: restScale,
        y: restScale,
        z: restScale,
        duration: dur,
        ease: 'power2.out',
      });
      gsap.killTweensOf(dragState.current);
      dragState.current.velX = 0;
      dragState.current.velY = 0;
      gsap.to(dragState.current, {
        rotX: 0,
        rotY: HANG_ANGLE_Y,
        duration: dur * 0.75,
        ease: 'power2.out',
      });
    }
  }, [isSelected, isDimmed, rackX, slotIndex, reducedMotion, onRailImpulse, glb.hookRailOffsetY]);

  // Front / Back flip driven by store button
  useEffect(() => {
    if (!isSelected) return;
    const desired = garmentFacing === 'back' ? Math.PI : 0;
    const cur = dragState.current.rotY;
    let diff = (desired - cur) % (Math.PI * 2);
    if (diff > Math.PI) diff -= Math.PI * 2;
    if (diff < -Math.PI) diff += Math.PI * 2;
    dragState.current.velY = 0;

    if (reducedMotion) {
      dragState.current.rotY = cur + diff;
      dragState.current.rotX = 0;
      return;
    }

    gsap.to(dragState.current, {
      rotY: cur + diff,
      rotX: 0,
      duration: 0.72,
      ease: 'power3.inOut',
    });
  }, [garmentFacing, isSelected, reducedMotion]);

  // Canvas-wide 360° drag rotation, inertia, wheel zoom, & ArrowLeft/Right 90° inspection steps
  useEffect(() => {
    if (!isSelected) return;

    const handleCanvasDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      gsap.killTweensOf(dragState.current);
      dragState.current.dragging = true;
      dragState.current.lastX = e.clientX;
      dragState.current.lastY = e.clientY;
      dragState.current.velX = 0;
      dragState.current.velY = 0;
      document.body.style.cursor = 'grabbing';
    };

    const handleMove = (e: PointerEvent) => {
      if (!dragState.current.dragging) return;
      const dx = e.clientX - dragState.current.lastX;
      const dy = e.clientY - dragState.current.lastY;
      dragState.current.lastX = e.clientX;
      dragState.current.lastY = e.clientY;
      dragState.current.rotY += dx * 0.011;
      dragState.current.rotX = THREE.MathUtils.clamp(
        dragState.current.rotX + dy * 0.005,
        -0.36,
        0.36,
      );
      dragState.current.velY = dx * 0.004;
      dragState.current.velX = dy * 0.002;
    };

    const handleUp = () => {
      if (dragState.current.dragging) {
        dragState.current.dragging = false;
        document.body.style.cursor = hovered ? 'grab' : '';
      }
    };

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();
      dragState.current.targetZoom = THREE.MathUtils.clamp(
        dragState.current.targetZoom - e.deltaY * 0.0012,
        0.85,
        1.6,
      );
    };

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        gsap.to(dragState.current, { rotY: dragState.current.rotY + Math.PI / 2, duration: 0.45, ease: 'power2.out' });
      } else if (e.key === 'ArrowLeft') {
        gsap.to(dragState.current, { rotY: dragState.current.rotY - Math.PI / 2, duration: 0.45, ease: 'power2.out' });
      }
    };

    const domEl = gl.domElement;
    domEl.addEventListener('pointerdown', handleCanvasDown);
    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('keydown', handleKey);
    domEl.addEventListener('wheel', handleWheel, { passive: false });

    return () => {
      domEl.removeEventListener('pointerdown', handleCanvasDown);
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('keydown', handleKey);
      domEl.removeEventListener('wheel', handleWheel);
    };
  }, [isSelected, gl.domElement, hovered]);

  const frontTex = useMemo(() => {
    if (spec.id === 'cinematic-archive') {
      return isWhiteVariant ? textures.cinematicWhiteCrest : textures.cinematicBlackCrest;
    }
    return textures.xrLogo;
  }, [spec.id, isWhiteVariant, textures]);

  const backTex = useMemo(() => {
    if (spec.id === 'loving-wisdom') return textures.lovingWisdomBack;
    if (spec.id === 'flower-tee') return textures.flowerBack;
    return isWhiteVariant ? textures.cinematicWhiteBack : textures.cinematicBlackBack;
  }, [spec.id, isWhiteVariant, textures]);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const anchor = railAnchorRef.current;
    const spin = spinGroupRef.current;
    if (!anchor || !spin) return;

    const physics = railPhysicsRef.current;
    const swayVel = isSelected ? dragState.current.velY * 18 : physics.vels[slotIndex];

    if (isSelected) {
      if (!dragState.current.dragging) {
        dragState.current.rotY += dragState.current.velY;
        dragState.current.rotX = THREE.MathUtils.clamp(
          dragState.current.rotX + dragState.current.velX,
          -0.36,
          0.36,
        );
        const decay = Math.exp(-5.0 * delta);
        dragState.current.velY *= decay;
        dragState.current.velX *= decay;
      }

      spin.rotation.y = THREE.MathUtils.damp(spin.rotation.y, dragState.current.rotY, 10, delta);
      spin.rotation.x = THREE.MathUtils.damp(spin.rotation.x, dragState.current.rotX, 10, delta);

      dragState.current.zoom = THREE.MathUtils.damp(
        dragState.current.zoom,
        dragState.current.targetZoom,
        8.5,
        delta,
      );
      const targetS = INSPECT_SCALE * dragState.current.zoom;
      anchor.scale.setScalar(THREE.MathUtils.damp(anchor.scale.x, targetS, 8.5, delta));
    } else {
      const targetZ = reducedMotion ? 0 : THREE.MathUtils.clamp(physics.angles[slotIndex], -MAX_SWAY_RAD, MAX_SWAY_RAD);
      const targetY = reducedMotion ? HANG_ANGLE_Y : HANG_ANGLE_Y + THREE.MathUtils.clamp(physics.yawAngles[slotIndex], -0.1, 0.1);
      anchor.rotation.z = THREE.MathUtils.damp(anchor.rotation.z, targetZ, 12, delta);
      anchor.rotation.y = THREE.MathUtils.damp(anchor.rotation.y, targetY, 10, delta);
      spin.rotation.y = THREE.MathUtils.damp(spin.rotation.y, 0, 5.5, delta);
      spin.rotation.x = THREE.MathUtils.damp(spin.rotation.x, 0, 5.5, delta);

      if (hovered && !isDimmed) {
        anchor.scale.setScalar(THREE.MathUtils.damp(anchor.scale.x, 1.03, 8, delta));
      }
    }

    // Gentle collar-pinned wind sway (collar stays 100% locked onto hanger; hem & sleeves sway!)
    const shouldSway = !reducedMotion && activeZone === 'apparel' && (isSelected || wardrobeOpen);
    if (!shouldSway) return;

    waveTimerRef.current += delta;
    if (waveTimerRef.current < (isSelected ? 0.032 : 0.05)) return;
    waveTimerRef.current = 0;

    const amp = 0.0046 + THREE.MathUtils.clamp(Math.abs(swayVel) * 0.012, 0, 0.01);
    applyCollarPinnedSway(assets.shirtGeo, assets.basePositions.shirt, assets.minY, t + phase, swayVel, amp, isSelected);
    applyCollarPinnedSway(assets.frontDecalGeo, assets.basePositions.frontDecal, assets.minY, t + phase, swayVel, amp, false);
    applyCollarPinnedSway(assets.backDecalGeo, assets.basePositions.backDecal, assets.minY, t + phase, swayVel, amp, false);
  });

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    if (!wardrobeOpen && activeZone !== 'apparel') return;
    setHovered(true);
    setHoverLabel(isSelected ? `${spec.title} · Drag or ←/→ to inspect 360°` : spec.title);
    if (!isSelected && !reducedMotion) onRailImpulse(slotIndex, 0.42);
  };

  const handlePointerOut = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setHovered(false);
    setHoverLabel(null);
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (isSelected) return;
    if (useWorldStore.getState().audioEnabled) {
      sound.setEnabled(true);
      sound.playUiClick();
    }
    if (!wardrobeOpen) setWardrobeOpen(true);
    selectGarment(spec.id);
  };

  return (
    <group
      ref={railAnchorRef}
      position={[rackX, RAIL_Y - glb.hookRailOffsetY, RAIL_Z]}
      rotation={[0, HANG_ANGLE_Y, 0]}
      name={`glb-garment-${spec.id}`}
    >
      <group
        ref={spinGroupRef}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
        onClick={handleClick}
      >
        {/* Real GLB Hanger Body (Object_3) + Matching Metal Hook (Object_5 y=0) */}
        <mesh geometry={glb.hangerGeo} material={assets.hangerMat} castShadow receiveShadow />
        <mesh geometry={glb.hookGeo} material={sharedMats.specularChrome} castShadow />

        {/* Real GLB T-Shirt Mesh (Object_2) — cotton normal map, roughness 0.90, sheen, baked AO */}
        <mesh
          geometry={assets.shirtGeo}
          material={assets.fabricMat}
          castShadow
          receiveShadow
        />

        {/* Fold-Locked Front Left Chest Decal (DecalGeometry projected onto real GLB surface) */}
        {frontTex && (
          <mesh geometry={assets.frontDecalGeo} renderOrder={2}>
            <meshStandardMaterial
              map={frontTex}
              transparent
              depthWrite={false}
              roughness={0.86}
              metalness={0.0}
              polygonOffset
              polygonOffsetFactor={-3}
              polygonOffsetUnits={-3}
              opacity={isDimmed ? 0.55 : 0.98}
            />
          </mesh>
        )}

        {/* Fold-Locked Back Graphic Decal (DecalGeometry projected onto real GLB surface) */}
        {backTex && (
          <mesh geometry={assets.backDecalGeo} renderOrder={2}>
            <meshStandardMaterial
              map={backTex}
              transparent
              depthWrite={false}
              roughness={0.88}
              metalness={0.0}
              polygonOffset
              polygonOffsetFactor={-3}
              polygonOffsetUnits={-3}
              opacity={isDimmed ? 0.55 : 0.98}
            />
          </mesh>
        )}
      </group>
    </group>
  );
}

// ---------------------------------------------------------------------------
// Main Export: ApparelZone (Wardrobe Architecture + Real GLB T-Shirt)
// ---------------------------------------------------------------------------
export function ApparelZone() {
  const leftDoorRef = useRef<THREE.Group>(null);
  const rightDoorRef = useRef<THREE.Group>(null);
  const topLedMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const bottomLedMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const keyPointLightRef = useRef<THREE.PointLight>(null);
  const rimLeftLightRef = useRef<THREE.PointLight>(null);
  const rimRightLightRef = useRef<THREE.PointLight>(null);
  const shadowSpotLightRef = useRef<THREE.SpotLight>(null);
  const [doorsHovered, setDoorsHovered] = useState(false);
  const [glbBundle, setGlbBundle] = useState<GLBShirtBundle | null>(null);

  const wardrobeOpen = useWorldStore((s) => s.wardrobeOpen);
  const activeZone = useWorldStore((s) => s.activeZone);
  const hoveredZone = useWorldStore((s) => s.hoveredZone);
  const reducedMotion = useWorldStore((s) => s.reducedMotion);
  const setWardrobeOpen = useWorldStore((s) => s.setWardrobeOpen);
  const setHoverLabel = useWorldStore((s) => s.setHoverLabel);

  const sharedMats = useMemo(() => getWorldMaterials(), []);
  const spotTarget = useMemo(() => {
    const obj = new THREE.Object3D();
    obj.position.set(0, 1.35, -0.45);
    return obj;
  }, []);

  const railPhysicsRef = useRef<RailPhysicsState>({
    angles: [0, 0, 0],
    vels: [0, 0, 0],
    yawAngles: [0, 0, 0],
    yawVels: [0, 0, 0],
  });

  const triggerRailImpulse = useCallback((sourceIndex: number, strength: number) => {
    const phys = railPhysicsRef.current;
    phys.vels[sourceIndex] += strength * 0.55;
    phys.yawVels[sourceIndex] += strength * 0.32;
  }, []);

  // Load real GLB T-shirt + hanger once
  useEffect(() => {
    let cancelled = false;
    loadGLBShirtBundle()
      .then((bundle) => {
        if (!cancelled) setGlbBundle(bundle);
      })
      .catch(() => {
        // Handled silently if missing; user prompt requires GLB model present
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const contactShadowTex = useMemo(() => makeContactShadowTexture(256), []);
  useEffect(() => {
    return () => contactShadowTex.dispose();
  }, [contactShadowTex]);

  const [textures, setTextures] = useState<GarmentTextures>({
    xrLogo: null,
    lovingWisdomBack: null,
    flowerBack: null,
    cinematicBlackBack: null,
    cinematicWhiteBack: null,
    cinematicBlackCrest: null,
    cinematicWhiteCrest: null,
  });

  useEffect(() => {
    const state = { cancelled: false };
    const created: THREE.Texture[] = [];

    const register = (key: keyof GarmentTextures, tex: THREE.Texture) => {
      if (state.cancelled) {
        tex.dispose();
        return;
      }
      created.push(tex);
      setTextures((prev) => ({ ...prev, [key]: tex }));
    };

    const loader = new THREE.TextureLoader();
    loader.load('/brand/xr-monogram-light.png', (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      register('xrLogo', tex);
    });

    loadProcessedTexture(
      '/textures/apparel/loving-wisdom-back.webp',
      { cropInset: 0.045, featherFraction: 0.06, keyMode: 'none' },
      (tex) => register('lovingWisdomBack', tex),
      state,
    );
    loadProcessedTexture(
      '/textures/apparel/flower-tee-back-partial.webp',
      { cropInset: 0.055, featherFraction: 0.09, keyMode: 'none' },
      (tex) => register('flowerBack', tex),
      state,
    );
    loadProcessedTexture(
      '/textures/apparel/cinematic-black-back.webp',
      { cropInset: 0.04, featherFraction: 0.055, keyMode: 'none' },
      (tex) => register('cinematicBlackBack', tex),
      state,
    );
    loadProcessedTexture(
      '/textures/apparel/cinematic-white-back.webp',
      { cropInset: 0.045, featherFraction: 0.08, keyMode: 'light-neutral' },
      (tex) => register('cinematicWhiteBack', tex),
      state,
    );
    loadProcessedTexture(
      '/textures/apparel/cinematic-black-crest.webp',
      { cropInset: 0.05, featherFraction: 0.08, keyMode: 'dark' },
      (tex) => register('cinematicBlackCrest', tex),
      state,
    );
    loadProcessedTexture(
      '/textures/apparel/cinematic-white-crest.webp',
      { cropInset: 0.05, featherFraction: 0.08, keyMode: 'light' },
      (tex) => register('cinematicWhiteCrest', tex),
      state,
    );

    return () => {
      state.cancelled = true;
      created.forEach((t) => t.dispose());
    };
  }, []);

  // Architectural beveled plinth, fluted back slats, shaker door brass inlay (NOT shirts!)
  const archGeos = useMemo(() => {
    const hw = PLINTH_W * 0.5;
    const hd = PLINTH_D * 0.5;
    const ch = 0.09;
    const plinthShape = new THREE.Shape();
    plinthShape.moveTo(-hw + ch, -hd);
    plinthShape.lineTo(hw - ch, -hd);
    plinthShape.lineTo(hw, -hd + ch);
    plinthShape.lineTo(hw, hd - ch);
    plinthShape.lineTo(hw - ch, hd);
    plinthShape.lineTo(-hw + ch, hd);
    plinthShape.lineTo(-hw, hd - ch);
    plinthShape.lineTo(-hw, -hd + ch);
    plinthShape.closePath();

    const plinthGeo = new THREE.ExtrudeGeometry(plinthShape, {
      depth: PLINTH_H - 0.024,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.018,
      bevelSegments: 2,
    });
    plinthGeo.rotateX(-Math.PI / 2);
    plinthGeo.translate(0, 0.012, 0);
    plinthGeo.computeVertexNormals();

    const borderShape = new THREE.Shape();
    const bw = hw - 0.14;
    const bd = hd - 0.14;
    borderShape.moveTo(-bw, -bd);
    borderShape.lineTo(bw, -bd);
    borderShape.lineTo(bw, bd);
    borderShape.lineTo(-bw, bd);
    borderShape.closePath();
    const borderHole = new THREE.Path();
    borderHole.moveTo(-(bw - 0.014), -(bd - 0.014));
    borderHole.lineTo(bw - 0.014, -(bd - 0.014));
    borderHole.lineTo(bw - 0.014, bd - 0.014);
    borderHole.lineTo(-(bw - 0.014), bd - 0.014);
    borderHole.closePath();
    borderShape.holes.push(borderHole);
    const plinthBrassGeo = new THREE.ExtrudeGeometry(borderShape, {
      depth: 0.004,
      bevelEnabled: false,
    });
    plinthBrassGeo.rotateX(-Math.PI / 2);

    const doorGeos = createShakerDoorGeometries();
    const backSlatPositions: number[] = [];
    for (let x = -1.42; x <= 1.42; x += 0.11) {
      backSlatPositions.push(x);
    }

    return { plinthGeo, plinthBrassGeo, doorGeos, backSlatPositions };
  }, []);

  useEffect(() => {
    return () => {
      archGeos.plinthGeo.dispose();
      archGeos.plinthBrassGeo.dispose();
      archGeos.doorGeos.brassInlayGeo.dispose();
    };
  }, [archGeos]);

  const shouldCrack = activeZone === null && (hoveredZone === 'apparel' || doorsHovered);
  const prevOpenRef = useRef(wardrobeOpen);
  useEffect(() => {
    const left = leftDoorRef.current;
    const right = rightDoorRef.current;
    if (!left || !right) return;

    const targetAngle = wardrobeOpen
      ? DOOR_OPEN_ANGLE
      : shouldCrack
        ? THREE.MathUtils.degToRad(18)
        : 0;

    if (wardrobeOpen && !prevOpenRef.current && !reducedMotion) {
      triggerRailImpulse(1, 0.34);
    }
    prevOpenRef.current = wardrobeOpen;

    gsap.killTweensOf(left.rotation);
    gsap.killTweensOf(right.rotation);

    if (reducedMotion) {
      left.rotation.y = -targetAngle;
      right.rotation.y = targetAngle;
      return;
    }

    const duration = wardrobeOpen ? 1.0 : shouldCrack ? 0.52 : 0.82;
    const ease = wardrobeOpen ? 'power3.out' : shouldCrack ? 'power2.out' : 'power3.inOut';
    gsap.to(left.rotation, { y: -targetAngle, duration, ease });
    gsap.to(right.rotation, { y: targetAngle, duration, ease });
  }, [wardrobeOpen, shouldCrack, reducedMotion, triggerRailImpulse]);

  // Door-synced interior lights + rim backlighting so true black shirts stand out cleanly
  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;

    const leftAngle = Math.abs(leftDoorRef.current?.rotation.y ?? 0);
    const rightAngle = Math.abs(rightDoorRef.current?.rotation.y ?? 0);
    const doorOpenFactor = THREE.MathUtils.clamp(((leftAngle + rightAngle) * 0.5) / DOOR_OPEN_ANGLE, 0, 1);
    const lightCurve = THREE.MathUtils.smoothstep(doorOpenFactor, 0.03, 0.72);

    if (topLedMatRef.current) topLedMatRef.current.emissiveIntensity = lightCurve * 2.6;
    if (bottomLedMatRef.current) bottomLedMatRef.current.emissiveIntensity = lightCurve * 1.5;
    if (keyPointLightRef.current) keyPointLightRef.current.intensity = lightCurve * 3.1;
    if (rimLeftLightRef.current) rimLeftLightRef.current.intensity = lightCurve * 2.0;
    if (rimRightLightRef.current) rimRightLightRef.current.intensity = lightCurve * 2.0;
    if (shadowSpotLightRef.current) shadowSpotLightRef.current.intensity = lightCurve * 2.6;

    const phys = railPhysicsRef.current;
    if (reducedMotion) {
      for (let i = 0; i < 3; i++) {
        phys.angles[i] = 0;
        phys.vels[i] = 0;
        phys.yawAngles[i] = 0;
        phys.yawVels[i] = 0;
      }
      return;
    }

    for (let i = 0; i < 3; i++) {
      const breeze = Math.sin(t * 0.78 + i * 2.15) * 0.28;
      const force = -22.0 * phys.angles[i] - 3.2 * phys.vels[i] + breeze;
      phys.vels[i] += force * delta;
      phys.angles[i] = THREE.MathUtils.clamp(phys.angles[i] + phys.vels[i] * delta, -MAX_SWAY_RAD, MAX_SWAY_RAD);

      const yawBreeze = Math.cos(t * 0.52 + i * 1.9) * 0.22;
      const yawForce = -14.0 * phys.yawAngles[i] - 3.2 * phys.yawVels[i] + yawBreeze;
      phys.yawVels[i] += yawForce * delta;
      phys.yawAngles[i] = THREE.MathUtils.clamp(phys.yawAngles[i] + phys.yawVels[i] * delta, -0.1, 0.1);
    }
  });

  useEffect(() => {
    if (!doorsHovered || wardrobeOpen) return;
    document.body.style.cursor = 'pointer';
    return () => {
      document.body.style.cursor = '';
    };
  }, [doorsHovered, wardrobeOpen]);

  const handleDoorClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (useWorldStore.getState().selectedGarment !== null) return;
    if (useWorldStore.getState().audioEnabled) {
      sound.setEnabled(true);
      sound.playUiClick();
    }
    setWardrobeOpen(!wardrobeOpen);
  };

  const handleDoorOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setDoorsHovered(true);
    setHoverLabel(wardrobeOpen ? 'Close Wardrobe Doors' : 'Open Apparel Wardrobe');
  };

  const handleDoorOut = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setDoorsHovered(false);
    setHoverLabel(null);
  };

  const renderDoorLeaf = (side: 'left' | 'right') => {
    const isLeft = side === 'left';
    const sign = isLeft ? 1 : -1;
    const { stileW, railH, innerW, innerH, brassInlayGeo } = archGeos.doorGeos;
    const leafCenterX = sign * (DOOR_W * 0.5);
    const handleX = sign * (DOOR_W - 0.115);

    return (
      <group
        ref={isLeft ? leftDoorRef : rightDoorRef}
        position={[
          isLeft ? -DOOR_HINGE_X : DOOR_HINGE_X,
          CAB_BASE_Y + 0.08 + DOOR_H * 0.5,
          DOOR_FRONT_Z,
        ]}
        name={`wardrobe-door-${side}`}
        onPointerOver={handleDoorOver}
        onPointerOut={handleDoorOut}
        onClick={handleDoorClick}
      >
        {[-0.95, 0, 0.95].map((hy, i) => (
          <mesh key={i} position={[0, hy, DOOR_T * 0.45]} material={sharedMats.brushedBrass}>
            <cylinderGeometry args={[0.011, 0.011, 0.085, 14]} />
          </mesh>
        ))}
        <mesh position={[leafCenterX, 0, -0.008]} castShadow receiveShadow>
          <boxGeometry args={[innerW + 0.02, innerH + 0.02, DOOR_T * 0.55]} />
          <meshStandardMaterial color="#1f1612" roughness={0.64} metalness={0.05} />
        </mesh>
        <mesh position={[sign * (stileW * 0.5), 0, 0]} material={sharedMats.walnutTimber} castShadow receiveShadow>
          <boxGeometry args={[stileW, DOOR_H, DOOR_T]} />
        </mesh>
        <mesh position={[sign * (DOOR_W - stileW * 0.5), 0, 0]} material={sharedMats.walnutTimber} castShadow receiveShadow>
          <boxGeometry args={[stileW, DOOR_H, DOOR_T]} />
        </mesh>
        <mesh position={[leafCenterX, DOOR_H * 0.5 - railH * 0.5, 0]} material={sharedMats.walnutTimber} castShadow receiveShadow>
          <boxGeometry args={[innerW, railH, DOOR_T]} />
        </mesh>
        <mesh position={[leafCenterX, -DOOR_H * 0.5 + railH * 0.5, 0]} material={sharedMats.walnutTimber} castShadow receiveShadow>
          <boxGeometry args={[innerW, railH, DOOR_T]} />
        </mesh>
        <mesh position={[leafCenterX, 0, DOOR_T * 0.14]} geometry={brassInlayGeo} material={sharedMats.brushedBrass} />
        <group position={[handleX, -0.06, DOOR_T * 0.5]} name={`brass-handle-${side}`}>
          <mesh position={[0, 0, 0.058]} material={sharedMats.brushedBrass} castShadow>
            <cylinderGeometry args={[0.013, 0.013, 0.52, 18]} />
          </mesh>
          <mesh position={[0, 0.26, 0.058]} material={sharedMats.brushedBrass}>
            <sphereGeometry args={[0.013, 14, 10]} />
          </mesh>
          <mesh position={[0, -0.26, 0.058]} material={sharedMats.brushedBrass}>
            <sphereGeometry args={[0.013, 14, 10]} />
          </mesh>
          {[-0.175, 0.175].map((py, i) => (
            <group key={i} position={[0, py, 0]}>
              <mesh position={[0, 0, 0.029]} rotation={[Math.PI / 2, 0, 0]} material={sharedMats.brushedBrass}>
                <cylinderGeometry args={[0.0085, 0.0085, 0.058, 14]} />
              </mesh>
              <mesh position={[0, 0, 0.003]} material={sharedMats.brushedBrass}>
                <torusGeometry args={[0.016, 0.0045, 10, 22]} />
              </mesh>
            </group>
          ))}
        </group>
      </group>
    );
  };

  // Prototype approval gate: show ONLY The Cinematic Archive Tee until user approves all 4 sides
  const displaySpecs = PROTOTYPE_SINGLE_TEE
    ? GARMENT_SPECS.filter((s) => s.id === 'cinematic-archive')
    : GARMENT_SPECS;
  const displaySlots = PROTOTYPE_SINGLE_TEE ? [0] : [-0.88, 0, 0.88];

  return (
    <group name="apparel-wardrobe-zone">
      <mesh position={[0, 0.004, 0.02]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={-1}>
        <planeGeometry args={[PLINTH_W + 1.5, PLINTH_D + 1.4]} />
        <meshBasicMaterial map={contactShadowTex} transparent opacity={0.78} depthWrite={false} />
      </mesh>

      <mesh geometry={archGeos.plinthGeo} material={sharedMats.carbonPlinth} receiveShadow castShadow />
      <mesh position={[0, PLINTH_H + 0.001, 0]} geometry={archGeos.plinthBrassGeo} material={sharedMats.brushedBrass} />

      <group position={[0, CAB_BASE_Y, CAB_Z_CENTER]} name="wardrobe-cabinet">
        <primitive object={spotTarget} />

        <mesh position={[0, 0.04, 0]} material={sharedMats.walnutTimber} receiveShadow castShadow>
          <boxGeometry args={[CAB_W, 0.08, CAB_D]} />
        </mesh>
        <mesh position={[0, 0.085, 0.01]} receiveShadow>
          <boxGeometry args={[CAB_W - WALL_T * 2, 0.015, CAB_D - WALL_T]} />
          <meshStandardMaterial color="#14141a" roughness={0.82} metalness={0.05} />
        </mesh>

        {[-1, 1].map((side) => (
          <group key={side} position={[side * (CAB_W * 0.5 - WALL_T * 0.5), CAB_H * 0.5, 0]}>
            <mesh material={sharedMats.walnutTimber} castShadow receiveShadow>
              <boxGeometry args={[WALL_T, CAB_H, CAB_D]} />
            </mesh>
            <mesh position={[-side * (WALL_T * 0.5 + 0.004), 0, 0.01]} receiveShadow>
              <boxGeometry args={[0.008, CAB_H - 0.14, CAB_D - 0.08]} />
              <meshStandardMaterial color="#16161d" roughness={0.86} metalness={0.04} />
            </mesh>
            <mesh position={[0, 0, CAB_D * 0.5 + 0.012]} material={sharedMats.walnutTimber} castShadow>
              <boxGeometry args={[WALL_T + 0.025, CAB_H + 0.02, 0.028]} />
            </mesh>
          </group>
        ))}

        <mesh position={[0, CAB_H - 0.045, 0]} material={sharedMats.walnutTimber} castShadow receiveShadow>
          <boxGeometry args={[CAB_W, 0.09, CAB_D]} />
        </mesh>
        <mesh position={[0, CAB_H + 0.032, 0.025]} material={sharedMats.walnutTimber} castShadow>
          <boxGeometry args={[CAB_W + 0.14, 0.068, CAB_D + 0.12]} />
        </mesh>
        <mesh position={[0, CAB_H - 0.006, CAB_D * 0.5 + 0.048]} material={sharedMats.brushedBrass}>
          <boxGeometry args={[CAB_W + 0.08, 0.01, 0.012]} />
        </mesh>

        <mesh position={[0, CAB_H * 0.5, -CAB_D * 0.5 + 0.035]} material={sharedMats.walnutTimber} castShadow receiveShadow>
          <boxGeometry args={[CAB_W, CAB_H, 0.07]} />
        </mesh>
        <mesh position={[0, CAB_H * 0.5, -CAB_D * 0.5 + 0.078]} receiveShadow>
          <boxGeometry args={[CAB_W - WALL_T * 2, CAB_H - 0.16, 0.014]} />
          <meshStandardMaterial color="#14141a" roughness={0.88} metalness={0.0} />
        </mesh>
        {archGeos.backSlatPositions.map((sx, idx) => (
          <mesh key={idx} position={[sx, CAB_H * 0.5, -CAB_D * 0.5 + 0.095]} receiveShadow>
            <boxGeometry args={[0.042, CAB_H - 0.22, 0.018]} />
            <meshStandardMaterial color="#1e1e26" roughness={0.9} metalness={0.0} />
          </mesh>
        ))}

        {/* Door-synced LED diffusers */}
        <mesh position={[0, CAB_H - 0.105, 0.28]}>
          <boxGeometry args={[CAB_W - 0.34, 0.018, 0.042]} />
          <meshStandardMaterial ref={topLedMatRef} color="#f8e3c7" emissive="#f8e3c7" emissiveIntensity={0} roughness={0.25} toneMapped={false} />
        </mesh>
        <mesh position={[0, 0.105, -CAB_D * 0.5 + 0.12]}>
          <boxGeometry args={[CAB_W - 0.44, 0.012, 0.024]} />
          <meshStandardMaterial ref={bottomLedMatRef} color="#f8e3c7" emissive="#e9c89f" emissiveIntensity={0} roughness={0.35} toneMapped={false} />
        </mesh>

        {/* Neutral-White Key + Crisp Cool-Neutral Dual Side Rim Lights (true black reads neutral, not olive) */}
        <pointLight ref={keyPointLightRef} position={[0, CAB_H - 0.34, 0.42]} color="#fff7ee" intensity={0} distance={6.4} decay={2} />
        <pointLight ref={rimLeftLightRef} position={[-1.25, 2.05, -0.32]} color="#edf2fa" intensity={0} distance={4.8} decay={2} />
        <pointLight ref={rimRightLightRef} position={[1.25, 2.05, -0.32]} color="#edf2fa" intensity={0} distance={4.8} decay={2} />
        <spotLight
          ref={shadowSpotLightRef}
          position={[0, CAB_H - 0.16, 0.52]}
          target={spotTarget}
          color="#fff1dc"
          intensity={0}
          angle={1.08}
          penumbra={0.85}
          distance={5.6}
          decay={1.8}
          castShadow
          shadow-mapSize={[512, 512]}
          shadow-bias={-0.0006}
          shadow-normalBias={0.02}
          shadow-radius={4}
        />
      </group>

      {/* Brushed-Steel Hanging Rail */}
      <group position={[0, RAIL_Y, RAIL_Z]} name="hanging-rail">
        <mesh rotation={[0, 0, Math.PI / 2]} material={sharedMats.specularChrome} castShadow>
          <cylinderGeometry args={[0.022, 0.022, 2.98, 22]} />
        </mesh>
        {[-1.49, 1.49].map((fx, idx) => (
          <mesh key={idx} position={[fx, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={sharedMats.brushedBrass}>
            <cylinderGeometry args={[0.044, 0.044, 0.028, 20]} />
          </mesh>
        ))}
      </group>

      {renderDoorLeaf('left')}
      {renderDoorLeaf('right')}

      {/* Real GLB T-Shirt + Hanger + Fold-Locked DecalGeometry */}
      {glbBundle &&
        displaySpecs.map((spec, idx) => (
          <GLBHangingShirt
            key={spec.id}
            spec={spec}
            slotIndex={idx}
            rackX={displaySlots[idx] ?? 0}
            phase={idx * 2.15}
            glb={glbBundle}
            textures={textures}
            sharedMats={sharedMats}
            railPhysicsRef={railPhysicsRef}
            onRailImpulse={triggerRailImpulse}
          />
        ))}
    </group>
  );
}

export default ApparelZone;
