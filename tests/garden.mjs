import { walk, blocked, solids, halls, ponds } from '../src/lib/garden.ts';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const src = readFileSync(new URL('../src/lib/worldLayout.ts', import.meta.url), 'utf8');
let num = 0;
for (const [, x, z] of src.matchAll(/position: \[(-?[\d.]+), (-?[\d.]+)\],\s*lookAt/g)) {
  assert(!blocked(+x, +z), 'teleport ' + x + ',' + z);
  num++;
}
assert.equal(num, 10);
for (const [, x, z] of src.matchAll(/position: \[(-?[\d.]+),\s*1.15,\s*(-?[\d.]+)\]/g))
  assert(!blocked(+x, +z), 'frame blocked ' + x + ',' + z);
assert.equal([...src.matchAll(/position: \[.*?, 1\.15, /g)].length, 12);
let shots = 0;
let covered = 0;
for (const b of solids) {
  let start = shots;
  for (const sign of [-1, 1])
    for (const axis of ['x', 'z']) {
      const ext = axis === 'x' ? b.w : b.d;
      const p = { x: b.x, z: b.z };
      p[axis] += sign * (ext + 1.25);
      if (blocked(p.x, p.z)) continue;
      walk(p, axis === 'x' ? -sign * (ext + 3) : 0, axis === 'z' ? -sign * (ext + 3) : 0);
      assert(!blocked(p.x, p.z));
      assert((p[axis] - b[axis]) * sign >= ext + 0.469);
      shots++;
    }
  if (shots > start) covered++;
}
for (const [x, z] of halls) {
  const p = { x, z: z + 7 };
  walk(p, 0, -17);
  assert(p.z < z - 3 && p.z > z - 4);
  walk(p, 13, 4);
  assert(p.x < x + 6 && p.z > z);
  walk(p, 0, 16);
  assert(p.z < z + 4);
  for (let k = 0; k < 100; k++) {
    walk(p, Math.sin(k) * 1.3, Math.cos(k) * 1.25);
    assert(!blocked(p.x, p.z));
  }
}
assert.equal(covered, solids.length);
console.log({ num, shots, covered, total: solids.length, ponds: ponds.length });
