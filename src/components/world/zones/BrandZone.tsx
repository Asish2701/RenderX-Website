'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { ThreeEvent, useFrame } from '@react-three/fiber';
import gsap from 'gsap';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { getWorldMaterials } from '../materials';
import { BREWVA_SWATCHES } from '../worldConfig';
import { useWorldStore } from '@/store/useWorldStore';
import { sound } from '@/lib/sound';

// ---------------------------------------------------------------------------
// Architectural Table Constants (local origin (0,0,0), resting on y = 0, facing +Z)
// ---------------------------------------------------------------------------
const TABLE_W = 4.2;
const TABLE_D = 2.2;
const TABLE_T = 0.075;
const TABLE_TOP_Y = 0.86;

const PENDANT_Y = 2.66;

// ---------------------------------------------------------------------------
// Procedural Canvas Textures (Business Card, Menu Crop, Swatch Chips)
// ---------------------------------------------------------------------------
function createBusinessCardTexture(variant: 'obsidian' | 'cream'): THREE.CanvasTexture {
  const w = 512;
  const h = 300;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const isDark = variant === 'obsidian';
  ctx.fillStyle = isDark ? '#0c0c0f' : '#F8E3C7';
  ctx.fillRect(0, 0, w, h);

  // Subtle foil frame hairline
  ctx.strokeStyle = isDark ? 'rgba(248, 227, 199, 0.25)' : 'rgba(5, 5, 5, 0.16)';
  ctx.lineWidth = 2;
  ctx.strokeRect(18, 18, w - 36, h - 36);

  // Crimson edge accent bar
  ctx.fillStyle = '#E11D2E';
  ctx.fillRect(18, 18, 6, h - 36);

  // Exact RenderX XR monogram silhouette scaled cleanly
  ctx.save();
  ctx.translate(48, 52);
  const s = 0.175;
  ctx.fillStyle = isDark ? '#F8E3C7' : '#050505';
  const drawPoly = (pts: [number, number][]) => {
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x * s, y * s) : ctx.lineTo(x * s, y * s)));
    ctx.closePath();
    ctx.fill();
  };
  drawPoly([
    [17, 150], [206, 332], [18, 511], [146, 512], [271, 391], [400, 514], [525, 514],
    [333, 331], [490, 180], [458, 150], [396, 151], [273, 267], [144, 150],
  ]);
  drawPoly([
    [89, 18], [272, 194], [337, 146], [283, 96], [481, 98], [578, 189], [422, 338],
    [609, 514], [677, 514], [677, 460], [543, 336], [671, 220], [671, 160], [509, 19],
  ]);
  ctx.restore();

  // Brand typography & exact verified email
  ctx.fillStyle = isDark ? '#F8E3C7' : '#050505';
  ctx.font = '600 28px Georgia, serif';
  ctx.fillText('RENDERX VISUALS', 48, 204);

  ctx.fillStyle = isDark ? '#A1A1AA' : '#492F2A';
  ctx.font = '500 17px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('renderx.vs@gmail.com', 48, 238);

  ctx.fillStyle = '#E11D2E';
  ctx.font = '600 12px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('DESIGN · MOTION · 3D STUDIO', 48, 262);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** Loads & deskews ONLY the cream menu paper from brewva-menu.webp (excludes desk & coffee mug). */
function loadDeskewedMenuTexture(
  onReady: (tex: THREE.CanvasTexture) => void,
  cancelled: { value: boolean },
): void {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    if (cancelled.value) return;
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;

    const outW = 384;
    const outH = 512;
    const canvas = document.createElement('canvas');
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Warm cream base paper
    ctx.fillStyle = '#EFE6D7';
    ctx.fillRect(0, 0, outW, outH);

    // Sample the slightly tilted clipboard paper quad cleanly via bilinear scanline strips
    const tl = { x: iw * 0.258, y: ih * 0.045 };
    const tr = { x: iw * 0.680, y: ih * 0.095 };
    const br = { x: iw * 0.602, y: ih * 0.992 };
    const bl = { x: iw * 0.128, y: ih * 0.955 };

    // Fast strip warp (vertical slices along rows) for crisp deskewed printed sheet
    const tmpCanvas = document.createElement('canvas');
    tmpCanvas.width = iw;
    tmpCanvas.height = ih;
    const tctx = tmpCanvas.getContext('2d');
    if (!tctx) return;
    tctx.drawImage(img, 0, 0);
    const src = tctx.getImageData(0, 0, iw, ih).data;
    const dstImg = ctx.createImageData(outW, outH);
    const dst = dstImg.data;

    for (let y = 0; y < outH; y++) {
      const v = y / (outH - 1);
      const lx = tl.x + (bl.x - tl.x) * v;
      const ly = tl.y + (bl.y - tl.y) * v;
      const rx = tr.x + (br.x - tr.x) * v;
      const ry = tr.y + (br.y - tr.y) * v;
      for (let x = 0; x < outW; x++) {
        const u = x / (outW - 1);
        const sx = Math.min(iw - 1, Math.max(0, Math.round(lx + (rx - lx) * u)));
        const sy = Math.min(ih - 1, Math.max(0, Math.round(ly + (ry - ly) * u)));
        const si = (sy * iw + sx) * 4;
        const di = (y * outW + x) * 4;
        dst[di] = src[si];
        dst[di + 1] = src[si + 1];
        dst[di + 2] = src[si + 2];
        dst[di + 3] = 255;
      }
    }
    ctx.putImageData(dstImg, 0, 0);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    onReady(tex);
  };
  img.src = '/portfolio/branding/brewva-menu.webp';
}

