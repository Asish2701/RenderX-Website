import * as THREE from 'three';

function addGrain(ctx: CanvasRenderingContext2D, w: number, h: number, strength = 0.08) {
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (Math.random() - 0.5) * 255 * strength;
    d[i] = Math.max(0, Math.min(255, d[i] + n));
    d[i + 1] = Math.max(0, Math.min(255, d[i + 1] + n));
    d[i + 2] = Math.max(0, Math.min(255, d[i + 2] + n));
  }
  ctx.putImageData(img, 0, 0);
}

function makeTex(canvas: HTMLCanvasElement, repeatX: number, repeatY: number, isColor: boolean) {
  const t = new THREE.CanvasTexture(canvas);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeatX, repeatY);
  t.anisotropy = 8;
  if (isColor) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export interface SanctuaryPBRSet {
  terrainMap: THREE.CanvasTexture;
  terrainBump: THREE.CanvasTexture;
  stoneMap: THREE.CanvasTexture;
  stoneRough: THREE.CanvasTexture;
  stoneBump: THREE.CanvasTexture;
  barkMap: THREE.CanvasTexture;
  barkBump: THREE.CanvasTexture;
  woodMap: THREE.CanvasTexture;
  woodBump: THREE.CanvasTexture;
  rockMap: THREE.CanvasTexture;
  rockBump: THREE.CanvasTexture;
  foliageBump: THREE.CanvasTexture;
  organicDetailMap: THREE.CanvasTexture;
  dispose: () => void;
}

// Shared singleton PBR cache — avoids generating 13 procedural 512px canvases multiple times
// and cuts startup main-thread work + GPU texture memory in HALF!
let _sharedPBR: SanctuaryPBRSet | null = null;

export function getSharedSanctuaryPBR(): SanctuaryPBRSet {
  if (!_sharedPBR) {
    _sharedPBR = createSanctuaryPBRSet();
  }
  return _sharedPBR;
}

