'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { ThreeEvent, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { getWorldMaterials } from '../materials';
import { PODCAST_DATA } from '@/data/renderx';
import { useWorldStore } from '@/store/useWorldStore';
import { sound } from '@/lib/sound';

// ---------------------------------------------------------------------------
// Stage Constants (local origin (0, 0, 0), resting on y = 0, facing +Z)
// ---------------------------------------------------------------------------
const STAGE_W = 5.0;
const STAGE_D = 3.4;
const STAGE_H = 0.14;
const TABLE_TOP_Y = 0.58; // above stage riser

// ---------------------------------------------------------------------------
// Procedural Texture Helpers
// ---------------------------------------------------------------------------
function makeMicGrilleTextures(): { bump: THREE.CanvasTexture; roughness: THREE.CanvasTexture } {
  const size = 256;
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext('2d')!;
  bctx.fillStyle = '#383838';
  bctx.fillRect(0, 0, size, size);

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rctx = roughCanvas.getContext('2d')!;
  rctx.fillStyle = '#c8c8c8';
  rctx.fillRect(0, 0, size, size);

  // Woven metallic diamond crosshatch mesh
  const step = 12;
  for (let y = 0; y < size; y += step) {
    for (let x = 0; x < size; x += step) {
      bctx.strokeStyle = '#d4d4d8';
      bctx.lineWidth = 2.6;
      bctx.beginPath();
      bctx.moveTo(x, y);
      bctx.lineTo(x + step, y + step);
      bctx.moveTo(x + step, y);
      bctx.lineTo(x, y + step);
      bctx.stroke();

      rctx.strokeStyle = '#555555';
      rctx.lineWidth = 2.6;
      rctx.beginPath();
      rctx.moveTo(x, y);
      rctx.lineTo(x + step, y + step);
      rctx.moveTo(x + step, y);
      rctx.lineTo(x, y + step);
      rctx.stroke();
    }
  }

  const bump = new THREE.CanvasTexture(bumpCanvas);
  bump.wrapS = bump.wrapT = THREE.RepeatWrapping;
  bump.repeat.set(3, 2);

  const roughness = new THREE.CanvasTexture(roughCanvas);
  roughness.wrapS = roughness.wrapT = THREE.RepeatWrapping;
  roughness.repeat.set(3, 2);
  return { bump, roughness };
}

function makeSoftboxFaceTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(size / 2, size / 2, 20, size / 2, size / 2, size * 0.52);
  grad.addColorStop(0, '#fff7eb');
  grad.addColorStop(0.6, '#f8e3c7');
  grad.addColorStop(1, '#d4af87');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle fabric honeycomb/grid lines
  ctx.strokeStyle = 'rgba(40, 28, 18, 0.22)';
  ctx.lineWidth = 6;
  const step = size / 6;
  for (let i = 1; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(i * step, 0);
    ctx.lineTo(i * step, size);
    ctx.moveTo(0, i * step);
    ctx.lineTo(size, i * step);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeEpisodeLabelTexture(channel: string, duration: string, index: string): THREE.CanvasTexture {
  const w = 512;
  const h = 112;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0e0e12';
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = '#e11d2e';
  ctx.fillRect(0, 0, w, 4);

  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f8e3c7';
  ctx.font = '600 18px "Inter", system-ui, sans-serif';
  ctx.fillText(`EP ${index} · PODCAST`, 24, 34);

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 28px "Inter", system-ui, sans-serif';
  ctx.fillText(channel, 24, 74);

  // Duration & external pill
  ctx.fillStyle = 'rgba(225, 29, 46, 0.92)';
  ctx.beginPath();
  ctx.roundRect(w - 134, h / 2 - 22, 110, 44, 22);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.font = '700 20px "Inter", system-ui, sans-serif';
  ctx.fillText(`${duration} ↗`, w - 79, h / 2 + 1);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function makeInsightsTabletTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 320;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0b0b0f';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(225, 29, 46, 0.65)';
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, w - 20, h - 20);

  // Eyebrow
  ctx.fillStyle = '#e11d2e';
  ctx.beginPath();
  ctx.arc(42, 52, 7, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#f8e3c7';
  ctx.font = '600 20px "Inter", system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('REPORTED SNAPSHOT', 60, 52);

  // Headline
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 44px "Inter", system-ui, sans-serif';
  ctx.fillText('Insights', 34, 112);

  // Minimal bar chart silhouette (purely decorative affordance — no invented numbers)
  const bars = [0.42, 0.68, 0.52, 0.85, 0.62, 0.94, 0.76];
  bars.forEach((bh, i) => {
    const bw = 42;
    const x = 36 + i * 64;
    const maxH = 88;
    const hPx = bh * maxH;
    ctx.fillStyle = i === 5 ? '#e11d2e' : 'rgba(248, 227, 199, 0.25)';
    ctx.beginPath();
    ctx.roundRect(x, 226 - hPx, bw, hPx, 6);
    ctx.fill();
  });

  // Footer CTA pill
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.beginPath();
  ctx.roundRect(34, 248, w - 68, 42, 21);
  ctx.fill();
  ctx.fillStyle = '#f8e3c7';
  ctx.textAlign = 'center';
  ctx.font = '600 20px "Inter", system-ui, sans-serif';
  ctx.fillText('OPEN INSIGHTS DRAWER  ↗', w / 2, 269);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function createCurvedStageBackdropGeo(
  width: number,
  height: number,
  radius: number,
  segments = 32,
): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  const halfAngle = Math.min(Math.PI * 0.42, width / (2 * radius));
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iy = 0; iy <= 1; iy++) {
    const y = (iy - 0.5) * height;
    for (let ix = 0; ix <= segments; ix++) {
      const u = ix / segments;
      const angle = (u - 0.5) * 2 * halfAngle;
      const x = radius * Math.sin(angle);
      const z = radius * (1 - Math.cos(angle));
      positions.push(x, y, z);
      uvs.push(u, iy);
    }
  }
  const row = segments + 1;
  for (let ix = 0; ix < segments; ix++) {
    const a = ix;
    const b = ix + 1;
    const c = row + ix;
    const d = row + ix + 1;
    indices.push(a, b, d, a, d, c);
  }
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function createCurvedChairShellGeo(): THREE.ExtrudeGeometry {
  const outerR = 0.43;
  const innerR = 0.395;
  const halfSpan = Math.PI * 0.46; // wraps back & side shoulders
  const shape = new THREE.Shape();
  // Arc centered around -Y in 2D shape space -> after rotating X by +PI/2 becomes -Z back shell!
  const start = -Math.PI / 2 - halfSpan;
  const end = -Math.PI / 2 + halfSpan;
  shape.absarc(0, 0, outerR, start, end, false);
  shape.absarc(0, 0, innerR, end, start, true);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.62,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.008,
    bevelSegments: 2,
    curveSegments: 24,
  });
  // Rotate so depth extrudes upward along +Y and back arc sits at -Z
  geo.rotateX(Math.PI / 2);
  geo.translate(0, 0.31, 0);
  return geo;
}

