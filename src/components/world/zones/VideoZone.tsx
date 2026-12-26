'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { ThreeEvent, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { getWorldMaterials } from '../materials';
import { PROJECTS } from '@/data/renderx';
import { useWorldStore } from '@/store/useWorldStore';
import { sound } from '@/lib/sound';

// ---------------------------------------------------------------------------
// Architectural Constants (local origin (0, 0, 0), resting on y = 0, facing +Z)
// ---------------------------------------------------------------------------
const PLINTH_W = 4.8;
const PLINTH_D = 3.2;
const PLINTH_H = 0.14;

const SCREEN_CONFIGS = [
  {
    key: 'left',
    projectIndex: 0, // Cinema Showcase
    width: 1.56,
    height: 0.9,
    curveRadius: 4.2,
    position: [-1.78, 1.98, -0.34] as [number, number, number],
    rotY: 0.34,
    accent: '#e11d2e',
    secondary: '#f8e3c7',
  },
  {
    key: 'center',
    projectIndex: 1, // CompX Motion Edit (hero)
    width: 1.96,
    height: 1.12,
    curveRadius: 4.8,
    position: [0.0, 2.12, -0.82] as [number, number, number],
    rotY: 0.0,
    accent: '#f8e3c7',
    secondary: '#e11d2e',
  },
  {
    key: 'right',
    projectIndex: 3, // Mist & Flow Reel
    width: 1.56,
    height: 0.9,
    curveRadius: 4.2,
    position: [1.78, 1.98, -0.34] as [number, number, number],
    rotY: -0.34,
    accent: '#e11d2e',
    secondary: '#f8e3c7',
  },
] as const;

// ---------------------------------------------------------------------------
// Curved Screen Geometry Builder (unmirrored UVs facing strictly +Z)
// ---------------------------------------------------------------------------
function createCurvedPanelGeometry(
  width: number,
  height: number,
  radius: number,
  segments = 28,
): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  const halfAngle = Math.min(Math.PI * 0.45, width / (2 * radius));
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iy = 0; iy <= 1; iy++) {
    const v = iy;
    const y = (iy - 0.5) * height;
    for (let ix = 0; ix <= segments; ix++) {
      const u = ix / segments;
      const angle = (u - 0.5) * 2 * halfAngle;
      // Concave curve curving slightly forward at left/right edges toward +Z
      const x = radius * Math.sin(angle);
      const z = radius * (1 - Math.cos(angle));
      positions.push(x, y, z);
      uvs.push(u, v);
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

function createCurvedTubeRail(
  width: number,
  radius: number,
  yOffset: number,
  zOffset: number,
  tubeRadius: number,
): THREE.TubeGeometry {
  const halfAngle = Math.min(Math.PI * 0.45, width / (2 * radius));
  const pts: THREE.Vector3[] = [];
  const steps = 20;
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const angle = (u - 0.5) * 2 * halfAngle;
    pts.push(new THREE.Vector3(radius * Math.sin(angle), yOffset, radius * (1 - Math.cos(angle)) + zOffset));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  return new THREE.TubeGeometry(curve, 24, tubeRadius, 8, false);
}

// ---------------------------------------------------------------------------
// Sculpted Cinema Prop Geometry Helpers
// ---------------------------------------------------------------------------
function createSpokedReelGeometry(outerR: number, thickness: number, spokes = 5): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, outerR, 0, Math.PI * 2, false);

  // Center spindle bore
  const hubHole = new THREE.Path();
  hubHole.absarc(0, 0, outerR * 0.14, 0, Math.PI * 2, true);
  shape.holes.push(hubHole);

  // Precision cutout spokes
  const innerCutR = outerR * 0.3;
  const outerCutR = outerR * 0.8;
  const step = (Math.PI * 2) / spokes;
  const halfGap = step * 0.15;

  for (let i = 0; i < spokes; i++) {
    const a0 = i * step + halfGap;
    const a1 = (i + 1) * step - halfGap;
    const hole = new THREE.Path();
    hole.moveTo(Math.cos(a0) * innerCutR, Math.sin(a0) * innerCutR);
    hole.absarc(0, 0, outerCutR, a0, a1, false);
    hole.lineTo(Math.cos(a1) * innerCutR, Math.sin(a1) * innerCutR);
    hole.absarc(0, 0, innerCutR, a1, a0, true);
    shape.holes.push(hole);
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.0025,
    bevelSize: 0.002,
    bevelSegments: 2,
    curveSegments: 24,
  });
  geo.center();
  return geo;
}

function createMatteBoxGeometry(): THREE.ExtrudeGeometry {
  const outer = new THREE.Shape();
  outer.moveTo(-0.145, -0.098);
  outer.lineTo(0.145, -0.098);
  outer.lineTo(0.125, 0.098);
  outer.lineTo(-0.125, 0.098);
  outer.closePath();

  const inner = new THREE.Path();
  inner.moveTo(-0.118, -0.075);
  inner.lineTo(0.118, -0.075);
  inner.lineTo(0.102, 0.075);
  inner.lineTo(-0.102, 0.075);
  inner.closePath();
  outer.holes.push(inner);

  const geo = new THREE.ExtrudeGeometry(outer, {
    depth: 0.088,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.005,
    bevelSegments: 2,
  });
  geo.center();
  return geo;
}

function createLensBarrelGeometry(): THREE.LatheGeometry {
  // Lathe profile revolved around Y, rotated onto +Z later
  const pts = [
    new THREE.Vector2(0.044, 0.0),
    new THREE.Vector2(0.056, 0.0),
    new THREE.Vector2(0.056, 0.025),
    new THREE.Vector2(0.062, 0.032),
    new THREE.Vector2(0.062, 0.11),
    new THREE.Vector2(0.068, 0.12),
    new THREE.Vector2(0.068, 0.175),
    new THREE.Vector2(0.073, 0.185),
    new THREE.Vector2(0.073, 0.228),
    new THREE.Vector2(0.062, 0.232),
    new THREE.Vector2(0.056, 0.21),
    new THREE.Vector2(0.042, 0.205),
  ];
  return new THREE.LatheGeometry(pts, 40);
}

function createEyecupGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.018, 0.0),
    new THREE.Vector2(0.026, 0.0),
    new THREE.Vector2(0.027, 0.038),
    new THREE.Vector2(0.038, 0.064),
    new THREE.Vector2(0.032, 0.072),
    new THREE.Vector2(0.021, 0.052),
    new THREE.Vector2(0.016, 0.015),
  ];
  return new THREE.LatheGeometry(pts, 28);
}

