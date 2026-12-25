'use client';

import { useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { blocked, trees, randomStream, halls } from '@/lib/garden';
import { finish, disposeGroup } from './GardenMaterials';
import { useSceneStore } from '@/store/useSceneStore';

type Wind = { value: number };
function leaves(pine: boolean, near: boolean, wind: Wind, grass = false) {
  const material = new T.MeshLambertMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    emissive: grass ? '#101705' : pine ? '#08180e' : '#9b485e',
    emissiveIntensity: grass || pine ? 0.36 : 0.48,
  });
  material.onBeforeCompile = (s) => {
    s.uniforms.breeze = wind;
    s.vertexShader =
      'uniform float breeze;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
      vec3 transformed=position;
      vec3 wp=(instanceMatrix*vec4(position,1.)).xyz;
      float sway=sin(wp.x*1.9+wp.z+breeze*1.65)+.34*sin(wp.z*4.5+breeze*2.8);
      transformed.x+=sway*${grass ? 'position.y*.22' : 'max(0.,position.y-1.)*.009'};
    `,
      );
  };
  material.customProgramCacheKey = () => (grass ? 'blade' : 'crown');
  const rand = randomStream(pine ? 329 : 238);
  const pos: number[] = [],
    color: number[] = [];
  const tint = new T.Color();
  const wood: T.BufferGeometry[] = [];
  const P = T.Vector3;
  function spray(base: T.Vector3, size: number) {
    const count = grass ? 9 : near ? (pine ? 76 : 70) : 11;
    for (let i = 0; i < count; i++) {
      const a = rand() * 6.283,
        r = Math.sqrt(rand()) * size;
      const x = base.x + Math.cos(a) * r,
        z = base.z + Math.sin(a) * r;
      const h = grass ? 0 : (rand() - 0.38) * Math.sqrt(size * size - r * r) * (pine ? 0.64 : 1.18);
      const y = base.y + h;
      const length = grass ? 0.11 + rand() * 0.17 : (near ? (pine ? 0.24 : 0.265) : 0.43) * (0.65 + rand());
      const w = length * (grass ? 0.042 : pine ? 0.28 : 0.57);
      const dx = Math.cos(a) * w,
        dz = Math.sin(a) * w;
      const lean = length * (grass ? 0.34 : 0.85);
      const tx = x + Math.sin(a) * lean,
        tz = z - Math.cos(a) * lean;
      const rise = length * (grass ? 1 : rand() - 0.28);
      pos.push(
        x,
        y,
        z,
        x + dx + (tx - x) * 0.4,
        y + rise * 0.6,
        z + dz + (tz - z) * 0.4,
        tx,
        y + rise,
        tz,
        x,
        y,
        z,
        tx,
        y + rise,
        tz,
        x - dx + (tx - x) * 0.4,
        y + rise * 0.42,
        z - dz + (tz - z) * 0.4,
      );
      tint.set(
        grass
          ? rand() < 0.5
            ? '#9cae55'
            : '#678649'
          : pine
            ? rand() < 0.5
              ? '#376448'
              : '#649157'
            : rand() < 0.3
              ? '#f5a7b9'
              : '#ffe0de',
      );
      tint.multiplyScalar(grass ? 0.92 : Math.max(0.25, 0.84 + h * 0.73 + rand() * 0.35));
      for (let k = 0; k < 6; k++) {
        const m = grass && (k === 0 || k === 3) ? 0.22 : 1;
        color.push(tint.r * m, tint.g * m, tint.b * m);
      }
    }
  }
  // Taper each fork continuously along a crooked centre line.
  function limb(start: T.Vector3, end: T.Vector3, r: number, endR: number, spine?: T.Vector3[]) {
    const mid = start
      .clone()
      .lerp(end, 0.52)
      .add(new P((rand() - 0.5) * r * 0.85, 0.03, (rand() - 0.5) * r * 0.85));
    const geo = new T.TubeGeometry(
      new T.CatmullRomCurve3(spine ?? [start, mid, end]),
      spine ? (near ? 24 : 12) : near ? 4 : 2,
      1,
      spine ? (near ? 14 : 7) : near ? 7 : 4,
      false,
    );
    const { position: p, normal: n, uv } = geo.attributes;
    for (let i = 0; i < p.count; i++) {
      const dr = T.MathUtils.lerp(r, endR, uv.getX(i)) - 1;
      p.setXYZ(i, p.getX(i) + n.getX(i) * dr, p.getY(i) + n.getY(i) * dr, p.getZ(i) + n.getZ(i) * dr);
    }
    wood.push(geo);
  }
  if (grass) spray(new P(), 0.15);
  else {
    const top = pine ? 7.4 : 5.5;
    const axis = (y: number) => new P(0.21 * Math.sin(0.74 * y), y, 0.135 * Math.sin(1.2 * y));
    // One swept tube keeps trunk rings welded even at tight bends.
    const spine = Array.from({ length: 13 }, (_, i) => axis(i === 0 ? -0.16 : (i * top) / 12));
    limb(spine[0], spine[12], 0.32, 0.045, spine);
    for (let j = 0; j < 15; j++) {
      const a = j * 2.4,
        y = 1.32 + (j * (top - 1.7)) / 15;
      const start = axis(y),
        rad = (pine ? 2.85 : 3.4) * (1 - Math.pow(j / 16, 2) * 0.72) * (0.75 + rand() * 0.35);
      const end = start
        .clone()
        .add(new P(Math.cos(a) * rad, pine ? 0.18 + rand() * 0.6 : 1.3 + rand(), Math.sin(a) * rad));
      limb(start, end, 0.116, 0.042);
      for (let k = 0; k < 5; k++) {
        const b = a + k * 1.39;
        const node = start.clone().lerp(end, 0.45 + 0.55 * rand());
        const tip = node
          .clone()
          .add(new P(0.86 * Math.sin(b), 0.18 + rand() * (pine ? 0.36 : 1.2), 0.86 * Math.cos(b)));
        if (near) limb(node, tip, 0.048, 0.009);
        spray(tip, pine ? 1.06 : 1.16);
      }
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(color, 3));
  geo.computeVertexNormals();
  const trunk = wood.length ? mergeGeometries(wood) : null;
  wood.forEach((w) => w.dispose());
  return { geo, material, trunk };
}

function createForest(mobile: boolean) {
  const g = new T.Group(),
    wind = { value: 0 },
    bark = finish('cedar', '#584132');
  const rand = randomStream(875),
    obj = new T.Object3D();
  const instances = trees.map(([x, z, s]) => {
    obj.position.set(x, 0, z);
    obj.rotation.y = rand() * 6.28;
    obj.scale.setScalar(s);
    obj.updateMatrix();
    return obj.matrix.clone();
  });
  const update: Array<(x: number, z: number) => void> = [];
  for (const pine of [true, false])
    for (const near of [true, false]) {
      const { geo, material, trunk } = leaves(pine, near, wind);
      const crown = new T.InstancedMesh(geo, material, trees.length);
      const stem = new T.InstancedMesh(trunk!, bark, trees.length);
      for (const m of [stem, crown]) {
        m.castShadow = near;
        m.frustumCulled = false;
        g.add(m);
      }
      update.push((x, z) => {
        let count = 0;
        trees.forEach(([tx, tz, , p], i) => {
          if (p !== pine) return;
          const d = (tx - x) ** 2 + (tz - z) ** 2;
          if (d > 20 ** 2 && (tx - x) * forward.x + (tz - z) * forward.z + 12 < Math.sqrt(d) * cutoff) return;
          if (d > 145 ** 2 || d < (mobile ? 27 : 36) ** 2 !== near) return;
          crown.setMatrixAt(count, instances[i]);
          stem.setMatrixAt(count++, instances[i]);
        });
        crown.count = stem.count = count;
        crown.instanceMatrix.needsUpdate = stem.instanceMatrix.needsUpdate = true;
      });
    }
  const grass = leaves(false, true, wind, true);
  const tufts = new T.InstancedMesh(grass.geo, grass.material, mobile ? 7500 : 15000);
  tufts.frustumCulled = false;
  tufts.receiveShadow = true;
  g.add(tufts);
  let gx = Infinity,
    gz = Infinity;
  const forward = new T.Vector3(),
    prev = new T.Vector3();
  let tx0 = Infinity,
    tz0 = Infinity;
  let cutoff = 0;
  function tick(x: number, z: number, t: number, camera: T.Camera) {
    wind.value = t;
    camera.getWorldDirection(forward);
    if (Math.hypot(x - tx0, z - tz0) > 2 || forward.distanceToSquared(prev) > 0.003) {
      prev.copy(forward);
      tx0 = x;
      tz0 = z;
      const aspect = camera instanceof T.PerspectiveCamera ? camera.aspect : 2;
      cutoff = Math.cos(Math.atan(0.55 * aspect) + 0.18) * Math.hypot(forward.x, forward.z);
      update.forEach((fn) => fn(x, z));
    }

    if (Math.hypot(x - gx, z - gz) < 4) return;
    gx = x;
    gz = z;

    let count = 0;
    for (let i = Math.floor(x) - 24; i < x + 24; i++)
      for (let j = Math.floor(z) - 24; j < z + 24; j++) {
        const rng = randomStream(Math.imul(i, 73856093) ^ Math.imul(j, 19349663));
        const density = 4 + Math.floor(rng() * 9);
        for (let k = 0; k < density && count < tufts.instanceMatrix.count; k++) {
          const u = i + rng(),
            v = j + rng(),
            a = rng(),
            s = 0.32 + rng() * 0.57;
          if (
            Math.abs(u) < 3.25 ||
            (u > 2 && u < 5.3 && v > 11.75 && v < 18.25) ||
            Math.abs(v + 15) < 3.3 ||
            Math.abs(v + 37) < 2.5 ||
            Math.abs(v - 23) < 2.9 ||
            (Math.abs(u) < 10.4 && Math.abs(v + 7) < 5.3) ||
            (Math.abs(u + 86) < 3.4 && v < 24 && v > -8) ||
            (Math.abs(u - 94) < 13.5 && Math.abs(v - 14) < 11.5) ||
            halls.some(([hx, hz]) => Math.abs(u - hx) < 6.4 && v > hz - 4.5 && v < hz + 24) ||
            blocked(u, v, 0.15)
          )
            continue;
          obj.position.set(u, -0.021, v);
          obj.rotation.y = a * 6.28;
          obj.scale.setScalar(s);
          obj.updateMatrix();
          tufts.setMatrixAt(count++, obj.matrix);
        }
      }
    tufts.count = count;
    tufts.instanceMatrix.needsUpdate = true;
  }
  return { g, tick };
}

function ridge(layer: number) {
  const geo = new T.PlaneGeometry(1, 1, 640, 8);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const a = (p.getX(i) + 0.5) * Math.PI * 2,
      t = p.getY(i) + 0.5;
    const r = 480 + layer * 92 + t * 112;
    const h =
      55 +
      layer * 28 +
      24 * Math.sin(7 * a + layer * 5) +
      14 * Math.sin(17 * a - 2 * layer) +
      6 * Math.cos(49 * a) +
      3 * Math.sin(96 * a) +
      1.4 * Math.sin(257 * a);
    p.setXYZ(i, r * Math.sin(a), -14 + (h + 14) * t, r * Math.cos(a));
  }
  geo.computeVertexNormals();
  return geo;
}
export default function Groves({ mobile, still }: { mobile: boolean; still: boolean }) {
  const forest = useMemo(() => createForest(mobile), [mobile]);
  const layers = useMemo(() => [0, 1, 2].map(ridge), []);
  const mode = useSceneStore((s) => s.timeOfDay);
  const colors =
    mode === 'night'
      ? ['#182036', '#212a44', '#303854']
      : mode === 'day'
        ? ['#7496a7', '#94adbc', '#b6c6d2']
        : ['#987778', '#bf9085', '#e5af98'];
  useEffect(() => () => disposeGroup(forest.g), [forest]);
  useFrame(({ camera, clock }) =>
    forest.tick(camera.position.x, camera.position.z, still ? 0 : clock.elapsedTime, camera),
  );
  return (
    <>
      <primitive object={forest.g} />
      {layers.map((geo, i) => (
        <mesh key={i} geometry={geo}>
          <meshBasicMaterial side={T.DoubleSide} fog={false} color={colors[i]} />
        </mesh>
      ))}
    </>
  );
}