function createCeramicMugHandleGeo(): THREE.TubeGeometry {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.036, 0.068, 0),
    new THREE.Vector3(0.066, 0.066, 0),
    new THREE.Vector3(0.072, 0.042, 0),
    new THREE.Vector3(0.064, 0.02, 0),
    new THREE.Vector3(0.034, 0.018, 0),
  ]);
  return new THREE.TubeGeometry(curve, 16, 0.0065, 8, false);
}

function createCeramicMugGeo(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.032, 0.0),
    new THREE.Vector2(0.038, 0.012),
    new THREE.Vector2(0.041, 0.088),
    new THREE.Vector2(0.043, 0.094),
    new THREE.Vector2(0.038, 0.095),
    new THREE.Vector2(0.035, 0.084),
    new THREE.Vector2(0.031, 0.014),
    new THREE.Vector2(0.0, 0.014),
  ];
  return new THREE.LatheGeometry(pts, 28);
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

// ---------------------------------------------------------------------------
// PodcastZone Component
// ---------------------------------------------------------------------------
export function PodcastZone() {
  const mats = useMemo(() => getWorldMaterials(), []);
  const setInsightsOpen = useWorldStore((s) => s.setInsightsOpen);
  const setHoverLabel = useWorldStore((s) => s.setHoverLabel);
  const reducedMotion = useWorldStore((s) => s.reducedMotion);

  const [hoveredEp, setHoveredEp] = useState<string | null>(null);
  const [hoveredInsights, setHoveredInsights] = useState(false);

  const [backdropTex, setBackdropTex] = useState<THREE.Texture | null>(null);
  const [epTex0, setEpTex0] = useState<THREE.Texture | null>(null);
  const [epTex1, setEpTex1] = useState<THREE.Texture | null>(null);

  const epRef0 = useRef<THREE.Group>(null);
  const epRef1 = useRef<THREE.Group>(null);
  const tabletRef = useRef<THREE.Group>(null);

  // Load verified podcast photography with safe unmount disposal
  useEffect(() => {
    const loader = new THREE.TextureLoader();
    let cancelled = false;
    const loaded: THREE.Texture[] = [];

    const loadTex = (url: string, setter: (t: THREE.Texture) => void) => {
      loader.load(
        url,
        (tex) => {
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.anisotropy = 4;
          tex.needsUpdate = true;
          if (cancelled) {
            tex.dispose();
          } else {
            loaded.push(tex);
            setter(tex);
          }
        },
        undefined,
        () => {
          // Gracefully leave fallback matte screen on load error
        },
      );
    };

    loadTex(PODCAST_DATA.stageSpotlight.image, setBackdropTex);
    loadTex(PODCAST_DATA.episodes[0].thumbnail, setEpTex0);
    loadTex(PODCAST_DATA.episodes[1].thumbnail, setEpTex1);

    return () => {
      cancelled = true;
      loaded.forEach((t) => t.dispose());
    };
  }, []);

  // Build reusable procedural geometries, textures, and materials
  const assets = useMemo(() => {
    const stageGeo = new RoundedBoxGeometry(STAGE_W, STAGE_H, STAGE_D, 4, 0.025);
    const backdropOuterGeo = createCurvedStageBackdropGeo(3.9, 2.15, 7.2, 32);
    // Natural 4:3 inner photo surface (1400×1050 → 2.667 × 2.00 m uncropped inside 3.9 × 2.15 frame!)
    const backdropPhotoGeo = createCurvedStageBackdropGeo(2.667, 2.0, 7.16, 28);

    // Chair sculpted geometries
    const chairSeatGeo = new RoundedBoxGeometry(0.68, 0.13, 0.62, 4, 0.045);
    const chairBackGeo = new RoundedBoxGeometry(0.64, 0.56, 0.13, 4, 0.048);
    const chairArmGeo = new RoundedBoxGeometry(0.085, 0.085, 0.48, 3, 0.032);
    // Solid beveled curved dark walnut plywood outer shell (zero backface culling)
    const chairShellGeo = createCurvedChairShellGeo();

    // Table & mugs
    const tableTopGeo = new THREE.CylinderGeometry(0.52, 0.5, 0.048, 40);
    const mugGeo = createCeramicMugGeo();
    const mugHandleGeo = createCeramicMugHandleGeo();

    // Boom mic scissor arm tubes (left & right mirrored via group scale or position)
    const armCurveLeft = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.46, TABLE_TOP_Y + 0.02, -0.08),
      new THREE.Vector3(-0.62, TABLE_TOP_Y + 0.24, -0.05),
      new THREE.Vector3(-0.56, TABLE_TOP_Y + 0.44, 0.06),
      new THREE.Vector3(-0.36, TABLE_TOP_Y + 0.42, 0.12),
    ]);
    const armGeoLeft = new THREE.TubeGeometry(armCurveLeft, 24, 0.011, 10, false);
    const armCurveRight = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.46, TABLE_TOP_Y + 0.02, -0.08),
      new THREE.Vector3(0.62, TABLE_TOP_Y + 0.24, -0.05),
      new THREE.Vector3(0.56, TABLE_TOP_Y + 0.44, 0.06),
      new THREE.Vector3(0.36, TABLE_TOP_Y + 0.42, 0.12),
    ]);
    const armGeoRight = new THREE.TubeGeometry(armCurveRight, 24, 0.011, 10, false);

    // Materials
    const matteBlackCeramic = new THREE.MeshPhysicalMaterial({
      color: '#121215',
      roughness: 0.36,
      metalness: 0.05,
      clearcoat: 0.42,
      clearcoatRoughness: 0.26,
    });
    const coffeeMat = new THREE.MeshStandardMaterial({
      color: '#2a1810',
      roughness: 0.18,
      metalness: 0.0,
    });
    const acousticWingMat = new THREE.MeshStandardMaterial({
      color: '#100c0e',
      metalness: 0.0,
      roughness: 0.92,
    });
    const crimsonPilasterMat = new THREE.MeshStandardMaterial({
      color: '#e11d2e',
      emissive: '#e11d2e',
      emissiveIntensity: 0.72,
      metalness: 0.15,
      roughness: 0.35,
    });
    const warmWashMat = new THREE.MeshStandardMaterial({
      color: '#f8e3c7',
      emissive: '#f8e3c7',
      emissiveIntensity: 1.2,
      toneMapped: false,
    });

    const micGrilleTex = makeMicGrilleTextures();
    const micGrilleMat = new THREE.MeshStandardMaterial({
      color: '#9ca3af',
      metalness: 0.85,
      roughness: 0.45,
      roughnessMap: micGrilleTex.roughness,
      bumpMap: micGrilleTex.bump,
      bumpScale: 0.014,
    });

    const softboxTex = makeSoftboxFaceTexture();
    const softboxFaceMat = new THREE.MeshStandardMaterial({
      map: softboxTex,
      emissive: '#f8e3c7',
      emissiveMap: softboxTex,
      emissiveIntensity: 1.35,
      roughness: 0.65,
      toneMapped: false,
    });
    const softboxConeMat = new THREE.MeshStandardMaterial({
      color: '#16161a',
      roughness: 0.88,
      metalness: 0.0,
      side: THREE.DoubleSide,
    });

    const epFrameGeo = new RoundedBoxGeometry(1.18, 1.04, 0.055, 3, 0.018);
    const epLabel0Tex = makeEpisodeLabelTexture(
      PODCAST_DATA.episodes[0].channel,
      PODCAST_DATA.episodes[0].duration,
      PODCAST_DATA.episodes[0].index,
    );
    const epLabel1Tex = makeEpisodeLabelTexture(
      PODCAST_DATA.episodes[1].channel,
      PODCAST_DATA.episodes[1].duration,
      PODCAST_DATA.episodes[1].index,
    );
    const epLabel0Mat = new THREE.MeshStandardMaterial({
      map: epLabel0Tex,
      emissive: '#ffffff',
      emissiveMap: epLabel0Tex,
      emissiveIntensity: 0.35,
      roughness: 0.32,
    });
    const epLabel1Mat = new THREE.MeshStandardMaterial({
      map: epLabel1Tex,
      emissive: '#ffffff',
      emissiveMap: epLabel1Tex,
      emissiveIntensity: 0.35,
      roughness: 0.32,
    });

    const tabletGeo = new RoundedBoxGeometry(0.36, 0.24, 0.018, 3, 0.012);
    const tabletTex = makeInsightsTabletTexture();
    const tabletFaceMat = new THREE.MeshStandardMaterial({
      map: tabletTex,
      emissive: '#ffffff',
      emissiveMap: tabletTex,
      emissiveIntensity: 0.42,
      roughness: 0.22,
    });

    const chairLegMat = new THREE.MeshStandardMaterial({
      color: '#111114',
      metalness: 0.65,
      roughness: 0.32,
    });

    const backdropFrameBorderMat = new THREE.MeshStandardMaterial({
      color: '#19191f',
      metalness: 0.65,
      roughness: 0.32,
    });
    const aoTex = createContactShadowTexture(128);

    return {
      stageGeo,
      backdropOuterGeo,
      backdropPhotoGeo,
      chairSeatGeo,
      chairBackGeo,
      chairArmGeo,
      chairShellGeo,
      tableTopGeo,
      mugGeo,
      mugHandleGeo,
      armGeoLeft,
      armGeoRight,
      matteBlackCeramic,
      coffeeMat,
      acousticWingMat,
      crimsonPilasterMat,
      warmWashMat,
      micGrilleTex,
      micGrilleMat,
      softboxTex,
      softboxFaceMat,
      softboxConeMat,
      epFrameGeo,
      epLabel0Tex,
      epLabel1Tex,
      epLabel0Mat,
      epLabel1Mat,
      tabletGeo,
      tabletTex,
      tabletFaceMat,
      chairLegMat,
      backdropFrameBorderMat,
      aoTex,
    };
  }, []);

  // Pointer cursor handling
  useEffect(() => {
    if (hoveredEp || hoveredInsights) {
      document.body.style.cursor = 'pointer';
      return () => {
        document.body.style.cursor = 'auto';
      };
    }
  }, [hoveredEp, hoveredInsights]);

  // Dispose all procedural resources on unmount
  useEffect(() => {
    return () => {
      assets.stageGeo.dispose();
      assets.backdropOuterGeo.dispose();
      assets.backdropPhotoGeo.dispose();
      assets.chairSeatGeo.dispose();
      assets.chairBackGeo.dispose();
      assets.chairArmGeo.dispose();
      assets.chairShellGeo.dispose();
      assets.tableTopGeo.dispose();
      assets.mugGeo.dispose();
      assets.mugHandleGeo.dispose();
      assets.armGeoLeft.dispose();
      assets.armGeoRight.dispose();
      assets.matteBlackCeramic.dispose();
      assets.coffeeMat.dispose();
      assets.acousticWingMat.dispose();
      assets.crimsonPilasterMat.dispose();
      assets.warmWashMat.dispose();
      assets.micGrilleTex.bump.dispose();
      assets.micGrilleTex.roughness.dispose();
      assets.micGrilleMat.dispose();
      assets.softboxTex.dispose();
      assets.softboxFaceMat.dispose();
      assets.softboxConeMat.dispose();
      assets.epFrameGeo.dispose();
      assets.epLabel0Tex.dispose();
      assets.epLabel1Tex.dispose();
      assets.epLabel0Mat.dispose();
      assets.epLabel1Mat.dispose();
      assets.tabletGeo.dispose();
      assets.tabletTex.dispose();
      assets.tabletFaceMat.dispose();
      assets.chairLegMat.dispose();
      assets.backdropFrameBorderMat.dispose();
      assets.aoTex.dispose();
    };
  }, [assets]);

  // Subtle idle float & hover scale pulses on floating episode screens + Insights tablet
  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    if (epRef0.current) {
      const s = THREE.MathUtils.damp(epRef0.current.scale.x, hoveredEp === 'ep-0' ? 1.045 : 1.0, 8, dt);
      epRef0.current.scale.setScalar(s);
      epRef0.current.position.y = 2.05 + (reducedMotion ? 0 : Math.sin(t * 0.85) * 0.024);
    }
    if (epRef1.current) {
      const s = THREE.MathUtils.damp(epRef1.current.scale.x, hoveredEp === 'ep-1' ? 1.045 : 1.0, 8, dt);
      epRef1.current.scale.setScalar(s);
      epRef1.current.position.y = 2.05 + (reducedMotion ? 0 : Math.sin(t * 0.85 + 1.5) * 0.024);
    }
    assets.epLabel0Mat.emissiveIntensity = THREE.MathUtils.damp(
      assets.epLabel0Mat.emissiveIntensity,
      hoveredEp === 'ep-0' ? 0.72 : 0.34,
      8,
      dt,
    );
    assets.epLabel1Mat.emissiveIntensity = THREE.MathUtils.damp(
      assets.epLabel1Mat.emissiveIntensity,
      hoveredEp === 'ep-1' ? 0.72 : 0.34,
      8,
      dt,
    );

    if (tabletRef.current) {
      const ts = THREE.MathUtils.damp(tabletRef.current.scale.x, hoveredInsights ? 1.07 : 1.0, 9, dt);
      tabletRef.current.scale.setScalar(ts);
    }
    assets.tabletFaceMat.emissiveIntensity = THREE.MathUtils.damp(
      assets.tabletFaceMat.emissiveIntensity,
      hoveredInsights ? 0.82 : 0.44,
      8,
      dt,
    );
  });

  const handleOpenEpisode = (e: ThreeEvent<MouseEvent>, url: string) => {
    e.stopPropagation();
    sound.playUiClick();
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const renderLoungeChair = (key: string, posX: number, rotY: number) => {
    const legs: Array<{ x: number; z: number; rx: number; rz: number }> = [
      { x: -0.27, z: 0.24, rx: 0.14, rz: 0.12 },
      { x: 0.27, z: 0.24, rx: 0.14, rz: -0.12 },
      { x: -0.27, z: -0.24, rx: -0.16, rz: 0.12 },
      { x: 0.27, z: -0.24, rx: -0.16, rz: -0.12 },
    ];
    return (
      <group key={key} position={[posX, STAGE_H, 0.25]} rotation={[0, rotY, 0]}>
        {/* Soft contact-shadow AO pool under lounge chair */}
        <mesh position={[0, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
          <planeGeometry args={[1.18, 1.12]} />
          <meshBasicMaterial map={assets.aoTex} transparent opacity={0.62} depthWrite={false} />
        </mesh>
        {/* 4 Splayed Tapered Black Steel Legs + Warm Brass Foot Caps */}
        {legs.map((l, idx) => (
          <group key={idx} position={[l.x, 0.21, l.z]} rotation={[l.rx, 0, l.rz]}>
            <mesh material={assets.chairLegMat} castShadow>
              <cylinderGeometry args={[0.02, 0.013, 0.42, 14]} />
            </mesh>
            <mesh position={[0, -0.185, 0]} material={mats.brushedBrass}>
              <cylinderGeometry args={[0.015, 0.013, 0.06, 14]} />
            </mesh>
          </group>
        ))}

        {/* Under-seat structural crossframe */}
        <mesh position={[0, 0.37, 0]} material={assets.chairLegMat}>
          <boxGeometry args={[0.56, 0.036, 0.5]} />
        </mesh>

        {/* Solid beveled curved dark walnut plywood outer shell */}
        <mesh
          geometry={assets.chairShellGeo}
          material={mats.walnutTimber}
          position={[0, 0.68, -0.02]}
          castShadow
        />

        {/* Tufted matte-charcoal leather seat cushion */}
        <mesh
          geometry={assets.chairSeatGeo}
          material={mats.charcoalLeather}
          position={[0, 0.45, 0.02]}
          castShadow
          receiveShadow
        />
        {/* Tufted seat seam channels */}
        <mesh position={[-0.12, 0.517, 0.02]} material={assets.chairLegMat}>
          <boxGeometry args={[0.008, 0.006, 0.54]} />
        </mesh>
        <mesh position={[0.12, 0.517, 0.02]} material={assets.chairLegMat}>
          <boxGeometry args={[0.008, 0.006, 0.54]} />
        </mesh>

        {/* Tufted matte-charcoal leather backrest cushion */}
        <mesh
          geometry={assets.chairBackGeo}
          material={mats.charcoalLeather}
          position={[0, 0.78, -0.24]}
          rotation={[-0.16, 0, 0]}
          castShadow
        />
        {/* Tuft buttons across backrest */}
        {[-0.15, 0, 0.15].map((bx) => (
          <mesh key={bx} position={[bx, 0.8, -0.172]} material={assets.chairLegMat}>
            <sphereGeometry args={[0.012, 10, 10]} />
          </mesh>
        ))}

        {/* Upholstered Armrests */}
        <mesh
          geometry={assets.chairArmGeo}
          material={mats.charcoalLeather}
          position={[-0.36, 0.66, 0.04]}
          castShadow
        />
        <mesh
          geometry={assets.chairArmGeo}
          material={mats.charcoalLeather}
          position={[0.36, 0.66, 0.04]}
          castShadow
        />
        {/* Brass armrest stanchions */}
        <mesh position={[-0.36, 0.54, 0.18]} material={mats.brushedBrass}>
          <cylinderGeometry args={[0.011, 0.011, 0.22, 12]} />
        </mesh>
        <mesh position={[0.36, 0.54, 0.18]} material={mats.brushedBrass}>
          <cylinderGeometry args={[0.011, 0.011, 0.22, 12]} />
        </mesh>
      </group>
    );
  };

  const renderCondenserMic = (
    key: string,
    headPos: [number, number, number],
    aimRotY: number,
  ) => (
    <group key={key} position={headPos} rotation={[0.32, aimRotY, 0]}>
      {/* Ring shockmount outer & inner cradle */}
      <mesh material={mats.darkTitanium} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.044, 0.0045, 10, 28]} />
      </mesh>
      <mesh position={[0, -0.02, 0]} material={mats.anodizedCrimson} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.036, 0.003, 8, 24]} />
      </mesh>
      {/* Elastic suspension crossbands */}
      {[0, Math.PI / 2, Math.PI, Math.PI * 1.5].map((a) => (
        <mesh
          key={a}
          position={[Math.cos(a) * 0.034, -0.01, Math.sin(a) * 0.034]}
          rotation={[0, -a, 0.28]}
          material={assets.chairLegMat}
        >
          <cylinderGeometry args={[0.0018, 0.0018, 0.04, 6]} />
        </mesh>
      ))}
      {/* Cylindrical matte-black condenser mic body */}
      <mesh position={[0, -0.028, 0]} material={assets.matteBlackCeramic} castShadow>
        <cylinderGeometry args={[0.021, 0.019, 0.11, 22]} />
      </mesh>
      {/* Gold accent ring & woven metallic capsule mesh grille */}
      <mesh position={[0, 0.029, 0]} material={mats.brushedBrass}>
        <cylinderGeometry args={[0.0215, 0.0215, 0.01, 22]} />
      </mesh>
      <mesh position={[0, 0.056, 0]} material={assets.micGrilleMat}>
        <capsuleGeometry args={[0.022, 0.028, 12, 22]} />
      </mesh>
    </group>
  );

  return (
    <group name="zone-podcast">
      {/* Local warm studio sculpting lights (non-shadow-casting) */}
      <spotLight
        position={[-1.95, 2.35, 1.05]}
        color="#f8e3c7"
        intensity={22}
        distance={9}
        angle={0.8}
        penumbra={0.85}
        decay={1.8}
      />
      <spotLight
        position={[1.8, 2.8, 1.8]}
        color="#e11d2e"
        intensity={8}
        distance={8}
        angle={0.85}
        penumbra={0.95}
        decay={1.8}
      />
      {/* Warm studio front fill illuminating tufted leather chairs, walnut table & boom mics */}
      <pointLight
        position={[0.0, 1.95, 2.35]}
        color="#f8e3c7"
        intensity={7.2}
        distance={9}
        decay={2}
      />

      {/* Soft contact-shadow AO disk underneath stage plinth */}
      <mesh position={[0, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
        <planeGeometry args={[STAGE_W * 1.24, STAGE_D * 1.32]} />
        <meshBasicMaterial map={assets.aoTex} transparent opacity={0.78} depthWrite={false} />
      </mesh>

      {/* Beveled Carbon Stage Riser (5.0 × 3.4 × 0.14 m) */}
      <mesh
        geometry={assets.stageGeo}
        material={mats.carbonPlinth}
        position={[0, STAGE_H / 2, 0]}
        receiveShadow
        castShadow
      />
      {/* Warm brass hairline border inset along top edge */}
      <mesh position={[0, STAGE_H + 0.002, STAGE_D / 2 - 0.06]}>
        <boxGeometry args={[STAGE_W - 0.12, 0.006, 0.014]} />
        <primitive object={mats.brushedBrass} attach="material" />
      </mesh>
      <mesh position={[0, STAGE_H + 0.002, -STAGE_D / 2 + 0.06]}>
        <boxGeometry args={[STAGE_W - 0.12, 0.006, 0.014]} />
        <primitive object={mats.brushedBrass} attach="material" />
      </mesh>
      <mesh position={[-STAGE_W / 2 + 0.06, STAGE_H + 0.002, 0]}>
        <boxGeometry args={[0.014, 0.006, STAGE_D - 0.12]} />
        <primitive object={mats.brushedBrass} attach="material" />
      </mesh>
      <mesh position={[STAGE_W / 2 - 0.06, STAGE_H + 0.002, 0]}>
        <boxGeometry args={[0.014, 0.006, STAGE_D - 0.12]} />
        <primitive object={mats.brushedBrass} attach="material" />
      </mesh>
      {/* Subtle warm edge strip glow along stage front */}
      <mesh position={[0, STAGE_H * 0.42, STAGE_D / 2 + 0.004]}>
        <boxGeometry args={[STAGE_W - 0.35, 0.012, 0.008]} />
        <primitive object={assets.warmWashMat} attach="material" />
      </mesh>

      {/* Curved Live Stage Backdrop (3.9 × 2.15 m) with Uncropped SAMARTH / SAFALYA 2026 Setup */}
      <group position={[0, STAGE_H + 1.24, -1.06]}>
        {/* Structural support stanchions resting on stage */}
        <mesh position={[-1.45, -1.16, -0.02]} material={mats.darkTitanium}>
          <boxGeometry args={[0.14, 0.22, 0.14]} />
        </mesh>
        <mesh position={[1.45, -1.16, -0.02]} material={mats.darkTitanium}>
          <boxGeometry args={[0.14, 0.22, 0.14]} />
        </mesh>

        {/* Full curved acoustic backdrop housing */}
        <mesh
          geometry={assets.backdropOuterGeo}
          material={assets.acousticWingMat}
          position={[0, 0, -0.035]}
        />
        {/* Frame border top & bottom */}
        <mesh position={[0, 1.09, 0.02]} material={assets.backdropFrameBorderMat}>
          <boxGeometry args={[3.98, 0.06, 0.1]} />
        </mesh>
        <mesh position={[0, -1.09, 0.02]} material={assets.backdropFrameBorderMat}>
          <boxGeometry args={[3.98, 0.06, 0.1]} />
        </mesh>
        {/* Warm overhead light wash bar */}
        <mesh position={[0, 1.135, 0.09]} material={assets.warmWashMat}>
          <boxGeometry args={[3.4, 0.026, 0.035]} />
        </mesh>

        {/* Side crimson edge pilasters */}
        <mesh position={[-1.93, 0, 0.18]} material={assets.backdropFrameBorderMat}>
          <boxGeometry args={[0.1, 2.24, 0.12]} />
        </mesh>
        <mesh position={[-1.875, 0, 0.23]} material={assets.crimsonPilasterMat}>
          <boxGeometry args={[0.02, 2.08, 0.018]} />
        </mesh>
        <mesh position={[1.93, 0, 0.18]} material={assets.backdropFrameBorderMat}>
          <boxGeometry args={[0.1, 2.24, 0.12]} />
        </mesh>
        <mesh position={[1.875, 0, 0.23]} material={assets.crimsonPilasterMat}>
          <boxGeometry args={[0.02, 2.08, 0.018]} />
        </mesh>

        {/* Uncropped real 4:3 SAMARTH / SAFALYA 2026 / Books by Anil Swarup stage photograph */}
        <mesh geometry={assets.backdropPhotoGeo} position={[0, 0, -0.01]}>
          {backdropTex ? (
            <meshBasicMaterial key="backdrop-loaded" map={backdropTex} toneMapped={false} />
          ) : (
            <meshStandardMaterial key="backdrop-fallback" color="#181216" roughness={0.85} />
          )}
        </mesh>
      </group>

      {/* Two Sculpted Leather Lounge Chairs (±1.05, angled inward ±26°) */}
      {renderLoungeChair('chair-left', -1.05, 0.454)}
      {renderLoungeChair('chair-right', 1.05, -0.454)}

      {/* Low Round Studio Table + Ceramic Mugs + Insights Tablet */}
      <group name="studio-table" position={[0, STAGE_H, 0.35]}>
        {/* Soft contact-shadow AO pool under studio table */}
        <mesh position={[0, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
          <planeGeometry args={[1.28, 1.28]} />
          <meshBasicMaterial map={assets.aoTex} transparent opacity={0.6} depthWrite={false} />
        </mesh>
        {/* Pedestal shaft */}
        <mesh position={[0, TABLE_TOP_Y / 2 - 0.01, 0]} material={mats.darkTitanium} castShadow>
          <cylinderGeometry args={[0.044, 0.052, TABLE_TOP_Y - 0.04, 24]} />
        </mesh>
        {/* Brushed-steel tripod base resting flush on stage */}
        {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((ang) => (
          <group key={ang} rotation={[0, ang, 0]}>
            <mesh position={[0, 0.032, 0.19]} rotation={[0.12, 0, 0]} material={mats.specularChrome}>
              <boxGeometry args={[0.042, 0.026, 0.36]} />
            </mesh>
            <mesh position={[0, 0.01, 0.35]} material={mats.brushedBrass}>
              <cylinderGeometry args={[0.022, 0.026, 0.02, 16]} />
            </mesh>
          </group>
        ))}

        {/* Beveled walnut circular tabletop */}
        <mesh
          geometry={assets.tableTopGeo}
          material={mats.walnutTimber}
          position={[0, TABLE_TOP_Y, 0]}
          receiveShadow
          castShadow
        />
        {/* Brushed brass rim ring around tabletop edge */}
        <mesh position={[0, TABLE_TOP_Y, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.brushedBrass}>
          <torusGeometry args={[0.52, 0.008, 10, 48]} />
        </mesh>

        {/* Two Ceramic Matte-Black Studio Mugs with Handles */}
        {[
          { x: -0.24, z: 0.11, rot: -0.5 },
          { x: 0.24, z: 0.11, rot: Math.PI + 0.5 },
        ].map((mug, idx) => (
          <group key={idx} position={[mug.x, TABLE_TOP_Y + 0.024, mug.z]} rotation={[0, mug.rot, 0]}>
            <mesh geometry={assets.mugGeo} material={assets.matteBlackCeramic} castShadow />
            <mesh geometry={assets.mugHandleGeo} material={assets.matteBlackCeramic} castShadow />
            <mesh position={[0, 0.072, 0]} rotation={[-Math.PI / 2, 0, 0]} material={assets.coffeeMat}>
              <circleGeometry args={[0.034, 20]} />
            </mesh>
          </group>
        ))}

        {/* Glowing Insights Tablet Plaque on Front Table Edge */}
        <group
          ref={tabletRef}
          position={[0, TABLE_TOP_Y + 0.132, 0.31]}
          rotation={[-0.42, 0, 0]}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHoveredInsights(true);
            setHoverLabel('Open Reported Podcast Insights Snapshot');
          }}
          onPointerOut={(e) => {
            e.stopPropagation();
            setHoveredInsights(false);
            setHoverLabel(null);
          }}
          onClick={(e) => {
            e.stopPropagation();
            sound.playUiClick();
            setInsightsOpen(true);
          }}
        >
          <mesh geometry={assets.tabletGeo} material={mats.darkTitanium} castShadow />
          <mesh position={[0, 0, 0.011]} material={assets.tabletFaceMat}>
            <planeGeometry args={[0.32, 0.2]} />
          </mesh>
          {/* Brass kickstand anchored on table surface */}
          <mesh position={[0, -0.08, -0.055]} rotation={[0.52, 0, 0]} material={mats.brushedBrass}>
            <boxGeometry args={[0.14, 0.11, 0.014]} />
          </mesh>
        </group>

        {/* Dual Table-Clamped Boom-Arm Condenser Mics */}
        <mesh position={[-0.46, TABLE_TOP_Y, -0.08]} material={mats.darkTitanium}>
          <boxGeometry args={[0.068, 0.085, 0.068]} />
        </mesh>
        <mesh position={[0.46, TABLE_TOP_Y, -0.08]} material={mats.darkTitanium}>
          <boxGeometry args={[0.068, 0.085, 0.068]} />
        </mesh>
        <mesh geometry={assets.armGeoLeft} material={mats.darkTitanium} castShadow />
        <mesh geometry={assets.armGeoRight} material={mats.darkTitanium} castShadow />
        {/* Elbow pivot knuckles */}
        <mesh position={[-0.62, TABLE_TOP_Y + 0.24, -0.05]} material={mats.brushedBrass}>
          <sphereGeometry args={[0.02, 12, 12]} />
        </mesh>
        <mesh position={[0.62, TABLE_TOP_Y + 0.24, -0.05]} material={mats.brushedBrass}>
          <sphereGeometry args={[0.02, 12, 12]} />
        </mesh>
        <mesh position={[-0.56, TABLE_TOP_Y + 0.44, 0.06]} material={mats.anodizedCrimson}>
          <sphereGeometry args={[0.016, 12, 12]} />
        </mesh>
        <mesh position={[0.56, TABLE_TOP_Y + 0.44, 0.06]} material={mats.anodizedCrimson}>
          <sphereGeometry args={[0.016, 12, 12]} />
        </mesh>

        {renderCondenserMic('mic-left', [-0.36, TABLE_TOP_Y + 0.42, 0.12], -0.45)}
        {renderCondenserMic('mic-right', [0.36, TABLE_TOP_Y + 0.42, 0.12], 0.45)}
      </group>

      {/* Godox-Style Octagonal Softbox Key Light (grounded on floor cleanly left of @GPsir screen) */}
      <group name="godox-softbox" position={[-2.92, 0, 0.25]} rotation={[0, 1.02, 0]} scale={0.86}>
        {/* Soft contact-shadow AO pool under softbox light stand */}
        <mesh position={[0, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
          <planeGeometry args={[1.18, 1.18]} />
          <meshBasicMaterial map={assets.aoTex} transparent opacity={0.58} depthWrite={false} />
        </mesh>
        {/* Splayed 3-leg light stand grounded flush on stage */}
        {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((ang) => (
          <group key={ang} rotation={[0, ang, 0]}>
            <mesh position={[0, 0.2, 0.24]} rotation={[0.72, 0, 0]} material={assets.chairLegMat} castShadow>
              <cylinderGeometry args={[0.012, 0.011, 0.56, 10]} />
            </mesh>
            <mesh position={[0, 0.012, 0.42]} material={assets.chairLegMat}>
              <cylinderGeometry args={[0.016, 0.022, 0.024, 12]} />
            </mesh>
          </group>
        ))}
        {/* Vertical telescopic stand pole */}
        <mesh position={[0, 0.95, 0]} material={assets.chairLegMat} castShadow>
          <cylinderGeometry args={[0.018, 0.024, 1.9, 14]} />
        </mesh>
        {/* Locking knob collars */}
        <mesh position={[0, 1.15, 0]} material={mats.anodizedCrimson}>
          <cylinderGeometry args={[0.028, 0.028, 0.04, 14]} />
        </mesh>
        {/* Tilt yoke + LED head + octagonal diffuser cone */}
        <group position={[0, 1.92, 0]} rotation={[0.24, 0, 0]}>
          {/* Head housing */}
          <mesh position={[0, 0, -0.09]} rotation={[Math.PI / 2, 0, 0]} material={mats.darkTitanium} castShadow>
            <cylinderGeometry args={[0.1, 0.095, 0.2, 20]} />
          </mesh>
          {/* Octagonal softbox cone (wide opening faces +Z toward seats) */}
          <mesh position={[0, 0, 0.16]} rotation={[Math.PI / 2, Math.PI / 8, 0]} material={assets.softboxConeMat} castShadow>
            <cylinderGeometry args={[0.46, 0.11, 0.36, 8, 1, true]} />
          </mesh>
          {/* Warm cream #F8E3C7 emissive inner bounce face */}
          <mesh position={[0, 0, 0.32]} rotation={[0, 0, Math.PI / 8]} material={assets.softboxFaceMat}>
            <circleGeometry args={[0.445, 8]} />
          </mesh>
        </group>
      </group>

      {/* 2 Floating Episode Screens (Left: @GPsir, Right: @5MinutesEngineering) */}
      <group
        ref={epRef0}
        position={[-1.92, 2.18, -0.52]}
        rotation={[0, 0.34, 0]}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredEp('ep-0');
          setHoverLabel(`Watch ${PODCAST_DATA.episodes[0].channel} (${PODCAST_DATA.episodes[0].duration}) on YouTube`);
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setHoveredEp((cur) => (cur === 'ep-0' ? null : cur));
          setHoverLabel(null);
        }}
        onClick={(e) => handleOpenEpisode(e, PODCAST_DATA.episodes[0].url)}
      >
        <mesh geometry={assets.epFrameGeo} material={mats.darkTitanium} castShadow />
        {/* Real 353×264 thumbnail rendered cleanly at natural 4:3 */}
        <mesh position={[0, 0.12, 0.032]}>
          <planeGeometry args={[1.04, 0.78]} />
          {epTex0 ? (
            <meshBasicMaterial key="ep0-loaded" map={epTex0} toneMapped={false} />
          ) : (
            <meshStandardMaterial key="ep0-fallback" color="#18181f" roughness={0.6} />
          )}
        </mesh>
        {/* Crisp verified badge strip */}
        <mesh position={[0, -0.37, 0.032]} material={assets.epLabel0Mat}>
          <planeGeometry args={[1.06, 0.23]} />
        </mesh>
      </group>

      <group
        ref={epRef1}
        position={[1.92, 2.18, -0.52]}
        rotation={[0, -0.34, 0]}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredEp('ep-1');
          setHoverLabel(`Watch ${PODCAST_DATA.episodes[1].channel} (${PODCAST_DATA.episodes[1].duration}) on YouTube`);
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setHoveredEp((cur) => (cur === 'ep-1' ? null : cur));
          setHoverLabel(null);
        }}
        onClick={(e) => handleOpenEpisode(e, PODCAST_DATA.episodes[1].url)}
      >
        <mesh geometry={assets.epFrameGeo} material={mats.darkTitanium} castShadow />
        {/* Real 340×261 thumbnail rendered cleanly at natural aspect */}
        <mesh position={[0, 0.12, 0.032]}>
          <planeGeometry args={[1.04, 0.798]} />
          {epTex1 ? (
            <meshBasicMaterial key="ep1-loaded" map={epTex1} toneMapped={false} />
          ) : (
            <meshStandardMaterial key="ep1-fallback" color="#18181f" roughness={0.6} />
          )}
        </mesh>
        {/* Crisp verified badge strip */}
        <mesh position={[0, -0.37, 0.032]} material={assets.epLabel1Mat}>
          <planeGeometry args={[1.06, 0.23]} />
        </mesh>
      </group>
    </group>
  );
}
