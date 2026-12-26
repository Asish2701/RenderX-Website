'use client';

import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DecalGeometry } from 'three/examples/jsm/geometries/DecalGeometry.js';

export interface GLBShirtBundle {
  shirtGeo: THREE.BufferGeometry;
  hangerGeo: THREE.BufferGeometry;
  hookGeo: THREE.BufferGeometry;
  cottonNormal: THREE.CanvasTexture;
  bbox: THREE.Box3;
  collarTopY: number;
  hookRailOffsetY: number;
}

const GLB_URL = '/models/hangers_and_tee-shirt.glb';
const SHIRT_SCALE = 0.105; // 8.05 raw height -> ~0.845 m real oversized tee height

let cachedPromise: Promise<GLBShirtBundle> | null = null;
let cachedBundle: GLBShirtBundle | null = null;

/**
 * Generates a crisp 512×512 seamless cotton jersey knit normal map (Sobel gradient of knit loops).
 */
function createCottonNormalMap(size = 512): THREE.CanvasTexture {
  const height = new Float32Array(size * size);

  // Micro cotton jersey knit V-stitch rows + subtle fiber noise
  let seed = 90210;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let y = 0; y < size; y++) {
    const v = (y / size) * Math.PI * 2;
    for (let x = 0; x < size; x++) {
      const u = (x / size) * Math.PI * 2;
      // Ultra-fine smooth combed cotton jersey weave (no corduroy striping!)
      const wale = Math.sin(u * 32) * 0.12;
      const course = Math.sin(v * 36 + Math.sin(u * 32) * 0.45) * 0.11;
      const grain = (rand() - 0.5) * 0.36;
      height[y * size + x] = wale + course + grain;
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  const data = img.data;
  const strength = 0.62;

  const sample = (x: number, y: number) => {
    const wx = ((x % size) + size) % size;
    const wy = ((y % size) + size) % size;
    return height[wy * size + wx];
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (sample(x + 1, y) - sample(x - 1, y)) * strength;
      const dy = (sample(x, y + 1) - sample(x, y - 1)) * strength;
      const nx = -dx;
      const ny = -dy;
      const nz = 1.0;
      const invLen = 1 / Math.sqrt(nx * nx + ny * ny + nz * nz);
      const idx = (y * size + x) * 4;
      data[idx] = Math.round((nx * invLen * 0.5 + 0.5) * 255);
      data[idx + 1] = Math.round((ny * invLen * 0.5 + 0.5) * 255);
      data[idx + 2] = Math.round((nz * invLen * 0.5 + 0.5) * 255);
      data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(9, 9);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Computes soft baked-style per-vertex ambient occlusion straight from the GLB shirt shape:
 * subtly shades deep armpit creases, inner collar scoop, and lower hem valleys while keeping chest/back clean.
 */
function bakeShirtVertexAO(geo: THREE.BufferGeometry): void {
  geo.computeBoundingBox();
  const bbox = geo.boundingBox!;
  const size = new THREE.Vector3();
  bbox.getSize(size);
  const pos = geo.getAttribute('position') as THREE.BufferAttribute;
  const nrm = geo.getAttribute('normal') as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);

  const minY = bbox.min.y;
  const maxY = bbox.max.y;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const nx = nrm.getX(i);
    const ny = nrm.getY(i);
    const nz = nrm.getZ(i);

    const hNorm = (y - minY) / Math.max(0.001, maxY - minY); // 0 hem -> 1 collar

    // Gentle upward hemisphere bounce AO (slightly deeper under sleeves & lower hem shadow)
    let ao = 0.80 + 0.20 * THREE.MathUtils.clamp(ny * 0.5 + 0.5, 0, 1);

    // Subtle armpit occlusion where sleeve meets side torso
    const ax = Math.abs(x) / (size.x * 0.5);
    const pitDist = Math.hypot((ax - 0.52) / 0.16, (hNorm - 0.66) / 0.14);
    if (pitDist < 1.0) {
      ao -= (1 - pitDist * pitDist) * 0.18;
    }

    // Inner collar cavity occlusion
    const isInnerCollar = hNorm > 0.84 && Math.abs(x) < size.x * 0.18 && Math.abs(nz) < 0.55;
    if (isInnerCollar) {
      ao -= 0.26;
    }

    // Soft side-crease & lower hem variation
    const edgeDark = Math.pow(Math.min(1, Math.abs(nx)), 1.6) * 0.06;
    ao = THREE.MathUtils.clamp(ao - edgeDark, 0.56, 1.0);

    // Keep chest/back center smooth and true for clean decal/color contrast
    if (Math.abs(z) > 0.02 && Math.abs(x) < size.x * 0.3 && hNorm > 0.2 && hNorm < 0.8) {
      ao = Math.max(ao, 0.90);
    }

    colors[i * 3] = ao;
    colors[i * 3 + 1] = ao;
    colors[i * 3 + 2] = ao;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
}

/**
 * Extracts only the triangles of the merged Metal hook mesh that belong to the y=0 Velvet hanger.
 */
function extractSingleHookGeometry(rawGeo: THREE.BufferGeometry): THREE.BufferGeometry {
  const pos = rawGeo.getAttribute('position') as THREE.BufferAttribute;
  const nrm = rawGeo.getAttribute('normal') as THREE.BufferAttribute;
  const idx = rawGeo.getIndex();

  const outPos: number[] = [];
  const outNrm: number[] = [];

  const keep = (i: number) => Math.abs(pos.getY(i)) < 0.35;

  if (idx) {
    for (let t = 0; t < idx.count; t += 3) {
      const a = idx.getX(t);
      const b = idx.getX(t + 1);
      const c = idx.getX(t + 2);
      if (keep(a) && keep(b) && keep(c)) {
        for (const v of [a, b, c]) {
          outPos.push(pos.getX(v), pos.getY(v), pos.getZ(v));
          outNrm.push(nrm.getX(v), nrm.getY(v), nrm.getZ(v));
        }
      }
    }
  } else {
    for (let t = 0; t < pos.count; t += 3) {
      if (keep(t) && keep(t + 1) && keep(t + 2)) {
        for (const v of [t, t + 1, t + 2]) {
          outPos.push(pos.getX(v), pos.getY(v), pos.getZ(v));
          outNrm.push(nrm.getX(v), nrm.getY(v), nrm.getZ(v));
        }
      }
    }
  }

  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(outPos, 3));
  out.setAttribute('normal', new THREE.Float32BufferAttribute(outNrm, 3));
  return out;
}

/**
 * Loads & caches the real GLB T-shirt + hanger + hook bundle once globally.
 */
export function loadGLBShirtBundle(): Promise<GLBShirtBundle> {
  if (cachedBundle) return Promise.resolve(cachedBundle);
  if (cachedPromise) return cachedPromise;

  const loader = new GLTFLoader();
  cachedPromise = new Promise<GLBShirtBundle>((resolve, reject) => {
    loader.load(
      GLB_URL,
      (gltf) => {
        let rawShirt: THREE.BufferGeometry | null = null;
        let rawHanger: THREE.BufferGeometry | null = null;
        let rawMetal: THREE.BufferGeometry | null = null;

        gltf.scene.traverse((obj) => {
          if (!(obj instanceof THREE.Mesh)) return;
          if (obj.name === 'Object_2') rawShirt = obj.geometry;
          else if (obj.name === 'Object_3') rawHanger = obj.geometry;
          else if (obj.name === 'Object_5') rawMetal = obj.geometry;
        });

        if (!rawShirt || !rawHanger || !rawMetal) {
          reject(new Error('Expected Object_2 (shirt), Object_3 (hanger), Object_5 (hook) missing in GLB'));
          return;
        }

        const shirtGeo = (rawShirt as THREE.BufferGeometry).clone();
        const hangerGeo = (rawHanger as THREE.BufferGeometry).clone();
        const hookGeo = extractSingleHookGeometry(rawMetal as THREE.BufferGeometry);

        // Rotate raw Z-up -> Three.js Y-up so raw -Y (chest scoop) faces +Z front!
        const rotMat = new THREE.Matrix4().makeRotationX(-Math.PI / 2);
        shirtGeo.applyMatrix4(rotMat);
        hangerGeo.applyMatrix4(rotMat);
        hookGeo.applyMatrix4(rotMat);

        // Compute shirt bounding box to center X/Z and place top collar cleanly at y = 0
        shirtGeo.computeBoundingBox();
        const rawBox = shirtGeo.boundingBox!;
        const cx = (rawBox.min.x + rawBox.max.x) * 0.5;
        const cz = (rawBox.min.z + rawBox.max.z) * 0.5;
        const topY = rawBox.max.y;

        const normMat = new THREE.Matrix4()
          .makeScale(SHIRT_SCALE, SHIRT_SCALE, SHIRT_SCALE)
          .multiply(new THREE.Matrix4().makeTranslation(-cx, -topY, -cz));

        shirtGeo.applyMatrix4(normMat);
        hangerGeo.applyMatrix4(normMat);
        hookGeo.applyMatrix4(normMat);

        // Inspect face-normal orientation per vertex BEFORE swelling so we know true front vs back panels
        const rawPos = shirtGeo.getAttribute('position') as THREE.BufferAttribute;
        const rawIdx = shirtGeo.getIndex();
        const vCount = rawPos.count;
        const hasPos = new Uint8Array(vCount);
        const hasNeg = new Uint8Array(vCount);
        const aV = new THREE.Vector3();
        const bV = new THREE.Vector3();
        const cV = new THREE.Vector3();
        const e1 = new THREE.Vector3();
        const e2 = new THREE.Vector3();
        const fn = new THREE.Vector3();
        const triCount = rawIdx ? rawIdx.count : vCount;
        for (let t = 0; t < triCount; t += 3) {
          const i0 = rawIdx ? rawIdx.getX(t) : t;
          const i1 = rawIdx ? rawIdx.getX(t + 1) : t + 1;
          const i2 = rawIdx ? rawIdx.getX(t + 2) : t + 2;
          aV.fromBufferAttribute(rawPos, i0);
          bV.fromBufferAttribute(rawPos, i1);
          cV.fromBufferAttribute(rawPos, i2);
          e1.subVectors(bV, aV);
          e2.subVectors(cV, aV);
          fn.crossVectors(e1, e2);
          if (fn.z > 0.00001) {
            hasPos[i0] = 1; hasPos[i1] = 1; hasPos[i2] = 1;
          } else if (fn.z < -0.00001) {
            hasNeg[i0] = 1; hasNeg[i1] = 1; hasNeg[i2] = 1;
          }
        }

        // Centered natural draped volume + soften sharp back-center spine fissure (keeps real folds & collar pinned!)
        shirtGeo.computeBoundingBox();
        const sBox = shirtGeo.boundingBox!;
        const sPos = shirtGeo.getAttribute('position') as THREE.BufferAttribute;
        const hSpan = Math.max(0.1, sBox.max.y - sBox.min.y);
        const midZ = -0.0075; // midpoint between raw front median (+0.0097) & back median (-0.0246)
        for (let i = 0; i < sPos.count; i++) {
          const px = sPos.getX(i);
          const py = sPos.getY(i);
          let pz = sPos.getZ(i);
          const hFrac = THREE.MathUtils.clamp((sBox.max.y - py) / hSpan, 0, 1); // 0 collar -> 1 hem
          const bodyWeight = THREE.MathUtils.smoothstep(hFrac, 0.04, 0.28);
          const isPureBack = hasNeg[i] === 1 && hasPos[i] === 0;
          const isPureFront = hasPos[i] === 1 && hasNeg[i] === 0;

          // Gently relax extreme inward spine spikes on the back print zone so decals never crease/pinch shut
          if (isPureBack && hFrac > 0.14 && hFrac < 0.88 && Math.abs(px) < 0.16 && pz > -0.018) {
            const xBlend = 1.0 - THREE.MathUtils.smoothstep(Math.abs(px), 0.08, 0.16);
            pz = THREE.MathUtils.lerp(pz, -0.023, 0.72 * xBlend);
          }

          // Center mild fold amplification (1.18x) around torso midplane + soft outward panel puff
          let newZ = midZ + (pz - midZ) * (1.0 + 0.18 * bodyWeight);
          const torsoBand = 1.0 - THREE.MathUtils.smoothstep(Math.abs(px), 0.18, 0.29);
          const puff = 0.017 * bodyWeight * torsoBand;
          if (isPureFront) newZ += puff;
          else if (isPureBack) newZ -= puff;
          sPos.setZ(i, newZ);
        }
        sPos.needsUpdate = true;

        // Recompute smooth outward normals & bake subtle vertex AO
        shirtGeo.computeVertexNormals();
        hangerGeo.computeVertexNormals();
        hookGeo.computeVertexNormals();
        bakeShirtVertexAO(shirtGeo);

        shirtGeo.computeBoundingBox();
        hookGeo.computeBoundingBox();
        const bbox = shirtGeo.boundingBox!.clone();
        const hookBox = hookGeo.boundingBox!;

        // Vertical offset so the metal hook top arc sits directly onto the wardrobe rail (y = 0)
        const hookRailOffsetY = hookBox.max.y - 0.015;
        const cottonNormal = createCottonNormalMap(512);

        cachedBundle = {
          shirtGeo,
          hangerGeo,
          hookGeo,
          cottonNormal,
          bbox,
          collarTopY: bbox.max.y,
          hookRailOffsetY,
        };
        resolve(cachedBundle);
      },
      undefined,
      (err) => {
        cachedPromise = null;
        reject(err);
      },
    );
  });

  return cachedPromise;
}

/**
 * Projects a decal directly onto ONLY the matching front (+1) or back (-1) facing triangles
 * of the real GLB shirt surface so artwork hugs EVERY fold with ZERO bleed-through or mirroring!
 */
export function buildShirtDecal(
  shirtGeo: THREE.BufferGeometry,
  position: THREE.Vector3,
  orientation: THREE.Euler,
  size: THREE.Vector3,
  sideSign: 1 | -1,
): THREE.BufferGeometry {
  // Pre-filter source shirt geometry strictly by geometric face normal (+Z front vs -Z back).
  // No Z-plane cut, so deep natural folds stay intact with zero missing strips AND zero bleed-through!
  const srcPos = shirtGeo.getAttribute('position') as THREE.BufferAttribute;
  const srcNrm = shirtGeo.getAttribute('normal') as THREE.BufferAttribute;
  const srcIdx = shirtGeo.getIndex();

  const filtPos: number[] = [];
  const filtNrm: number[] = [];
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  const e1 = new THREE.Vector3();
  const e2 = new THREE.Vector3();
  const fn = new THREE.Vector3();

  const acceptTri = (ia: number, ib: number, ic: number) => {
    a.fromBufferAttribute(srcPos, ia);
    b.fromBufferAttribute(srcPos, ib);
    c.fromBufferAttribute(srcPos, ic);
    e1.subVectors(b, a);
    e2.subVectors(c, a);
    fn.crossVectors(e1, e2);
    const len = fn.length();
    if (len < 1e-8) return false;
    const nz = fn.z / len;
    if (sideSign === 1) return nz > 0.08;
    return nz < -0.08;
  };

  const pushTri = (ia: number, ib: number, ic: number) => {
    for (const v of [ia, ib, ic]) {
      filtPos.push(srcPos.getX(v), srcPos.getY(v), srcPos.getZ(v));
      filtNrm.push(srcNrm.getX(v), srcNrm.getY(v), srcNrm.getZ(v));
    }
  };

  if (srcIdx) {
    for (let t = 0; t < srcIdx.count; t += 3) {
      const ia = srcIdx.getX(t);
      const ib = srcIdx.getX(t + 1);
      const ic = srcIdx.getX(t + 2);
      if (acceptTri(ia, ib, ic)) pushTri(ia, ib, ic);
    }
  } else {
    for (let t = 0; t < srcPos.count; t += 3) {
      if (acceptTri(t, t + 1, t + 2)) pushTri(t, t + 1, t + 2);
    }
  }

  const sideGeo = new THREE.BufferGeometry();
  sideGeo.setAttribute('position', new THREE.Float32BufferAttribute(filtPos, 3));
  sideGeo.setAttribute('normal', new THREE.Float32BufferAttribute(filtNrm, 3));

  const mat = new THREE.MeshBasicMaterial();
  const mesh = new THREE.Mesh(sideGeo, mat);
  mesh.updateMatrixWorld(true);
  const decal = new DecalGeometry(mesh, position, orientation, size);

  // Subtle outward offset along vertex normal to prevent cloth poke-through at grazing fold angles
  const dPos = decal.getAttribute('position') as THREE.BufferAttribute;
  const dNrm = decal.getAttribute('normal') as THREE.BufferAttribute;
  if (dPos && dNrm) {
    const offset = 0.0022;
    for (let i = 0; i < dPos.count; i++) {
      dPos.setXYZ(
        i,
        dPos.getX(i) + dNrm.getX(i) * offset,
        dPos.getY(i) + dNrm.getY(i) * offset,
        dPos.getZ(i) + dNrm.getZ(i) * offset,
      );
    }
    dPos.needsUpdate = true;
  }

  sideGeo.dispose();
  mat.dispose();
  return decal;
}

/**
 * Applies gentle collar-pinned wind sway identically to the GLB shirt AND its projected decals.
 * Collar/shoulders stay firmly pinned on the hanger (y >= -0.10 m); hem & sleeves sway softly.
 */
export function applyCollarPinnedSway(
  geo: THREE.BufferGeometry,
  basePos: Float32Array,
  minY: number,
  time: number,
  swayVel: number,
  amp: number,
  recomputeNormals = false,
): void {
  const attr = geo.getAttribute('position') as THREE.BufferAttribute;
  const arr = attr.array as Float32Array;
  const pinY = -0.11;
  const span = Math.max(0.1, pinY - minY);
  const clampedVel = THREE.MathUtils.clamp(swayVel, -1.2, 1.2);

  for (let i = 0; i < arr.length; i += 3) {
    const bx = basePos[i];
    const by = basePos[i + 1];
    const bz = basePos[i + 2];

    const h = THREE.MathUtils.clamp((pinY - by) / span, 0, 1);
    const weight = h * h * 0.72 + h * 0.28 * h;

    // Gentle multi-frequency fabric breathing + subtle hem/sleeve drift
    const p1 = bx * 9.5 + by * 5.2 - time * 1.9;
    const p2 = bx * 5.6 - by * 7.8 + time * 1.35;
    const waveZ = (Math.sin(p1) * 0.62 + Math.cos(p2) * 0.38) * amp * weight;
    const lagX = clampedVel * Math.pow(h, 1.5) * 0.032;

    arr[i] = bx + lagX;
    arr[i + 1] = by;
    arr[i + 2] = bz + waveZ;
  }

  attr.needsUpdate = true;
  if (recomputeNormals) {
    geo.computeVertexNormals();
  }
}