// ---------------------------------------------------------------------------
// Canvas Texture Generators (Crisp Editorial Cinema Frames — Zero Fake Metrics)
// ---------------------------------------------------------------------------
function makeScreenTexture(
  projectIndex: number,
  accent: string,
  secondary: string,
  isHero: boolean,
): THREE.CanvasTexture {
  const project = PROJECTS[projectIndex];
  const w = 1024;
  const h = 576;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Obsidian studio base gradient
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#09090c');
  bg.addColorStop(0.52, '#120d10');
  bg.addColorStop(1, '#070709');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Atmospheric accent glow wash
  const radial = ctx.createRadialGradient(w * 0.5, h * 0.45, 30, w * 0.5, h * 0.45, w * 0.52);
  radial.addColorStop(0, accent === '#e11d2e' ? 'rgba(225, 29, 46, 0.22)' : 'rgba(248, 227, 199, 0.16)');
  radial.addColorStop(0.55, 'rgba(127, 29, 29, 0.08)');
  radial.addColorStop(1, 'rgba(5, 5, 5, 0)');
  ctx.fillStyle = radial;
  ctx.fillRect(0, 0, w, h);

  // Subtle horizontal anamorphic scan / cinema grain bands
  let seed = 7703 + projectIndex * 119;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 650; i++) {
    const gx = rand() * w;
    const gy = rand() * h;
    const gw = 1 + rand() * 3;
    const alpha = 0.02 + rand() * 0.04;
    ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
    ctx.fillRect(gx, gy, gw, 1.5);
  }

  // Anamorphic diagonal framing streaks
  ctx.save();
  ctx.strokeStyle = 'rgba(248, 227, 199, 0.06)';
  ctx.lineWidth = 1.5;
  for (let i = -2; i < 10; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 150, 0);
    ctx.lineTo(i * 150 - 220, h);
    ctx.stroke();
  }
  ctx.restore();

  // Subtle letterbox bars
  ctx.fillStyle = 'rgba(5, 5, 6, 0.78)';
  ctx.fillRect(0, 0, w, 58);
  ctx.fillRect(0, h - 68, w, 68);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.fillRect(0, 58, w, 1);
  ctx.fillRect(0, h - 68, w, 1);

  // Corner viewfinder brackets
  const bx = 46;
  const by = 82;
  const bw = w - 92;
  const bh = h - 174;
  const bLen = 28;
  ctx.strokeStyle = accent;
  ctx.globalAlpha = 0.8;
  ctx.lineWidth = 2.5;
  // TL
  ctx.beginPath();
  ctx.moveTo(bx, by + bLen);
  ctx.lineTo(bx, by);
  ctx.lineTo(bx + bLen, by);
  // TR
  ctx.moveTo(bx + bw - bLen, by);
  ctx.lineTo(bx + bw, by);
  ctx.lineTo(bx + bw, by + bLen);
  // BL
  ctx.moveTo(bx, by + bh - bLen);
  ctx.lineTo(bx, by + bh);
  ctx.lineTo(bx + bLen, by + bh);
  // BR
  ctx.moveTo(bx + bw - bLen, by + bh);
  ctx.lineTo(bx + bw, by + bh);
  ctx.lineTo(bx + bw, by + bh - bLen);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Top bar metadata
  ctx.fillStyle = secondary;
  ctx.font = '600 20px "Inter", system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText(`REEL ${project.index} / 04`, 48, 29);

  ctx.fillStyle = '#a1a1aa';
  ctx.font = '500 18px "Inter", system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('RENDERX VISUALS · DRIVE PREVIEW', w - 48, 29);

  // Center subtle reel waveform ticks
  const waveY = h * 0.56;
  const barCount = 46;
  const startX = w * 0.14;
  const spanW = w * 0.72;
  for (let i = 0; i < barCount; i++) {
    const t = i / (barCount - 1);
    const env = Math.sin(t * Math.PI);
    const barH = (12 + Math.abs(Math.sin(t * 17 + projectIndex * 1.4)) * 38) * (0.35 + env * 0.65);
    ctx.fillStyle =
      i > 12 && i < 34
        ? i % 5 === 0
          ? '#e11d2e'
          : 'rgba(248, 227, 199, 0.24)'
        : 'rgba(255, 255, 255, 0.10)';
    ctx.fillRect(startX + t * spanW, waveY - barH / 2, 5, barH);
  }

  // Category pill
  const catText = project.category.toUpperCase();
  ctx.font = '600 17px "Inter", system-ui, sans-serif';
  const catW = ctx.measureText(catText).width + 34;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(w / 2 - catW / 2, h * 0.24 - 16, catW, 32, 16);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f8e3c7';
  ctx.textAlign = 'center';
  ctx.fillText(catText, w / 2, h * 0.24);

  // Main verified title
  ctx.fillStyle = '#ffffff';
  ctx.font = isHero ? '700 66px "Inter", system-ui, sans-serif' : '700 56px "Inter", system-ui, sans-serif';
  ctx.fillText(project.title, w / 2, h * 0.39);

  // Crisp crimson PLAY REEL emblem pill
  const pillW = 246;
  const pillH = 56;
  const pillX = w / 2 - pillW / 2;
  const pillY = h * 0.72 - pillH / 2;
  ctx.fillStyle = '#e11d2e';
  ctx.beginPath();
  ctx.roundRect(pillX, pillY, pillW, pillH, 28);
  ctx.fill();

  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 22px "Inter", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PLAY REEL  ▶', w / 2 + 2, h * 0.72 + 1);

  // Bottom timecode / deliverable strip
  ctx.fillStyle = '#a1a1aa';
  ctx.font = '500 18px "Inter", system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(project.deliverableType, 48, h - 34);

  // Ruler ticks on bottom bar
  for (let i = 0; i < 18; i++) {
    const rx = w - 260 + i * 12;
    const rh = i % 4 === 0 ? 18 : 10;
    ctx.fillStyle = i === 6 ? '#e11d2e' : 'rgba(255,255,255,0.26)';
    ctx.fillRect(rx, h - 34 - rh / 2, 2, rh);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function makeMerchBadgeTexture(): THREE.CanvasTexture {
  const project = PROJECTS[2];
  const w = 640;
  const h = 180;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#111115';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(225, 29, 46, 0.75)';
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, w - 16, h - 16);

  ctx.fillStyle = '#e11d2e';
  ctx.fillRect(28, 36, 6, h - 72);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f8e3c7';
  ctx.font = '600 22px "Inter", system-ui, sans-serif';
  ctx.fillText(`${project.index} / 04 · ${project.deliverableType}`, 52, 58);

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 34px "Inter", system-ui, sans-serif';
  ctx.fillText(project.title, 52, 108);

  // Right play emblem
  ctx.fillStyle = '#e11d2e';
  ctx.beginPath();
  ctx.roundRect(w - 134, h / 2 - 26, 102, 52, 26);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.font = '700 22px "Inter", system-ui, sans-serif';
  ctx.fillText('PLAY ▶', w - 83, h / 2 + 1);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function drawWaveformCanvas(ctx: CanvasRenderingContext2D, w: number, h: number, phase: number) {
  ctx.fillStyle = '#09090d';
  ctx.fillRect(0, 0, w, h);

  // Grid lines
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.lineWidth = 1;
  for (let i = 1; i < 4; i++) {
    const gy = (h / 4) * i;
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(w, gy);
    ctx.stroke();
  }

  // REC badge
  ctx.fillStyle = '#e11d2e';
  ctx.beginPath();
  ctx.arc(22, 20, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f8e3c7';
  ctx.font = '700 16px "Inter", monospace';
  ctx.textBaseline = 'middle';
  ctx.fillText('REC', 36, 20);

  ctx.fillStyle = '#a1a1aa';
  ctx.font = '600 14px monospace';
  ctx.textAlign = 'right';
  ctx.fillText('24 FPS · LOG', w - 14, 20);
  ctx.textAlign = 'left';

  // Animated RGB / waveform curve
  const drawWave = (color: string, amp: number, freq: number, shift: number) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 6) {
      const t = x / w;
      const y =
        h * 0.56 +
        Math.sin(t * freq + phase + shift) * amp * (0.4 + 0.6 * Math.sin(t * Math.PI)) +
        Math.sin(t * freq * 2.1 - phase * 1.4) * (amp * 0.3);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  };

  drawWave('rgba(225, 29, 46, 0.85)', 28, 12, 0);
  drawWave('rgba(248, 227, 199, 0.78)', 20, 9, 1.3);

  // Audio meter bars at bottom
  const bars = 20;
  for (let i = 0; i < bars; i++) {
    const level = 0.25 + 0.7 * Math.abs(Math.sin(phase * 1.8 + i * 0.65));
    ctx.fillStyle = i > 15 ? '#e11d2e' : i > 11 ? '#f8e3c7' : '#71717a';
    ctx.fillRect(14 + i * ((w - 28) / bars), h - 22, 8, Math.max(4, level * 12));
  }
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
// VideoZone Component
// ---------------------------------------------------------------------------
export function VideoZone() {
  const mats = useMemo(() => getWorldMaterials(), []);
  const setActiveReelIndex = useWorldStore((s) => s.setActiveReelIndex);
  const setHoverLabel = useWorldStore((s) => s.setHoverLabel);
  const reducedMotion = useWorldStore((s) => s.reducedMotion);
  const activeZone = useWorldStore((s) => s.activeZone);

  const [hoveredScreen, setHoveredScreen] = useState<string | null>(null);
  const [hoveredBadge, setHoveredBadge] = useState(false);
  const [hoveredCamera, setHoveredCamera] = useState(false);

  const finMeshRef = useRef<THREE.InstancedMesh>(null);
  const frontReelRef = useRef<THREE.Group>(null);
  const rearReelRef = useRef<THREE.Group>(null);
  const cameraHeadRef = useRef<THREE.Group>(null);
  const screenGroupRefs = useRef<(THREE.Group | null)[]>([null, null, null]);
  const badgeRef = useRef<THREE.Group>(null);
  const lcdTimerRef = useRef(0);

  // Reusable geometries, materials, and canvas textures
  const assets = useMemo(() => {
    const plinthGeo = new RoundedBoxGeometry(PLINTH_W, PLINTH_H, PLINTH_D, 4, 0.025);
    const finGeo = new THREE.BoxGeometry(0.055, 2.9, 0.14);
    // Acoustic matte obsidian slats: strictly metalness 0, roughness 0.92
    const finMat = new THREE.MeshStandardMaterial({
      color: '#0c0c10',
      metalness: 0.0,
      roughness: 0.92,
    });
    const carbonLegMat = new THREE.MeshStandardMaterial({
      color: '#18181d',
      metalness: 0.35,
      roughness: 0.42,
    });
    const rubberMat = new THREE.MeshStandardMaterial({
      color: '#121215',
      metalness: 0.0,
      roughness: 0.88,
    });
    const crimsonEmissiveMat = new THREE.MeshStandardMaterial({
      color: '#e11d2e',
      emissive: '#e11d2e',
      emissiveIntensity: 0.9,
      metalness: 0.2,
      roughness: 0.3,
    });
    const warmStripMat = new THREE.MeshStandardMaterial({
      color: '#f8e3c7',
      emissive: '#f8e3c7',
      emissiveIntensity: 1.15,
      toneMapped: false,
    });
    const lensGlassMat = new THREE.MeshPhysicalMaterial({
      color: '#0a1420',
      metalness: 0.25,
      roughness: 0.05,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      reflectivity: 1.0,
      envMapIntensity: 2.2,
    });
    const filmPackMat = new THREE.MeshStandardMaterial({
      color: '#1a1110',
      roughness: 0.55,
      metalness: 0.1,
    });

    // Cinema camera sculpted geometries
    const camBodyGeo = new RoundedBoxGeometry(0.28, 0.26, 0.42, 4, 0.024);
    const batteryGeo = new RoundedBoxGeometry(0.21, 0.19, 0.11, 3, 0.016);
    const handleGeo = new RoundedBoxGeometry(0.055, 0.042, 0.3, 3, 0.012);
    const lensBarrelGeo = createLensBarrelGeometry();
    const matteBoxGeo = createMatteBoxGeometry();
    const eyecupGeo = createEyecupGeometry();
    const reelFlangeGeo = createSpokedReelGeometry(0.165, 0.014, 5);
    const magHousingGeo = new RoundedBoxGeometry(0.16, 0.095, 0.46, 3, 0.018);

    // Fluid head pan bar curve
    const panCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.08, 0.0, -0.05),
      new THREE.Vector3(0.14, -0.03, -0.22),
      new THREE.Vector3(0.18, -0.09, -0.4),
    ]);
    const panBarGeo = new THREE.TubeGeometry(panCurve, 18, 0.012, 10, false);

    // LCD monitor canvas
    const lcdCanvas = document.createElement('canvas');
    lcdCanvas.width = 256;
    lcdCanvas.height = 160;
    const lcdCtx = lcdCanvas.getContext('2d')!;
    drawWaveformCanvas(lcdCtx, 256, 160, 0);
    const lcdTex = new THREE.CanvasTexture(lcdCanvas);
    lcdTex.colorSpace = THREE.SRGBColorSpace;
    lcdTex.needsUpdate = true;
    const lcdMat = new THREE.MeshBasicMaterial({ map: lcdTex });

    // Merch Reveal plinth badge
    const badgeGeo = new RoundedBoxGeometry(1.16, 0.32, 0.055, 3, 0.012);
    const badgeTex = makeMerchBadgeTexture();
    const badgeFaceMat = new THREE.MeshStandardMaterial({
      map: badgeTex,
      roughness: 0.32,
      metalness: 0.15,
      emissive: '#ffffff',
      emissiveMap: badgeTex,
      emissiveIntensity: 0.25,
    });

    // Curved screen geometries & textures
    const screens = SCREEN_CONFIGS.map((cfg) => {
      const panelGeo = createCurvedPanelGeometry(cfg.width, cfg.height, cfg.curveRadius, 28);
      const backGeo = createCurvedPanelGeometry(cfg.width + 0.08, cfg.height + 0.08, cfg.curveRadius + 0.01, 28);
      const topRail = createCurvedTubeRail(cfg.width + 0.08, cfg.curveRadius, cfg.height / 2 + 0.03, 0.012, 0.018);
      const botRail = createCurvedTubeRail(cfg.width + 0.08, cfg.curveRadius, -cfg.height / 2 - 0.03, 0.012, 0.018);
      const tex = makeScreenTexture(cfg.projectIndex, cfg.accent, cfg.secondary, cfg.key === 'center');
      const screenMat = new THREE.MeshBasicMaterial({
        map: tex,
        color: '#e8e8ec',
        toneMapped: false,
      });
      const glowMat = new THREE.MeshBasicMaterial({
        color: cfg.accent,
        transparent: true,
        opacity: cfg.key === 'center' ? 0.18 : 0.12,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      return { panelGeo, backGeo, topRail, botRail, tex, screenMat, glowMat };
    });

    // Overhead curved architectural soffit arc
    const soffitRail = createCurvedTubeRail(4.5, 5.2, 0, 0, 0.055);
    const soffitGlow = createCurvedTubeRail(4.2, 5.2, -0.04, 0.02, 0.016);
    const aoTex = createContactShadowTexture(128);

    return {
      plinthGeo,
      finGeo,
      finMat,
      carbonLegMat,
      rubberMat,
      crimsonEmissiveMat,
      warmStripMat,
      lensGlassMat,
      filmPackMat,
      camBodyGeo,
      batteryGeo,
      handleGeo,
      lensBarrelGeo,
      matteBoxGeo,
      eyecupGeo,
      reelFlangeGeo,
      magHousingGeo,
      panBarGeo,
      lcdCanvas,
      lcdCtx,
      lcdTex,
      lcdMat,
      badgeGeo,
      badgeTex,
      badgeFaceMat,
      screens,
      soffitRail,
      soffitGlow,
      aoTex,
    };
  }, []);

  // Populate curved acoustic rear fin array (InstancedMesh)
  useEffect(() => {
    const inst = finMeshRef.current;
    if (!inst) return;
    const count = 37;
    const dummy = new THREE.Object3D();
    const arcRadius = 5.1;

    for (let i = 0; i < count; i++) {
      const t = i / (count - 1) - 0.5;
      const angle = t * 0.92;
      const x = Math.sin(angle) * arcRadius;
      const z = -1.48 + (1 - Math.cos(angle)) * arcRadius;
      dummy.position.set(x, PLINTH_H + 1.45, z);
      dummy.rotation.set(0, -angle, 0);
      dummy.scale.set(1, 0.92 + Math.cos(t * Math.PI) * 0.14, 1);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
  }, []);

  // Pointer cursor handling
  useEffect(() => {
    if (hoveredScreen || hoveredBadge || hoveredCamera) {
      document.body.style.cursor = 'pointer';
      return () => {
        document.body.style.cursor = 'auto';
      };
    }
  }, [hoveredScreen, hoveredBadge, hoveredCamera]);

  // Dispose all locally allocated geometries, materials, and textures on unmount
  useEffect(() => {
    return () => {
      assets.plinthGeo.dispose();
      assets.finGeo.dispose();
      assets.finMat.dispose();
      assets.carbonLegMat.dispose();
      assets.rubberMat.dispose();
      assets.crimsonEmissiveMat.dispose();
      assets.warmStripMat.dispose();
      assets.lensGlassMat.dispose();
      assets.filmPackMat.dispose();
      assets.camBodyGeo.dispose();
      assets.batteryGeo.dispose();
      assets.handleGeo.dispose();
      assets.lensBarrelGeo.dispose();
      assets.matteBoxGeo.dispose();
      assets.eyecupGeo.dispose();
      assets.reelFlangeGeo.dispose();
      assets.magHousingGeo.dispose();
      assets.panBarGeo.dispose();
      assets.lcdTex.dispose();
      assets.lcdMat.dispose();
      assets.badgeGeo.dispose();
      assets.badgeTex.dispose();
      assets.badgeFaceMat.dispose();
      assets.soffitRail.dispose();
      assets.soffitGlow.dispose();
      assets.aoTex.dispose();
      assets.screens.forEach((s) => {
        s.panelGeo.dispose();
        s.backGeo.dispose();
        s.topRail.dispose();
        s.botRail.dispose();
        s.tex.dispose();
        s.screenMat.dispose();
        s.glowMat.dispose();
      });
    };
  }, [assets]);

  // Animation loop: spinning spoked film reels, subtle waveform update, hover scale pulse
  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const isFocused = activeZone === 'video';

    if (!reducedMotion) {
      const spinSpeed = hoveredCamera ? 2.4 : isFocused ? 1.1 : 0.45;
      if (frontReelRef.current) {
        frontReelRef.current.rotation.x -= dt * spinSpeed;
      }
      if (rearReelRef.current) {
        rearReelRef.current.rotation.x -= dt * spinSpeed * 0.94;
      }
      if (cameraHeadRef.current) {
        const targetPan = isFocused ? Math.sin(t * 0.42) * 0.075 : Math.sin(t * 0.25) * 0.035;
        cameraHeadRef.current.rotation.y = THREE.MathUtils.damp(
          cameraHeadRef.current.rotation.y,
          targetPan,
          3.2,
          dt,
        );
      }

      // Throttled waveform LCD redraw (~18 fps)
      lcdTimerRef.current += dt;
      if (lcdTimerRef.current > 0.055) {
        lcdTimerRef.current = 0;
        drawWaveformCanvas(assets.lcdCtx, 256, 160, t * 2.4);
        assets.lcdTex.needsUpdate = true;
      }
    }

    // Smooth hover scale pulses & emissive response on floating curved screens
    SCREEN_CONFIGS.forEach((cfg, idx) => {
      const grp = screenGroupRefs.current[idx];
      const screenAsset = assets.screens[idx];
      const isHot = hoveredScreen === cfg.key;
      if (grp) {
        const targetScale = isHot ? 1.045 : 1.0;
        const s = THREE.MathUtils.damp(grp.scale.x, targetScale, 8, dt);
        grp.scale.setScalar(s);
        const floatY = reducedMotion ? 0 : Math.sin(t * 0.9 + idx * 1.4) * 0.025;
        grp.position.y = cfg.position[1] + floatY;
      }
      // Keep crisp high-contrast basic screens; subtle glow pulse on hover
      const targetGlow = isHot ? 0.34 : cfg.key === 'center' ? 0.16 : 0.1;
      screenAsset.glowMat.opacity = THREE.MathUtils.damp(
        screenAsset.glowMat.opacity,
        targetGlow,
        8,
        dt,
      );
    });

    if (badgeRef.current) {
      const bs = THREE.MathUtils.damp(badgeRef.current.scale.x, hoveredBadge ? 1.05 : 1.0, 9, dt);
      badgeRef.current.scale.setScalar(bs);
    }
    assets.badgeFaceMat.emissiveIntensity = THREE.MathUtils.damp(
      assets.badgeFaceMat.emissiveIntensity,
      hoveredBadge ? 0.62 : 0.28,
      8,
      dt,
    );
  });

  // 3-leg splayed carbon tripod math (feet grounded squarely at y = 0 in tripod local frame = PLINTH_H)
  const tripodLegs = useMemo(() => {
    const legAngles = [Math.PI, Math.PI * 0.32, -Math.PI * 0.32]; // rear straight back, two forward splayed
    const topRadius = 0.078;
    const topY = 0.9;
    const footRadius = 0.56;

    return legAngles.map((ang) => {
      const top = new THREE.Vector3(Math.sin(ang) * topRadius, topY, Math.cos(ang) * topRadius);
      const foot = new THREE.Vector3(Math.sin(ang) * footRadius, 0.015, Math.cos(ang) * footRadius);
      const mid = top.clone().lerp(foot, 0.52);
      const fullVec = foot.clone().sub(top);
      const fullLen = fullVec.length();
      const quat = new THREE.Quaternion().setFromUnitVectors(
        new THREE.Vector3(0, -1, 0),
        fullVec.clone().normalize(),
      );
      const euler = new THREE.Euler().setFromQuaternion(quat);

      // Spreader bar from center collar to leg mid
      const spreaderStart = new THREE.Vector3(0, 0.42, 0);
      const spreaderVec = mid.clone().sub(spreaderStart);
      const spreaderLen = spreaderVec.length();
      const spreaderMid = spreaderStart.clone().lerp(mid, 0.5);
      const spreaderQuat = new THREE.Quaternion().setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        spreaderVec.clone().normalize(),
      );
      const spreaderEuler = new THREE.Euler().setFromQuaternion(spreaderQuat);

      return { ang, top, foot, mid, fullLen, euler, spreaderMid, spreaderLen, spreaderEuler };
    });
  }, []);

  const handleOpenReel = (e: ThreeEvent<MouseEvent>, index: number) => {
    e.stopPropagation();
    sound.playUiClick();
    setActiveReelIndex(index);
  };

  return (
    <group name="zone-video">
      {/* Local non-shadow studio sculpting accent lights */}
      <spotLight
        position={[0.6, 3.8, 3.2]}
        color="#f8e3c7"
        intensity={18}
        distance={9}
        angle={0.75}
        penumbra={0.85}
        decay={1.8}
      />
      <spotLight
        position={[-2.2, 2.8, 1.4]}
        color="#e11d2e"
        intensity={12}
        distance={7.5}
        angle={0.7}
        penumbra={0.9}
        decay={1.8}
      />
      {/* Warm-cream close accent illuminating titanium body, crimson focus ring & spoked film reels */}
      <pointLight
        position={[0.68, 2.22, 1.92]}
        color="#fff1da"
        intensity={6.2}
        distance={6.0}
        decay={2}
      />
      <pointLight
        position={[-0.72, 2.38, 1.55]}
        color="#f8e3c7"
        intensity={3.0}
        distance={5.0}
        decay={2}
      />

      {/* Soft contact-shadow AO disk underneath main plinth */}
      <mesh position={[0, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
        <planeGeometry args={[PLINTH_W * 1.24, PLINTH_D * 1.32]} />
        <meshBasicMaterial map={assets.aoTex} transparent opacity={0.78} depthWrite={false} />
      </mesh>

      {/* Beveled matte carbon plinth resting on y = 0 */}
      <mesh
        geometry={assets.plinthGeo}
        material={mats.carbonPlinth}
        position={[0, PLINTH_H / 2, 0]}
        receiveShadow
        castShadow
      />
      {/* Subtle titanium perimeter trim & crimson front light edge */}
      <mesh position={[0, PLINTH_H + 0.004, PLINTH_D / 2 - 0.02]}>
        <boxGeometry args={[PLINTH_W - 0.14, 0.012, 0.018]} />
        <primitive object={assets.crimsonEmissiveMat} attach="material" />
      </mesh>
      <mesh position={[0, PLINTH_H + 0.002, -PLINTH_D / 2 + 0.02]}>
        <boxGeometry args={[PLINTH_W - 0.1, 0.008, 0.022]} />
        <primitive object={mats.darkTitanium} attach="material" />
      </mesh>
      <mesh position={[-PLINTH_W / 2 + 0.02, PLINTH_H + 0.002, 0]}>
        <boxGeometry args={[0.022, 0.008, PLINTH_D - 0.1]} />
        <primitive object={mats.darkTitanium} attach="material" />
      </mesh>
      <mesh position={[PLINTH_W / 2 - 0.02, PLINTH_H + 0.002, 0]}>
        <boxGeometry args={[0.022, 0.008, PLINTH_D - 0.1]} />
        <primitive object={mats.darkTitanium} attach="material" />
      </mesh>

      {/* Curved Acoustic Rear Fin Array (InstancedMesh, matte obsidian metalness 0, roughness 0.92) */}
      <instancedMesh
        ref={finMeshRef}
        args={[assets.finGeo, assets.finMat, 37]}
        receiveShadow
      />

      {/* Overhead curved studio soffit bar */}
      <group position={[0, 3.12, -1.25]}>
        <mesh geometry={assets.soffitRail} material={mats.darkTitanium} />
        <mesh geometry={assets.soffitGlow} material={assets.warmStripMat} />
      </group>

      {/* 3 Floating Curved Cinema Screens */}
      {SCREEN_CONFIGS.map((cfg, idx) => {
        const project = PROJECTS[cfg.projectIndex];
        const screenAsset = assets.screens[idx];
        return (
          <group
            key={cfg.key}
            ref={(el) => {
              screenGroupRefs.current[idx] = el;
            }}
            position={cfg.position}
            rotation={[0, cfg.rotY, 0]}
          >
            {/* Subtle crimson / cream backlit glow halo behind screen */}
            <mesh
              geometry={screenAsset.backGeo}
              material={screenAsset.glowMat}
              position={[0, 0, -0.055]}
            />
            {/* Brushed dark titanium rear housing shell */}
            <mesh
              geometry={screenAsset.backGeo}
              material={mats.darkTitanium}
              position={[0, 0, -0.024]}
            />
            {/* Brushed titanium top & bottom thin bezel rails */}
            <mesh geometry={screenAsset.topRail} material={mats.darkTitanium} />
            <mesh geometry={screenAsset.botRail} material={mats.darkTitanium} />
            {/* Thin vertical side bezels */}
            <mesh position={[-cfg.width / 2 - 0.022, 0, cfg.curveRadius * (1 - Math.cos(cfg.width / (2 * cfg.curveRadius)))]}>
              <boxGeometry args={[0.026, cfg.height + 0.055, 0.032]} />
              <primitive object={mats.darkTitanium} attach="material" />
            </mesh>
            <mesh position={[cfg.width / 2 + 0.022, 0, cfg.curveRadius * (1 - Math.cos(cfg.width / (2 * cfg.curveRadius)))]}>
              <boxGeometry args={[0.026, cfg.height + 0.055, 0.032]} />
              <primitive object={mats.darkTitanium} attach="material" />
            </mesh>
            {/* Interactive curved screen display */}
            <mesh
              geometry={screenAsset.panelGeo}
              material={screenAsset.screenMat}
              onPointerOver={(e) => {
                if (useWorldStore.getState().activeZone !== 'video') return;
                e.stopPropagation();
                setHoveredScreen(cfg.key);
                setHoverLabel(`Play ${project.title} (${project.deliverableType})`);
              }}
              onPointerOut={(e) => {
                e.stopPropagation();
                setHoveredScreen((cur) => (cur === cfg.key ? null : cur));
                setHoverLabel(null);
              }}
              onClick={(e) => handleOpenReel(e, cfg.projectIndex)}
            />
          </group>
        );
      })}

      {/* Subtle Plinth Badge / Clickable Strip for 4th Reel: 3D Product & Merch Reveal (PROJECTS[2]) */}
      <group
        ref={badgeRef}
        position={[1.18, PLINTH_H + 0.145, 1.18]}
        rotation={[-0.44, -0.22, 0]}
        onPointerOver={(e) => {
          if (useWorldStore.getState().activeZone !== 'video') return;
          e.stopPropagation();
          setHoveredBadge(true);
          setHoverLabel(`Play ${PROJECTS[2].title} (${PROJECTS[2].deliverableType})`);
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setHoveredBadge(false);
          setHoverLabel(null);
        }}
        onClick={(e) => handleOpenReel(e, 2)}
      >
        <mesh geometry={assets.badgeGeo} material={mats.darkTitanium} castShadow />
        <mesh position={[0, 0, 0.03]}>
          <planeGeometry args={[1.1, 0.27]} />
          <primitive object={assets.badgeFaceMat} attach="material" />
        </mesh>
        {/* Stand support foot anchored on plinth */}
        <mesh position={[0, -0.11, -0.06]} material={mats.carbonPlinth}>
          <boxGeometry args={[0.92, 0.08, 0.14]} />
        </mesh>
      </group>
      {/* Contact-shadow AO under Merch Reveal badge stand */}
      <mesh position={[1.18, PLINTH_H + 0.004, 1.18]} rotation={[-Math.PI / 2, 0, -0.22]} raycast={() => null}>
        <planeGeometry args={[1.25, 0.48]} />
        <meshBasicMaterial map={assets.aoTex} transparent opacity={0.55} depthWrite={false} />
      </mesh>

      {/* Hero Centerpiece: Sculpted Cinema Camera on Splayed Carbon Tripod (scaled below center screen PLAY REEL) */}
      <group
        name="cinema-camera-rig"
        position={[0, PLINTH_H, 1.02]}
        scale={0.78}
        onPointerOver={(e) => {
          if (useWorldStore.getState().activeZone !== 'video') return;
          e.stopPropagation();
          setHoveredCamera(true);
          setHoverLabel('RenderX Cinema Rig · Click any screen to play reels');
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setHoveredCamera(false);
          setHoverLabel(null);
        }}
      >
        {/* Soft overall tripod contact-shadow AO pool */}
        <mesh position={[0, 0.003, 0]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
          <planeGeometry args={[1.65, 1.65]} />
          <meshBasicMaterial map={assets.aoTex} transparent opacity={0.48} depthWrite={false} />
        </mesh>

        {/* Splayed 3-Leg Carbon Tripod */}
        {tripodLegs.map((leg, i) => (
          <group key={i}>
            {/* Upper dual-strut cinema leg */}
            <group position={leg.top.clone().lerp(leg.mid, 0.5)} rotation={leg.euler}>
              <mesh position={[0.017, 0, 0]} material={assets.carbonLegMat} castShadow>
                <cylinderGeometry args={[0.014, 0.013, leg.fullLen * 0.54, 12]} />
              </mesh>
              <mesh position={[-0.017, 0, 0]} material={assets.carbonLegMat} castShadow>
                <cylinderGeometry args={[0.014, 0.013, leg.fullLen * 0.54, 12]} />
              </mesh>
            </group>
            {/* Crimson mid-clamp locking collar */}
            <mesh position={leg.mid} rotation={leg.euler} material={mats.anodizedCrimson}>
              <cylinderGeometry args={[0.032, 0.03, 0.055, 16]} />
            </mesh>
            {/* Lower single tapered carbon leg */}
            <mesh
              position={leg.mid.clone().lerp(leg.foot, 0.5)}
              rotation={leg.euler}
              material={assets.carbonLegMat}
              castShadow
            >
              <cylinderGeometry args={[0.018, 0.012, leg.fullLen * 0.49, 14]} />
            </mesh>
            {/* Rubber foot pad flush on plinth */}
            <mesh position={[leg.foot.x, 0.016, leg.foot.z]} material={assets.rubberMat} receiveShadow>
              <cylinderGeometry args={[0.022, 0.034, 0.032, 16]} />
            </mesh>
            {/* Soft contact-shadow AO disk under rubber foot */}
            <mesh position={[leg.foot.x, 0.004, leg.foot.z]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
              <planeGeometry args={[0.24, 0.24]} />
              <meshBasicMaterial map={assets.aoTex} transparent opacity={0.72} depthWrite={false} />
            </mesh>
            {/* Mid-level spreader strut */}
            <mesh
              position={leg.spreaderMid}
              rotation={leg.spreaderEuler}
              material={mats.darkTitanium}
            >
              <cylinderGeometry args={[0.008, 0.008, leg.spreaderLen, 10]} />
            </mesh>
          </group>
        ))}

        {/* Spreader central hub */}
        <mesh position={[0, 0.42, 0]} material={mats.darkTitanium}>
          <cylinderGeometry args={[0.048, 0.048, 0.035, 20]} />
        </mesh>

        {/* Tripod central bowl collar & fluid head mount */}
        <mesh position={[0, 0.91, 0]} material={mats.darkTitanium} castShadow>
          <cylinderGeometry args={[0.105, 0.088, 0.08, 28]} />
        </mesh>
        <mesh position={[0, 0.98, 0]} material={assets.carbonLegMat} castShadow>
          <cylinderGeometry args={[0.072, 0.095, 0.075, 24]} />
        </mesh>
        {/* Anodized crimson tilt lock knob */}
        <mesh position={[0.09, 0.99, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.anodizedCrimson}>
          <cylinderGeometry args={[0.026, 0.026, 0.035, 18]} />
        </mesh>

        {/* Articulated Fluid Head + Camera Assembly */}
        <group ref={cameraHeadRef} position={[0, 1.05, 0]}>
          {/* Fluid head baseplate + quick-release dovetail */}
          <mesh position={[0, 0.0, 0]} material={mats.darkTitanium} castShadow>
            <boxGeometry args={[0.16, 0.04, 0.28]} />
          </mesh>
          {/* Brushed-steel pan handle arm */}
          <mesh geometry={assets.panBarGeo} material={mats.specularChrome} castShadow />
          <mesh
            position={[0.19, -0.105, -0.42]}
            rotation={[Math.PI * 0.42, 0.22, 0]}
            material={assets.rubberMat}
          >
            <cylinderGeometry args={[0.018, 0.019, 0.13, 16]} />
          </mesh>

          {/* Dual 15 mm carbon support rods under lens */}
          <mesh position={[-0.048, 0.03, 0.26]} rotation={[Math.PI / 2, 0, 0]} material={mats.specularChrome}>
            <cylinderGeometry args={[0.0085, 0.0085, 0.48, 12]} />
          </mesh>
          <mesh position={[0.048, 0.03, 0.26]} rotation={[Math.PI / 2, 0, 0]} material={mats.specularChrome}>
            <cylinderGeometry args={[0.0085, 0.0085, 0.48, 12]} />
          </mesh>

          {/* Machined Titanium Cinema Body */}
          <mesh
            geometry={assets.camBodyGeo}
            material={mats.darkTitanium}
            position={[0, 0.175, -0.02]}
            castShadow
          />
          {/* Crimson tally record light dot on front-right shoulder */}
          <mesh position={[0.105, 0.268, 0.192]} material={assets.crimsonEmissiveMat}>
            <sphereGeometry args={[0.011, 14, 14]} />
          </mesh>
          {/* Accent side trim strips */}
          <mesh position={[-0.142, 0.18, -0.02]} material={mats.anodizedCrimson}>
            <boxGeometry args={[0.008, 0.018, 0.28]} />
          </mesh>
          <mesh position={[0.142, 0.18, -0.02]} material={mats.anodizedCrimson}>
            <boxGeometry args={[0.008, 0.018, 0.28]} />
          </mesh>

          {/* Rear V-Mount Battery Pack */}
          <mesh
            geometry={assets.batteryGeo}
            material={assets.carbonLegMat}
            position={[0, 0.165, -0.27]}
            castShadow
          />
          <mesh position={[0.075, 0.22, -0.326]} material={assets.warmStripMat}>
            <boxGeometry args={[0.04, 0.008, 0.005]} />
          </mesh>

          {/* Top Carry Handle + Cold Shoe Bracket */}
          <group position={[0, 0.31, 0.02]}>
            {/* Front & rear riser posts */}
            <mesh position={[0, 0.032, 0.12]} material={mats.darkTitanium}>
              <boxGeometry args={[0.042, 0.068, 0.042]} />
            </mesh>
            <mesh position={[0, 0.032, -0.11]} material={mats.darkTitanium}>
              <boxGeometry args={[0.042, 0.068, 0.042]} />
            </mesh>
            {/* Ergonomic grip bar */}
            <mesh geometry={assets.handleGeo} material={assets.carbonLegMat} position={[0, 0.072, 0.005]} castShadow />
            {/* Cold shoe bracket */}
            <mesh position={[0, 0.098, 0.1]} material={mats.specularChrome}>
              <boxGeometry args={[0.036, 0.014, 0.038]} />
            </mesh>
          </group>

          {/* Articulated Side Flip-Out LCD Monitor (Left -X) */}
          <group position={[-0.145, 0.19, 0.04]} rotation={[0, -0.28, 0]}>
            {/* Hinge arm */}
            <mesh position={[-0.035, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.specularChrome}>
              <cylinderGeometry args={[0.012, 0.012, 0.07, 12]} />
            </mesh>
            {/* Bezel frame */}
            <mesh position={[-0.14, 0, 0]} material={assets.carbonLegMat} castShadow>
              <boxGeometry args={[0.21, 0.135, 0.018]} />
            </mesh>
            {/* Live animated waveform canvas display facing +Z */}
            <mesh position={[-0.14, 0, 0.01]} material={assets.lcdMat}>
              <planeGeometry args={[0.186, 0.114]} />
            </mesh>
          </group>

          {/* Rear Ocular Viewfinder Eyepiece with Tinted Optic */}
          <group position={[-0.09, 0.28, -0.22]} rotation={[0.08, 0, 0]}>
            <mesh
              geometry={assets.eyecupGeo}
              material={assets.rubberMat}
              rotation={[-Math.PI / 2, 0, 0]}
            />
            <mesh position={[0, 0, -0.022]} material={assets.lensGlassMat}>
              <circleGeometry args={[0.018, 20]} />
            </mesh>
          </group>

          {/* Dual Rotating Top Spoked Film Reels (Tandem Cinema Magazine) */}
          <group position={[0.04, 0.365, -0.14]}>
            {/* Sculpted mag bridge housing */}
            <mesh geometry={assets.magHousingGeo} material={mats.darkTitanium} position={[-0.04, -0.02, 0]} castShadow />
            {/* Front rotating spoked film reel */}
            <group ref={frontReelRef} position={[0.03, 0.115, 0.165]}>
              <mesh
                geometry={assets.reelFlangeGeo}
                material={mats.specularChrome}
                rotation={[0, Math.PI / 2, 0]}
                position={[0.028, 0, 0]}
                castShadow
              />
              <mesh
                geometry={assets.reelFlangeGeo}
                material={mats.darkTitanium}
                rotation={[0, Math.PI / 2, 0]}
                position={[-0.028, 0, 0]}
                castShadow
              />
              {/* Film pack cylinder inside reel */}
              <mesh rotation={[0, 0, Math.PI / 2]} material={assets.filmPackMat}>
                <cylinderGeometry args={[0.118, 0.118, 0.044, 28]} />
              </mesh>
              <mesh rotation={[0, 0, Math.PI / 2]} material={mats.anodizedCrimson}>
                <cylinderGeometry args={[0.032, 0.032, 0.078, 18]} />
              </mesh>
            </group>

            {/* Rear rotating spoked film reel */}
            <group ref={rearReelRef} position={[0.03, 0.095, -0.195]}>
              <mesh
                geometry={assets.reelFlangeGeo}
                material={mats.specularChrome}
                rotation={[0, Math.PI / 2, 0]}
                position={[0.028, 0, 0]}
                castShadow
              />
              <mesh
                geometry={assets.reelFlangeGeo}
                material={mats.darkTitanium}
                rotation={[0, Math.PI / 2, 0]}
                position={[-0.028, 0, 0]}
                castShadow
              />
              <mesh rotation={[0, 0, Math.PI / 2]} material={assets.filmPackMat}>
                <cylinderGeometry args={[0.112, 0.112, 0.044, 28]} />
              </mesh>
              <mesh rotation={[0, 0, Math.PI / 2]} material={mats.anodizedCrimson}>
                <cylinderGeometry args={[0.032, 0.032, 0.078, 18]} />
              </mesh>
            </group>
          </group>

          {/* 3-Ring Matte Lens Barrel + Follow-Focus Wheel + Matte Box */}
          <group position={[0, 0.175, 0.19]}>
            {/* Lathe lens barrel oriented along +Z */}
            <mesh
              geometry={assets.lensBarrelGeo}
              material={assets.carbonLegMat}
              rotation={[Math.PI / 2, 0, 0]}
              castShadow
            />
            {/* Knurled Ring 1: Focus (Anodized Crimson) */}
            <mesh position={[0, 0, 0.085]} rotation={[Math.PI / 2, 0, 0]} material={mats.anodizedCrimson}>
              <cylinderGeometry args={[0.0655, 0.0655, 0.026, 36]} />
            </mesh>
            {/* Knurled Ring 2: Zoom (Brushed Silver) */}
            <mesh position={[0, 0, 0.145]} rotation={[Math.PI / 2, 0, 0]} material={mats.specularChrome}>
              <cylinderGeometry args={[0.0705, 0.0705, 0.022, 36]} />
            </mesh>
            {/* Knurled Ring 3: Iris (Brushed Brass Accent) */}
            <mesh position={[0, 0, 0.205]} rotation={[Math.PI / 2, 0, 0]} material={mats.brushedBrass}>
              <cylinderGeometry args={[0.0745, 0.0745, 0.014, 36]} />
            </mesh>
            {/* Recessed glossy front glass lens element */}
            <mesh position={[0, 0, 0.215]} material={assets.lensGlassMat}>
              <sphereGeometry args={[0.056, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.34]} />
            </mesh>

            {/* Follow-focus gear wheel on right rail */}
            <mesh position={[0.086, -0.06, 0.088]} rotation={[0, Math.PI / 2, 0]} material={mats.specularChrome}>
              <cylinderGeometry args={[0.038, 0.038, 0.022, 24]} />
            </mesh>

            {/* Sculpted Trapezoidal Matte Box */}
            <group position={[0, 0, 0.27]}>
              <mesh geometry={assets.matteBoxGeo} material={assets.carbonLegMat} castShadow />
              {/* Dual side French flags */}
              <mesh position={[-0.175, 0, 0.065]} rotation={[0, -0.45, 0]} material={assets.carbonLegMat}>
                <boxGeometry args={[0.095, 0.19, 0.008]} />
              </mesh>
              <mesh position={[0.175, 0, 0.065]} rotation={[0, 0.45, 0]} material={assets.carbonLegMat}>
                <boxGeometry args={[0.095, 0.19, 0.008]} />
              </mesh>
              {/* Top brow French flag */}
              <mesh position={[0, 0.125, 0.07]} rotation={[0.42, 0, 0]} material={assets.carbonLegMat}>
                <boxGeometry args={[0.26, 0.085, 0.008]} />
              </mesh>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}
