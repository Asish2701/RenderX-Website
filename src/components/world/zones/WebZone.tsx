'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { ThreeEvent, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getWorldMaterials } from '../materials';
import { VERIFIED_COLLABORATIONS } from '@/data/renderx';
import { useWorldStore } from '@/store/useWorldStore';
import { sound } from '@/lib/sound';

// ---------------------------------------------------------------------------
// Geometry Helpers
// ---------------------------------------------------------------------------
function makeRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const w = width * 0.5;
  const h = height * 0.5;
  const r = Math.min(radius, w * 0.95, h * 0.95);

  const shape = new THREE.Shape();
  shape.moveTo(-w + r, -h);
  shape.lineTo(w - r, -h);
  shape.quadraticCurveTo(w, -h, w, -h + r);
  shape.lineTo(w, h - r);
  shape.quadraticCurveTo(w, h, w - r, h);
  shape.lineTo(-w + r, h);
  shape.quadraticCurveTo(-w, h, -w, h - r);
  shape.lineTo(-w, -h + r);
  shape.quadraticCurveTo(-w, -h, -w + r, -h);
  shape.closePath();
  return shape;
}

function makeRoundedScreenGeo(
  width: number,
  height: number,
  radius: number,
  curveSegments = 12,
): THREE.ShapeGeometry {
  const shape = makeRoundedRectShape(width, height, radius);
  const geo = new THREE.ShapeGeometry(shape, curveSegments);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const uvs = new Float32Array(pos.count * 2);

  for (let i = 0; i < pos.count; i++) {
    uvs[i * 2] = (pos.getX(i) + width * 0.5) / width;
    uvs[i * 2 + 1] = (pos.getY(i) + height * 0.5) / height;
  }

  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  return geo;
}

function makeRoundedFrameBorderGeo(
  outerW: number,
  outerH: number,
  outerR: number,
  thickness: number,
): THREE.ShapeGeometry {
  const shape = makeRoundedRectShape(outerW, outerH, outerR);
  const innerW = outerW - thickness * 2;
  const innerH = outerH - thickness * 2;
  const innerR = Math.max(0.005, outerR - thickness);

  const iw = innerW * 0.5;
  const ih = innerH * 0.5;
  const hole = new THREE.Path();
  hole.moveTo(-iw + innerR, -ih);
  hole.lineTo(iw - innerR, -ih);
  hole.quadraticCurveTo(iw, -ih, iw, -ih + innerR);
  hole.lineTo(iw, ih - innerR);
  hole.quadraticCurveTo(iw, ih, iw - innerR, ih);
  hole.lineTo(-iw + innerR, ih);
  hole.quadraticCurveTo(-iw, ih, -iw, ih - innerR);
  hole.lineTo(-iw, -ih + innerR);
  hole.quadraticCurveTo(-iw, -ih, -iw + innerR, -ih);
  hole.closePath();

  shape.holes.push(hole);
  const geo = new THREE.ShapeGeometry(shape, 16);
  geo.computeVertexNormals();
  return geo;
}

function drawRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const rad = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

// ---------------------------------------------------------------------------
// Procedural Canvas Textures
// ---------------------------------------------------------------------------
function makeKeyboardTexture(): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const W = 1024;
  const H = 384;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = W;
  bumpCanvas.height = H;
  const bctx = bumpCanvas.getContext('2d')!;

  // Recessed anodized deck well
  ctx.fillStyle = '#09090c';
  ctx.fillRect(0, 0, W, H);
  bctx.fillStyle = '#141414';
  bctx.fillRect(0, 0, W, H);

  const padX = 24;
  const padY = 20;
  const innerW = W - padX * 2;
  const innerH = H - padY * 2;
  const rows = [
    [1.0, 0.95, 0.95, 0.95, 0.95, 0.95, 0.95, 0.95, 0.95, 0.95, 0.95, 0.95, 0.95, 1.4],
    [1.1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.7],
    [1.45, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.35],
    [1.75, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.95],
    [2.25, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.45],
    [1.05, 1.05, 1.05, 1.3, 5.2, 1.3, 1.05, 1.0, 1.0, 1.0],
  ];
  const rowHeights = [0.68, 1.0, 1.0, 1.0, 1.0, 1.04];
  const totalRowUnits = rowHeights.reduce((a, b) => a + b, 0);
  const gapY = 10;
  const gapX = 9;
  const availH = innerH - gapY * (rows.length - 1);

  const keyLabels: Record<string, string> = {
    '0-0': 'esc',
    '1-13': 'del',
    '2-0': 'tab',
    '3-0': 'caps',
    '3-11': 'return',
    '4-0': 'shift',
    '4-10': 'shift',
    '5-3': '⌘',
    '5-5': '⌘',
  };

  let curY = padY;
  rows.forEach((row, rIdx) => {
    const rh = (rowHeights[rIdx] / totalRowUnits) * availH;
    const sum = row.reduce((a, b) => a + b, 0);
    const availW = innerW - gapX * (row.length - 1);
    let curX = padX;

    row.forEach((unit, kIdx) => {
      const kw = (unit / sum) * availW;
      const isPowerKey = rIdx === 0 && kIdx === row.length - 1;

      // Subtle warm-cream backlit rim
      drawRoundRect(ctx, curX - 1, curY - 1, kw + 2, rh + 2, 7);
      ctx.fillStyle = isPowerKey ? 'rgba(225,29,46,0.22)' : 'rgba(248,227,199,0.09)';
      ctx.fill();

      // Keycap top surface
      const grad = ctx.createLinearGradient(curX, curY, curX, curY + rh);
      grad.addColorStop(0, '#1e1e23');
      grad.addColorStop(1, '#121216');
      drawRoundRect(ctx, curX, curY, kw, rh, 6);
      ctx.fillStyle = grad;
      ctx.fill();

      ctx.strokeStyle = 'rgba(255,255,255,0.06)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Raised keycap height on bump map
      drawRoundRect(bctx, curX, curY, kw, rh, 6);
      bctx.fillStyle = '#cfcfcf';
      bctx.fill();

      // Subtle legend glyph / bar
      const label = keyLabels[`${rIdx}-${kIdx}`];
      if (label) {
        ctx.fillStyle = 'rgba(248,227,199,0.42)';
        ctx.font = '500 12px ui-monospace, SFMono-Regular, Menlo, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, curX + kw * 0.5, curY + rh * 0.52);
      } else if (!(rIdx === 5 && kIdx === 4) && !isPowerKey) {
        // Minimal crisp legend dash
        ctx.fillStyle = 'rgba(248,227,199,0.22)';
        drawRoundRect(ctx, curX + kw * 0.5 - 6, curY + rh * 0.5 - 2, 12, 4, 2);
        ctx.fill();
      } else if (isPowerKey) {
        ctx.strokeStyle = 'rgba(225,29,46,0.55)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(curX + kw * 0.5, curY + rh * 0.5, 9, 0, Math.PI * 2);
        ctx.stroke();
      }

      curX += kw + gapX;
    });

    curY += rh + gapY;
  });

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;

  const bump = new THREE.CanvasTexture(bumpCanvas);
  bump.anisotropy = 4;

  return { map, bump };
}

function makeDeckGlowTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, size, size);

  const gCenter = ctx.createRadialGradient(
    size * 0.5,
    size * 0.48,
    size * 0.04,
    size * 0.5,
    size * 0.48,
    size * 0.44,
  );
  gCenter.addColorStop(0, 'rgba(248, 227, 199, 0.20)');
  gCenter.addColorStop(0.42, 'rgba(225, 29, 46, 0.14)');
  gCenter.addColorStop(0.75, 'rgba(127, 29, 29, 0.06)');
  gCenter.addColorStop(1, 'rgba(5, 5, 5, 0)');
  ctx.fillStyle = gCenter;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let line = '';

  for (let i = 0; i < words.length; i++) {
    const test = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = words[i];
      if (lines.length === maxLines - 1) {
        const rest = [line, ...words.slice(i + 1)].join(' ');
        let trimmed = rest;
        while (ctx.measureText(trimmed + '…').width > maxWidth && trimmed.length > 0) {
          trimmed = trimmed.slice(0, -1).trimEnd();
        }
        lines.push(trimmed.length < rest.length ? `${trimmed}…` : trimmed);
        return lines;
      }
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function makeCollabPlaqueTexture(): THREE.CanvasTexture {
  const collab = VERIFIED_COLLABORATIONS[0];
  const W = 1024;
  const H = 640;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  // Rich obsidian gradient backdrop
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#0d0d11');
  bg.addColorStop(0.55, '#09090c');
  bg.addColorStop(1, '#14080b');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle corner radial crimson warmth
  const glow = ctx.createRadialGradient(W * 0.88, H * 0.14, 16, W * 0.88, H * 0.14, 420);
  glow.addColorStop(0, 'rgba(225, 29, 46, 0.24)');
  glow.addColorStop(1, 'rgba(225, 29, 46, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // Architectural border hairline
  drawRoundRect(ctx, 24, 24, W - 48, H - 48, 28);
  ctx.strokeStyle = 'rgba(248, 227, 199, 0.16)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Top badge pill
  drawRoundRect(ctx, 64, 62, 304, 42, 21);
  ctx.fillStyle = 'rgba(225, 29, 46, 0.16)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(225, 29, 46, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = '#E11D2E';
  ctx.beginPath();
  ctx.arc(88, 83, 5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#F8E3C7';
  ctx.font = '600 17px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText(collab.badge.toUpperCase(), 106, 84);

  // Small top-right LinkedIn / external arrow indicator
  ctx.fillStyle = '#A1A1AA';
  ctx.font = '500 18px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.textAlign = 'right';
  ctx.fillText('lnkd.in/p/d2_9fCN6 ↗', W - 64, 84);

  // Main partners heading
  ctx.textAlign = 'left';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 58px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillText(collab.partners, 64, 168);

  // Accent divider line
  const divGrad = ctx.createLinearGradient(64, 212, 460, 212);
  divGrad.addColorStop(0, '#E11D2E');
  divGrad.addColorStop(0.55, '#F8E3C7');
  divGrad.addColorStop(1, 'rgba(248, 227, 199, 0)');
  ctx.fillStyle = divGrad;
  ctx.fillRect(64, 212, 396, 3);

  // Verbatim quote snippet from VERIFIED_COLLABORATIONS[0].quote
  const quoteSnippet =
    '“When vision meets execution, results speak. We had the opportunity to work with QBLOCKS & Tenstorrent, translating their ideas into visuals that align with their innovative approach.”';
  ctx.fillStyle = 'rgba(244, 244, 245, 0.9)';
  ctx.font = '400 28px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  const quoteLines = wrapCanvasText(ctx, quoteSnippet, W - 128, 5);
  quoteLines.forEach((ln, idx) => {
    ctx.fillText(ln, 64, 272 + idx * 42);
  });

  // Subtle source footer bar
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(64, H - 126);
  ctx.lineTo(W - 64, H - 126);
  ctx.stroke();

  // Hashtag pills row (#Branding · #Marketing + verified pair)
  ctx.fillStyle = '#F8E3C7';
  ctx.font = '600 22px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText('#Branding  ·  #Marketing  ·  #Qblocks  ·  #Tenstorrent', 64, H - 78);

  // Right CTA pill
  drawRoundRect(ctx, W - 244, H - 102, 180, 48, 24);
  ctx.fillStyle = '#F8E3C7';
  ctx.fill();
  ctx.fillStyle = '#050505';
  ctx.font = '700 18px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Open Post ↗', W - 154, H - 77);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// ---------------------------------------------------------------------------
// Texture Loader Hook
// ---------------------------------------------------------------------------
interface WebScreenTextures {
  homeDesktop: THREE.Texture | null;
  homeMobile: THREE.Texture | null;
  portfolioMobile: THREE.Texture | null;
  portfolioDesktop: THREE.Texture | null;
}

function useWebScreenTextures(): WebScreenTextures {
  const [textures, setTextures] = useState<WebScreenTextures>({
    homeDesktop: null,
    homeMobile: null,
    portfolioMobile: null,
    portfolioDesktop: null,
  });

  useEffect(() => {
    let cancelled = false;
    const loader = new THREE.TextureLoader();
    const loaded: THREE.Texture[] = [];

    const loadOne = (url: string, key: keyof WebScreenTextures) => {
      loader.load(
        url,
        (tex) => {
          if (cancelled) {
            tex.dispose();
            return;
          }
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.anisotropy = 4;
          tex.generateMipmaps = true;
          tex.minFilter = THREE.LinearMipmapLinearFilter;
          tex.magFilter = THREE.LinearFilter;
          tex.needsUpdate = true;
          loaded.push(tex);
          setTextures((prev) => ({ ...prev, [key]: tex }));
        },
        undefined,
        () => {
          // Gracefully leave screen dark-gloss if a texture fails to fetch
        },
      );
    };

    loadOne('/textures/web/screen-home-desktop.webp', 'homeDesktop');
    loadOne('/textures/web/screen-home-mobile.webp', 'homeMobile');
    loadOne('/textures/web/screen-portfolio-mobile.webp', 'portfolioMobile');
    loadOne('/textures/web/screen-portfolio-desktop.webp', 'portfolioDesktop');

    return () => {
      cancelled = true;
      loaded.forEach((t) => t.dispose());
    };
  }, []);

  return textures;
}

// ---------------------------------------------------------------------------
// Shared Hover Cursor & Click Helper
// ---------------------------------------------------------------------------
function openExternalTab(url: string): void {
  if (useWorldStore.getState().audioEnabled) {
    sound.setEnabled(true);
    sound.playUiClick();
  }
  window.open(url, '_blank', 'noopener,noreferrer');
}

// ---------------------------------------------------------------------------
// Main Component: WebZone
// ---------------------------------------------------------------------------
const DECK_W = 4.6;
const DECK_D = 2.8;
const DECK_H = 0.12;

export function WebZone() {
  const reducedMotion = useWorldStore((s) => s.reducedMotion);
  const setHoverLabel = useWorldStore((s) => s.setHoverLabel);

  const textures = useWebScreenTextures();

  // Refs for smooth asynchronous floating bob + hover tilt
  const laptopRef = useRef<THREE.Group>(null);
  const leftPhoneRef = useRef<THREE.Group>(null);
  const rightPhoneRef = useRef<THREE.Group>(null);
  const tabletRef = useRef<THREE.Group>(null);
  const plaqueRef = useRef<THREE.Group>(null);
  const deckCreamRimRef = useRef<THREE.MeshStandardMaterial>(null);
  const deckCrimsonRimRef = useRef<THREE.MeshStandardMaterial>(null);

  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const hoverAmounts = useRef({ laptop: 0, leftPhone: 0, rightPhone: 0, tablet: 0, plaque: 0 });

  useEffect(() => {
    if (!hoveredId) return;
    document.body.style.cursor = 'pointer';
    return () => {
      document.body.style.cursor = '';
    };
  }, [hoveredId]);

  const res = useMemo(() => {
    const shared = getWorldMaterials();

    // Base Deck (4.6 × 2.8 × 0.12 m beveled obsidian riser)
    const deckShape = makeRoundedRectShape(DECK_W, DECK_D, 0.72);
    const deckGeo = new THREE.ExtrudeGeometry(deckShape, {
      depth: DECK_H - 0.02,
      bevelEnabled: true,
      bevelThickness: 0.01,
      bevelSize: 0.03,
      bevelSegments: 3,
      curveSegments: 24,
    });
    deckGeo.rotateX(-Math.PI / 2);
    deckGeo.translate(0, 0.01, 0);
    deckGeo.computeVertexNormals();

    const deckInlayGeo = makeRoundedScreenGeo(DECK_W - 0.28, DECK_D - 0.28, 0.58, 20);
    deckInlayGeo.rotateX(-Math.PI / 2);

    const deckRimGeo = makeRoundedFrameBorderGeo(DECK_W + 0.01, DECK_D + 0.01, 0.73, 0.018);
    deckRimGeo.rotateX(-Math.PI / 2);

    const deckGlowGeo = makeRoundedFrameBorderGeo(DECK_W + 0.16, DECK_D + 0.16, 0.80, 0.035);
    deckGlowGeo.rotateX(-Math.PI / 2);

    const deckCenterGlowGeo = new THREE.PlaneGeometry(3.8, 2.2);
    deckCenterGlowGeo.rotateX(-Math.PI / 2);

    // 1. Center Laptop Geometry (1.92 × 1.26 base, 1.92 × 1.24 lid, 108° open)
    const laptopBaseShape = makeRoundedRectShape(1.92, 1.26, 0.075);
    const laptopBaseGeo = new THREE.ExtrudeGeometry(laptopBaseShape, {
      depth: 0.044,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.012,
      bevelSegments: 3,
      curveSegments: 16,
    });
    laptopBaseGeo.rotateX(-Math.PI / 2);
    laptopBaseGeo.computeVertexNormals();

    const laptopLidShape = makeRoundedRectShape(1.92, 1.24, 0.068);
    const laptopLidGeo = new THREE.ExtrudeGeometry(laptopLidShape, {
      depth: 0.024,
      bevelEnabled: true,
      bevelThickness: 0.006,
      bevelSize: 0.008,
      bevelSegments: 3,
      curveSegments: 16,
    });
    laptopLidGeo.translate(0, 0.62, -0.028);
    laptopLidGeo.computeVertexNormals();

    const laptopBezelGeo = makeRoundedScreenGeo(1.86, 1.18, 0.052, 12);
    const laptopScreenGeo = makeRoundedScreenGeo(1.792, 1.12, 0.022, 10); // Exact 1.6 aspect (960×600)
    const keyboardGeo = new THREE.PlaneGeometry(1.66, 0.60);
    keyboardGeo.rotateX(-Math.PI / 2);
    const trackpadGeo = makeRoundedScreenGeo(0.68, 0.39, 0.032, 10);
    trackpadGeo.rotateX(-Math.PI / 2);
    const trackpadBorderGeo = makeRoundedFrameBorderGeo(0.696, 0.406, 0.036, 0.007);
    trackpadBorderGeo.rotateX(-Math.PI / 2);
    const hingeGeo = new THREE.CylinderGeometry(0.024, 0.024, 1.32, 24);
    hingeGeo.rotateZ(Math.PI / 2);

    // 2 & 3. Shared Titanium Smartphone Geometry (0.50 × 1.04 × 0.044 pill chassis)
    const phoneShape = makeRoundedRectShape(0.50, 1.04, 0.088);
    const phoneBodyGeo = new THREE.ExtrudeGeometry(phoneShape, {
      depth: 0.032,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.007,
      bevelSegments: 3,
      curveSegments: 16,
    });
    phoneBodyGeo.translate(0, 0, -0.016);
    phoneBodyGeo.computeVertexNormals();

    const phoneBezelGeo = makeRoundedScreenGeo(0.464, 0.996, 0.072, 14);
    const phoneScreenGeo = makeRoundedScreenGeo(0.432, 0.96, 0.056, 12); // Exact 0.45 aspect (360×800)
    const cameraBumpGeo = new THREE.ExtrudeGeometry(makeRoundedRectShape(0.19, 0.19, 0.04), {
      depth: 0.012,
      bevelEnabled: true,
      bevelThickness: 0.003,
      bevelSize: 0.003,
      bevelSegments: 2,
      curveSegments: 10,
    });
    const lensRingGeo = new THREE.CylinderGeometry(0.032, 0.032, 0.01, 20);
    lensRingGeo.rotateX(Math.PI / 2);

    const sideButtonGeo = new THREE.BoxGeometry(0.012, 0.11, 0.014);
    const powerButtonGeo = new THREE.BoxGeometry(0.012, 0.135, 0.014);

    // 4. Floating Frosted Glass Tablet Geometry (1.56 × 1.02 × 0.030)
    const tabletShape = makeRoundedRectShape(1.56, 1.02, 0.062);
    const tabletBodyGeo = new THREE.ExtrudeGeometry(tabletShape, {
      depth: 0.022,
      bevelEnabled: true,
      bevelThickness: 0.005,
      bevelSize: 0.006,
      bevelSegments: 3,
      curveSegments: 16,
    });
    tabletBodyGeo.translate(0, 0, -0.011);
    tabletBodyGeo.computeVertexNormals();

    const tabletScreenGeo = makeRoundedScreenGeo(1.44, 0.90, 0.034, 12); // Exact 1.6 aspect (960×600)
    const tabletGlowRimGeo = makeRoundedFrameBorderGeo(1.61, 1.07, 0.072, 0.028);

    // 5. Verified Collaboration Plaque Geometry (1.54 × 0.96 × 0.028)
    const plaqueShape = makeRoundedRectShape(1.54, 0.96, 0.056);
    const plaqueBodyGeo = new THREE.ExtrudeGeometry(plaqueShape, {
      depth: 0.020,
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.005,
      bevelSegments: 3,
      curveSegments: 16,
    });
    plaqueBodyGeo.translate(0, 0, -0.010);
    plaqueBodyGeo.computeVertexNormals();

    const plaqueFaceGeo = makeRoundedScreenGeo(1.48, 0.92, 0.040, 12); // Exact 1.6 aspect (1024×640)
    const plaqueRimGeo = makeRoundedFrameBorderGeo(1.555, 0.975, 0.062, 0.014);

    // Procedural Canvas Textures
    const keyboard = makeKeyboardTexture();
    const deckGlowTex = makeDeckGlowTexture();
    const collabTex = makeCollabPlaqueTexture();

    // Local Materials (restrained env reflection so laptop deck stays crisp)
    const brushedAluminum = shared.darkTitanium.clone();
    brushedAluminum.color.set('#2c2d34');
    brushedAluminum.metalness = 0.72;
    brushedAluminum.roughness = 0.38;
    brushedAluminum.envMapIntensity = 0.65;

    const titaniumBand = shared.specularChrome.clone();
    titaniumBand.color.set('#9a9ca6');
    titaniumBand.metalness = 0.94;
    titaniumBand.roughness = 0.22;

    const frostedGlassMat = new THREE.MeshPhysicalMaterial({
      color: '#1b1b22',
      metalness: 0.25,
      roughness: 0.28,
      transparent: true,
      opacity: 0.72,
      clearcoat: 0.85,
      clearcoatRoughness: 0.14,
      envMapIntensity: 1.4,
    });

    const trackpadMat = new THREE.MeshPhysicalMaterial({
      color: '#19191f',
      metalness: 0.35,
      roughness: 0.12,
      clearcoat: 0.95,
      clearcoatRoughness: 0.06,
      envMapIntensity: 1.3,
    });

    const keyboardMat = new THREE.MeshStandardMaterial({
      map: keyboard.map,
      bumpMap: keyboard.bump,
      bumpScale: 0.015,
      roughness: 0.78,
      metalness: 0.08,
      envMapIntensity: 0.25,
      emissive: '#f8e3c7',
      emissiveMap: keyboard.map,
      emissiveIntensity: 0.26,
    });

    const bezelMat = new THREE.MeshStandardMaterial({
      color: '#070709',
      roughness: 0.18,
      metalness: 0.2,
    });

    const plaqueFaceMat = new THREE.MeshBasicMaterial({
      map: collabTex,
      toneMapped: false,
    });

    const deckGlowDecalMat = new THREE.MeshBasicMaterial({
      map: deckGlowTex,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const geometries = [
      deckGeo,
      deckInlayGeo,
      deckRimGeo,
      deckGlowGeo,
      deckCenterGlowGeo,
      laptopBaseGeo,
      laptopLidGeo,
      laptopBezelGeo,
      laptopScreenGeo,
      keyboardGeo,
      trackpadGeo,
      trackpadBorderGeo,
      hingeGeo,
      phoneBodyGeo,
      phoneBezelGeo,
      phoneScreenGeo,
      cameraBumpGeo,
      lensRingGeo,
      sideButtonGeo,
      powerButtonGeo,
      tabletBodyGeo,
      tabletScreenGeo,
      tabletGlowRimGeo,
      plaqueBodyGeo,
      plaqueFaceGeo,
      plaqueRimGeo,
    ];

    const localTextures = [keyboard.map, keyboard.bump, deckGlowTex, collabTex];
    const localMaterials = [
      brushedAluminum,
      titaniumBand,
      frostedGlassMat,
      trackpadMat,
      keyboardMat,
      bezelMat,
      plaqueFaceMat,
      deckGlowDecalMat,
    ];

    return {
      deckGeo,
      deckInlayGeo,
      deckRimGeo,
      deckGlowGeo,
      deckCenterGlowGeo,
      laptopBaseGeo,
      laptopLidGeo,
      laptopBezelGeo,
      laptopScreenGeo,
      keyboardGeo,
      trackpadGeo,
      trackpadBorderGeo,
      hingeGeo,
      phoneBodyGeo,
      phoneBezelGeo,
      phoneScreenGeo,
      cameraBumpGeo,
      lensRingGeo,
      sideButtonGeo,
      powerButtonGeo,
      tabletBodyGeo,
      tabletScreenGeo,
      tabletGlowRimGeo,
      plaqueBodyGeo,
      plaqueFaceGeo,
      plaqueRimGeo,
      brushedAluminum,
      titaniumBand,
      frostedGlassMat,
      trackpadMat,
      keyboardMat,
      bezelMat,
      plaqueFaceMat,
      deckGlowDecalMat,
      plinthMat: shared.carbonPlinth,
      chromeMat: shared.specularChrome,
      crimsonMat: shared.anodizedCrimson,
      dispose: () => {
        geometries.forEach((g) => g.dispose());
        localTextures.forEach((t) => t.dispose());
        localMaterials.forEach((m) => m.dispose());
      },
    };
  }, []);

  useEffect(() => {
    return () => {
      res.dispose();
    };
  }, [res]);

  // Helper hover handlers
  const bindHover = (id: string, label: string, url: string) => ({
    onPointerOver: (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      setHoveredId(id);
      setHoverLabel(label);
    },
    onPointerOut: (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      setHoveredId((cur) => (cur === id ? null : cur));
      setHoverLabel(null);
    },
    onClick: (e: ThreeEvent<MouseEvent>) => {
      e.stopPropagation();
      openExternalTab(url);
    },
  });

  // Asynchronous floating animation + crisp hover tilt
  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const motion = reducedMotion ? 0 : 1;

    const dampHover = (key: keyof typeof hoverAmounts.current) => {
      hoverAmounts.current[key] = THREE.MathUtils.damp(
        hoverAmounts.current[key],
        hoveredId === key ? 1 : 0,
        7.5,
        delta,
      );
      return hoverAmounts.current[key];
    };

    const hLaptop = dampHover('laptop');
    const hLeft = dampHover('leftPhone');
    const hRight = dampHover('rightPhone');
    const hTablet = dampHover('tablet');
    const hPlaque = dampHover('plaque');

    // Center Laptop: pos [0, 1.02, -0.15]
    if (laptopRef.current) {
      laptopRef.current.position.y = THREE.MathUtils.damp(
        laptopRef.current.position.y,
        1.02 + Math.sin(t * 0.85) * 0.035 * motion + hLaptop * 0.05,
        6,
        delta,
      );
      laptopRef.current.rotation.x = THREE.MathUtils.damp(
        laptopRef.current.rotation.x,
        0.14 - hLaptop * 0.045 + Math.sin(t * 0.55) * 0.012 * motion,
        6,
        delta,
      );
      laptopRef.current.rotation.y = THREE.MathUtils.damp(
        laptopRef.current.rotation.y,
        Math.sin(t * 0.42) * 0.03 * motion,
        6,
        delta,
      );
      const s = THREE.MathUtils.damp(laptopRef.current.scale.x, 1 + hLaptop * 0.032, 6, delta);
      laptopRef.current.scale.setScalar(s);
    }

    // Left Smartphone: pos [-1.72, 1.04, 0.42], tilted +16° inward
    if (leftPhoneRef.current) {
      leftPhoneRef.current.position.y = THREE.MathUtils.damp(
        leftPhoneRef.current.position.y,
        1.04 + Math.sin(t * 1.05 + 1.1) * 0.045 * motion + hLeft * 0.06,
        6,
        delta,
      );
      leftPhoneRef.current.rotation.y = THREE.MathUtils.damp(
        leftPhoneRef.current.rotation.y,
        0.28 - hLeft * 0.14 + Math.sin(t * 0.62 + 0.8) * 0.03 * motion,
        6,
        delta,
      );
      leftPhoneRef.current.rotation.z = THREE.MathUtils.damp(
        leftPhoneRef.current.rotation.z,
        -0.06 + hLeft * 0.04,
        6,
        delta,
      );
      const s = THREE.MathUtils.damp(leftPhoneRef.current.scale.x, 1 + hLeft * 0.045, 6, delta);
      leftPhoneRef.current.scale.setScalar(s);
    }

    // Right Smartphone: pos [1.72, 1.04, 0.42], tilted -16° inward
    if (rightPhoneRef.current) {
      rightPhoneRef.current.position.y = THREE.MathUtils.damp(
        rightPhoneRef.current.position.y,
        1.04 + Math.sin(t * 0.98 + 2.4) * 0.045 * motion + hRight * 0.06,
        6,
        delta,
      );
      rightPhoneRef.current.rotation.y = THREE.MathUtils.damp(
        rightPhoneRef.current.rotation.y,
        -0.28 + hRight * 0.14 + Math.sin(t * 0.58 + 2.1) * 0.03 * motion,
        6,
        delta,
      );
      rightPhoneRef.current.rotation.z = THREE.MathUtils.damp(
        rightPhoneRef.current.rotation.z,
        0.06 - hRight * 0.04,
        6,
        delta,
      );
      const s = THREE.MathUtils.damp(rightPhoneRef.current.scale.x, 1 + hRight * 0.045, 6, delta);
      rightPhoneRef.current.scale.setScalar(s);
    }

    // Upper-Left Frosted Glass Tablet: pos [-2.05, 2.24, -0.96], scale 0.82
    if (tabletRef.current) {
      tabletRef.current.position.y = THREE.MathUtils.damp(
        tabletRef.current.position.y,
        2.24 + Math.sin(t * 0.78 + 3.6) * 0.04 * motion + hTablet * 0.05,
        6,
        delta,
      );
      tabletRef.current.rotation.y = THREE.MathUtils.damp(
        tabletRef.current.rotation.y,
        0.22 - hTablet * 0.1 + Math.sin(t * 0.45 + 1.5) * 0.025 * motion,
        6,
        delta,
      );
      tabletRef.current.rotation.x = THREE.MathUtils.damp(
        tabletRef.current.rotation.x,
        0.04 - hTablet * 0.03,
        6,
        delta,
      );
      const s = THREE.MathUtils.damp(tabletRef.current.scale.x, 0.84 * (1 + hTablet * 0.035), 6, delta);
      tabletRef.current.scale.setScalar(s);
    }

    // Upper-Right Verified Collaboration Plaque: pos [2.05, 2.24, -0.96], scale 0.82
    if (plaqueRef.current) {
      plaqueRef.current.position.y = THREE.MathUtils.damp(
        plaqueRef.current.position.y,
        2.24 + Math.sin(t * 0.82 + 4.9) * 0.038 * motion + hPlaque * 0.05,
        6,
        delta,
      );
      plaqueRef.current.rotation.y = THREE.MathUtils.damp(
        plaqueRef.current.rotation.y,
        -0.22 + hPlaque * 0.1 + Math.sin(t * 0.48 + 3.2) * 0.025 * motion,
        6,
        delta,
      );
      plaqueRef.current.rotation.x = THREE.MathUtils.damp(
        plaqueRef.current.rotation.x,
        0.04 - hPlaque * 0.03,
        6,
        delta,
      );
      const s = THREE.MathUtils.damp(plaqueRef.current.scale.x, 0.84 * (1 + hPlaque * 0.038), 6, delta);
      plaqueRef.current.scale.setScalar(s);
    }

    // Subtle deck rim breathing
    if (deckCreamRimRef.current) {
      deckCreamRimRef.current.emissiveIntensity = 0.55 + Math.sin(t * 1.1) * 0.12 * motion;
    }
    if (deckCrimsonRimRef.current) {
      deckCrimsonRimRef.current.emissiveIntensity = 0.85 + Math.sin(t * 1.4 + 1.2) * 0.22 * motion;
    }
  });

  const collabUrl = VERIFIED_COLLABORATIONS[0].sourceUrl;

  return (
    <group name="web-zone">
      {/* Subtle Illuminated Base Deck (4.6 × 2.8 × 0.12 m) */}
      <group position={[0, 0, 0]} name="web-base-deck">
        <mesh
          geometry={res.deckGeo}
          material={res.plinthMat}
          receiveShadow
          castShadow
        />
        <mesh position={[0, DECK_H + 0.002, 0]} geometry={res.deckInlayGeo} receiveShadow>
          <meshStandardMaterial color="#0b0b0f" roughness={0.55} metalness={0.28} />
        </mesh>
        {/* Warm cream perimeter hairline */}
        <mesh position={[0, DECK_H + 0.005, 0]} geometry={res.deckRimGeo}>
          <meshStandardMaterial
            ref={deckCreamRimRef}
            color="#f8e3c7"
            emissive="#f8e3c7"
            emissiveIntensity={0.58}
            roughness={0.22}
            metalness={0.35}
            toneMapped={false}
          />
        </mesh>
        {/* Crimson outer floor edge light line */}
        <mesh position={[0, 0.016, 0]} geometry={res.deckGlowGeo}>
          <meshStandardMaterial
            ref={deckCrimsonRimRef}
            color="#e11d2e"
            emissive="#e11d2e"
            emissiveIntensity={0.9}
            roughness={0.25}
            metalness={0.1}
            toneMapped={false}
          />
        </mesh>
        {/* Soft additive glow wash underneath floating devices */}
        <mesh
          position={[0, DECK_H + 0.006, 0.05]}
          geometry={res.deckCenterGlowGeo}
          material={res.deckGlowDecalMat}
          raycast={() => null}
        />
      </group>

      {/* Soft studio fill spotlight framing the floating hardware */}
      <pointLight
        position={[0, 2.2, 1.9]}
        intensity={2.6}
        distance={7.5}
        decay={2}
        color="#f8e3c7"
      />
      <pointLight
        position={[-1.4, 2.5, -1.6]}
        intensity={2.2}
        distance={6.0}
        decay={2}
        color="#e11d2e"
      />

      {/* 1. Center Unibody Metallic Laptop (pos [0, 1.02, -0.15], open 108°) */}
      <group
        ref={laptopRef}
        position={[0, 1.02, -0.15]}
        rotation={[0.14, 0, 0]}
        name="web-laptop"
        {...bindHover('laptop', 'RenderX Visuals · Desktop Site ↗', '/portfolio')}
      >
        {/* Unibody chamfered aluminum base */}
        <mesh
          geometry={res.laptopBaseGeo}
          material={res.brushedAluminum}
          castShadow
          receiveShadow
        />
        {/* Recessed keyboard deck with procedural keycap grid */}
        <mesh position={[0, 0.0535, -0.17]} geometry={res.keyboardGeo} material={res.keyboardMat} />
        {/* Glass trackpad recess + hairline frame */}
        <mesh position={[0, 0.0535, 0.365]} geometry={res.trackpadGeo} material={res.trackpadMat} />
        <mesh position={[0, 0.0545, 0.365]} geometry={res.trackpadBorderGeo}>
          <meshStandardMaterial color="#34353d" roughness={0.28} metalness={0.85} />
        </mesh>
        {/* Front thumb-notch lip accent */}
        <mesh position={[0, 0.04, 0.638]}>
          <boxGeometry args={[0.32, 0.012, 0.01]} />
          <meshStandardMaterial color="#0b0b0e" roughness={0.4} metalness={0.7} />
        </mesh>
        {/* Cylindrical metallic hinge */}
        <mesh position={[0, 0.058, -0.605]} geometry={res.hingeGeo} material={res.chromeMat} />

        {/* Display lid pivoted back 18° from vertical = exact 108° open angle */}
        <group position={[0, 0.058, -0.605]} rotation={[-THREE.MathUtils.degToRad(18), 0, 0]}>
          <mesh
            geometry={res.laptopLidGeo}
            material={res.brushedAluminum}
            castShadow
            receiveShadow
          />
          {/* Thin anodized screen bezel */}
          <mesh position={[0, 0.62, 0.003]} geometry={res.laptopBezelGeo} material={res.bezelMat} />
          {/* Live desktop screenshot display (960×600 = 1.6) */}
          <mesh position={[0, 0.625, 0.006]} geometry={res.laptopScreenGeo}>
            {textures.homeDesktop ? (
              <meshBasicMaterial key="lap-ok" map={textures.homeDesktop} toneMapped={false} />
            ) : (
              <meshStandardMaterial key="lap-wait" color="#121216" roughness={0.8} />
            )}
          </mesh>
          {/* Subtle back-of-lid crimson edge bar */}
          <mesh position={[0, 0.62, -0.036]}>
            <boxGeometry args={[0.42, 0.018, 0.004]} />
            <meshStandardMaterial
              color="#e11d2e"
              emissive="#e11d2e"
              emissiveIntensity={0.85}
              toneMapped={false}
            />
          </mesh>
        </group>
      </group>

      {/* 2. Left Angled Titanium Smartphone (pos [-1.72, 1.04, 0.42]) */}
      <group
        ref={leftPhoneRef}
        position={[-1.72, 1.04, 0.42]}
        rotation={[-0.04, 0.28, -0.06]}
        name="web-phone-left"
        {...bindHover('leftPhone', 'RenderX Home · Mobile View ↗', '/')}
      >
        <mesh geometry={res.phoneBodyGeo} material={res.titaniumBand} castShadow receiveShadow />
        {/* Side volume + action buttons (left) & power button (right) */}
        <mesh position={[-0.256, 0.28, 0]} geometry={res.sideButtonGeo} material={res.brushedAluminum} scale={[1, 0.55, 1]} />
        <mesh position={[-0.256, 0.14, 0]} geometry={res.sideButtonGeo} material={res.brushedAluminum} />
        <mesh position={[-0.256, 0.0, 0]} geometry={res.sideButtonGeo} material={res.brushedAluminum} />
        <mesh position={[0.256, 0.16, 0]} geometry={res.powerButtonGeo} material={res.brushedAluminum} />
        {/* Front OLED bezel + edge-to-edge screen (360×800 = 0.45) */}
        <mesh position={[0, 0, 0.025]} geometry={res.phoneBezelGeo} material={res.bezelMat} />
        <mesh position={[0, 0, 0.028]} geometry={res.phoneScreenGeo}>
          {textures.homeMobile ? (
            <meshBasicMaterial key="phl-ok" map={textures.homeMobile} toneMapped={false} />
          ) : (
            <meshStandardMaterial key="phl-wait" color="#121216" roughness={0.8} />
          )}
        </mesh>
        {/* Dynamic island pill accent */}
        <mesh position={[0, 0.435, 0.031]} rotation={[0, 0, Math.PI / 2]}>
          <capsuleGeometry args={[0.011, 0.068, 6, 12]} />
          <meshBasicMaterial color="#050505" />
        </mesh>
        {/* Rear camera module */}
        <mesh position={[-0.10, 0.36, -0.03]} geometry={res.cameraBumpGeo} material={res.brushedAluminum} />
        <mesh position={[-0.135, 0.405, -0.042]} geometry={res.lensRingGeo} material={res.chromeMat} />
        <mesh position={[-0.135, 0.315, -0.042]} geometry={res.lensRingGeo} material={res.chromeMat} />
        <mesh position={[-0.055, 0.36, -0.042]} geometry={res.lensRingGeo} material={res.chromeMat} />
      </group>

      {/* 3. Right Angled Titanium Smartphone (pos [1.72, 1.04, 0.42]) */}
      <group
        ref={rightPhoneRef}
        position={[1.72, 1.04, 0.42]}
        rotation={[-0.04, -0.28, 0.06]}
        name="web-phone-right"
        {...bindHover('rightPhone', 'RenderX Portfolio · Mobile ↗', '/portfolio')}
      >
        <mesh geometry={res.phoneBodyGeo} material={res.titaniumBand} castShadow receiveShadow />
        {/* Side buttons */}
        <mesh position={[-0.256, 0.28, 0]} geometry={res.sideButtonGeo} material={res.brushedAluminum} scale={[1, 0.55, 1]} />
        <mesh position={[-0.256, 0.14, 0]} geometry={res.sideButtonGeo} material={res.brushedAluminum} />
        <mesh position={[-0.256, 0.0, 0]} geometry={res.sideButtonGeo} material={res.brushedAluminum} />
        <mesh position={[0.256, 0.16, 0]} geometry={res.powerButtonGeo} material={res.brushedAluminum} />
        {/* Front OLED bezel + edge-to-edge screen (360×800 = 0.45) */}
        <mesh position={[0, 0, 0.025]} geometry={res.phoneBezelGeo} material={res.bezelMat} />
        <mesh position={[0, 0, 0.028]} geometry={res.phoneScreenGeo}>
          {textures.portfolioMobile ? (
            <meshBasicMaterial key="phr-ok" map={textures.portfolioMobile} toneMapped={false} />
          ) : (
            <meshStandardMaterial key="phr-wait" color="#121216" roughness={0.8} />
          )}
        </mesh>
        {/* Dynamic island pill accent */}
        <mesh position={[0, 0.435, 0.031]} rotation={[0, 0, Math.PI / 2]}>
          <capsuleGeometry args={[0.011, 0.068, 6, 12]} />
          <meshBasicMaterial color="#050505" />
        </mesh>
        {/* Rear camera module */}
        <mesh position={[-0.10, 0.36, -0.03]} geometry={res.cameraBumpGeo} material={res.brushedAluminum} />
        <mesh position={[-0.135, 0.405, -0.042]} geometry={res.lensRingGeo} material={res.chromeMat} />
        <mesh position={[-0.135, 0.315, -0.042]} geometry={res.lensRingGeo} material={res.chromeMat} />
        <mesh position={[-0.055, 0.36, -0.042]} geometry={res.lensRingGeo} material={res.chromeMat} />
      </group>

      {/* 4. Floating Frosted Glass Tablet — clears left phone & deck cleanly */}
      <group
        ref={tabletRef}
        position={[-2.05, 2.24, -0.96]}
        rotation={[0.04, 0.22, 0]}
        scale={0.82}
        name="web-tablet"
        {...bindHover('tablet', 'Portfolio Archive · Tablet View ↗', '/portfolio')}
      >
        <mesh geometry={res.tabletBodyGeo} material={res.frostedGlassMat} castShadow receiveShadow />
        {/* Restrained crimson back edge glow (zero jagged bloom aliasing) */}
        <mesh position={[0, 0, -0.020]} geometry={res.tabletGlowRimGeo}>
          <meshStandardMaterial
            color="#9e1420"
            emissive="#e11d2e"
            emissiveIntensity={0.55}
            transparent
            opacity={0.58}
          />
        </mesh>
        {/* Screen plane (960×600 = 1.6) */}
        <mesh position={[0, 0, 0.018]} geometry={res.tabletScreenGeo}>
          {textures.portfolioDesktop ? (
            <meshBasicMaterial key="tab-ok" map={textures.portfolioDesktop} toneMapped={false} />
          ) : (
            <meshStandardMaterial key="tab-wait" color="#121216" roughness={0.8} />
          )}
        </mesh>
      </group>

      {/* 5. Verified Collaboration Plaque — QBLOCKS & Tenstorrent */}
      <group
        ref={plaqueRef}
        position={[2.05, 2.24, -0.96]}
        rotation={[0.04, -0.22, 0]}
        scale={0.82}
        name="web-collab-plaque"
        {...bindHover('plaque', 'QBLOCKS & Tenstorrent · LinkedIn Post ↗', collabUrl)}
      >
        <mesh geometry={res.plaqueBodyGeo} material={res.plinthMat} castShadow receiveShadow />
        {/* Crisp brushed warm-cream metallic bezel frame */}
        <mesh position={[0, 0, 0.016]} geometry={res.plaqueRimGeo}>
          <meshStandardMaterial
            color="#f8e3c7"
            emissive="#e11d2e"
            emissiveIntensity={0.28}
            metalness={0.85}
            roughness={0.28}
          />
        </mesh>
        {/* Canvas typography card */}
        <mesh position={[0, 0, 0.018]} geometry={res.plaqueFaceGeo} material={res.plaqueFaceMat} />
      </group>
    </group>
  );
}

export default WebZone;
