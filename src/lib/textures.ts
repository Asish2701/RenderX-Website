import * as THREE from 'three';
import type { ProjectItem } from '@/data/renderx';

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function addSurfaceNoise(ctx: CanvasRenderingContext2D, w: number, h: number, alpha = 0.04) {
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (Math.random() - 0.5) * 255 * alpha;
    d[i] = Math.max(0, Math.min(255, d[i] + n));
    d[i + 1] = Math.max(0, Math.min(255, d[i + 1] + n));
    d[i + 2] = Math.max(0, Math.min(255, d[i + 2] + n));
  }
  ctx.putImageData(img, 0, 0);
}

// ---------------------------------------------------------------------------
// 1. Polished Dark Architectural Concrete Floor PBR (matching reference!)
// ---------------------------------------------------------------------------
export function createObsidianTilePBR(mode: 'cinema' | 'wireframe' | 'neon') {
  const size = 512;

  const cCanvas = document.createElement('canvas');
  cCanvas.width = size;
  cCanvas.height = size;
  const cCtx = cCanvas.getContext('2d')!;
  cCtx.fillStyle = mode === 'wireframe' ? '#20222A' : mode === 'neon' ? '#0C0C0E' : '#1E1D1F';
  cCtx.fillRect(0, 0, size, size);

  // Organic mottled concrete clouds for ultra-realistic floor reflections
  for (let i = 0; i < 95; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 35 + Math.random() * 90;
    const g = cCtx.createRadialGradient(x, y, 4, x, y, r);
    const bright = Math.random() > 0.45;
    g.addColorStop(0, bright ? 'rgba(90,88,92,0.09)' : 'rgba(10,10,12,0.12)');
    g.addColorStop(1, 'transparent');
    cCtx.fillStyle = g;
    cCtx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  addSurfaceNoise(cCtx, size, size, 0.045);

  // Subtle architectural slab expansion joints
  cCtx.strokeStyle =
    mode === 'neon' ? 'rgba(225,29,46,0.35)' : 'rgba(18,18,20,0.68)';
  cCtx.lineWidth = 3;
  cCtx.strokeRect(2, 2, size - 4, size - 4);
  cCtx.beginPath();
  cCtx.moveTo(size / 2, 0);
  cCtx.lineTo(size / 2, size);
  cCtx.stroke();
  cCtx.beginPath();
  cCtx.moveTo(0, size / 2);
  cCtx.lineTo(size, size / 2);
  cCtx.stroke();

  // Roughness map (varied glossy/satin concrete patches)
  const rCanvas = document.createElement('canvas');
  rCanvas.width = size;
  rCanvas.height = size;
  const rCtx = rCanvas.getContext('2d')!;
  rCtx.fillStyle = '#4A4A4A';
  rCtx.fillRect(0, 0, size, size);
  for (let i = 0; i < 110; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 28 + Math.random() * 85;
    const g = rCtx.createRadialGradient(x, y, 2, x, y, r);
    const v = Math.random() > 0.5 ? 42 : 120;
    g.addColorStop(0, `rgba(${v},${v},${v},0.38)`);
    g.addColorStop(1, 'transparent');
    rCtx.fillStyle = g;
    rCtx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  addSurfaceNoise(rCtx, size, size, 0.08);
  rCtx.strokeStyle = '#D0D0D0';
  rCtx.lineWidth = 4;
  rCtx.strokeRect(2, 2, size - 4, size - 4);

  // Subtle bump map
  const bCanvas = document.createElement('canvas');
  bCanvas.width = size;
  bCanvas.height = size;
  const bCtx = bCanvas.getContext('2d')!;
  bCtx.fillStyle = '#BDBDBD';
  bCtx.fillRect(0, 0, size, size);
  addSurfaceNoise(bCtx, size, size, 0.09);
  bCtx.strokeStyle = '#252525';
  bCtx.lineWidth = 5;
  bCtx.strokeRect(2, 2, size - 4, size - 4);

  const configure = (c: HTMLCanvasElement, isColor: boolean) => {
    const t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(5, 16);
    t.anisotropy = 8;
    if (isColor) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };

  return {
    map: configure(cCanvas, true),
    roughnessMap: configure(rCanvas, false),
    bumpMap: configure(bCanvas, false),
  };
}

// ---------------------------------------------------------------------------
// 2. Smooth Brushed Gunmetal Architectural Wall / Bulkhead PBR Set
// ---------------------------------------------------------------------------
export function createBrushedWallPBR() {
  const size = 512;

  const cCanvas = document.createElement('canvas');
  cCanvas.width = size;
  cCanvas.height = size;
  const cCtx = cCanvas.getContext('2d')!;

  const grad = cCtx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0, '#323135');
  grad.addColorStop(0.5, '#232226');
  grad.addColorStop(1, '#19181B');
  cCtx.fillStyle = grad;
  cCtx.fillRect(0, 0, size, size);

  // Fine horizontal satin-metal streaks
  for (let i = 0; i < 620; i++) {
    const y = Math.random() * size;
    cCtx.strokeStyle =
      Math.random() > 0.5 ? 'rgba(255,255,255,0.028)' : 'rgba(0,0,0,0.05)';
    cCtx.lineWidth = 1;
    cCtx.beginPath();
    cCtx.moveTo(0, y);
    cCtx.lineTo(size, y);
    cCtx.stroke();
  }
  addSurfaceNoise(cCtx, size, size, 0.032);

  // Crisp architectural panel seam lines
  cCtx.strokeStyle = '#0D0D10';
  cCtx.lineWidth = 3;
  cCtx.strokeRect(2, 2, size - 4, size - 4);
  cCtx.beginPath();
  cCtx.moveTo(size / 2, 0);
  cCtx.lineTo(size / 2, size);
  cCtx.stroke();
  cCtx.beginPath();
  cCtx.moveTo(0, size * 0.2);
  cCtx.lineTo(size, size * 0.2);
  cCtx.stroke();
  cCtx.beginPath();
  cCtx.moveTo(0, size * 0.8);
  cCtx.lineTo(size, size * 0.8);
  cCtx.stroke();

  const bCanvas = document.createElement('canvas');
  bCanvas.width = size;
  bCanvas.height = size;
  const bCtx = bCanvas.getContext('2d')!;
  bCtx.fillStyle = '#C8C8C8';
  bCtx.fillRect(0, 0, size, size);
  addSurfaceNoise(bCtx, size, size, 0.05);
  bCtx.strokeStyle = '#181818';
  bCtx.lineWidth = 5;
  bCtx.strokeRect(2, 2, size - 4, size - 4);
  bCtx.beginPath();
  bCtx.moveTo(size / 2, 0);
  bCtx.lineTo(size / 2, size);
  bCtx.stroke();

  const map = new THREE.CanvasTexture(cCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 1);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;

  const bumpMap = new THREE.CanvasTexture(bCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2, 1);

  return { map, bumpMap };
}

// ---------------------------------------------------------------------------
// 3. Soft Diagonal Daylight Skylight Shaft Texture
// ---------------------------------------------------------------------------
export function createLightBeamTexture(): THREE.CanvasTexture {
  const w = 256;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const vGrad = ctx.createLinearGradient(0, 0, 0, h);
  vGrad.addColorStop(0, 'rgba(255, 248, 232, 0.72)');
  vGrad.addColorStop(0.28, 'rgba(255, 242, 222, 0.34)');
  vGrad.addColorStop(0.75, 'rgba(235, 224, 212, 0.11)');
  vGrad.addColorStop(1, 'rgba(220, 210, 200, 0)');
  ctx.fillStyle = vGrad;
  ctx.fillRect(0, 0, w, h);

  // Soft horizontal feathering
  const hGrad = ctx.createLinearGradient(0, 0, w, 0);
  hGrad.addColorStop(0, 'rgba(0,0,0,1)');
  hGrad.addColorStop(0.22, 'rgba(0,0,0,0)');
  hGrad.addColorStop(0.78, 'rgba(0,0,0,0)');
  hGrad.addColorStop(1, 'rgba(0,0,0,1)');
  ctx.globalCompositeOperation = 'destination-out';
  ctx.fillStyle = hGrad;
  ctx.fillRect(0, 0, w, h);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ---------------------------------------------------------------------------
// 4. Crisp Multi-Pane Skylight Sunlight Patch Texture (matching reference!)
// ---------------------------------------------------------------------------
export function createSunPatchTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Softly feathered sunlit skylight panes separated by steel mullion shadows!
  ctx.filter = 'blur(9px)';
  ctx.fillStyle = 'rgba(255, 240, 210, 0.78)';
  const panes = 3;
  const gap = 28;
  const padX = 28;
  const paneW = (w - padX * 2 - gap * (panes - 1)) / panes;
  for (let i = 0; i < panes; i++) {
    roundRect(ctx, padX + i * (paneW + gap), 28, paneW, h - 56, 8);
    ctx.fill();
  }
  ctx.filter = 'none';

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ---------------------------------------------------------------------------
// 4b. Sunlit Glass Conservatory Atrium Facade Texture (top-right reference!)
// ---------------------------------------------------------------------------
export function createConservatoryTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 768;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Bright warm sunlit sky gradient
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#FFFFFF');
  sky.addColorStop(0.32, '#F7F5EE');
  sky.addColorStop(0.62, '#E2E7DC');
  sky.addColorStop(0.84, '#B5BEA8');
  sky.addColorStop(1, '#7D8276');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Soft sunlit exterior foliage / misty atrium trees behind glass
  for (let i = 0; i < 48; i++) {
    const x = Math.random() * w;
    const y = h * 0.56 + Math.random() * h * 0.36;
    const r = 38 + Math.random() * 88;
    const g = ctx.createRadialGradient(x, y, 8, x, y, r);
    const tone = Math.random() > 0.5 ? 'rgba(134,152,122,0.42)' : 'rgba(92,110,84,0.34)';
    g.addColorStop(0, tone);
    g.addColorStop(1, 'transparent');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // Subtle curved diamond geodesic glass mullions
  ctx.strokeStyle = 'rgba(54, 54, 60, 0.72)';
  ctx.lineWidth = 8;
  const step = 128;
  for (let x = -h; x < w + h; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + h * 0.72, h);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x + h * 0.72, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }

  // Horizontal transom beam
  ctx.fillStyle = '#2B2B30';
  ctx.fillRect(0, h * 0.62, w, 18);

  // Vertical glass double-door frame centered at bottom
  ctx.strokeStyle = '#242429';
  ctx.lineWidth = 14;
  ctx.strokeRect(w / 2 - 140, h * 0.62, 280, h * 0.38);
  ctx.beginPath();
  ctx.moveTo(w / 2, h * 0.62);
  ctx.lineTo(w / 2, h);
  ctx.stroke();

  // Warm sun bloom glare at upper center
  const glare = ctx.createRadialGradient(w * 0.52, h * 0.24, 15, w * 0.52, h * 0.24, 380);
  glare.addColorStop(0, 'rgba(255,252,240,0.85)');
  glare.addColorStop(1, 'transparent');
  ctx.fillStyle = glare;
  ctx.fillRect(0, 0, w, h);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

// ---------------------------------------------------------------------------
// 5. Ultra-Detailed Sci-Fi Red Holographic Wall Display Panels (Left & Right!)
// ---------------------------------------------------------------------------
export function createHoloDisplayTexture(variant: 'globe' | 'waves' | 'network'): THREE.CanvasTexture {
  const w = 1024;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#090608';
  ctx.fillRect(0, 0, w, h);

  // Deep crimson & burgundy atmospheric backdrop glow
  const bg1 = ctx.createRadialGradient(w * 0.42, h * 0.48, 12, w * 0.42, h * 0.48, 360);
  bg1.addColorStop(0, 'rgba(225,29,46,0.52)');
  bg1.addColorStop(0.55, 'rgba(127,29,29,0.28)');
  bg1.addColorStop(1, 'transparent');
  ctx.fillStyle = bg1;
  ctx.fillRect(0, 0, w, h);

  // Fine HUD background grid
  ctx.strokeStyle = 'rgba(225,29,46,0.14)';
  ctx.lineWidth = 1;
  for (let x = 0; x < w; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 0; y < h; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  if (variant === 'globe') {
    // Left side waveform sub-box
    ctx.strokeStyle = 'rgba(225,29,46,0.6)';
    ctx.lineWidth = 2;
    ctx.strokeRect(28, 32, 180, 120);
    ctx.strokeRect(28, 174, 180, 120);
    ctx.strokeRect(28, 316, 180, 160);
    // Mini sine waves
    ctx.strokeStyle = '#FF3B4D';
    ctx.lineWidth = 2;
    [220, 244, 385, 420].forEach((by, idx) => {
      ctx.beginPath();
      for (let x = 36; x < 200; x += 4) {
        const y = by + Math.sin(x * (0.06 + idx * 0.015) + idx) * (18 + idx * 4);
        if (x === 36) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    });

    // Center glowing star-map globe
    const cx = 445;
    const cy = 252;
    ctx.strokeStyle = 'rgba(255,60,78,0.62)';
    ctx.lineWidth = 2;
    [168, 130, 88].forEach((r) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    });
    // Dotted celestial field
    for (let i = 0; i < 260; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = Math.sqrt(Math.random()) * 162;
      ctx.fillStyle = Math.random() > 0.8 ? '#FFFFFF' : 'rgba(255,68,85,0.85)';
      ctx.fillRect(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 2.5, 2.5);
    }
    // Bright core flare
    const flare = ctx.createRadialGradient(cx, cy, 2, cx, cy, 42);
    flare.addColorStop(0, '#FFFFFF');
    flare.addColorStop(0.25, '#FF2E43');
    flare.addColorStop(1, 'transparent');
    ctx.fillStyle = flare;
    ctx.fillRect(cx - 42, cy - 42, 84, 84);

    // Right side isometric 3D tower wireframe + bar graph
    ctx.strokeStyle = '#FF4757';
    ctx.lineWidth = 2;
    ctx.strokeRect(656, 32, 336, 260);
    // Iso grid floor
    ctx.beginPath();
    ctx.moveTo(720, 232);
    ctx.lineTo(824, 276);
    ctx.lineTo(928, 232);
    ctx.lineTo(824, 188);
    ctx.closePath();
    ctx.stroke();
    // Tower prism
    ctx.strokeRect(800, 90, 48, 140);
    ctx.strokeRect(816, 78, 48, 140);

    // Bottom right red area graph
    ctx.strokeRect(656, 316, 336, 160);
    ctx.fillStyle = 'rgba(225,29,46,0.42)';
    ctx.beginPath();
    ctx.moveTo(664, 468);
    for (let x = 664; x <= 984; x += 12) {
      const y = 365 + Math.sin(x * 0.04) * 35 + Math.cos(x * 0.11) * 18;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(984, 468);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#FF5566';
    ctx.stroke();
  } else if (variant === 'waves') {
    // 3D crimson sine-mesh ribbons sweeping across panel
    for (let r = 0; r < 18; r++) {
      ctx.strokeStyle = `rgba(255, ${40 + r * 6}, ${55 + r * 4}, ${0.28 + (r % 3) * 0.22})`;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      for (let x = 24; x < w - 24; x += 8) {
        const y =
          h * 0.52 +
          Math.sin(x * 0.013 + r * 0.26) * (62 + r * 3) +
          Math.cos(x * 0.029 - r * 0.18) * 28;
        if (x === 24) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    // Left vertical telemetry strip
    ctx.fillStyle = 'rgba(15,8,10,0.75)';
    ctx.fillRect(28, 28, 175, h - 56);
    ctx.strokeStyle = '#E11D2E';
    ctx.lineWidth = 2;
    ctx.strokeRect(28, 28, 175, h - 56);
    ctx.fillStyle = '#FF5566';
    for (let i = 0; i < 16; i++) {
      ctx.fillRect(46, 54 + i * 25, 30 + ((i * 37) % 110), 6);
    }
  } else {
    // Glowing radial neural burst / nebula network
    const pts: Array<[number, number]> = [];
    for (let i = 0; i < 42; i++) {
      pts.push([80 + Math.random() * (w - 160), 60 + Math.random() * (h - 120)]);
    }
    ctx.strokeStyle = 'rgba(225,29,46,0.45)';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const d = Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]);
        if (d < 165) {
          ctx.beginPath();
          ctx.moveTo(pts[i][0], pts[i][1]);
          ctx.lineTo(pts[j][0], pts[j][1]);
          ctx.stroke();
        }
      }
    }
    pts.forEach(([px, py]) => {
      ctx.fillStyle = Math.random() > 0.7 ? '#FFFFFF' : '#E11D2E';
      ctx.beginPath();
      ctx.arc(px, py, 3 + Math.random() * 4, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  // Outer sleek hairline red bezel border
  ctx.strokeStyle = '#E11D2E';
  ctx.lineWidth = 5;
  ctx.strokeRect(3, 3, w - 6, h - 6);

  // Subtle horizontal scanlines
  ctx.fillStyle = 'rgba(255,255,255,0.02)';
  for (let y = 0; y < h; y += 5) ctx.fillRect(0, y, w, 1.5);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

// ---------------------------------------------------------------------------
// 6. Floating Translucent Red Holographic Glass Card Texture
// ---------------------------------------------------------------------------
export function createFloatingHoloCardTexture(label: string): THREE.CanvasTexture {
  const w = 256;
  const h = 192;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = 'rgba(225, 29, 46, 0.22)';
  ctx.fillRect(0, 0, w, h);

  // Glowing diagonal lines / radar circle
  ctx.strokeStyle = 'rgba(255, 85, 102, 0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(w / 2, h * 0.48, 46, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(w / 2, h * 0.48, 28, -0.5, Math.PI * 1.2);
  ctx.stroke();

  // Data bars
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.font = 'bold 14px ui-monospace, monospace';
  ctx.fillText(label, 18, 28);
  ctx.fillStyle = 'rgba(255,60,78,0.8)';
  for (let i = 0; i < 6; i++) {
    ctx.fillRect(18 + i * 36, 152, 24, 16);
  }

  ctx.strokeStyle = '#FF3B4D';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, w - 4, h - 4);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ---------------------------------------------------------------------------
// 7. Project Wall Display Textures (Integrated seamlessly into the glass bays!)
// ---------------------------------------------------------------------------
export function createProjectBillboardTexture(project: ProjectItem): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#090608';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const g1 = ctx.createRadialGradient(780, 240, 20, 780, 250, 420);
  g1.addColorStop(0, 'rgba(225,29,46,0.72)');
  g1.addColorStop(0.5, 'rgba(127,29,29,0.34)');
  g1.addColorStop(1, 'transparent');
  ctx.fillStyle = g1;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle mesh waves behind artwork
  for (let r = 0; r < 10; r++) {
    ctx.strokeStyle = `rgba(255, 65, 80, ${0.14 + (r % 3) * 0.14})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let x = 520; x < 990; x += 10) {
      const y = 250 + Math.sin(x * 0.02 + r * 0.35) * (48 + r * 5);
      if (x === 520) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Fine grid
  ctx.strokeStyle = 'rgba(225,29,46,0.12)';
  ctx.lineWidth = 1;
  for (let x = 0; x < canvas.width; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }

  // Top crimson bar
  ctx.fillStyle = '#E11D2E';
  ctx.fillRect(0, 0, canvas.width, 6);

  // Badge
  ctx.fillStyle = 'rgba(225,29,46,0.22)';
  roundRect(ctx, 56, 52, 260, 40, 20);
  ctx.fill();
  ctx.strokeStyle = '#E11D2E';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 18px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText(`REEL ${project.index} · ${project.year}`, 78, 78);

  // Title
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 58px system-ui, -apple-system, sans-serif';
  const words = project.title.split(' ');
  const line1 = words.slice(0, 2).join(' ');
  const line2 = words.slice(2).join(' ');
  ctx.fillText(line1, 56, 178);
  if (line2) ctx.fillText(line2, 56, 244);

  ctx.fillStyle = '#FF3B4D';
  ctx.font = '600 22px system-ui, -apple-system, sans-serif';
  ctx.fillText(project.category.toUpperCase(), 56, line2 ? 298 : 244);

  ctx.fillStyle = '#A1A1AA';
  ctx.font = '21px system-ui, -apple-system, sans-serif';
  ctx.fillText(project.deliverableType, 56, line2 ? 336 : 282);

  let chipX = 56;
  ctx.font = 'bold 18px ui-monospace, SFMono-Regular, Menlo, monospace';
  project.tools.forEach((tool) => {
    const cw = ctx.measureText(tool).width + 30;
    ctx.fillStyle = 'rgba(17,17,20,0.92)';
    roundRect(ctx, chipX, 372, cw, 38, 8);
    ctx.fill();
    ctx.strokeStyle = 'rgba(225,29,46,0.45)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(tool, chipX + 15, 397);
    chipX += cw + 10;
  });

  // Footer
  ctx.fillStyle = 'rgba(17,17,20,0.9)';
  ctx.fillRect(0, canvas.height - 62, canvas.width, 62);
  ctx.fillStyle = '#E11D2E';
  ctx.fillRect(0, canvas.height - 62, canvas.width, 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 20px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText('PRESS [E] OR CLICK DISPLAY TO WATCH REAL REEL', 56, canvas.height - 23);

  ctx.strokeStyle = '#E11D2E';
  ctx.lineWidth = 5;
  ctx.strokeRect(2.5, 2.5, canvas.width - 5, canvas.height - 5);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function createLetterTexture(letter: string, bg: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 384;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 384);
  grad.addColorStop(0, bg);
  grad.addColorStop(1, '#09090C');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 384);

  ctx.strokeStyle = bg === '#E11D2E' ? '#FFFFFF' : '#E11D2E';
  ctx.lineWidth = 8;
  roundRect(ctx, 14, 14, 228, 356, 18);
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 220px system-ui, -apple-system, sans-serif';
  ctx.shadowColor = bg === '#E11D2E' ? 'rgba(255,255,255,0.65)' : 'rgba(225,29,46,0.7)';
  ctx.shadowBlur = 24;
  ctx.fillText(letter, 128, 200);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSignTexture(
  code: string,
  title: string,
  subtitle: string,
  accent: string
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 200;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = 'rgba(17, 17, 20, 0.94)';
  roundRect(ctx, 6, 6, 628, 188, 20);
  ctx.fill();

  ctx.strokeStyle = accent === '#FFFFFF' ? '#27272A' : accent;
  ctx.lineWidth = 5;
  roundRect(ctx, 6, 6, 628, 188, 20);
  ctx.stroke();

  ctx.fillStyle = '#E11D2E';
  ctx.fillRect(6, 28, 8, 144);

  ctx.fillStyle = '#E11D2E';
  ctx.font = 'bold 24px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText(code, 38, 62);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 50px system-ui, -apple-system, sans-serif';
  ctx.fillText(title, 38, 122);

  ctx.fillStyle = '#A1A1AA';
  ctx.font = '23px system-ui, -apple-system, sans-serif';
  ctx.fillText(subtitle, 38, 162);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
