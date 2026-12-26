import * as THREE from 'three';

export interface WorldMaterialSet {
  darkTitanium: THREE.MeshPhysicalMaterial;
  champagneBevel: THREE.MeshPhysicalMaterial;
  specularChrome: THREE.MeshStandardMaterial;
  anodizedCrimson: THREE.MeshStandardMaterial;
  carbonPlinth: THREE.MeshStandardMaterial;
  walnutTimber: THREE.MeshStandardMaterial;
  brushedBrass: THREE.MeshStandardMaterial;
  kraftPaper: THREE.MeshStandardMaterial;
  ceramicCream: THREE.MeshPhysicalMaterial;
  blackCotton: THREE.MeshPhysicalMaterial;
  whiteCotton: THREE.MeshPhysicalMaterial;
  charcoalLeather: THREE.MeshPhysicalMaterial;
  dispose: () => void;
}

function makeBrushedMetalTexture(size = 256, base = 185, variance = 38, weathering = false): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = `rgb(${base},${base},${base})`;
  ctx.fillRect(0, 0, size, size);

  let seed = weathering ? 2459 : 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let y = 0; y < size; y++) {
    const shade = Math.max(0, Math.min(255, Math.round(base + (rand() - 0.5) * variance)));
    ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
    ctx.fillRect(0, y, size, 1);
  }
  // Subtle micro-scratches & anodized handling patina for realistic PBR metal weathering
  if (weathering) {
    for (let i = 0; i < 95; i++) {
      const sx = rand() * size;
      const sy = rand() * size;
      const len = 14 + rand() * 58;
      const ang = (rand() - 0.5) * 0.28;
      const bright = rand() > 0.45;
      ctx.strokeStyle = bright ? 'rgba(255,255,255,0.09)' : 'rgba(0,0,0,0.12)';
      ctx.lineWidth = 0.6 + rand() * 0.8;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + Math.cos(ang) * len, sy + Math.sin(ang) * len);
      ctx.stroke();
    }
    for (let i = 0; i < 18; i++) {
      const cx = rand() * size;
      const cy = rand() * size;
      const rad = 18 + rand() * 34;
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
      g.addColorStop(0, 'rgba(255,248,238,0.05)');
      g.addColorStop(1, 'rgba(255,248,238,0)');
      ctx.fillStyle = g;
      ctx.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.anisotropy = 4;
  return tex;
}