function loadSimpleTexture(
  url: string,
  onReady: (tex: THREE.Texture) => void,
  cancelled: { value: boolean },
  feather = 0,
): void {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    if (cancelled.value) return;
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(img, 0, 0);

    if (feather > 0) {
      const sw = canvas.width;
      const sh = canvas.height;
      const d = ctx.getImageData(0, 0, sw, sh);
      const fx = Math.max(1, sw * feather);
      const fy = Math.max(1, sh * feather);
      for (let y = 0; y < sh; y++) {
        const vy = Math.min(1, Math.min(y, sh - 1 - y) / fy);
        for (let x = 0; x < sw; x++) {
          const vx = Math.min(1, Math.min(x, sw - 1 - x) / fx);
          const idx = (y * sw + x) * 4;
          d.data[idx + 3] = Math.round(
            d.data[idx + 3] * Math.sin(vx * Math.PI * 0.5) * Math.sin(vy * Math.PI * 0.5),
          );
        }
      }
      ctx.putImageData(d, 0, 0);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    onReady(tex);
  };
  img.src = url;
}

function createSwatchChipTexture(
  name: string,
  hex: string,
  textDark: boolean,
): THREE.CanvasTexture {
  const w = 256;
  const h = 320;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Matte card footer
  ctx.fillStyle = '#141418';
  ctx.fillRect(0, 0, w, h);

  // Exact sampled color chip area
  ctx.fillStyle = hex;
  ctx.fillRect(14, 14, w - 28, h - 102);

  // Subtle inner frame on bright swatches so Off White stays crisp
  if (textDark) {
    ctx.strokeStyle = 'rgba(0,0,0,0.12)';
    ctx.lineWidth = 2;
    ctx.strokeRect(14, 14, w - 28, h - 102);
  }

  // Exact Hex + Swatch Name
  ctx.fillStyle = '#F8E3C7';
  ctx.font = '700 28px "Segoe UI", system-ui, monospace';
  ctx.fillText(hex, 18, h - 54);

  ctx.fillStyle = '#A1A1AA';
  ctx.font = '500 18px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(name, 18, h - 24);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createContactShadowTexture(size = 128): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const half = size / 2;
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0.0, 'rgba(0, 0, 0, 0.72)');
  grad.addColorStop(0.45, 'rgba(0, 0, 0, 0.36)');
  grad.addColorStop(0.78, 'rgba(0, 0, 0, 0.11)');
  grad.addColorStop(1.0, 'rgba(0, 0, 0, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createTissueGeometry(): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(0.46, 0.34, 18, 14);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const wave =
      Math.sin(x * 16 + z * 11) * 0.016 +
      Math.cos(x * 24 - z * 19) * 0.01 +
      Math.exp(-(x * x + z * z) * 18) * 0.018;
    const edgeLift = (Math.abs(x) / 0.23) ** 2 * 0.04 + (Math.abs(z) / 0.17) ** 2 * 0.035;
    pos.setY(i, wave + edgeLift);
  }
  geo.computeVertexNormals();
  return geo;
}

// ---------------------------------------------------------------------------
// Interactive Floating Color Swatch Chip
// ---------------------------------------------------------------------------
function SwatchChip({
  name,
  hex,
  textDark,
  position,
  rotY,
  phase,
  isFocused,
  reducedMotion,
  sharedBrass,
}: {
  name: string;
  hex: string;
  textDark: boolean;
  position: [number, number, number];
  rotY: number;
  phase: number;
  isFocused: boolean;
  reducedMotion: boolean;
  sharedBrass: THREE.Material;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const copyTimeoutRef = useRef<number | null>(null);
  const setHoverLabel = useWorldStore((s) => s.setHoverLabel);

  const chipTex = useMemo(
    () => createSwatchChipTexture(name, hex, textDark),
    [name, hex, textDark],
  );
  const bodyGeo = useMemo(() => new RoundedBoxGeometry(0.24, 0.30, 0.022, 3, 0.008), []);

  useEffect(() => {
    return () => {
      chipTex.dispose();
      bodyGeo.dispose();
      if (copyTimeoutRef.current !== null) window.clearTimeout(copyTimeoutRef.current);
    };
  }, [chipTex, bodyGeo]);

  useFrame((state, rawDelta) => {
    const g = groupRef.current;
    if (!g) return;
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const floatY = reducedMotion ? 0 : Math.sin(t * 1.15 + phase) * 0.018;
    const targetY = position[1] + floatY + (hovered ? 0.045 : 0);
    g.position.y = THREE.MathUtils.damp(g.position.y, targetY, 7, delta);
    const targetS = hovered ? 1.09 : isFocused ? 1.0 : 0.94;
    g.scale.setScalar(THREE.MathUtils.damp(g.scale.x, targetS, 8, delta));
  });

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (useWorldStore.getState().audioEnabled) {
      sound.setEnabled(true);
      sound.playUiClick();
    }
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(hex).catch(() => {});
    }
    setHoverLabel(`Copied ${hex}`);
    if (groupRef.current && !reducedMotion) {
      gsap.fromTo(
        groupRef.current.rotation,
        { z: 0.08 },
        { z: 0, duration: 0.36, ease: 'elastic.out(1, 0.45)' },
      );
    }
    if (copyTimeoutRef.current !== null) window.clearTimeout(copyTimeoutRef.current);
    copyTimeoutRef.current = window.setTimeout(() => {
      setHoverLabel(null);
    }, 1800);
  };

  return (
    <group
      ref={groupRef}
      position={position}
      rotation={[-0.28, rotY, 0]}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        setHoverLabel(`${name} · ${hex} (click to copy)`);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        setHovered(false);
        setHoverLabel(null);
        document.body.style.cursor = '';
      }}
      onClick={handleClick}
    >
      <mesh geometry={bodyGeo} material={sharedBrass} castShadow />
      {/* Printed front face */}
      <mesh position={[0, 0, 0.0118]}>
        <planeGeometry args={[0.222, 0.282]} />
        <meshStandardMaterial map={chipTex} roughness={0.34} metalness={0.04} />
      </mesh>
      {/* Solid color back face */}
      <mesh position={[0, 0, -0.0118]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[0.222, 0.282]} />
        <meshStandardMaterial color={hex} roughness={0.42} />
      </mesh>
    </group>
  );
}

