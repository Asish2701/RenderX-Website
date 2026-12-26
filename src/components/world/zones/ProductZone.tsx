'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { ThreeEvent, useFrame, useThree } from '@react-three/fiber';
import gsap from 'gsap';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { getWorldMaterials } from '../materials';
import { PRODUCT_SPECS } from '../worldConfig';
import { useWorldStore, type ProductId } from '@/store/useWorldStore';
import { sound } from '@/lib/sound';

// ---------------------------------------------------------------------------
// Showroom Layout Constants (local origin (0,0,0), resting on y = 0, facing +Z)
// ---------------------------------------------------------------------------
const TIER1_R = 2.05;
const TIER1_H = 0.14;
const TIER2_R = 1.48;
const TIER2_H = 0.18;
const TIER3_R = 0.92;
const TIER3_H = 0.22;

const TIER2_TOP_Y = TIER1_H + TIER2_H; // 0.32 m
const TIER3_TOP_Y = TIER2_TOP_Y + TIER3_H; // 0.54 m
const RISER_H = 0.024;

const TURNTABLE_SPEED = 0.14; // rad/s
const INSPECT_LOCAL_POS: [number, number, number] = [0, 1.38, 2.15];
const INSPECT_SCALE = 1.32;

interface ProductPlacement {
  id: ProductId;
  pos: [number, number, number];
  rotY: number;
  label: string;
}

const PRODUCT_PLACEMENTS: Record<ProductId, ProductPlacement> = {
  brewva: {
    id: 'brewva',
    pos: [-1.06, TIER2_TOP_Y + RISER_H, 0.68],
    rotY: 0.34,
    label: 'Brewva — Calm Brew',
  },
  'french-essence': {
    id: 'french-essence',
    pos: [0.0, TIER3_TOP_Y, -0.04],
    rotY: 0.0,
    label: 'French Essence — Charm',
  },
  'lavie-luxe': {
    id: 'lavie-luxe',
    pos: [1.06, TIER2_TOP_Y + RISER_H, 0.66],
    rotY: -0.34,
    label: 'Lavie Luxe — Lily',
  },
};