export function createSanctuaryPBRSet(): SanctuaryPBRSet {
  // 1. Lush Dark Mossy Forest Earth Terrain (replaces pale washed-out ground!)
  const tSize = 512;
  const tc = document.createElement('canvas');
  tc.width = tSize;
  tc.height = tSize;
  const tCtx = tc.getContext('2d')!;
  tCtx.fillStyle = '#2A3321'; // deep forest moss base
  tCtx.fillRect(0, 0, tSize, tSize);

  // Rich patches of dark soil, emerald moss, and autumn leaf litter
  for (let i = 0; i < 220; i++) {
    const x = Math.random() * tSize;
    const y = Math.random() * tSize;
    const r = 18 + Math.random() * 68;
    const g = tCtx.createRadialGradient(x, y, 4, x, y, r);
    const pick = Math.random();
    const col =
      pick < 0.42
        ? 'rgba(54, 76, 38, 0.36)' // lush moss
        : pick < 0.78
        ? 'rgba(38, 30, 22, 0.38)' // damp earth
        : 'rgba(110, 62, 42, 0.16)'; // warm fallen leaf litter
    g.addColorStop(0, col);
    g.addColorStop(1, 'transparent');
    tCtx.fillStyle = g;
    tCtx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // Scattered tiny fallen sakura petals on the mossy ground
  for (let i = 0; i < 160; i++) {
    tCtx.fillStyle = Math.random() > 0.4 ? 'rgba(218,128,150,0.28)' : 'rgba(205,140,70,0.22)';
    tCtx.beginPath();
    tCtx.ellipse(
      Math.random() * tSize,
      Math.random() * tSize,
      2 + Math.random() * 3.5,
      1.2 + Math.random() * 2,
      Math.random() * Math.PI,
      0,
      Math.PI * 2
    );
    tCtx.fill();
  }
  addGrain(tCtx, tSize, tSize, 0.09);

  const tb = document.createElement('canvas');
  tb.width = tSize;
  tb.height = tSize;
  const tbCtx = tb.getContext('2d')!;
  tbCtx.fillStyle = '#808080';
  tbCtx.fillRect(0, 0, tSize, tSize);
  for (let i = 0; i < 320; i++) {
    const x = Math.random() * tSize;
    const y = Math.random() * tSize;
    const r = 8 + Math.random() * 36;
    const v = Math.random() > 0.5 ? 200 : 50;
    const g = tbCtx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, `rgba(${v},${v},${v},0.4)`);
    g.addColorStop(1, 'transparent');
    tbCtx.fillStyle = g;
    tbCtx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  addGrain(tbCtx, tSize, tSize, 0.14);

  // 2. Damp Dark Basalt Stepping Stones (subtle wet dusk puddle reflections!)
  const sSize = 512;
  const sc = document.createElement('canvas');
  sc.width = sSize;
  sc.height = sSize;
  const sCtx = sc.getContext('2d')!;
  sCtx.fillStyle = '#A59686';
  sCtx.fillRect(0, 0, sSize, sSize);
  for (let i = 0; i < 180; i++) {
    const x = Math.random() * sSize;
    const y = Math.random() * sSize;
    const r = 14 + Math.random() * 58;
    const g = sCtx.createRadialGradient(x, y, 3, x, y, r);
    g.addColorStop(0, Math.random() > 0.5 ? 'rgba(153,142,128,0.28)' : 'rgba(66,55,61,0.22)');
    g.addColorStop(1, 'transparent');
    sCtx.fillStyle = g;
    sCtx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // Fine stone fracture veins
  sCtx.strokeStyle = 'rgba(18,16,20,0.45)';
  sCtx.lineWidth = 1.5;
  for (let i = 0; i < 24; i++) {
    sCtx.beginPath();
    let vx = Math.random() * sSize;
    let vy = Math.random() * sSize;
    sCtx.moveTo(vx, vy);
    for (let k = 0; k < 5; k++) {
      vx += (Math.random() - 0.5) * 60;
      vy += (Math.random() - 0.5) * 60;
      sCtx.lineTo(vx, vy);
    }
    sCtx.stroke();
  }
  addGrain(sCtx, sSize, sSize, 0.11);

  const sr = document.createElement('canvas');
  sr.width = sSize;
  sr.height = sSize;
  const srCtx = sr.getContext('2d')!;
  srCtx.fillStyle = '#A8A8A8'; // natural damp stone
  srCtx.fillRect(0, 0, sSize, sSize);
  // Dark smooth wet sheen patches catching sunset & red lantern glow!
  for (let i = 0; i < 70; i++) {
    const x = Math.random() * sSize;
    const y = Math.random() * sSize;
    const r = 20 + Math.random() * 64;
    const g = srCtx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, Math.random() > 0.55 ? 'rgba(42,42,42,0.55)' : 'rgba(185,185,185,0.35)');
    g.addColorStop(1, 'transparent');
    srCtx.fillStyle = g;
    srCtx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  addGrain(srCtx, sSize, sSize, 0.1);

  const sb = document.createElement('canvas');
  sb.width = sSize;
  sb.height = sSize;
  const sbCtx = sb.getContext('2d')!;
  sbCtx.fillStyle = '#909090';
  sbCtx.fillRect(0, 0, sSize, sSize);
  addGrain(sbCtx, sSize, sSize, 0.22);

  // 3. Deep Textured Japanese Cedar Bark (replaces flat grey tree trunks!)
  const bSize = 256;
  const bc = document.createElement('canvas');
  bc.width = bSize;
  bc.height = bSize;
  const bCtx = bc.getContext('2d')!;
  bCtx.fillStyle = '#33241D';
  bCtx.fillRect(0, 0, bSize, bSize);
  for (let i = 0; i < 360; i++) {
    const x = Math.random() * bSize;
    const y = Math.random() * bSize;
    const h = 16 + Math.random() * 62;
    bCtx.fillStyle =
      Math.random() > 0.45 ? 'rgba(20, 12, 10, 0.62)' : 'rgba(84, 62, 48, 0.42)';
    bCtx.fillRect(x, y, 2 + Math.random() * 4, h);
  }
  addGrain(bCtx, bSize, bSize, 0.08);

  const bb = document.createElement('canvas');
  bb.width = bSize;
  bb.height = bSize;
  const bbCtx = bb.getContext('2d')!;
  bbCtx.fillStyle = '#808080';
  bbCtx.fillRect(0, 0, bSize, bSize);
  for (let i = 0; i < 380; i++) {
    const x = Math.random() * bSize;
    const y = Math.random() * bSize;
    const h = 18 + Math.random() * 64;
    const v = Math.random() > 0.5 ? 230 : 25;
    bbCtx.fillStyle = `rgba(${v},${v},${v},0.55)`;
    bbCtx.fillRect(x, y, 2 + Math.random() * 3.5, h);
  }

  // 4. Stained Warm Hinoki/Walnut Architectural Wood Grain
  const wc = document.createElement('canvas');
  wc.width = 256;
  wc.height = 256;
  const wCtx = wc.getContext('2d')!;
  wCtx.fillStyle = '#5A3A27';
  wCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 2) {
    const wave = Math.sin(y * 0.14) * 14 + Math.cos(y * 0.37) * 8;
    const tone = Math.max(0, Math.min(255, 86 + wave + (Math.random() - 0.5) * 16));
    wCtx.fillStyle = `rgb(${tone}, ${Math.round(tone * 0.64)}, ${Math.round(tone * 0.42)})`;
    wCtx.fillRect(0, y, 256, 2);
  }
  const wb = document.createElement('canvas');
  wb.width = 256;
  wb.height = 256;
  const wbCtx = wb.getContext('2d')!;
  wbCtx.fillStyle = '#808080';
  wbCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 3) {
    const v = 100 + Math.floor(Math.sin(y * 0.25) * 40 + (Math.random() - 0.5) * 30);
    wbCtx.fillStyle = `rgb(${v},${v},${v})`;
    wbCtx.fillRect(0, y, 256, 2);
  }

  // 5. Dark Mossy River Rock Basalt
  const rc = document.createElement('canvas');
  rc.width = 256;
  rc.height = 256;
  const rCtx = rc.getContext('2d')!;
  rCtx.fillStyle = '#2B2B30';
  rCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 120; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const r = 10 + Math.random() * 44;
    const g = rCtx.createRadialGradient(x, y, 2, x, y, r);
    const pick = Math.random();
    g.addColorStop(
      0,
      pick < 0.28
        ? 'rgba(46, 68, 36, 0.35)' // subtle rock moss
        : pick < 0.65
        ? 'rgba(72, 70, 78, 0.32)'
        : 'rgba(14, 14, 18, 0.48)'
    );
    g.addColorStop(1, 'transparent');
    rCtx.fillStyle = g;
    rCtx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  addGrain(rCtx, 256, 256, 0.14);

  const rb = document.createElement('canvas');
  rb.width = 256;
  rb.height = 256;
  const rbCtx = rb.getContext('2d')!;
  rbCtx.fillStyle = '#808080';
  rbCtx.fillRect(0, 0, 256, 256);
  addGrain(rbCtx, 256, 256, 0.28);

  // 6. Fine Organic Foliage Micro-Bump (breaks up flat plastic leaves/petals!)
  const fb = document.createElement('canvas');
  fb.width = 256;
  fb.height = 256;
  const fbCtx = fb.getContext('2d')!;
  fbCtx.fillStyle = '#808080';
  fbCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 420; i++) {
    const v = Math.random() > 0.5 ? 210 : 45;
    fbCtx.fillStyle = `rgba(${v},${v},${v},0.42)`;
    fbCtx.beginPath();
    fbCtx.ellipse(
      Math.random() * 256,
      Math.random() * 256,
      5 + Math.random() * 10,
      3 + Math.random() * 6,
      Math.random() * Math.PI,
      0,
      Math.PI * 2
    );
    fbCtx.fill();
  }

  // 7. Neutral-luminance Organic Micro-Variation Map (adds realistic leaf/bark grain
  //    to vertex-colored TreeV2/Bush/Grass/Flower meshes without distorting their hues!)
  const od = document.createElement('canvas');
  od.width = 256;
  od.height = 256;
  const odCtx = od.getContext('2d')!;
  odCtx.fillStyle = '#E2E2E2';
  odCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 420; i++) {
    const v = 160 + Math.floor(Math.random() * 92);
    odCtx.fillStyle = `rgba(${v},${v},${v},0.48)`;
    odCtx.beginPath();
    odCtx.ellipse(
      Math.random() * 256,
      Math.random() * 256,
      4 + Math.random() * 11,
      2 + Math.random() * 6,
      Math.random() * Math.PI,
      0,
      Math.PI * 2
    );
    odCtx.fill();
  }
  addGrain(odCtx, 256, 256, 0.11);

  const terrainMap = makeTex(tc, 14, 14, true);
  const terrainBump = makeTex(tb, 14, 14, false);
  const stoneMap = makeTex(sc, 3, 3, true);
  const stoneRough = makeTex(sr, 3, 3, false);
  const stoneBump = makeTex(sb, 3, 3, false);
  const barkMap = makeTex(bc, 2, 3, true);
  const barkBump = makeTex(bb, 2, 3, false);
  const woodMap = makeTex(wc, 2, 2, true);
  const woodBump = makeTex(wb, 2, 2, false);
  const rockMap = makeTex(rc, 2, 2, true);
  const rockBump = makeTex(rb, 2, 2, false);
  const foliageBump = makeTex(fb, 3, 3, false);
  const organicDetailMap = makeTex(od, 3, 3, true);

  return {
    terrainMap,
    terrainBump,
    stoneMap,
    stoneRough,
    stoneBump,
    barkMap,
    barkBump,
    woodMap,
    woodBump,
    rockMap,
    rockBump,
    foliageBump,
    organicDetailMap,
    dispose: () => {
      terrainMap.dispose();
      terrainBump.dispose();
      stoneMap.dispose();
      stoneRough.dispose();
      stoneBump.dispose();
      barkMap.dispose();
      barkBump.dispose();
      woodMap.dispose();
      woodBump.dispose();
      rockMap.dispose();
      rockBump.dispose();
      foliageBump.dispose();
      organicDetailMap.dispose();
    },
  };
}

// Generate box-projected world UVs for any untextured GLB mesh so PBR textures wrap crisply!
export function ensureMeshUVs(mesh: THREE.Mesh, tileScale = 0.22) {
  const geo = mesh.geometry;
  if (!geo || geo.getAttribute('uv')) return;
  const pos = geo.getAttribute('position');
  if (!pos) return;
  const norm = geo.getAttribute('normal');
  const uvs = new Float32Array(pos.count * 2);

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const nx = norm ? Math.abs(norm.getX(i)) : 0;
    const ny = norm ? Math.abs(norm.getY(i)) : 1;
    const nz = norm ? Math.abs(norm.getZ(i)) : 0;

    if (ny >= nx && ny >= nz) {
      uvs[i * 2] = x * tileScale;
      uvs[i * 2 + 1] = z * tileScale;
    } else if (nx >= nz) {
      uvs[i * 2] = z * tileScale;
      uvs[i * 2 + 1] = y * tileScale;
    } else {
      uvs[i * 2] = x * tileScale;
      uvs[i * 2 + 1] = y * tileScale;
    }
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
}
