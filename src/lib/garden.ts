// All distances in metres. The garden terrace and interior floors share y = 0.
export type Point = [number, number];
export const half = 350;
export const coupe = { x: 2.65, z: 14.9, yaw: -0.58 };

// The model faces local +Z. Speed is signed in metres per second.
export const car = { ...coupe, driving: false, speed: 0, steer: 0, spin: 0, braking: false };
export function resetCar() {
  Object.assign(car, coupe, { driving: false, speed: 0, steer: 0, spin: 0, braking: false });
}

export function besideCar(x: number, z: number) {
  return Math.hypot(x - car.x, z - car.z) < 6.5;
}

export function overlapsCar(x: number, z: number, r = 0.47) {
  const dx = x - car.x,
    dz = z - car.z,
    c = Math.cos(car.yaw),
    s = Math.sin(car.yaw);
  return Math.abs(dx * c - dz * s) < 1.11 + r && Math.abs(dx * s + dz * c) < 2.39 + r;
}

export function exitPosition() {
  const s = Math.sin(car.yaw),
    c = Math.cos(car.yaw);
  for (const [side, along] of [
    [1.88, 0],
    [-1.88, 0],
    [1.88, -1],
    [-1.88, -1],
    [0, -3.18],
    [0, 3.18],
  ]) {
    const x = car.x + side * c + along * s,
      z = car.z - side * s + along * c;
    if (Math.max(Math.abs(x), Math.abs(z)) < half - 2.5 && !blocked(x, z)) return { x, z };
  }
  return null;
}

// Overlapping circles cover the full body including the nose and rear corners.
export function carFits(x: number, z: number, yaw: number) {
  const s = Math.sin(yaw),
    c = Math.cos(yaw);
  if (Math.max(Math.abs(x), Math.abs(z)) > half - 3) return false;
  for (let i = -2; i <= 2; i++) {
    if (blocked(x + s * i * 0.96, z + c * i * 0.96, 1.22, 0, true)) return false;
  }
  return true;
}

export function drive(dt: number, throttle: number, turn: number, brake: boolean, boost: boolean) {
  const top = throttle < 0 ? 6 : boost ? 24 : 15;
  const opposing = car.speed * throttle < 0;
  car.braking = brake || opposing;
  const acceleration = brake ? 22 : opposing ? 15 : throttle === 0 ? 3.5 : boost ? 10 : 7;
  const desired = brake || opposing ? 0 : throttle * top;
  car.speed += Math.min(acceleration * dt, Math.max(-acceleration * dt, desired - car.speed));
  const angle = (turn * 0.59) / (1 + 0.09 * Math.abs(car.speed));
  car.steer += (angle - car.steer) * (1 - Math.exp(-10 * dt));
  const steps = Math.max(1, Math.ceil(Math.abs(car.speed * dt) / 0.1));
  const distance = (car.speed * dt) / steps;
  for (let i = 0; i < steps; i++) {
    const delta = (distance * Math.tan(car.steer)) / 2.77;
    const x = car.x + distance * Math.sin(car.yaw + delta / 2);
    const z = car.z + distance * Math.cos(car.yaw + delta / 2);
    if (!carFits(x, z, car.yaw + delta)) {
      const impact = Math.abs(car.speed);
      car.speed = 0;
      return impact;
    }
    car.x = x;
    car.z = z;
    car.yaw += delta;
    car.spin += distance / 0.354;
  }
  return 0;
}

export const halls: Point[] = [
  [-38, -28],
  [-13, -59],
  [14, -47],
  [40, -28],
  [38, 10],
];
export const gates = [-176, -65, -12, 68, 170];
export const ponds = [
  [-15, 10, 10],
  [-86, -22, 14],
];
export const lanterns: Point[] = [];
for (const z of [-91, -76, -52, -32, -16, 7, 18, 34, 52, 65, 84, 112]) {
  for (const x of [-3.55, 3.55]) lanterns.push([x, z]);
}
for (const [x, z] of halls) lanterns.push([x - 2, z + 5], [x + 2, z + 5]);
for (const [x, z, r] of ponds)
  for (const a of [0.45, 2, 3.7, 4.95])
    lanterns.push([x + Math.cos(a) * (r + 0.64), z + Math.sin(a) * (r + 0.64)]);