// ---------------------------------------------------------------------------
// Texture & Procedural Canvas Helpers
// ---------------------------------------------------------------------------
function loadLabelTexture(
  url: string,
  options: {
    feather?: number;
    cleanAmberCorner?: boolean;
    cropInset?: number;
  },
  onReady: (tex: THREE.CanvasTexture) => void,
  cancelled: { value: boolean },
): void {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    if (cancelled.value) return;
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

    // Cleanly soften the tiny yellow corner prop artifact on lower-left of french-essence-label
    if (options.cleanAmberCorner) {
      const grad = ctx.createRadialGradient(
        sw * 0.02,
        sh * 0.86,
        sw * 0.02,
        sw * 0.05,
        sh * 0.84,
        sw * 0.34,
      );
      grad.addColorStop(0.0, 'rgba(68, 22, 6, 0.96)');
      grad.addColorStop(0.55, 'rgba(92, 34, 9, 0.72)');
      grad.addColorStop(1.0, 'rgba(92, 34, 9, 0.0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, sh * 0.56, sw * 0.42, sh * 0.44);
    }

    const feather = options.feather ?? 0;
    if (feather > 0) {
      const imgData = ctx.getImageData(0, 0, sw, sh);
      const data = imgData.data;
      const fx = Math.max(1, sw * feather);
      const fy = Math.max(1, sh * feather);
      for (let y = 0; y < sh; y++) {
        const dy = Math.min(y, sh - 1 - y);
        const vy = Math.min(1, dy / fy);
        for (let x = 0; x < sw; x++) {
          const dx = Math.min(x, sw - 1 - x);
          const vx = Math.min(1, dx / fx);
          const idx = (y * sw + x) * 4;
          const edge = Math.sin(vx * Math.PI * 0.5) * Math.sin(vy * Math.PI * 0.5);
          data[idx + 3] = Math.round(data[idx + 3] * edge);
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

function createLatteCremaTexture(size = 256): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;

  // Espresso crema radial gradient
  const grad = ctx.createRadialGradient(cx, cy, size * 0.06, cx, cy, size * 0.5);
  grad.addColorStop(0.0, '#b57b47');
  grad.addColorStop(0.68, '#8d562b');
  grad.addColorStop(0.92, '#5a3216');
  grad.addColorStop(1.0, '#3e210e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Microfoam latte art heart / rosetta petals
  ctx.save();
  ctx.translate(cx, cy + size * 0.06);
  const drawLeaf = (y: number, rx: number, ry: number, alpha: number) => {
    ctx.beginPath();
    ctx.fillStyle = `rgba(245, 232, 212, ${alpha})`;
    ctx.moveTo(0, y - ry);
    ctx.bezierCurveTo(rx * 1.15, y - ry * 0.9, rx * 1.1, y + ry * 0.7, 0, y + ry);
    ctx.bezierCurveTo(-rx * 1.1, y + ry * 0.7, -rx * 1.15, y - ry * 0.9, 0, y - ry);
    ctx.fill();
  };
  drawLeaf(-size * 0.14, size * 0.16, size * 0.11, 0.92);
  drawLeaf(-size * 0.01, size * 0.11, size * 0.08, 0.85);
  drawLeaf(size * 0.09, size * 0.075, size * 0.055, 0.8);
  // Inner crema heart swirl
  ctx.strokeStyle = 'rgba(138, 82, 38, 0.45)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -size * 0.25);
  ctx.lineTo(0, size * 0.18);
  ctx.stroke();
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createCausticsTexture(rgb: [number, number, number], size = 256): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const half = size / 2;
  ctx.clearRect(0, 0, size, size);

  const [r, g, b] = rgb;
  // Refracted golden/rose caustic ring + overlapping luminous petals (fake caustics, zero FBO cost!)
  const baseGrad = ctx.createRadialGradient(half, half, size * 0.08, half, half, half);
  baseGrad.addColorStop(0.0, `rgba(${r},${g},${b},0.16)`);
  baseGrad.addColorStop(0.45, `rgba(${r},${g},${b},0.42)`);
  baseGrad.addColorStop(0.68, `rgba(255,245,228,0.28)`);
  baseGrad.addColorStop(0.86, `rgba(${r},${g},${b},0.08)`);
  baseGrad.addColorStop(1.0, `rgba(${r},${g},${b},0.0)`);
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, size, size);

  ctx.save();
  ctx.translate(half, half);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    ctx.save();
    ctx.rotate(a);
    const rg = ctx.createRadialGradient(half * 0.34, 0, 2, half * 0.34, 0, half * 0.34);
    rg.addColorStop(0.0, `rgba(255,248,236,0.45)`);
    rg.addColorStop(0.5, `rgba(${r},${g},${b},0.18)`);
    rg.addColorStop(1.0, `rgba(${r},${g},${b},0.0)`);
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.ellipse(half * 0.34, 0, half * 0.24, half * 0.14, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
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
  grad.addColorStop(0.45, 'rgba(0, 0, 0, 0.38)');
  grad.addColorStop(0.78, 'rgba(0, 0, 0, 0.12)');
  grad.addColorStop(1.0, 'rgba(0, 0, 0, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

// ---------------------------------------------------------------------------
// Parametric Sculpted Geometries (ZERO primitive cubes!)
// ---------------------------------------------------------------------------

/** Evaluates a point on the stand-up gusseted pillow coffee pouch. */
function evalPouchPoint(
  theta: number,
  v: number,
  w = 0.42,
  h = 0.60,
  d = 0.175,
  out = new THREE.Vector3(),
): THREE.Vector3 {
  const cosT = Math.cos(theta); // +1 front (+Z), -1 back (-Z)
  const sinT = Math.sin(theta); // +1 right (+X), -1 left (-X)

  // Slight natural stand-up taper (wider near bottom fold, slightly slimmer near top crimp)
  const halfW = (w * 0.5) * THREE.MathUtils.lerp(1.04, 0.96, v);

  // Pillow belly depth profile: rounded base fold -> plump mid -> pinched flat top seal
  const bellyCurve = Math.sin(Math.pow(v, 0.72) * Math.PI * 0.95);
  const topPinch = v > 0.86 ? 1 - Math.pow((v - 0.86) / 0.14, 1.8) * 0.92 : 1.0;
  const botFlat = v < 0.08 ? THREE.MathUtils.lerp(0.74, 1.0, v / 0.08) : 1.0;
  const halfD = (d * 0.5) * (0.28 + 0.78 * bellyCurve) * topPinch * botFlat;

  // Soft side gusset indentation along ±X edges
  const sideMask = Math.pow(Math.abs(sinT), 3.0);
  const gussetPinch = 1 - sideMask * (0.22 * (1 - v * 0.45));

  // Squarish rounded pillow cross-section
  const sx = Math.sign(sinT) * Math.pow(Math.abs(sinT), 0.78) * halfW * gussetPinch;
  const sz = Math.sign(cosT) * Math.pow(Math.abs(cosT), 0.72) * halfD;

  // Gently tuck bottom edge inward to form a clean resting fold
  const y = v * h;
  return out.set(sx, y, sz);
}

function createCoffeePouchGeometry(): THREE.BufferGeometry {
  const segU = 44;
  const segV = 26;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const p = new THREE.Vector3();

  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV;
    for (let iu = 0; iu <= segU; iu++) {
      const u = iu / segU;
      const theta = u * Math.PI * 2;
      evalPouchPoint(theta, v, 0.42, 0.60, 0.175, p);
      positions.push(p.x, p.y, p.z);
      uvs.push(u, v);
    }
  }

  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * (segU + 1) + iu;
      const b = a + 1;
      const c = a + (segU + 1);
      const d = c + 1;
      indices.push(a, b, d);
      indices.push(a, d, c);
    }
  }

  // Bottom cap center fan so resting base is watertight
  const botCenterIdx = positions.length / 3;
  positions.push(0, 0, 0);
  uvs.push(0.5, 0.5);
  for (let iu = 0; iu < segU; iu++) {
    indices.push(botCenterIdx, iu + 1, iu);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/** Curved front decal shell hugging the exact coffee pouch contour (zero z-fighting). */
function createPouchLabelGeometry(aspect = 0.815): THREE.BufferGeometry {
  const cols = 16;
  const rows = 16;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const vMin = 0.16;
  const vMax = 0.80;
  const heightM = (vMax - vMin) * 0.60;
  const desiredW = heightM * aspect;
  const maxTheta = Math.min(1.08, (desiredW / 0.21) * 0.52);

  const p = new THREE.Vector3();
  const px = new THREE.Vector3();
  const py = new THREE.Vector3();

  for (let r = 0; r <= rows; r++) {
    const vf = r / rows;
    const v = THREE.MathUtils.lerp(vMin, vMax, vf);
    for (let c = 0; c <= cols; c++) {
      const uf = c / cols;
      const theta = THREE.MathUtils.lerp(-maxTheta, maxTheta, uf);
      evalPouchPoint(theta, v, 0.42, 0.60, 0.175, p);
      evalPouchPoint(theta + 0.015, v, 0.42, 0.60, 0.175, px);
      evalPouchPoint(theta, Math.min(1, v + 0.012), 0.42, 0.60, 0.175, py);
      const n = new THREE.Vector3()
        .crossVectors(px.sub(p), py.sub(p))
        .normalize();
      p.addScaledVector(n, 0.004);
      positions.push(p.x, p.y, p.z);
      uvs.push(uf, vf);
    }
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const a = r * (cols + 1) + c;
      const b = a + 1;
      const d = a + (cols + 1);
      const e = d + 1;
      indices.push(a, b, e);
      indices.push(a, e, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/** Heat-seal crimped top bar for the coffee pouch (separates cleanly in Exploded view). */
function createHeatSealBarGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  const hw = 0.205;
  const hh = 0.042;
  const r = 0.006;
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.016,
    bevelEnabled: true,
    bevelThickness: 0.003,
    bevelSize: 0.003,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -0.008);
  geo.computeVertexNormals();
  return geo;
}

/** Sculpted stoneware latte mug profile + saucer + D-handle. */
function createCeramicSetGeometries() {
  const saucerPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.088, 0.0),
    new THREE.Vector2(0.118, 0.008),
    new THREE.Vector2(0.158, 0.024),
    new THREE.Vector2(0.162, 0.028),
    new THREE.Vector2(0.150, 0.030),
    new THREE.Vector2(0.105, 0.016),
    new THREE.Vector2(0.072, 0.012),
    new THREE.Vector2(0.0, 0.012),
  ];
  const saucer = new THREE.LatheGeometry(saucerPts, 40);
  saucer.computeVertexNormals();

  // Thick-walled stoneware mug with smooth inner cavity (outward CCW profile + extra belly vertex)
  const mugPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.068, 0.0),
    new THREE.Vector2(0.076, 0.008),
    new THREE.Vector2(0.098, 0.048),
    new THREE.Vector2(0.1045, 0.084),
    new THREE.Vector2(0.106, 0.115),
    new THREE.Vector2(0.1055, 0.148),
    new THREE.Vector2(0.104, 0.175),
    new THREE.Vector2(0.099, 0.180),
    new THREE.Vector2(0.092, 0.175),
    new THREE.Vector2(0.090, 0.110),
    new THREE.Vector2(0.068, 0.022),
    new THREE.Vector2(0.0, 0.018),
  ];
  const mug = new THREE.LatheGeometry(mugPts, 48);
  mug.computeVertexNormals();

  // D-shaped ergonomic handle
  const handleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.094, 0.148, 0),
    new THREE.Vector3(0.148, 0.146, 0),
    new THREE.Vector3(0.162, 0.098, 0),
    new THREE.Vector3(0.140, 0.056, 0),
    new THREE.Vector3(0.088, 0.052, 0),
  ]);
  const handle = new THREE.TubeGeometry(handleCurve, 24, 0.0115, 10, false);

  // Matching curved front mark shell on mug exterior (proud of LatheGeometry belly at r=0.106)
  const mugLabel = new THREE.CylinderGeometry(
    0.1115,
    0.1055,
    0.086,
    28,
    1,
    true,
    -0.46,
    0.92,
  );

  // Companion takeaway paper cup + snap lid
  const cupPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.060, 0.0),
    new THREE.Vector2(0.086, 0.245),
    new THREE.Vector2(0.091, 0.252),
    new THREE.Vector2(0.082, 0.252),
    new THREE.Vector2(0.058, 0.012),
    new THREE.Vector2(0.0, 0.012),
  ];
  const takeawayCup = new THREE.LatheGeometry(cupPts, 36);
  takeawayCup.computeVertexNormals();

  const cupLabel = new THREE.CylinderGeometry(
    0.085,
    0.069,
    0.155,
    24,
    1,
    true,
    -0.62,
    1.24,
  );

  const lidPts = [
    new THREE.Vector2(0.0, 0.036),
    new THREE.Vector2(0.068, 0.036),
    new THREE.Vector2(0.078, 0.022),
    new THREE.Vector2(0.095, 0.016),
    new THREE.Vector2(0.097, 0.0),
    new THREE.Vector2(0.088, 0.0),
    new THREE.Vector2(0.086, 0.010),
    new THREE.Vector2(0.0, 0.024),
  ];
  const takeawayLid = new THREE.LatheGeometry(lidPts, 36);
  takeawayLid.computeVertexNormals();

  return { saucer, mug, handle, mugLabel, takeawayCup, cupLabel, takeawayLid };
}