// ---------------------------------------------------------------------------
// Main Zone 5 Export: Brand Identity Table
// ---------------------------------------------------------------------------
export default function BrandZone() {
  const activeZone = useWorldStore((s) => s.activeZone);
  const reducedMotion = useWorldStore((s) => s.reducedMotion);
  const deviceTier = useWorldStore((s) => s.deviceTier);
  const isFocused = activeZone === 'brand';

  const sharedMats = useMemo(() => getWorldMaterials(), []);

  // Refs for the 5 staggered assembly deliverables + hinged sub-parts
  const cardsRef = useRef<THREE.Group>(null);
  const brochureRef = useRef<THREE.Group>(null);
  const brochureLeftWingRef = useRef<THREE.Group>(null);
  const brochureRightWingRef = useRef<THREE.Group>(null);
  const bagRef = useRef<THREE.Group>(null);
  const clipboardRef = useRef<THREE.Group>(null);
  const giftBoxRef = useRef<THREE.Group>(null);
  const giftLidRef = useRef<THREE.Group>(null);

  // Canvas & WebP textures
  const obsidianCardTex = useMemo(() => createBusinessCardTexture('obsidian'), []);
  const creamCardTex = useMemo(() => createBusinessCardTexture('cream'), []);
  const aoTex = useMemo(() => createContactShadowTexture(128), []);
  const [brewvaCoverTex, setBrewvaCoverTex] = useState<THREE.Texture | null>(null);
  const [brewvaBagTex, setBrewvaBagTex] = useState<THREE.Texture | null>(null);
  const [brewvaMenuTex, setBrewvaMenuTex] = useState<THREE.CanvasTexture | null>(null);

  useEffect(() => {
    const cancelled = { value: false };
    const loaded: THREE.Texture[] = [];

    loadSimpleTexture('/portfolio/branding/brewva-cover.webp', (tex) => {
      if (cancelled.value) return tex.dispose();
      loaded.push(tex);
      setBrewvaCoverTex(tex);
    }, cancelled);

    loadSimpleTexture('/textures/products/brewva-bag-label.webp', (tex) => {
      if (cancelled.value) return tex.dispose();
      loaded.push(tex);
      setBrewvaBagTex(tex);
    }, cancelled, 0.08);

    loadDeskewedMenuTexture((tex) => {
      if (cancelled.value) return tex.dispose();
      loaded.push(tex);
      setBrewvaMenuTex(tex);
    }, cancelled);

    return () => {
      cancelled.value = true;
      loaded.forEach((t) => t.dispose());
    };
  }, []);

  // Sculpted reusable geometries (disposed cleanly on unmount)
  const geos = useMemo(() => {
    const pad = new RoundedBoxGeometry(4.45, 0.032, 2.85, 3, 0.012);
    const tabletop = new RoundedBoxGeometry(TABLE_W, TABLE_T, TABLE_D, 4, 0.018);
    const legBeam = new RoundedBoxGeometry(0.068, 0.88, 0.068, 2, 0.008);
    const footPad = new THREE.CylinderGeometry(0.052, 0.056, 0.018, 20);
    const stretcher = new THREE.CylinderGeometry(0.022, 0.022, 3.12, 16);

    const card = new RoundedBoxGeometry(0.38, 0.0065, 0.222, 2, 0.002);
    const giftTissue = createTissueGeometry();

    // Twisted rope handles for Brewva kraft retail shopping bag
    const ropeCurveFront = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.085, 0.54, 0.088),
      new THREE.Vector3(-0.072, 0.68, 0.105),
      new THREE.Vector3(0.0, 0.725, 0.112),
      new THREE.Vector3(0.072, 0.68, 0.105),
      new THREE.Vector3(0.085, 0.54, 0.088),
    ]);
    const ropeCurveBack = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.085, 0.54, -0.088),
      new THREE.Vector3(-0.072, 0.68, -0.105),
      new THREE.Vector3(0.0, 0.725, -0.112),
      new THREE.Vector3(0.072, 0.68, -0.105),
      new THREE.Vector3(0.085, 0.54, -0.088),
    ]);
    const ropeFront = new THREE.TubeGeometry(ropeCurveFront, 24, 0.0095, 8, false);
    const ropeBack = new THREE.TubeGeometry(ropeCurveBack, 24, 0.0095, 8, false);

    // Metallic clipboard sprung wire lever
    const clipWireCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.072, 0.022, -0.012),
      new THREE.Vector3(-0.072, 0.056, -0.032),
      new THREE.Vector3(0.0, 0.068, -0.042),
      new THREE.Vector3(0.072, 0.056, -0.032),
      new THREE.Vector3(0.072, 0.022, -0.012),
    ]);
    const clipWire = new THREE.TubeGeometry(clipWireCurve, 22, 0.0045, 8, false);

    const clipboardBoard = new RoundedBoxGeometry(0.46, 0.022, 0.62, 3, 0.006);
    const brassEasel = new RoundedBoxGeometry(0.18, 0.065, 0.08, 2, 0.008);
    const pendantHousing = new RoundedBoxGeometry(2.65, 0.052, 0.14, 3, 0.012);

    return {
      pad,
      tabletop,
      legBeam,
      footPad,
      stretcher,
      card,
      giftTissue,
      ropeFront,
      ropeBack,
      clipWire,
      clipboardBoard,
      brassEasel,
      pendantHousing,
    };
  }, []);

  // Local materials for brand deliverables
  const localMats = useMemo(() => {
    const slateTop = new THREE.MeshStandardMaterial({
      color: '#232329',
      roughness: 0.42,
      metalness: 0.18,
    });
    const crimsonFoil = new THREE.MeshStandardMaterial({
      color: '#c81626',
      metalness: 0.78,
      roughness: 0.24,
      emissive: '#7F1D1D',
      emissiveIntensity: 0.28,
    });
    const crimsonTissue = new THREE.MeshPhysicalMaterial({
      color: '#9e1220',
      roughness: 0.84,
      metalness: 0.0,
      sheen: 0.45,
      sheenRoughness: 0.65,
      side: THREE.DoubleSide,
    });
    const kraftRope = new THREE.MeshStandardMaterial({
      color: '#7a5d42',
      roughness: 0.92,
      metalness: 0.0,
    });
    const matteObsidianBox = new THREE.MeshStandardMaterial({
      color: '#2c2c34',
      roughness: 0.56,
      metalness: 0.12,
    });
    const brochureCream = new THREE.MeshStandardMaterial({
      color: '#F0E1D0',
      roughness: 0.85,
      metalness: 0.0,
    });
    const brochureOlive = new THREE.MeshStandardMaterial({
      color: '#7F8864',
      roughness: 0.82,
      metalness: 0.0,
    });
    const brochureBrown = new THREE.MeshStandardMaterial({
      color: '#492F2A',
      roughness: 0.82,
      metalness: 0.0,
    });
    return {
      slateTop,
      crimsonFoil,
      crimsonTissue,
      kraftRope,
      matteObsidianBox,
      brochureCream,
      brochureOlive,
      brochureBrown,
    };
  }, []);

  useEffect(() => {
    return () => {
      obsidianCardTex.dispose();
      creamCardTex.dispose();
      aoTex.dispose();
      Object.values(geos).forEach((g) => g.dispose());
      Object.values(localMats).forEach((m) => m.dispose());
    };
  }, [obsidianCardTex, creamCardTex, aoTex, geos, localMats]);

  // GSAP Staggered Spring Assembly on activeZone === 'brand'
  useEffect(() => {
    const items = [
      {
        ref: cardsRef.current,
        rest: { y: TABLE_TOP_Y, rx: 0, rz: 0 },
        lift: { y: TABLE_TOP_Y + 0.36, rx: 0.14, rz: -0.09 },
      },
      {
        ref: brochureRef.current,
        rest: { y: TABLE_TOP_Y, rx: 0, rz: 0 },
        lift: { y: TABLE_TOP_Y + 0.44, rx: -0.1, rz: 0.08 },
      },
      {
        ref: bagRef.current,
        rest: { y: TABLE_TOP_Y, rx: 0, rz: 0 },
        lift: { y: TABLE_TOP_Y + 0.52, rx: 0.08, rz: -0.07 },
      },
      {
        ref: clipboardRef.current,
        rest: { y: TABLE_TOP_Y, rx: 0, rz: 0 },
        lift: { y: TABLE_TOP_Y + 0.40, rx: -0.12, rz: -0.06 },
      },
      {
        ref: giftBoxRef.current,
        rest: { y: TABLE_TOP_Y, rx: 0, rz: 0 },
        lift: { y: TABLE_TOP_Y + 0.38, rx: 0.09, rz: 0.08 },
      },
    ];

    const openAngle = Math.PI - THREE.MathUtils.degToRad(118); // crisp 118° showcase unfold (~62°)
    const dur = reducedMotion ? 0.01 : isFocused ? 0.78 : 0.55;

    items.forEach((item, idx) => {
      if (!item.ref) return;
      gsap.killTweensOf(item.ref.position);
      gsap.killTweensOf(item.ref.rotation);
      const target = isFocused ? item.rest : item.lift;
      const delay = reducedMotion ? 0 : isFocused ? idx * 0.09 : 0;

      gsap.to(item.ref.position, {
        y: target.y,
        duration: dur,
        delay,
        ease: isFocused ? 'back.out(1.25)' : 'power2.out',
      });
      gsap.to(item.ref.rotation, {
        x: target.rx,
        z: target.rz,
        duration: dur,
        delay,
        ease: isFocused ? 'back.out(1.15)' : 'power2.out',
      });
    });

    // Unfold Tri-Fold Brochure wings smoothly from closed (0°) to 118° open showcase
    if (brochureLeftWingRef.current && brochureRightWingRef.current) {
      gsap.killTweensOf(brochureLeftWingRef.current.rotation);
      gsap.killTweensOf(brochureRightWingRef.current.rotation);
      gsap.to(brochureLeftWingRef.current.rotation, {
        y: isFocused ? openAngle : 0.06,
        duration: reducedMotion ? 0.01 : 0.88,
        delay: reducedMotion ? 0 : isFocused ? 0.24 : 0,
        ease: 'power3.out',
      });
      gsap.to(brochureRightWingRef.current.rotation, {
        y: isFocused ? -openAngle : -0.06,
        duration: reducedMotion ? 0.01 : 0.88,
        delay: reducedMotion ? 0 : isFocused ? 0.24 : 0,
        ease: 'power3.out',
      });
    }

    // Rigid Gift Box detached angled lid seats beside base on entry / floats gently above when away
    if (giftLidRef.current) {
      gsap.killTweensOf(giftLidRef.current.position);
      gsap.killTweensOf(giftLidRef.current.rotation);
      gsap.to(giftLidRef.current.position, {
        x: isFocused ? 0.02 : 0.0,
        y: isFocused ? 0.048 : 0.30,
        z: isFocused ? 0.45 : 0.0,
        duration: reducedMotion ? 0.01 : 0.92,
        delay: reducedMotion ? 0 : isFocused ? 0.42 : 0,
        ease: isFocused ? 'back.out(1.2)' : 'power2.out',
      });
      gsap.to(giftLidRef.current.rotation, {
        x: isFocused ? 0.08 : -0.08,
        y: isFocused ? 0.22 : 0.12,
        z: isFocused ? -0.04 : 0.05,
        duration: reducedMotion ? 0.01 : 0.92,
        delay: reducedMotion ? 0 : isFocused ? 0.42 : 0,
        ease: 'power3.out',
      });
    }
  }, [isFocused, reducedMotion]);

  return (
    <group name="zone-brand-identity-table">
      {/* Overhead linear pendant illumination onto flat-lay */}
      {deviceTier !== 'low' && (
        <spotLight
          position={[0, 4.4, 1.1]}
          angle={0.72}
          penumbra={0.85}
          intensity={isFocused ? 20 : 11}
          distance={10}
          decay={1.8}
          color="#F8E3C7"
        />
      )}
      <pointLight
        position={[0, PENDANT_Y - 0.18, 0]}
        intensity={isFocused ? 3.2 : 1.7}
        distance={7}
        decay={2}
        color="#F8E3C7"
      />

      {/* Soft floor contact-shadow AO disk underneath table footprint pad */}
      <mesh position={[0, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
        <planeGeometry args={[5.4, 3.65]} />
        <meshBasicMaterial map={aoTex} transparent opacity={0.72} depthWrite={false} />
      </mesh>

      {/* Low Architectural Studio Footprint Pad */}
      <mesh
        geometry={geos.pad}
        material={sharedMats.carbonPlinth}
        position={[0, 0.016, 0]}
        receiveShadow
      />

      {/* Architectural Presentation Table (topY = 0.86 m) */}
      <group name="brand-presentation-table">
        {/* Matte obsidian slate tabletop */}
        <mesh
          geometry={geos.tabletop}
          material={localMats.slateTop}
          position={[0, TABLE_TOP_Y - TABLE_T / 2, 0]}
          castShadow
          receiveShadow
        />

        {/* Beveled Brushed Brass Edge Trim */}
        {[
          { p: [0, TABLE_TOP_Y - TABLE_T / 2, TABLE_D / 2 + 0.006] as [number, number, number], s: [TABLE_W + 0.016, 0.016, 0.014] as [number, number, number] },
          { p: [0, TABLE_TOP_Y - TABLE_T / 2, -TABLE_D / 2 - 0.006] as [number, number, number], s: [TABLE_W + 0.016, 0.016, 0.014] as [number, number, number] },
          { p: [TABLE_W / 2 + 0.006, TABLE_TOP_Y - TABLE_T / 2, 0] as [number, number, number], s: [0.014, 0.016, TABLE_D + 0.016] as [number, number, number] },
          { p: [-TABLE_W / 2 - 0.006, TABLE_TOP_Y - TABLE_T / 2, 0] as [number, number, number], s: [0.014, 0.016, TABLE_D + 0.016] as [number, number, number] },
        ].map((rail, i) => (
          <mesh key={i} position={rail.p} material={sharedMats.brushedBrass}>
            <boxGeometry args={rail.s} />
          </mesh>
        ))}

        {/* Sculpted Splayed Steel Trestle Legs */}
        {[-1.54, 1.54].map((sideX) => (
          <group key={sideX} position={[sideX, 0, 0]}>
            <mesh
              geometry={geos.legBeam}
              material={sharedMats.darkTitanium}
              position={[0, 0.415, 0.62]}
              rotation={[-0.22, 0, 0]}
              castShadow
            />
            <mesh
              geometry={geos.legBeam}
              material={sharedMats.darkTitanium}
              position={[0, 0.415, -0.62]}
              rotation={[0.22, 0, 0]}
              castShadow
            />
            {/* Brass leveling feet seated cleanly on floor pad top (y = 0.032) */}
            <mesh
              geometry={geos.footPad}
              material={sharedMats.brushedBrass}
              position={[0, 0.041, 0.72]}
            />
            <mesh
              geometry={geos.footPad}
              material={sharedMats.brushedBrass}
              position={[0, 0.041, -0.72]}
            />
            {/* Cross-brace */}
            <mesh
              position={[0, 0.34, 0]}
              rotation={[Math.PI / 2, 0, 0]}
              material={sharedMats.darkTitanium}
            >
              <cylinderGeometry args={[0.02, 0.02, 1.24, 14]} />
            </mesh>
          </group>
        ))}
        {/* Central brass stretcher rod */}
        <mesh
          geometry={geos.stretcher}
          material={sharedMats.brushedBrass}
          position={[0, 0.34, 0]}
          rotation={[0, 0, Math.PI / 2]}
        />
        {/* Soft radial contact-shadow AO disks on tabletop under each deliverable */}
        <mesh position={[-1.32, TABLE_TOP_Y + 0.002, 0.44]} rotation={[-Math.PI / 2, 0, 0.28]} raycast={() => null}>
          <planeGeometry args={[0.72, 0.56]} />
          <meshBasicMaterial map={aoTex} transparent opacity={isFocused ? 0.54 : 0.16} depthWrite={false} />
        </mesh>
        <mesh position={[-0.56, TABLE_TOP_Y + 0.002, -0.24]} rotation={[-Math.PI / 2, 0, 0.18]} raycast={() => null}>
          <planeGeometry args={[1.05, 0.62]} />
          <meshBasicMaterial map={aoTex} transparent opacity={isFocused ? 0.48 : 0.14} depthWrite={false} />
        </mesh>
        <mesh position={[0.34, TABLE_TOP_Y + 0.002, -0.46]} rotation={[-Math.PI / 2, 0, -0.26]} raycast={() => null}>
          <planeGeometry args={[0.88, 0.58]} />
          <meshBasicMaterial map={aoTex} transparent opacity={isFocused ? 0.62 : 0.18} depthWrite={false} />
        </mesh>
        <mesh position={[0.42, TABLE_TOP_Y + 0.002, 0.44]} rotation={[-Math.PI / 2, 0, -0.18]} raycast={() => null}>
          <planeGeometry args={[0.86, 0.94]} />
          <meshBasicMaterial map={aoTex} transparent opacity={isFocused ? 0.56 : 0.16} depthWrite={false} />
        </mesh>
        <mesh position={[1.34, TABLE_TOP_Y + 0.002, -0.06]} rotation={[-Math.PI / 2, 0, -0.34]} raycast={() => null}>
          <planeGeometry args={[0.92, 0.76]} />
          <meshBasicMaterial map={aoTex} transparent opacity={isFocused ? 0.62 : 0.18} depthWrite={false} />
        </mesh>
        <mesh position={[1.51, TABLE_TOP_Y + 0.002, 0.36]} rotation={[-Math.PI / 2, 0, -0.12]} raycast={() => null}>
          <planeGeometry args={[0.84, 0.68]} />
          <meshBasicMaterial map={aoTex} transparent opacity={isFocused ? 0.48 : 0.08} depthWrite={false} />
        </mesh>
      </group>

      {/* Overhead Floating Linear Pendant Light Bar */}
      <group position={[0, PENDANT_Y, 0]} name="brand-linear-pendant">
        <mesh geometry={geos.pendantHousing} material={sharedMats.darkTitanium} />
        <mesh position={[-1.33, 0, 0]} material={sharedMats.brushedBrass}>
          <boxGeometry args={[0.03, 0.056, 0.146]} />
        </mesh>
        <mesh position={[1.33, 0, 0]} material={sharedMats.brushedBrass}>
          <boxGeometry args={[0.03, 0.056, 0.146]} />
        </mesh>
        {/* Warm cream LED diffuser strip */}
        <mesh position={[0, -0.028, 0]}>
          <boxGeometry args={[2.56, 0.012, 0.095]} />
          <meshStandardMaterial
            color="#F8E3C7"
            emissive="#F8E3C7"
            emissiveIntensity={isFocused ? 1.5 : 0.92}
            toneMapped={false}
          />
        </mesh>
        {/* Dual slim suspension wires */}
        {[-1.08, 1.08].map((wx) => (
          <mesh key={wx} position={[wx, 0.9, 0]} material={sharedMats.darkTitanium}>
            <cylinderGeometry args={[0.004, 0.004, 1.8, 8]} />
          </mesh>
        ))}
      </group>

      {/* 1. Stacked Business Cards (Crimson foil edges + RenderX monogram & renderx.vs@gmail.com) */}
      <group
        ref={cardsRef}
        position={[-1.32, TABLE_TOP_Y + 0.36, 0.44]}
        rotation={[0.14, 0.28, -0.09]}
        name="brand-business-cards"
      >
        {Array.from({ length: 12 }).map((_, i) => (
          <mesh
            key={i}
            geometry={geos.card}
            position={[i * 0.0018, 0.004 + i * 0.0072, -i * 0.0012]}
            rotation={[0, (i % 3 - 1) * 0.018, 0]}
            material={
              i === 11
                ? localMats.crimsonFoil
                : i % 2 === 0
                  ? localMats.brochureCream
                  : localMats.matteObsidianBox
            }
            castShadow
            receiveShadow
          />
        ))}
        {/* Top Obsidian Card with crisp RenderX Monogram + renderx.vs@gmail.com */}
        <mesh position={[0.02, 0.091, -0.012]} rotation={[-Math.PI / 2, 0, 0.04]}>
          <planeGeometry args={[0.368, 0.212]} />
          <meshStandardMaterial map={obsidianCardTex} roughness={0.44} metalness={0.08} />
        </mesh>
        {/* Companion fanned Cream Card beside stack */}
        <group position={[0.26, 0.008, 0.14]} rotation={[0, -0.22, 0]}>
          <mesh geometry={geos.card} material={localMats.crimsonFoil} castShadow receiveShadow />
          <mesh position={[0, 0.0042, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.368, 0.212]} />
            <meshStandardMaterial map={creamCardTex} roughness={0.62} />
          </mesh>
        </group>
      </group>

      {/* 2. Tri-Fold Brochure (3 hinged panels unfolding to 118° showcase angle) */}
      <group
        ref={brochureRef}
        position={[-0.56, TABLE_TOP_Y + 0.44, -0.24]}
        rotation={[-0.1, 0.18, 0.08]}
        name="brand-trifold-brochure"
      >
        <group position={[0, 0.21, 0]} rotation={[-0.22, 0, 0]}>
          {/* Center Panel displaying brewva-cover.webp */}
          <mesh material={localMats.brochureCream} castShadow receiveShadow>
            <boxGeometry args={[0.36, 0.42, 0.010]} />
          </mesh>
          {brewvaCoverTex && (
            <mesh position={[0, 0, 0.006]}>
              <planeGeometry args={[0.348, 0.22]} />
              <meshStandardMaterial map={brewvaCoverTex} roughness={0.74} />
            </mesh>
          )}
          {/* Top olive & bottom coffee brand accents */}
          <mesh position={[0, 0.16, 0.006]} material={localMats.brochureOlive}>
            <planeGeometry args={[0.348, 0.06]} />
          </mesh>
          <mesh position={[0, -0.16, 0.006]} material={localMats.brochureBrown}>
            <planeGeometry args={[0.348, 0.06]} />
          </mesh>

          {/* Left Hinged Wing */}
          <group ref={brochureLeftWingRef} position={[-0.18, 0, 0]}>
            <mesh position={[-0.17, 0, 0]} material={localMats.brochureOlive} castShadow>
              <boxGeometry args={[0.34, 0.42, 0.009]} />
            </mesh>
            <mesh position={[-0.17, 0, 0.0055]} material={localMats.brochureCream}>
              <planeGeometry args={[0.29, 0.36]} />
            </mesh>
          </group>

          {/* Right Hinged Wing */}
          <group ref={brochureRightWingRef} position={[0.18, 0, 0]}>
            <mesh position={[0.17, 0, 0]} material={localMats.brochureBrown} castShadow>
              <boxGeometry args={[0.34, 0.42, 0.009]} />
            </mesh>
            <mesh position={[0.17, 0, 0.0055]} material={localMats.brochureCream}>
              <planeGeometry args={[0.29, 0.36]} />
            </mesh>
          </group>
        </group>
      </group>

      {/* 3. Brewva Kraft Retail Bag (twisted rope handles TubeGeometry + bag label) */}
      <group
        ref={bagRef}
        position={[0.34, TABLE_TOP_Y + 0.52, -0.46]}
        rotation={[0.08, -0.26, -0.07]}
        name="brand-brewva-kraft-bag"
      >
        {/* Main folded kraft bag body */}
        <mesh position={[0, 0.28, 0]} material={sharedMats.kraftPaper} castShadow receiveShadow>
          <boxGeometry args={[0.44, 0.56, 0.19]} />
        </mesh>
        {/* Top folded double-thick rim collar */}
        <mesh position={[0, 0.545, 0]} material={sharedMats.kraftPaper}>
          <boxGeometry args={[0.452, 0.042, 0.202]} />
        </mesh>
        {/* Side gusset shadow crease strips */}
        {[-0.222, 0.222].map((gx) => (
          <mesh key={gx} position={[gx, 0.28, 0]} material={localMats.kraftRope}>
            <boxGeometry args={[0.006, 0.54, 0.008]} />
          </mesh>
        ))}
        {/* Front Brewva Label */}
        {brewvaBagTex && (
          <mesh position={[0, 0.275, 0.097]}>
            <planeGeometry args={[0.34, 0.417]} />
            <meshStandardMaterial
              map={brewvaBagTex}
              roughness={0.86}
              transparent
              alphaTest={0.02}
            />
          </mesh>
        )}
        {/* Brass Handle Eyelets */}
        {[-0.085, 0.085].map((hx) => (
          <group key={hx}>
            <mesh position={[hx, 0.54, 0.098]} rotation={[Math.PI / 2, 0, 0]} material={sharedMats.brushedBrass}>
              <torusGeometry args={[0.012, 0.0035, 8, 16]} />
            </mesh>
            <mesh position={[hx, 0.54, -0.098]} rotation={[Math.PI / 2, 0, 0]} material={sharedMats.brushedBrass}>
              <torusGeometry args={[0.012, 0.0035, 8, 16]} />
            </mesh>
          </group>
        ))}
        {/* Twisted Rope Handles */}
        <mesh geometry={geos.ropeFront} material={localMats.kraftRope} castShadow />
        <mesh geometry={geos.ropeBack} material={localMats.kraftRope} castShadow />
      </group>

      {/* 4. Clipboard Café Menu (walnut board, sprung wire clip, deskewed brewva-menu.webp) */}
      <group
        ref={clipboardRef}
        position={[0.42, TABLE_TOP_Y + 0.40, 0.44]}
        rotation={[-0.12, -0.18, -0.06]}
        name="brand-clipboard-menu"
      >
        {/* Subtle brass display easel block propping menu cleanly toward camera */}
        <mesh geometry={geos.brassEasel} material={sharedMats.brushedBrass} position={[0, 0.032, -0.18]} />

        {/* Slightly angled walnut clipboard */}
        <group position={[0, 0.082, 0.02]} rotation={[0.24, 0, 0]}>
          <mesh geometry={geos.clipboardBoard} material={sharedMats.walnutTimber} castShadow receiveShadow />
          {/* Clean deskewed printed Brewva menu sheet */}
          {brewvaMenuTex && (
            <mesh position={[0, 0.013, 0.02]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[0.388, 0.517]} />
              <meshStandardMaterial map={brewvaMenuTex} roughness={0.82} />
            </mesh>
          )}
          {/* Metallic Clip Clasp Base + Sprung Wire Lever */}
          <mesh position={[0, 0.022, -0.255]} material={sharedMats.specularChrome} castShadow>
            <boxGeometry args={[0.175, 0.018, 0.062]} />
          </mesh>
          <mesh
            geometry={geos.clipWire}
            material={sharedMats.specularChrome}
            position={[0, 0.015, -0.255]}
          />
        </group>
      </group>

      {/* 5. Lid-Off Rigid Gift Box (hollow matte obsidian base + crimson tissue + detached angled lid) */}
      <group
        ref={giftBoxRef}
        position={[1.34, TABLE_TOP_Y + 0.38, -0.06]}
        rotation={[0.09, -0.34, 0.08]}
        name="brand-rigid-gift-box"
      >
        {/* Hollow Base Box (floor + 4 walls so interior reads cleanly) */}
        <mesh position={[0, 0.012, 0]} material={localMats.matteObsidianBox} castShadow receiveShadow>
          <boxGeometry args={[0.56, 0.024, 0.42]} />
        </mesh>
        <mesh position={[0, 0.095, 0.198]} material={localMats.matteObsidianBox} castShadow>
          <boxGeometry args={[0.56, 0.165, 0.024]} />
        </mesh>
        <mesh position={[0, 0.095, -0.198]} material={localMats.matteObsidianBox} castShadow>
          <boxGeometry args={[0.56, 0.165, 0.024]} />
        </mesh>
        <mesh position={[-0.268, 0.095, 0]} material={localMats.matteObsidianBox} castShadow>
          <boxGeometry args={[0.024, 0.165, 0.372]} />
        </mesh>
        <mesh position={[0.268, 0.095, 0]} material={localMats.matteObsidianBox} castShadow>
          <boxGeometry args={[0.024, 0.165, 0.372]} />
        </mesh>
        {/* Brushed brass interior hairline lip + corner edge hairlines for crisp tabletop separation */}
        <mesh position={[0, 0.178, 0.198]} material={sharedMats.brushedBrass}>
          <boxGeometry args={[0.564, 0.005, 0.026]} />
        </mesh>
        <mesh position={[0, 0.178, -0.198]} material={sharedMats.brushedBrass}>
          <boxGeometry args={[0.564, 0.005, 0.026]} />
        </mesh>
        <mesh position={[-0.268, 0.178, 0]} material={sharedMats.brushedBrass}>
          <boxGeometry args={[0.026, 0.005, 0.422]} />
        </mesh>
        <mesh position={[0.268, 0.178, 0]} material={sharedMats.brushedBrass}>
          <boxGeometry args={[0.026, 0.005, 0.422]} />
        </mesh>
        {([
          [-0.281, 0.211],
          [0.281, 0.211],
          [-0.281, -0.211],
          [0.281, -0.211],
        ] as [number, number][]).map(([cx, cz], i) => (
          <mesh key={i} position={[cx, 0.09, cz]} material={sharedMats.brushedBrass}>
            <boxGeometry args={[0.008, 0.178, 0.008]} />
          </mesh>
        ))}
        {/* Warm Crimson Tissue Paper Lining folded inside */}
        <mesh
          geometry={geos.giftTissue}
          material={localMats.crimsonTissue}
          position={[0, 0.115, 0]}
        />
        {/* Subtle cream insert card peeking from tissue */}
        <mesh position={[0.02, 0.145, -0.02]} rotation={[-Math.PI / 2 + 0.16, 0.12, 0]}>
          <planeGeometry args={[0.28, 0.16]} />
          <meshStandardMaterial map={creamCardTex} roughness={0.62} />
        </mesh>

        {/* Detached Angled Lid (animates from floating down beside the base on entry!) */}
        <group ref={giftLidRef} position={[0, 0.30, 0]} rotation={[-0.08, 0.12, 0.05]}>
          <mesh position={[0, 0.036, 0]} material={localMats.matteObsidianBox} castShadow receiveShadow>
            <boxGeometry args={[0.585, 0.020, 0.445]} />
          </mesh>
          <mesh position={[0, 0.012, 0.212]} material={localMats.matteObsidianBox} castShadow>
            <boxGeometry args={[0.585, 0.058, 0.020]} />
          </mesh>
          <mesh position={[0, 0.012, -0.212]} material={localMats.matteObsidianBox} castShadow>
            <boxGeometry args={[0.585, 0.058, 0.020]} />
          </mesh>
          <mesh position={[-0.282, 0.012, 0]} material={localMats.matteObsidianBox} castShadow>
            <boxGeometry args={[0.020, 0.058, 0.405]} />
          </mesh>
          <mesh position={[0.282, 0.012, 0]} material={localMats.matteObsidianBox} castShadow>
            <boxGeometry args={[0.020, 0.058, 0.405]} />
          </mesh>
          {/* Thin brass accent hairline around lid crown & perimeter edges */}
          <mesh position={[0, 0.047, 0]} material={sharedMats.brushedBrass}>
            <boxGeometry args={[0.48, 0.004, 0.018]} />
          </mesh>
          <mesh position={[0, 0.0465, 0.223]} material={sharedMats.brushedBrass}>
            <boxGeometry args={[0.59, 0.005, 0.008]} />
          </mesh>
          <mesh position={[0, 0.0465, -0.223]} material={sharedMats.brushedBrass}>
            <boxGeometry args={[0.59, 0.005, 0.008]} />
          </mesh>
          <mesh position={[-0.293, 0.0465, 0]} material={sharedMats.brushedBrass}>
            <boxGeometry args={[0.008, 0.005, 0.45]} />
          </mesh>
          <mesh position={[0.293, 0.0465, 0]} material={sharedMats.brushedBrass}>
            <boxGeometry args={[0.008, 0.005, 0.45]} />
          </mesh>
          <mesh position={[0, 0.047, 0]} material={localMats.crimsonFoil}>
            <boxGeometry args={[0.08, 0.005, 0.04]} />
          </mesh>
        </group>
      </group>

      {/* 4 Physical Floating Brewva Palette Swatch Chips (Exact Hex: #F0E1D0, #492F2A, #7F8864, #FEFEFD) */}
      <group name="brand-brewva-swatch-chips">
        {BREWVA_SWATCHES.map((swatch, idx) => {
          const x = -1.52 + idx * 0.36;
          const z = -0.82 + Math.sin(idx * 0.9) * 0.06;
          const rotY = (1.5 - idx) * 0.14;
          return (
            <SwatchChip
              key={swatch.hex}
              name={swatch.name}
              hex={swatch.hex}
              textDark={swatch.textDark}
              position={[x, TABLE_TOP_Y + 0.56, z]}
              rotY={rotY}
              phase={idx * 1.15}
              isFocused={isFocused}
              reducedMotion={reducedMotion}
              sharedBrass={sharedMats.brushedBrass}
            />
          );
        })}
      </group>
    </group>
  );
}