export const trees: [number, number, number, boolean][] = [
  [-8, 20, 1.1, false],
  [9, 11, 1.23, false],
  [-9, -6, 1.08, true],
  [14, -9, 1, true],
  [-20, -1.8, 1.36, false],
  [-26, 12, 1, true],
  [-20, 23, 1, true],
  [21, 26, 1.05, false],
  [-99, -12, 1.25, false],
  [-73, -32, 1.15, false],
  [-91, -38, 1.4, true],
  [-81, -6, 1, false],
  [-12, -91, 1.2, false],
  [12, -94, 1.35, true],
  [81, 9, 1.2, true],
  [101, 19, 1.35, false],
];
export function randomStream(seed: number) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}
export type Solid = { x: number; z: number; w: number; d: number; height: number; round: boolean };
export const solids: Solid[] = [];
function box(x: number, z: number, w: number, d: number, height = 3) {
  solids.push({ x, z, w: w / 2, d: d / 2, height, round: false });
}
function disc(x: number, z: number, r: number, height: number) {
  solids.push({ x, z, w: r, d: r, height, round: true });
}
for (const [x, z] of halls) {
  box(x, z - 4, 12.3, 0.32);
  for (const sign of [-1, 1]) {
    box(x + sign * 6, z, 0.32, 8);
    box(x + sign * 3.65, z + 4, 5, 0.34);
  }
}

box(0, -99, 14, 14, 22);
box(0, -91.4, 5, 1.28, 0.7);
for (const z of gates) for (const x of [-3, 3]) disc(x, z, 0.42, 5);
for (const [x, z, r] of ponds) disc(x, z, r + 0.18, 0);
for (const [x, z] of lanterns) box(x, z, 0.46, 0.46, 1.1);
box(15.8, 13, 4.6, 0.62, 3.4);
box(12.6, 15.8, 1.5, 0.85, 1.6);

const cells = new Map<number, Solid[]>();
const key = (x: number, z: number) => x * 2048 + z;
export function blocked(x: number, z: number, r = 0.47, y = 0, ignoreCar = false) {
  if (!ignoreCar && y <= 1.18 && overlapsCar(x, z, r)) return true;
  if (y >= 2.24 && halls.some(([hx, hz]) => Math.abs(x - hx) < 6.25 && Math.abs(z - hz - 4) < 0.38))
    return true;
  if (y >= 2.6 && halls.some(([hx, hz]) => Math.abs(x - hx) < 7.25 && Math.abs(z - hz) < 5.35)) return true;
  if (y >= 3.2 && Math.abs(x) < 4.9 && gates.some((g) => Math.abs(z - g) < 0.5)) return true;
  const candidates = cells.size && r <= 1 ? cells.get(key(Math.floor(x / 8), Math.floor(z / 8))) : solids;
  if (!candidates) return false;
  for (const b of candidates) {
    if (y > b.height) continue;
    const dx = Math.abs(x - b.x),
      dz = Math.abs(z - b.z);
    if (dx >= b.w + r || dz >= b.d + r) continue;
    if (!b.round || dx * dx + dz * dz < (b.w + r) ** 2) return true;
  }
  return false;
}
export const signs: Point[] = [
  [13.5, 62],
  [-14, 92],
  [-66, -14],
  [-92, 14],
  [-14, -86],
  [15, -62],
  [66, -14],
  [92, 14],
];
for (const [x, z] of signs) disc(x, z, 1.65, 2.5);
const rand = randomStream(39);
for (let i = 0; i < 560; i++) {
  const radius = 27 + rand() ** 1.6 * 315,
    a = rand() * Math.PI * 2;
  const x = radius * Math.cos(a),
    z = radius * Math.sin(a);
  if (
    Math.abs(x) < 7 ||
    (Math.abs(x) > 65 && Math.abs(x) < 110 && Math.abs(z) < 35) ||
    Math.abs(z + 15) < 6 ||
    Math.abs(z - 23) < 6 ||
    blocked(x, z, 5) ||
    halls.some(([u, v]) => Math.abs(x - u) < 9 && z > v - 8 && z < v + 20) ||
    trees.some(([u, v]) => (u - x) ** 2 + (v - z) ** 2 < 100)
  )
    continue;
  trees.push([x, z, 0.84 + rand() * 0.62, rand() > 0.36]);
}
for (const [x, z, s] of trees) disc(x, z, 0.48 * s, 3.2);

// Broad phase for grass placement, camera sweeps and player movement.
for (const b of solids) {
  for (let i = Math.floor((b.x - b.w - 1) / 8); i <= Math.floor((b.x + b.w + 1) / 8); i++)
    for (let j = Math.floor((b.z - b.d - 1) / 8); j <= Math.floor((b.z + b.d + 1) / 8); j++) {
      const id = key(i, j);
      if (!cells.has(id)) cells.set(id, []);
      cells.get(id)!.push(b);
    }
}
// Substeps smaller than the player radius prevent tunnelling across thin panels.
// Separate axes allow the remaining component to slide along the wall.
export function walk(p: { x: number; z: number }, dx: number, dz: number) {
  const n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dz)) / 0.14);
  for (let i = 0; i < n; i++) {
    if (!blocked(p.x + dx / n, p.z)) p.x += dx / n;
    if (!blocked(p.x, p.z + dz / n)) p.z += dz / n;
  }
}