/** Teardrop luxury amber glass flacon geometries for French Essence — Charm. */
function createAmberFlaconGeometries() {
  const outerPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.145, 0.0),
    new THREE.Vector2(0.190, 0.030),
    new THREE.Vector2(0.214, 0.145),
    new THREE.Vector2(0.212, 0.305),
    new THREE.Vector2(0.184, 0.435),
    new THREE.Vector2(0.118, 0.520),
    new THREE.Vector2(0.072, 0.556),
    new THREE.Vector2(0.068, 0.605),
    new THREE.Vector2(0.076, 0.615),
    new THREE.Vector2(0.056, 0.615),
    new THREE.Vector2(0.056, 0.542),
    new THREE.Vector2(0.0, 0.542),
  ];
  const bottle = new THREE.LatheGeometry(outerPts, 48);

  const liquidPts = [
    new THREE.Vector2(0.0, 0.048),
    new THREE.Vector2(0.140, 0.052),
    new THREE.Vector2(0.182, 0.148),
    new THREE.Vector2(0.180, 0.300),
    new THREE.Vector2(0.156, 0.415),
    new THREE.Vector2(0.118, 0.460),
    new THREE.Vector2(0.0, 0.460),
  ];
  const liquid = new THREE.LatheGeometry(liquidPts, 40);

  // Delicate curved dip tube running to lower left corner inside liquid
  const dipCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.585, 0),
    new THREE.Vector3(0, 0.36, 0),
    new THREE.Vector3(-0.015, 0.18, 0.008),
    new THREE.Vector3(-0.075, 0.058, 0.022),
  ]);
  const dipTube = new THREE.TubeGeometry(dipCurve, 22, 0.0075, 8, false);

  // Crimped metallic collar & atomizer
  const collarPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.074, 0.0),
    new THREE.Vector2(0.078, 0.018),
    new THREE.Vector2(0.072, 0.036),
    new THREE.Vector2(0.076, 0.058),
    new THREE.Vector2(0.068, 0.074),
    new THREE.Vector2(0.052, 0.078),
    new THREE.Vector2(0.052, 0.116),
    new THREE.Vector2(0.046, 0.122),
    new THREE.Vector2(0.0, 0.122),
  ];
  const collar = new THREE.LatheGeometry(collarPts, 36);

  // Curved front label plate sitting cleanly against flattened front belly (scaleZ = 0.72)
  const labelArc = new THREE.CylinderGeometry(0.214, 0.214, 0.305, 28, 1, true, -0.58, 1.16);
  // Subtle recessed gold trim backing just behind the curved label
  const labelTrim = new THREE.CylinderGeometry(0.2125, 0.2125, 0.320, 28, 1, true, -0.61, 1.22);

  return { bottle, liquid, dipTube, collar, labelArc, labelTrim };
}

/** Faceted octagonal blush-pink crystal bottle geometries for Lavie Luxe — Lily. */
function createOctagonalShape(rx: number, rz: number, chamfer = 0.32): THREE.Shape {
  const cx = rx * (1 - chamfer);
  const cz = rz * (1 - chamfer);
  const s = new THREE.Shape();
  s.moveTo(-cx, -rz);
  s.lineTo(cx, -rz);
  s.lineTo(rx, -cz);
  s.lineTo(rx, cz);
  s.lineTo(cx, rz);
  s.lineTo(-cx, rz);
  s.lineTo(-rx, cz);
  s.lineTo(-rx, -cz);
  s.closePath();
  return s;
}

function createRoseFlaconGeometries() {
  const outerShape = createOctagonalShape(0.205, 0.125, 0.28);
  const body = new THREE.ExtrudeGeometry(outerShape, {
    depth: 0.44,
    bevelEnabled: true,
    bevelThickness: 0.036,
    bevelSize: 0.024,
    bevelSegments: 3,
    curveSegments: 4,
  });
  // Rotate so height extends along +Y and resting base is at y = 0
  body.rotateX(-Math.PI / 2);
  body.translate(0, 0.036, 0);
  body.computeVertexNormals();

  // Inner liquid core
  const liquidShape = createOctagonalShape(0.168, 0.095, 0.28);
  const liquid = new THREE.ExtrudeGeometry(liquidShape, {
    depth: 0.33,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.012,
    bevelSegments: 2,
  });
  liquid.rotateX(-Math.PI / 2);
  liquid.translate(0, 0.072, 0);
  liquid.computeVertexNormals();

  // Slightly angled dip tube
  const dipCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.51, 0),
    new THREE.Vector3(0.012, 0.34, 0),
    new THREE.Vector3(0.032, 0.18, 0.008),
    new THREE.Vector3(0.088, 0.074, 0.014),
  ]);
  const dipTube = new THREE.TubeGeometry(dipCurve, 20, 0.007, 8, false);

  // Rose-gold crimped collar + sprayer head
  const collarPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.072, 0.0),
    new THREE.Vector2(0.075, 0.022),
    new THREE.Vector2(0.068, 0.044),
    new THREE.Vector2(0.071, 0.062),
    new THREE.Vector2(0.064, 0.078),
    new THREE.Vector2(0.046, 0.082),
    new THREE.Vector2(0.046, 0.114),
    new THREE.Vector2(0.040, 0.118),
    new THREE.Vector2(0.0, 0.118),
  ];
  const collar = new THREE.LatheGeometry(collarPts, 32);

  // Rectangular faceted crystal T-cap (stem + wide architectural crown)
  const capStem = new RoundedBoxGeometry(0.115, 0.085, 0.095, 3, 0.014);
  capStem.translate(0, 0.0425, 0);
  const capCrown = new RoundedBoxGeometry(0.265, 0.138, 0.125, 3, 0.018);
  capCrown.translate(0, 0.145, 0);

  // Flat front label plate cleanly seated on the front octagonal face (z = 0.149)
  const labelPlate = new THREE.PlaneGeometry(0.255, 0.259);
  const labelTrim = new RoundedBoxGeometry(0.272, 0.276, 0.006, 2, 0.002);

  return { body, liquid, dipTube, collar, capStem, capCrown, labelPlate, labelTrim };
}

// ---------------------------------------------------------------------------
// Exploded Callout Hairline Helper
// ---------------------------------------------------------------------------
function ExplodeGuideLine({
  visible,
  from,
  to,
  color = '#F8E3C7',
}: {
  visible: boolean;
  from: [number, number, number];
  to: [number, number, number];
  color?: string;
}) {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute(
      'position',
      new THREE.Float32BufferAttribute([...from, ...to], 3),
    );
    return g;
  }, [from, to]);

  useEffect(() => () => geo.dispose(), [geo]);

  if (!visible) return null;
  return (
    <lineSegments geometry={geo}>
      <lineBasicMaterial color={color} transparent opacity={0.38} />
    </lineSegments>
  );
}

// ---------------------------------------------------------------------------
// Product Wrapper with Shared Glide / 360° Drag / Wheel Zoom / View Mode
// ---------------------------------------------------------------------------
interface ProductTextures {
  brewvaBag: THREE.CanvasTexture | null;
  brewvaCup: THREE.CanvasTexture | null;
  brewvaMug: THREE.CanvasTexture | null;
  latteCrema: THREE.CanvasTexture;
  frenchEssence: THREE.CanvasTexture | null;
  lavieLuxe: THREE.CanvasTexture | null;
}

interface ProductUnitProps {
  id: ProductId;
  placement: ProductPlacement;
  turntableRef: React.RefObject<THREE.Group | null>;
  onHoverChange: (id: ProductId | null) => void;
  textures: ProductTextures;
  sharedMats: ReturnType<typeof getWorldMaterials>;
}

