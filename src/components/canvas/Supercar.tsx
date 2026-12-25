'use client';

import { useEffect, useMemo } from 'react';
import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { worldRuntime, setWaypointTarget } from './WorldState';
import { car, besideCar } from '@/lib/garden';
import { disposeGroup } from './GardenMaterials';

type V = [number, number, number];

function buildCar() {
  const group = new T.Group();
  const paint = new T.MeshPhysicalMaterial({
    color: '#ffbd03',
    metalness: 0.36,
    roughness: 0.23,
    clearcoat: 1,
    clearcoatRoughness: 0.1,
  });
  const glass = new T.MeshStandardMaterial({
    color: '#15212b',
    metalness: 0.72,
    roughness: 0.095,
    envMapIntensity: 1.5,
  });
  const black = new T.MeshStandardMaterial({ color: '#15151a', metalness: 0.45, roughness: 0.32 });
  const rubber = new T.MeshStandardMaterial({ color: '#111115', roughness: 0.83 });
  const alloy = new T.MeshStandardMaterial({ color: '#c0babc', metalness: 0.85, roughness: 0.27 });
  const red = new T.MeshBasicMaterial({ color: new T.Color(3, 0.012, 0.004) });
  const white = new T.MeshBasicMaterial({ color: new T.Color(3, 3.45, 4) });
  const wheels: { pivot: T.Group; hub: T.Group; front: boolean }[] = [];
  const body = new Map<T.Material, T.BufferGeometry[]>();
  let parts = body;
  function mergeInto(target: T.Group, offset?: T.Vector3) {
    for (const [m, geos] of parts) {
      m.side = T.DoubleSide;
      const merged = mergeGeometries(geos);
      if (offset) merged.translate(-offset.x, -offset.y, -offset.z);
      const mesh = new T.Mesh(merged, m);
      mesh.receiveShadow = true;
      target.add(mesh);
      geos.forEach((g) => g.dispose());
    }
  }
  function add(m: T.Material, geo: T.BufferGeometry) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    if (g !== geo) geo.dispose();
    g.deleteAttribute('uv');
    if (!g.attributes.normal) g.computeVertexNormals();
    if (!parts.has(m)) parts.set(m, []);
    parts.get(m)!.push(g);
  }
  function panel(m: T.Material, ...points: V[]) {
    const xyz: number[] = [];
    for (let i = 2; i < points.length; i++) xyz.push(...points[0], ...points[i - 1], ...points[i]);
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(xyz, 3));
    add(m, geo);
  }
  function beam(m: T.Material, a: V, b: V, r: number) {
    const start = new T.Vector3(...a),
      end = new T.Vector3(...b),
      v = end.clone().sub(start);
    const geo = new T.CylinderGeometry(r, r, v.length(), 8);
    geo.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize()));
    add(m, geo.translate(...start.lerp(end, 0.5).toArray()));
  }
  function box(m: T.Material, w: number, h: number, d: number, x: number, y: number, z: number) {
    add(m, new T.BoxGeometry(w, h, d).translate(x, y, z));
  }
  // Cross sections from diffuser to nose. Each describes width, shoulder and bonnet.
  const stations = [
    [-2.29, 0.89, 0.61, 0.75],
    [-2.04, 1, 0.72, 0.82],
    [-1.38, 1.018, 0.79, 0.85],
    [-0.88, 0.974, 0.745, 0.79],
    [0.45, 0.928, 0.68, 0.702],
    [0.92, 0.969, 0.715, 0.678],
    [1.38, 0.987, 0.726, 0.61],
    [1.85, 0.972, 0.565, 0.514],
    [2.17, 0.904, 0.403, 0.429],
    [2.31, 0.52, 0.31, 0.37],
  ];
  for (const s of [-1, 1]) {
    const section = ([z, w, h, t]: number[]): V[] => [
      [s * w * 0.92, 0.17, z],
      [s * w, h * 0.77, z],
      [s * w * 0.986, h, z],
      [s * w * 0.76, h + 0.034, z],
      [s * w * 0.59, t - 0.012, z],
      [0, t, z],
    ];
    for (let i = 1; i < stations.length; i++) {
      const a = section(stations[i - 1]),
        b = section(stations[i]);
      for (let j = 0; j < 5; j++) panel(paint, a[j], b[j], b[j + 1], a[j + 1]);
    }
    for (const [z, w, h, t] of [stations[0], stations[stations.length - 1]]) {
      panel(
        paint,
        [0, 0.17, z],
        [s * w * 0.92, 0.17, z],
        [s * w, h * 0.77, z],
        [s * w * 0.986, h, z],
        [0, t, z],
      );
    }
    // Wraparound windshield, roof and rear buttresses.
    const front: V = [s * 0.85, 0.713, 0.93],
      a: V = [s * 0.654, 1.116, 0.056],
      b: V = [s * 0.644, 1.13, -0.67];
    panel(glass, [0, 0.686, 0.984], front, a, [0, 1.157, 0.087]);
    panel(paint, [0, 1.157, 0.087], a, b, [0, 1.169, -0.69]);
    panel(glass, front, a, b, [s * 0.83, 0.837, -1.15], [s * 0.903, 0.774, -0.84]);
    panel(paint, b, [s * 0.845, 0.837, -1.15], [s * 0.951, 0.817, -1.52], [s * 0.63, 0.843, -1.9]);
    panel(glass, b, [s * 0.63, 0.843, -1.9], [0, 0.826, -1.91], [0, 1.169, -0.69]);
    beam(paint, front, a, 0.035);
    beam(paint, a, b, 0.039);
    beam(black, b, [s * 0.899, 0.774, -0.84], 0.032);
    beam(paint, b, [s * 0.951, 0.817, -1.52], 0.043);
    beam(black, front, [s * 0.902, 0.774, -0.84], 0.018);
    beam(black, [s * 0.84, 0.76, 0.55], [s * 1.036, 0.856, 0.6], 0.023);
    add(paint, new T.SphereGeometry(1, 16, 8).scale(0.12, 0.047, 0.078).translate(s * 1.062, 0.858, 0.6));
    // Hexagonal flank intakes, sills and door seams.
    panel(
      black,
      [s * 0.975, 0.678, -0.93],
      [s * 0.985, 0.635, -0.43],
      [s * 0.985, 0.27, -0.105],
      [s * 0.979, 0.23, -0.92],
    );
    beam(paint, [s * 0.991, 0.24, -0.85], [s * 0.975, 0.24, -0.12], 0.035);
    beam(black, [s * 0.968, 0.65, 0.68], [s * 0.958, 0.225, 0.56], 0.009);
    box(black, 0.128, 0.023, 0.038, s * 0.963, 0.645, -0.29);
    box(black, 0.13, 0.075, 2.02, s * 0.937, 0.145, 0);
    // Y-shaped daylight strips recessed into black headlight housings.
    const lens = (u: number, v: number): V => [
      s * (0.86 - u * 0.255),
      0.414 + v * 0.231 + u * 0.021,
      2.198 - v * 0.54 - u * 0.013,
    ];
    panel(black, lens(0, 0), lens(0, 1), lens(0.6, 0.75), lens(1, 0.08));
    beam(white, lens(0.46, 0.12), lens(0.46, 0.43), 0.016);
    beam(white, lens(0.46, 0.43), lens(0.12, 0.84), 0.016);
    beam(white, lens(0.46, 0.43), lens(0.805, 0.19), 0.016);
    panel(
      black,
      [s * 0.96, 0.15, 2.18],
      [s * 0.889, 0.355, 2.207],
      [s * 0.533, 0.35, 2.326],
      [s * 0.36, 0.158, 2.34],
    );
    panel(black, [0, 0.149, 2.355], [0, 0.285, 2.343], [s * 0.305, 0.278, 2.34], [s * 0.43, 0.149, 2.355]);
    beam(paint, [s * 0.52, 0.34, 2.337], [s * 0.33, 0.145, 2.35], 0.035);
    panel(black, [0, 0.112, 2.39], [s * 0.99, 0.112, 2.21], [s * 0.96, 0.126, 1.76], [0, 0.126, 1.79]);
    beam(black, [0, 0.122, 2.382], [s * 0.982, 0.122, 2.21], 0.029);
    box(black, 0.88, 0.27, 0.055, s * 0.44, 0.497, -2.296);
    for (let j = 0; j < 3; j++)
      beam(red, [s * (0.32 + j * 0.173), 0.52, -2.329], [s * (0.45 + j * 0.173), 0.625, -2.329], 0.022);
    beam(alloy, [s * 0.59, 0.25, -2.21], [s * 0.59, 0.25, -2.36], 0.09);
    beam(black, [s * 0.59, 0.25, -2.36], [s * 0.59, 0.25, -2.37], 0.07);
    for (const z of [-1.39, 1.38]) {
      parts = new Map();
      const y = 0.354;
      function disc(m: T.Material, x: number, r: number, w: number) {
        add(m, new T.CylinderGeometry(r, r, w, 48).rotateZ(Math.PI / 2).translate(s * x, y, z));
      }
      disc(black, 0.975, 0.385, 0.069);
      disc(rubber, 0.964, 0.354, 0.149);
      disc(black, 1.04, 0.278, 0.017);
      disc(alloy, 1.055, 0.071, 0.023);
      add(alloy, new T.TorusGeometry(0.269, 0.012, 6, 48).rotateY(Math.PI / 2).translate(s * 1.052, y, z));
      for (let i = 0; i < 5; i++) {
        const a = i * Math.PI * 0.4;
        const spoke = (r: number, t: number): V => [s * 1.056, y + Math.cos(t) * r, z + Math.sin(t) * r];
        for (const offset of [-0.23, 0.23]) beam(alloy, spoke(0.045, a), spoke(0.261, a + offset), 0.014);
      }
      disc(paint, 1.07, 0.035, 0.01);
      const pivot = new T.Group(),
        hub = new T.Group();
      pivot.position.set(s * 0.97, y, z);
      mergeInto(hub, pivot.position);
      pivot.add(hub);
      group.add(pivot);
      wheels.push({ pivot, hub, front: z > 0 });
      parts = body;
    }
  }
  for (let i = 0; i < 5; i++) box(black, 1.2, 0.04, 0.105, 0, 1.114 - i * 0.054, -0.88 - i * 0.19);
  box(black, 1.83, 0.13, 4.36, 0, 0.162, 0);
  box(black, 1.88, 0.055, 0.21, 0, 0.835, -2.125);
  mergeInto(group);
  const shade = new T.Mesh(
    new T.PlaneGeometry(2.85, 5.72).rotateX(-Math.PI / 2),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader:
        'varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        'varying vec2 v; void main(){vec2 q=abs(v-.5)*2.;gl_FragColor=vec4(.014,.009,.018,.71*(1.-smoothstep(.55,1.,max(q.x,q.y))));}',
    }),
  );
  shade.position.y = 0.011;
  group.add(shade);
  return { group, wheels, red };
}
export default function Supercar() {
  const { group, wheels, red } = useMemo(buildCar, []);
  useEffect(() => () => disposeGroup(group), [group]);
  useFrame(() => {
    group.position.set(car.x, 0, car.z);
    group.rotation.y = car.yaw;
    red.color.setRGB(car.driving && car.braking ? 8 : 2, 0.018, 0.005);
    for (const { pivot, hub, front } of wheels) {
      if (front) pivot.rotation.y = car.steer;
      hub.rotation.x = car.spin;
    }
  });
  return (
    <primitive
      object={group}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        if (e.delta > 6 || car.driving) return;
        e.stopPropagation();
        const { x, z } = worldRuntime.dronePos;
        if (besideCar(x, z)) worldRuntime.requestCar = true;
        else setWaypointTarget(car.x, car.z);
      }}
    />
  );
}