function makeTwillBumpTexture(size = 256): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);
  for (let y = 0; y < size; y += 2) {
    for (let x = 0; x < size; x += 2) {
      const diag = ((x + y) >> 1) & 3;
      const v = diag === 0 ? 156 : diag === 1 ? 132 : diag === 2 ? 102 : 122;
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(x, y, 2, 2);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  return tex;
}

function makeWoodGrainTexture(size = 256): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#2a1d18';
  ctx.fillRect(0, 0, size, size);

  let seed = 4201;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let x = 0; x < size; x++) {
    const wave = Math.sin(x * 0.14) * 11 + Math.sin(x * 0.43) * 5;
    const jitter = (rand() - 0.5) * 12;
    const r = Math.max(20, Math.min(82, Math.round(48 + wave + jitter)));
    const g = Math.max(14, Math.min(62, Math.round(33 + wave * 0.72 + jitter * 0.7)));
    const b = Math.max(11, Math.min(52, Math.round(26 + wave * 0.58 + jitter * 0.6)));
    ctx.fillStyle = `rgb(${r},${g},${b})`;
    ctx.fillRect(x, 0, 1, size);
  }
  // Subtle wood pore grain flecks & satin patina knots
  for (let i = 0; i < 640; i++) {
    const px = rand() * size;
    const py = rand() * size;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(18,11,8,0.18)' : 'rgba(165,126,98,0.08)';
    ctx.fillRect(px, py, 1, 6 + rand() * 14);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1.5, 2.5);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makePaperGrainTexture(size = 256, r = 200, g = 168, b = 130): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = `rgb(${r},${g},${b})`;
  ctx.fillRect(0, 0, size, size);
  let seed = 9187;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 4200; i++) {
    const d = Math.round((rand() - 0.5) * 20);
    ctx.fillStyle = `rgba(${Math.max(0, r + d)},${Math.max(0, g + d)},${Math.max(0, b + d)},0.45)`;
    ctx.fillRect(rand() * size, rand() * size, 2 + rand() * 3, 1 + rand() * 2);
  }
  // Subtle natural paper fibers & soft edge-handling warmth
  for (let i = 0; i < 160; i++) {
    const fx = rand() * size;
    const fy = rand() * size;
    const fl = 4 + rand() * 11;
    const fa = rand() * Math.PI * 2;
    ctx.strokeStyle = rand() > 0.35 ? 'rgba(92,66,44,0.13)' : 'rgba(255,244,228,0.16)';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(fx, fy);
    ctx.lineTo(fx + Math.cos(fa) * fl, fy + Math.sin(fa) * fl);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

let cachedMaterials: WorldMaterialSet | null = null;

export function getWorldMaterials(): WorldMaterialSet {
  if (cachedMaterials) return cachedMaterials;

  const brushedTex = makeBrushedMetalTexture(256, 175, 42, true);
  const brushedFineTex = makeBrushedMetalTexture(256, 200, 26, true);
  const twillBump = makeTwillBumpTexture(256);
  const woodMap = makeWoodGrainTexture(256);
  const kraftMap = makePaperGrainTexture(256, 216, 184, 145);

  const darkTitanium = new THREE.MeshPhysicalMaterial({
    color: '#454754',
    metalness: 0.88,
    roughness: 0.24,
    roughnessMap: brushedTex,
    bumpMap: brushedTex,
    bumpScale: 0.008,
    clearcoat: 0.5,
    clearcoatRoughness: 0.22,
    envMapIntensity: 1.8,
  });

  const champagneBevel = new THREE.MeshPhysicalMaterial({
    color: '#f8e3c7',
    metalness: 0.9,
    roughness: 0.24,
    roughnessMap: brushedFineTex,
    emissive: '#3b2416',
    emissiveIntensity: 0.14,
    clearcoat: 0.25,
    envMapIntensity: 1.45,
  });

  const specularChrome = new THREE.MeshStandardMaterial({
    color: '#e4e4e7',
    metalness: 1.0,
    roughness: 0.09,
    envMapIntensity: 1.5,
  });

  const anodizedCrimson = new THREE.MeshStandardMaterial({
    color: '#b81624',
    metalness: 0.72,
    roughness: 0.24,
    emissive: '#e11d2e',
    emissiveIntensity: 0.32,
  });

  const carbonPlinth = new THREE.MeshStandardMaterial({
    color: '#1f2027',
    metalness: 0.22,
    roughness: 0.40,
    bumpMap: brushedTex,
    bumpScale: 0.004,
  });

  const walnutTimber = new THREE.MeshStandardMaterial({
    map: woodMap,
    color: '#b5907e',
    roughness: 0.56,
    metalness: 0.04,
    bumpMap: woodMap,
    bumpScale: 0.009,
  });

  const brushedBrass = new THREE.MeshStandardMaterial({
    color: '#caa36c',
    metalness: 0.88,
    roughness: 0.26,
    roughnessMap: brushedFineTex,
    envMapIntensity: 1.3,
  });

  const kraftPaper = new THREE.MeshPhysicalMaterial({
    map: kraftMap,
    roughness: 0.86,
    metalness: 0.0,
    bumpMap: kraftMap,
    bumpScale: 0.006,
    // Subtle warm subsurface-style fiber backscatter on paper packaging
    sheen: 0.24,
    sheenRoughness: 0.88,
    sheenColor: new THREE.Color('#f6dfc0'),
  });

  const ceramicCream = new THREE.MeshPhysicalMaterial({
    color: '#efe4d3',
    roughness: 0.24,
    metalness: 0.0,
    clearcoat: 0.65,
    clearcoatRoughness: 0.16,
    // Gentle warm glaze subsurface-style sheen on stoneware ceramic
    sheen: 0.18,
    sheenRoughness: 0.65,
    sheenColor: new THREE.Color('#fff2dc'),
  });

  const blackCotton = new THREE.MeshPhysicalMaterial({
    color: '#0e0e13',
    metalness: 0.0,
    roughness: 0.9,
    sheen: 0.26,
    sheenRoughness: 0.72,
    sheenColor: new THREE.Color('#3a363c'),
    envMapIntensity: 0.34,
    bumpMap: twillBump,
    bumpScale: 0.007,
    side: THREE.DoubleSide,
  });

  const whiteCotton = new THREE.MeshPhysicalMaterial({
    color: '#e0dcd4',
    metalness: 0.0,
    roughness: 0.9,
    sheen: 0.42,
    sheenRoughness: 0.82,
    sheenColor: new THREE.Color('#ffffff'),
    envMapIntensity: 0.58,
    bumpMap: twillBump,
    bumpScale: 0.006,
    side: THREE.DoubleSide,
  });

  const charcoalLeather = new THREE.MeshPhysicalMaterial({
    color: '#2e2c33',
    roughness: 0.46,
    metalness: 0.05,
    sheen: 0.35,
    sheenRoughness: 0.55,
    bumpMap: twillBump,
    bumpScale: 0.004,
  });

  const textures = [brushedTex, brushedFineTex, twillBump, woodMap, kraftMap];
  const materials = [
    darkTitanium,
    champagneBevel,
    specularChrome,
    anodizedCrimson,
    carbonPlinth,
    walnutTimber,
    brushedBrass,
    kraftPaper,
    ceramicCream,
    blackCotton,
    whiteCotton,
    charcoalLeather,
  ];

  cachedMaterials = {
    darkTitanium,
    champagneBevel,
    specularChrome,
    anodizedCrimson,
    carbonPlinth,
    walnutTimber,
    brushedBrass,
    kraftPaper,
    ceramicCream,
    blackCotton,
    whiteCotton,
    charcoalLeather,
    dispose: () => {
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      cachedMaterials = null;
    },
  };

  return cachedMaterials;
}