function ProductUnit({
  id,
  placement,
  turntableRef,
  onHoverChange,
  textures,
  sharedMats,
}: ProductUnitProps) {
  const anchorRef = useRef<THREE.Group>(null);
  const spinRef = useRef<THREE.Group>(null);

  // Explodable part refs
  const topSealRef = useRef<THREE.Group>(null);
  const bagLabelRef = useRef<THREE.Group>(null);
  const mugGroupRef = useRef<THREE.Group>(null);
  const cremaRef = useRef<THREE.Mesh>(null);
  const takeawayLidRef = useRef<THREE.Mesh>(null);

  const capRef = useRef<THREE.Group>(null);
  const collarRef = useRef<THREE.Group>(null);
  const dipTubeRef = useRef<THREE.Mesh>(null);
  const liquidRef = useRef<THREE.Mesh>(null);
  const flaconLabelRef = useRef<THREE.Group>(null);

  const selectedProduct = useWorldStore((s) => s.selectedProduct);
  const productViewMode = useWorldStore((s) => s.productViewMode);
  const selectProduct = useWorldStore((s) => s.selectProduct);
  const setHoverLabel = useWorldStore((s) => s.setHoverLabel);
  const reducedMotion = useWorldStore((s) => s.reducedMotion);
  const activeZone = useWorldStore((s) => s.activeZone);

  const { gl } = useThree();
  const [hovered, setHovered] = useState(false);

  const isSelected = selectedProduct === id;
  const isDimmed = selectedProduct !== null && !isSelected;
  const isExploded = isSelected && productViewMode === 'exploded';
  const isLabelView = isSelected && productViewMode === 'label';

  const dragState = useRef({
    dragging: false,
    lastX: 0,
    lastY: 0,
    rotY: 0,
    rotX: 0,
    velY: 0,
    velX: 0,
    zoom: 1,
    targetZoom: 1,
  });

  // Geometries per product (disposed cleanly on unmount)
  const geos = useMemo(() => {
    if (id === 'brewva') {
      return {
        type: 'brewva' as const,
        pouch: createCoffeePouchGeometry(),
        pouchLabel: createPouchLabelGeometry(0.815),
        heatSeal: createHeatSealBarGeometry(),
        ...createCeramicSetGeometries(),
      };
    }
    if (id === 'french-essence') {
      return {
        type: 'french-essence' as const,
        ...createAmberFlaconGeometries(),
      };
    }
    return {
      type: 'lavie-luxe' as const,
      ...createRoseFlaconGeometries(),
    };
  }, [id]);

  // Fast, high-clarity luxury perfume glass (avoids costly per-frame full-scene transmission FBO!)
  const localMats = useMemo(() => {
    const amberGlass = new THREE.MeshPhysicalMaterial({
      color: '#d48234',
      emissive: '#5c2808',
      emissiveIntensity: 0.22,
      metalness: 0.08,
      roughness: 0.05,
      transparent: true,
      opacity: 0.54,
      depthWrite: false,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      envMapIntensity: 1.65,
    });

    const roseGlass = new THREE.MeshPhysicalMaterial({
      color: '#edb6c3',
      emissive: '#5c2032',
      emissiveIntensity: 0.2,
      metalness: 0.06,
      roughness: 0.05,
      transparent: true,
      opacity: 0.52,
      depthWrite: false,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      envMapIntensity: 1.68,
    });

    const crystalCap = new THREE.MeshPhysicalMaterial({
      color: '#f5e2e7',
      metalness: 0.12,
      roughness: 0.04,
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      envMapIntensity: 1.65,
    });

    const roseGold = new THREE.MeshStandardMaterial({
      color: '#d89b8d',
      metalness: 0.94,
      roughness: 0.2,
      envMapIntensity: 1.4,
    });

    const luxuryGold = new THREE.MeshStandardMaterial({
      color: '#d9b36c',
      metalness: 0.94,
      roughness: 0.2,
      envMapIntensity: 1.45,
    });

    const coffeeBrown = new THREE.MeshStandardMaterial({
      color: '#492F2A',
      roughness: 0.58,
      metalness: 0.04,
    });

    const amberLiquid = new THREE.MeshPhysicalMaterial({
      color: '#c46a18',
      emissive: '#5c2808',
      emissiveIntensity: 0.34,
      roughness: 0.08,
      metalness: 0.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      transparent: true,
      opacity: 0.9,
    });

    const roseLiquid = new THREE.MeshPhysicalMaterial({
      color: '#d4748c',
      emissive: '#5c2032',
      emissiveIntensity: 0.3,
      roughness: 0.08,
      metalness: 0.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      transparent: true,
      opacity: 0.88,
    });

    const dipTubeMat = new THREE.MeshPhysicalMaterial({
      color: '#efe7db',
      roughness: 0.22,
      transparent: true,
      opacity: 0.55,
    });

    // Double-sided ceramic material toned gently so mug never blows out pure white
    const ceramicDoubleSide = sharedMats.ceramicCream.clone();
    ceramicDoubleSide.color.set('#ddd0be');
    ceramicDoubleSide.roughness = 0.38;
    ceramicDoubleSide.clearcoat = 0.32;
    ceramicDoubleSide.envMapIntensity = 0.45;
    ceramicDoubleSide.side = THREE.DoubleSide;
    ceramicDoubleSide.shadowSide = THREE.FrontSide;

    return {
      amberGlass,
      roseGlass,
      crystalCap,
      roseGold,
      luxuryGold,
      coffeeBrown,
      amberLiquid,
      roseLiquid,
      dipTubeMat,
      ceramicDoubleSide,
    };
  }, [sharedMats.ceramicCream]);

  useEffect(() => {
    return () => {
      if (geos.type === 'brewva') {
        geos.pouch.dispose();
        geos.pouchLabel.dispose();
        geos.heatSeal.dispose();
        geos.saucer.dispose();
        geos.mug.dispose();
        geos.handle.dispose();
        geos.mugLabel.dispose();
        geos.takeawayCup.dispose();
        geos.cupLabel.dispose();
        geos.takeawayLid.dispose();
      } else if (geos.type === 'french-essence') {
        geos.bottle.dispose();
        geos.liquid.dispose();
        geos.dipTube.dispose();
        geos.collar.dispose();
        geos.labelArc.dispose();
        geos.labelTrim.dispose();
      } else {
        geos.body.dispose();
        geos.liquid.dispose();
        geos.dipTube.dispose();
        geos.collar.dispose();
        geos.capStem.dispose();
        geos.capCrown.dispose();
        geos.labelPlate.dispose();
        geos.labelTrim.dispose();
      }
      Object.values(localMats).forEach((m) => m.dispose());
    };
  }, [geos, localMats]);

  // Glide product to exact world showcase center [0, 1.38, 2.15] (countering turntable rotation cleanly!)
  useEffect(() => {
    const anchor = anchorRef.current;
    if (!anchor) return;

    gsap.killTweensOf(anchor.position);
    gsap.killTweensOf(anchor.rotation);
    gsap.killTweensOf(anchor.scale);

    const dur = reducedMotion ? 0.01 : 0.92;
    if (isSelected) {
      const turnAngle = turntableRef.current?.rotation.y ?? 0;
      const cosA = Math.cos(-turnAngle);
      const sinA = Math.sin(-turnAngle);
      // Transform desired zone-local [0, 1.38, 2.15] into turntable-local space
      const tx = INSPECT_LOCAL_POS[0] * cosA + INSPECT_LOCAL_POS[2] * sinA;
      const tz = -INSPECT_LOCAL_POS[0] * sinA + INSPECT_LOCAL_POS[2] * cosA;

      dragState.current.velX = 0;
      dragState.current.velY = 0;
      dragState.current.targetZoom = 1;
      dragState.current.zoom = 1;

      gsap.to(anchor.position, {
        x: tx,
        y: INSPECT_LOCAL_POS[1] - 0.36, // center product body optically around y=1.38
        z: tz,
        duration: dur,
        ease: 'power3.out',
      });
      gsap.to(anchor.rotation, {
        x: 0,
        y: -turnAngle,
        z: 0,
        duration: dur,
        ease: 'power3.out',
      });
    } else {
      const restScale = isDimmed ? 0.88 : 1.0;
      gsap.to(anchor.position, {
        x: placement.pos[0],
        y: placement.pos[1],
        z: placement.pos[2],
        duration: dur,
        ease: 'power3.inOut',
      });
      gsap.to(anchor.rotation, {
        x: 0,
        y: placement.rotY,
        z: 0,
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
        rotY: 0,
        duration: dur * 0.8,
        ease: 'power2.out',
      });
    }
  }, [isSelected, isDimmed, placement, reducedMotion, turntableRef]);

  // View mode reaction: 'assembled' | 'exploded' | 'label'
  useEffect(() => {
    const dur = reducedMotion ? 0.01 : 0.72;
    const ease = 'power3.out';

    if (id === 'brewva') {
      if (topSealRef.current) {
        gsap.to(topSealRef.current.position, {
          y: isExploded ? 0.84 : 0.60,
          duration: dur,
          ease,
        });
      }
      if (bagLabelRef.current) {
        gsap.to(bagLabelRef.current.position, {
          z: isExploded ? 0.14 : 0,
          duration: dur,
          ease,
        });
      }
      if (mugGroupRef.current) {
        gsap.to(mugGroupRef.current.position, {
          y: isExploded ? 0.11 : 0.012,
          duration: dur,
          ease,
        });
      }
      if (cremaRef.current) {
        gsap.to(cremaRef.current.position, {
          y: isExploded ? 0.27 : 0.156,
          duration: dur,
          ease,
        });
      }
      if (takeawayLidRef.current) {
        gsap.to(takeawayLidRef.current.position, {
          y: isExploded ? 0.48 : 0.244,
          duration: dur,
          ease,
        });
      }
    } else {
      if (capRef.current) {
        gsap.to(capRef.current.position, {
          y:
            id === 'french-essence'
              ? isExploded
                ? 0.72 + 0.30
                : 0.72
              : isExploded
                ? 0.625 + 0.32
                : 0.625,
          duration: dur,
          ease,
        });
      }
      if (collarRef.current) {
        gsap.to(collarRef.current.position, {
          y:
            id === 'french-essence'
              ? isExploded
                ? 0.55 + 0.15
                : 0.55
              : isExploded
                ? 0.505 + 0.16
                : 0.505,
          duration: dur,
          ease,
        });
      }
      if (dipTubeRef.current) {
        gsap.to(dipTubeRef.current.position, {
          x: 0,
          y: isExploded ? 0.08 : 0,
          duration: dur,
          ease,
        });
        gsap.to(dipTubeRef.current.rotation, {
          z: 0,
          duration: dur,
          ease,
        });
      }
      if (liquidRef.current) {
        gsap.to(liquidRef.current.position, {
          y: isExploded ? 0.04 : 0,
          duration: dur,
          ease,
        });
      }
      if (flaconLabelRef.current) {
        gsap.to(flaconLabelRef.current.position, {
          z: isExploded ? 0.11 : 0,
          duration: dur,
          ease,
        });
      }
    }

    // Label close-up rotates cleanly front-facing and zooms in closely
    if (isLabelView) {
      const cur = dragState.current.rotY;
      let diff = (0 - cur) % (Math.PI * 2);
      if (diff > Math.PI) diff -= Math.PI * 2;
      if (diff < -Math.PI) diff += Math.PI * 2;
      dragState.current.velX = 0;
      dragState.current.velY = 0;
      gsap.to(dragState.current, {
        rotY: cur + diff,
        rotX: -0.06,
        targetZoom: 1.54,
        duration: dur,
        ease: 'power3.inOut',
      });
    } else if (isSelected) {
      gsap.to(dragState.current, {
        targetZoom: isExploded ? 0.88 : 1.0,
        rotX: isExploded ? 0.06 : 0,
        duration: dur,
        ease: 'power2.out',
      });
    }
  }, [isSelected, isExploded, isLabelView, id, reducedMotion]);

  // 360° pointer drag + damped inertia + wheel zoom (0.85–1.65)
  useEffect(() => {
    if (!isSelected) return;

    const handleMove = (e: PointerEvent) => {
      if (!dragState.current.dragging) return;
      const dx = e.clientX - dragState.current.lastX;
      const dy = e.clientY - dragState.current.lastY;
      dragState.current.lastX = e.clientX;
      dragState.current.lastY = e.clientY;
      dragState.current.rotY += dx * 0.011;
      dragState.current.rotX = THREE.MathUtils.clamp(
        dragState.current.rotX + dy * 0.006,
        -0.46,
        0.46,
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
        1.65,
      );
    };

    const domEl = gl.domElement;
    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    domEl.addEventListener('wheel', handleWheel, { passive: false });

    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      domEl.removeEventListener('wheel', handleWheel);
    };
  }, [isSelected, gl.domElement, hovered]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const anchor = anchorRef.current;
    const spin = spinRef.current;
    if (!anchor || !spin) return;

    if (isSelected) {
      if (!dragState.current.dragging) {
        dragState.current.rotY += dragState.current.velY;
        dragState.current.rotX = THREE.MathUtils.clamp(
          dragState.current.rotX + dragState.current.velX,
          -0.46,
          0.46,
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
      spin.rotation.y = THREE.MathUtils.damp(spin.rotation.y, 0, 5.5, delta);
      spin.rotation.x = THREE.MathUtils.damp(spin.rotation.x, 0, 5.5, delta);
      const desiredS = hovered && !isDimmed ? 1.045 : isDimmed ? 0.88 : 1.0;
      anchor.scale.setScalar(THREE.MathUtils.damp(anchor.scale.x, desiredS, 8, delta));
    }
  });

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    if (activeZone !== 'product' && selectedProduct === null) {
      setHoverLabel(`${placement.label} · Inspect`);
    } else {
      setHoverLabel(isSelected ? `${placement.label} · Drag 360°` : placement.label);
    }
    setHovered(true);
    onHoverChange(id);
    if (!dragState.current.dragging) {
      document.body.style.cursor = isSelected ? 'grab' : 'pointer';
    }
  };

  const handlePointerOut = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setHovered(false);
    onHoverChange(null);
    setHoverLabel(null);
    if (!dragState.current.dragging) document.body.style.cursor = '';
  };

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    if (!isSelected) return;
    e.stopPropagation();
    gsap.killTweensOf(dragState.current);
    dragState.current.dragging = true;
    dragState.current.lastX = e.clientX;
    dragState.current.lastY = e.clientY;
    dragState.current.velX = 0;
    dragState.current.velY = 0;
    document.body.style.cursor = 'grabbing';
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (isSelected) return;
    if (useWorldStore.getState().audioEnabled) {
      sound.setEnabled(true);
      sound.playUiClick();
    }
    selectProduct(id);
  };

  const spec = PRODUCT_SPECS.find((p) => p.id === id);

  return (
    <group
      ref={anchorRef}
      position={placement.pos}
      rotation={[0, placement.rotY, 0]}
      name={`product-${id}`}
    >
      <group
        ref={spinRef}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
        onPointerDown={handlePointerDown}
        onClick={handleClick}
        userData={{ title: spec?.title }}
      >
        {geos.type === 'brewva' && (
          <group name="brewva-assembly">
            {/* Gusseted Kraft Coffee Bag */}
            <group position={[-0.14, 0, -0.02]}>
              <mesh geometry={geos.pouch} material={sharedMats.kraftPaper} castShadow receiveShadow />

              {/* Curved Front Brewva Label */}
              <group ref={bagLabelRef}>
                {textures.brewvaBag && (
                  <mesh geometry={geos.pouchLabel}>
                    <meshStandardMaterial
                      map={textures.brewvaBag}
                      roughness={0.86}
                      metalness={0.0}
                      transparent
                      alphaTest={0.02}
                    />
                  </mesh>
                )}
              </group>

              {/* Aroma Degassing Valve Disc on front upper face */}
              <mesh position={[0, 0.49, 0.045]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.022, 0.022, 0.008, 20]} />
                <meshStandardMaterial color="#492F2A" roughness={0.62} />
              </mesh>

              {/* Crimped Heat-Seal Top Fin Bar */}
              <group ref={topSealRef} position={[0, 0.60, 0]}>
                <mesh geometry={geos.heatSeal} material={sharedMats.kraftPaper} castShadow />
                {/* Subtle embossed vertical heat-crimp ribs */}
                {[-0.16, -0.11, -0.06, -0.01, 0.04, 0.09, 0.14].map((rx) => (
                  <mesh key={rx} position={[rx, 0, 0.0085]}>
                    <cylinderGeometry args={[0.0018, 0.0018, 0.056, 6]} />
                    <meshStandardMaterial color="#a6835c" roughness={0.9} metalness={0.0} />
                  </mesh>
                ))}
              </group>

              <ExplodeGuideLine visible={isExploded} from={[0, 0.58, 0]} to={[0, 0.82, 0]} />
            </group>

            {/* Ceramic Latte Cup + Saucer (shifted cleanly outside Tier 3 pedestal edge) */}
            <group position={[0.14, 0, 0.30]}>
              <mesh geometry={geos.saucer} material={localMats.ceramicDoubleSide} castShadow receiveShadow />

              <group ref={mugGroupRef} position={[0, 0.012, 0]}>
                <mesh geometry={geos.mug} material={localMats.ceramicDoubleSide} castShadow receiveShadow />
                <mesh geometry={geos.handle} material={localMats.ceramicDoubleSide} castShadow />
                {textures.brewvaMug && (
                  <mesh geometry={geos.mugLabel} position={[0, 0.106, 0]} renderOrder={2}>
                    <meshPhysicalMaterial
                      map={textures.brewvaMug}
                      roughness={0.28}
                      clearcoat={0.55}
                      transparent
                      alphaTest={0.04}
                      depthWrite={false}
                      polygonOffset
                      polygonOffsetFactor={-2}
                      polygonOffsetUnits={-2}
                    />
                  </mesh>
                )}
              </group>

              {/* Glossy Espresso Crema Latte Art Disk */}
              <mesh
                ref={cremaRef}
                position={[0, 0.156, 0]}
                rotation={[-Math.PI / 2, 0, 0]}
              >
                <circleGeometry args={[0.090, 32]} />
                <meshPhysicalMaterial
                  map={textures.latteCrema}
                  roughness={0.14}
                  clearcoat={0.85}
                  clearcoatRoughness={0.08}
                />
              </mesh>
              <ExplodeGuideLine visible={isExploded} from={[0, 0.02, 0]} to={[0, 0.26, 0]} />
            </group>

            {/* Companion Paper Takeaway Cup (rear right) */}
            <group position={[0.22, 0, -0.22]} rotation={[0, -0.45, 0]}>
              <mesh geometry={geos.takeawayCup} material={localMats.ceramicDoubleSide} castShadow receiveShadow />
              {textures.brewvaCup && (
                <mesh geometry={geos.cupLabel} position={[0, 0.125, 0]}>
                  <meshStandardMaterial
                    map={textures.brewvaCup}
                    roughness={0.82}
                    transparent
                    alphaTest={0.03}
                  />
                </mesh>
              )}
              <mesh
                ref={takeawayLidRef}
                geometry={geos.takeawayLid}
                material={localMats.coffeeBrown}
                position={[0, 0.244, 0]}
                castShadow
              />
              <ExplodeGuideLine visible={isExploded} from={[0, 0.25, 0]} to={[0, 0.48, 0]} />
            </group>
          </group>
        )}

        {geos.type === 'french-essence' && (
          <group name="french-essence-assembly">
            {/* Inner Amber Liquid Core */}
            <mesh
              ref={liquidRef}
              geometry={geos.liquid}
              material={localMats.amberLiquid}
              scale={[1.04, 1, 0.70]}
            />

            {/* Vertical Dip Tube inside bottle */}
            <mesh
              ref={dipTubeRef}
              geometry={geos.dipTube}
              material={localMats.dipTubeMat}
            />

            {/* Outer Rounded Teardrop Amber Glass Flacon */}
            <mesh
              geometry={geos.bottle}
              material={localMats.amberGlass}
              scale={[1.06, 1, 0.72]}
              castShadow
              receiveShadow
            />

            {/* Curved Front Label Plate — proud of amberGlass, opaque for razor-sharp gold type */}
            <group ref={flaconLabelRef}>
              <mesh
                geometry={geos.labelTrim}
                material={localMats.luxuryGold}
                position={[0, 0.255, 0.004]}
                scale={[1.078, 1, 0.742]}
              />
              {textures.frenchEssence && (
                <mesh
                  geometry={geos.labelArc}
                  position={[0, 0.255, 0.011]}
                  scale={[1.084, 1, 0.752]}
                  renderOrder={4}
                >
                  <meshStandardMaterial
                    map={textures.frenchEssence}
                    roughness={0.58}
                    metalness={0.05}
                    envMapIntensity={0.45}
                    polygonOffset
                    polygonOffsetFactor={-2}
                    polygonOffsetUnits={-2}
                  />
                </mesh>
              )}
            </group>

            {/* Crimped Gold Metallic Atomizer Collar */}
            <group ref={collarRef} position={[0, 0.55, 0]}>
              <mesh geometry={geos.collar} material={localMats.luxuryGold} castShadow />
              {/* Miniature atomizer spray orifice */}
              <mesh position={[0, 0.095, 0.052]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.011, 0.011, 0.008, 16]} />
                <meshStandardMaterial color="#18181b" roughness={0.4} />
              </mesh>
            </group>

            {/* Spherical Brushed-Gold Ball Cap */}
            <group ref={capRef} position={[0, 0.72, 0]}>
              <mesh position={[0, 0.09, 0]} material={localMats.luxuryGold} castShadow>
                <sphereGeometry args={[0.105, 36, 32]} />
              </mesh>
              <mesh position={[0, -0.005, 0]} material={localMats.luxuryGold}>
                <cylinderGeometry args={[0.068, 0.076, 0.036, 32]} />
              </mesh>
            </group>

            <ExplodeGuideLine visible={isExploded} from={[0, 0.55, 0]} to={[0, 1.32, 0]} />
            <ExplodeGuideLine visible={isExploded} from={[0, 0.255, 0.15]} to={[0, 0.255, 0.34]} />
          </group>
        )}

        {geos.type === 'lavie-luxe' && (
          <group name="lavie-luxe-assembly">
            {/* Inner Rose Liquid Core */}
            <mesh
              ref={liquidRef}
              geometry={geos.liquid}
              material={localMats.roseLiquid}
            />

            {/* Dip Tube */}
            <mesh
              ref={dipTubeRef}
              geometry={geos.dipTube}
              material={localMats.dipTubeMat}
            />

            {/* Faceted Octagonal Blush-Pink Glass Bottle */}
            <mesh
              geometry={geos.body}
              material={localMats.roseGlass}
              castShadow
              receiveShadow
            />

            {/* Rose-Gold Glass Neck Transition */}
            <mesh position={[0, 0.495, 0]} material={localMats.roseGold}>
              <cylinderGeometry args={[0.064, 0.078, 0.035, 24]} />
            </mesh>

            {/* Front Faceted Label Plate — proud of roseGlass & opaque for razor-sharp gold type */}
            <group ref={flaconLabelRef}>
              <mesh
                geometry={geos.labelTrim}
                material={localMats.roseGold}
                position={[0, 0.255, 0.151]}
              />
              {textures.lavieLuxe && (
                <mesh geometry={geos.labelPlate} position={[0, 0.255, 0.159]} renderOrder={4}>
                  <meshStandardMaterial
                    map={textures.lavieLuxe}
                    roughness={0.56}
                    metalness={0.05}
                    envMapIntensity={0.42}
                    polygonOffset
                    polygonOffsetFactor={-2}
                    polygonOffsetUnits={-2}
                  />
                </mesh>
              )}
            </group>

            {/* Rose-Gold Crimped Atomizer Collar */}
            <group ref={collarRef} position={[0, 0.505, 0]}>
              <mesh geometry={geos.collar} material={localMats.roseGold} castShadow />
              <mesh position={[0, 0.095, 0.046]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.01, 0.01, 0.008, 16]} />
                <meshStandardMaterial color="#18181b" roughness={0.4} />
              </mesh>
            </group>

            {/* Rectangular Crystal T-Cap */}
            <group ref={capRef} position={[0, 0.625, 0]}>
              <mesh geometry={geos.capStem} material={localMats.roseGold} castShadow />
              <mesh geometry={geos.capCrown} material={localMats.crystalCap} castShadow />
            </group>

            <ExplodeGuideLine visible={isExploded} from={[0, 0.51, 0]} to={[0, 1.26, 0]} color="#f5ccd5" />
            <ExplodeGuideLine visible={isExploded} from={[0, 0.255, 0.15]} to={[0, 0.255, 0.33]} color="#f5ccd5" />
          </group>
        )}
      </group>
    </group>
  );
}

// ---------------------------------------------------------------------------
// Main Zone 2 Export: Rotating Product Showroom
// ---------------------------------------------------------------------------
export default function ProductZone() {
  const turntableRef = useRef<THREE.Group>(null);
  const [hoveredProduct, setHoveredProduct] = useState<ProductId | null>(null);

  const selectedProduct = useWorldStore((s) => s.selectedProduct);
  const reducedMotion = useWorldStore((s) => s.reducedMotion);
  const activeZone = useWorldStore((s) => s.activeZone);
  const deviceTier = useWorldStore((s) => s.deviceTier);

  const sharedMats = useMemo(() => getWorldMaterials(), []);
  const latteCrema = useMemo(() => createLatteCremaTexture(256), []);
  const aoTex = useMemo(() => createContactShadowTexture(128), []);
  const amberCaustics = useMemo(() => createCausticsTexture([242, 168, 72], 256), []);
  const roseCaustics = useMemo(() => createCausticsTexture([240, 170, 192], 256), []);

  const [textures, setTextures] = useState<ProductTextures>({
    brewvaBag: null,
    brewvaCup: null,
    brewvaMug: null,
    latteCrema,
    frenchEssence: null,
    lavieLuxe: null,
  });

  // Load & cleanly process all 5 verified product textures (zero legacy assets)
  useEffect(() => {
    const cancelled = { value: false };
    const loaded: THREE.CanvasTexture[] = [];

    const register = (key: keyof ProductTextures) => (tex: THREE.CanvasTexture) => {
      if (cancelled.value) {
        tex.dispose();
        return;
      }
      loaded.push(tex);
      setTextures((prev) => ({ ...prev, [key]: tex }));
    };

    loadLabelTexture(
      '/textures/products/brewva-bag-label.webp',
      { feather: 0.08, cropInset: 0.015 },
      register('brewvaBag'),
      cancelled,
    );
    loadLabelTexture(
      '/textures/products/brewva-cup-label.webp',
      { feather: 0.09, cropInset: 0.02 },
      register('brewvaCup'),
      cancelled,
    );
    loadLabelTexture(
      '/textures/products/brewva-logo-mark.webp',
      { feather: 0.11, cropInset: 0.02 },
      register('brewvaMug'),
      cancelled,
    );
    loadLabelTexture(
      '/textures/products/french-essence-label.webp',
      { feather: 0.0, cleanAmberCorner: true, cropInset: 0.01 },
      register('frenchEssence'),
      cancelled,
    );
    loadLabelTexture(
      '/textures/products/lavie-luxe-label.webp',
      { feather: 0.0, cropInset: 0.01 },
      register('lavieLuxe'),
      cancelled,
    );

    return () => {
      cancelled.value = true;
      loaded.forEach((t) => t.dispose());
    };
  }, []);

  useEffect(() => {
    return () => {
      latteCrema.dispose();
      aoTex.dispose();
      amberCaustics.dispose();
      roseCaustics.dispose();
    };
  }, [latteCrema, aoTex, amberCaustics, roseCaustics]);

  // Pre-build beveled stepped plinth tier rings & brass rims (disposed on unmount)
  const plinthGeos = useMemo(() => {
    const tier1 = new THREE.CylinderGeometry(TIER1_R - 0.03, TIER1_R, TIER1_H, 64);
    const tier2 = new THREE.CylinderGeometry(TIER2_R - 0.025, TIER2_R, TIER2_H, 64);
    const tier3 = new THREE.CylinderGeometry(TIER3_R - 0.02, TIER3_R, TIER3_H, 64);

    const brass1 = new THREE.TorusGeometry(TIER1_R - 0.03, 0.014, 12, 72);
    const brass2 = new THREE.TorusGeometry(TIER2_R - 0.025, 0.013, 12, 72);
    const brass3 = new THREE.TorusGeometry(TIER3_R - 0.02, 0.012, 12, 64);

    const led1 = new THREE.TorusGeometry(TIER1_R - 0.055, 0.010, 8, 72);
    const led2 = new THREE.TorusGeometry(TIER2_R - 0.045, 0.009, 8, 64);
    const led3 = new THREE.TorusGeometry(TIER3_R - 0.038, 0.008, 8, 64);

    const riser = new THREE.CylinderGeometry(0.46, 0.48, RISER_H, 40);
    const riserTrim = new THREE.TorusGeometry(0.46, 0.006, 8, 48);

    return {
      tier1,
      tier2,
      tier3,
      brass1,
      brass2,
      brass3,
      led1,
      led2,
      led3,
      riser,
      riserTrim,
    };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(plinthGeos).forEach((g) => g.dispose());
    };
  }, [plinthGeos]);

  // Smooth motorized rotation (0.14 rad/s) — pauses smoothly on hover or inspect or reducedMotion
  const rotSpeedRef = useRef(TURNTABLE_SPEED);
  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const tt = turntableRef.current;
    if (!tt) return;

    const shouldSpin =
      selectedProduct === null && hoveredProduct === null && !reducedMotion;
    const targetSpeed = shouldSpin ? TURNTABLE_SPEED : 0;
    rotSpeedRef.current = THREE.MathUtils.damp(
      rotSpeedRef.current,
      targetSpeed,
      4.5,
      delta,
    );
    tt.rotation.y += rotSpeedRef.current * delta;
  });

  const isFocused = activeZone === 'product';
  const showSpot = deviceTier !== 'low';

  return (
    <group name="zone-product-showroom">
      {/* Local warm cream key spotlight + subtle crimson rim kicker (non-shadow-casting) */}
      {showSpot && (
        <>
          <spotLight
            position={[2.2, 5.2, 3.2]}
            angle={0.58}
            penumbra={0.8}
            intensity={isFocused ? 22 : 12}
            distance={14}
            decay={1.8}
            color="#F8E3C7"
          />
          <pointLight
            position={[-2.6, 2.2, -2.1]}
            intensity={isFocused ? 5.5 : 2.8}
            distance={8}
            decay={2}
            color="#E11D2E"
          />
        </>
      )}

      {/* Subtle warm under-glow bounce illuminating the plinth tiers */}
      <pointLight
        position={[0, 0.45, 0.8]}
        intensity={isFocused ? 1.8 : 0.9}
        distance={5.5}
        decay={2}
        color="#F8E3C7"
      />

      {/* Soft radial contact-shadow AO disk underneath turntable plinth */}
      <mesh position={[0, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
        <planeGeometry args={[TIER1_R * 2.55, TIER1_R * 2.55]} />
        <meshBasicMaterial map={aoTex} transparent opacity={0.78} depthWrite={false} />
      </mesh>

      {/* Stationary Tier 1 Ground Plinth (r = 2.05 m) */}
      <group name="showroom-base-plinth">
        <mesh
          geometry={plinthGeos.tier1}
          material={sharedMats.carbonPlinth}
          position={[0, TIER1_H / 2, 0]}
          receiveShadow
          castShadow
        />
        <mesh
          geometry={plinthGeos.brass1}
          material={sharedMats.brushedBrass}
          position={[0, TIER1_H - 0.008, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        {/* Recessed warm cream LED under-glow strip */}
        <mesh
          geometry={plinthGeos.led1}
          position={[0, 0.016, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <meshStandardMaterial
            color="#F8E3C7"
            emissive="#F8E3C7"
            emissiveIntensity={isFocused ? 1.35 : 0.82}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* Motorized Rotating Upper Tiers + 3 Hero Products */}
      <group ref={turntableRef} name="showroom-turntable">
        {/* Tier 2 (r = 1.48 m) */}
        <mesh
          geometry={plinthGeos.tier2}
          material={sharedMats.carbonPlinth}
          position={[0, TIER1_H + TIER2_H / 2, 0]}
          receiveShadow
          castShadow
        />
        <mesh
          geometry={plinthGeos.brass2}
          material={sharedMats.brushedBrass}
          position={[0, TIER2_TOP_Y - 0.008, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <mesh
          geometry={plinthGeos.led2}
          position={[0, TIER1_H + 0.012, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <meshStandardMaterial
            color="#F8E3C7"
            emissive="#F8E3C7"
            emissiveIntensity={isFocused ? 1.2 : 0.7}
            toneMapped={false}
          />
        </mesh>

        {/* Tier 3 Hero Center (r = 0.92 m) */}
        <mesh
          geometry={plinthGeos.tier3}
          material={sharedMats.carbonPlinth}
          position={[0, TIER2_TOP_Y + TIER3_H / 2, 0]}
          receiveShadow
          castShadow
        />
        <mesh
          geometry={plinthGeos.brass3}
          material={sharedMats.brushedBrass}
          position={[0, TIER3_TOP_Y - 0.008, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <mesh
          geometry={plinthGeos.led3}
          position={[0, TIER2_TOP_Y + 0.012, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <meshStandardMaterial
            color="#F8E3C7"
            emissive="#F8E3C7"
            emissiveIntensity={isFocused ? 1.3 : 0.78}
            toneMapped={false}
          />
        </mesh>

        {/* Subtle anodized brass-trimmed riser pucks under outer products */}
        {(['brewva', 'lavie-luxe'] as const).map((pid) => {
          const pos = PRODUCT_PLACEMENTS[pid].pos;
          return (
            <group key={pid} position={[pos[0], TIER2_TOP_Y + RISER_H / 2, pos[2]]}>
              <mesh geometry={plinthGeos.riser} material={sharedMats.darkTitanium} receiveShadow />
              <mesh
                geometry={plinthGeos.riserTrim}
                material={sharedMats.brushedBrass}
                position={[0, RISER_H / 2 - 0.002, 0]}
                rotation={[Math.PI / 2, 0, 0]}
              />
            </group>
          );
        })}

        {/* Soft radial contact-shadow AO disks directly under each resting product */}
        <mesh
          position={[PRODUCT_PLACEMENTS.brewva.pos[0] - 0.14, TIER2_TOP_Y + RISER_H + 0.003, PRODUCT_PLACEMENTS.brewva.pos[2] - 0.02]}
          rotation={[-Math.PI / 2, 0, 0]}
          raycast={() => null}
        >
          <planeGeometry args={[0.72, 0.56]} />
          <meshBasicMaterial map={aoTex} transparent opacity={selectedProduct === 'brewva' ? 0.14 : 0.65} depthWrite={false} />
        </mesh>
        <mesh
          position={[PRODUCT_PLACEMENTS.brewva.pos[0] + 0.25, TIER2_TOP_Y + RISER_H + 0.003, PRODUCT_PLACEMENTS.brewva.pos[2] + 0.14]}
          rotation={[-Math.PI / 2, 0, 0]}
          raycast={() => null}
        >
          <planeGeometry args={[0.48, 0.48]} />
          <meshBasicMaterial map={aoTex} transparent opacity={selectedProduct === 'brewva' ? 0.14 : 0.62} depthWrite={false} />
        </mesh>
        <mesh
          position={[PRODUCT_PLACEMENTS.brewva.pos[0] + 0.22, TIER2_TOP_Y + RISER_H + 0.003, PRODUCT_PLACEMENTS.brewva.pos[2] - 0.22]}
          rotation={[-Math.PI / 2, 0, 0]}
          raycast={() => null}
        >
          <planeGeometry args={[0.32, 0.32]} />
          <meshBasicMaterial map={aoTex} transparent opacity={selectedProduct === 'brewva' ? 0.14 : 0.58} depthWrite={false} />
        </mesh>
        {/* Subtle refracted amber caustic shimmer pool beneath French Essence */}
        <mesh
          position={[PRODUCT_PLACEMENTS['french-essence'].pos[0] + 0.18, TIER3_TOP_Y + 0.006, PRODUCT_PLACEMENTS['french-essence'].pos[2] + 0.14]}
          rotation={[-Math.PI / 2, 0, 0.35]}
          raycast={() => null}
        >
          <planeGeometry args={[0.88, 0.72]} />
          <meshBasicMaterial
            map={amberCaustics}
            transparent
            opacity={selectedProduct === 'french-essence' ? 0.12 : 0.78}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
        <mesh
          position={[PRODUCT_PLACEMENTS['french-essence'].pos[0], TIER3_TOP_Y + 0.003, PRODUCT_PLACEMENTS['french-essence'].pos[2]]}
          rotation={[-Math.PI / 2, 0, 0]}
          raycast={() => null}
        >
          <planeGeometry args={[0.72, 0.56]} />
          <meshBasicMaterial map={aoTex} transparent opacity={selectedProduct === 'french-essence' ? 0.14 : 0.68} depthWrite={false} />
        </mesh>
        {/* Subtle refracted rose-quartz caustic shimmer pool beneath Lavie Luxe */}
        <mesh
          position={[PRODUCT_PLACEMENTS['lavie-luxe'].pos[0] + 0.16, TIER2_TOP_Y + RISER_H + 0.006, PRODUCT_PLACEMENTS['lavie-luxe'].pos[2] + 0.14]}
          rotation={[-Math.PI / 2, 0, -0.28]}
          raycast={() => null}
        >
          <planeGeometry args={[0.84, 0.68]} />
          <meshBasicMaterial
            map={roseCaustics}
            transparent
            opacity={selectedProduct === 'lavie-luxe' ? 0.12 : 0.72}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
        <mesh
          position={[PRODUCT_PLACEMENTS['lavie-luxe'].pos[0], TIER2_TOP_Y + RISER_H + 0.003, PRODUCT_PLACEMENTS['lavie-luxe'].pos[2]]}
          rotation={[-Math.PI / 2, 0, 0]}
          raycast={() => null}
        >
          <planeGeometry args={[0.7, 0.52]} />
          <meshBasicMaterial map={aoTex} transparent opacity={selectedProduct === 'lavie-luxe' ? 0.14 : 0.68} depthWrite={false} />
        </mesh>

        {/* 3 Hero Sculpted Products */}
        <ProductUnit
          id="brewva"
          placement={PRODUCT_PLACEMENTS.brewva}
          turntableRef={turntableRef}
          onHoverChange={setHoveredProduct}
          textures={textures}
          sharedMats={sharedMats}
        />
        <ProductUnit
          id="french-essence"
          placement={PRODUCT_PLACEMENTS['french-essence']}
          turntableRef={turntableRef}
          onHoverChange={setHoveredProduct}
          textures={textures}
          sharedMats={sharedMats}
        />
        <ProductUnit
          id="lavie-luxe"
          placement={PRODUCT_PLACEMENTS['lavie-luxe']}
          turntableRef={turntableRef}
          onHoverChange={setHoveredProduct}
          textures={textures}
          sharedMats={sharedMats}
        />
      </group>
    </group>
  );
}
