import * as T from 'three';
import { randomStream } from '@/lib/garden';

// Periodic value noise keeps height, albedo and cavity masks registered at UV seams.
export function finish(kind: 'cedar' | 'tile' | 'granite' | 'moss' | 'iron', color: string, repeat = 1) {
  const n = 256,
    rand = randomStream(823);
  const noise = Float32Array.from({ length: n * n }, () => rand());
  const sample = (u: number, v: number, a: number, b = a) => {
    const x = u * a,
      y = v * b,
      i = Math.floor(x),
      j = Math.floor(y);
    const at = (k: number, l: number) => noise[(k % a) + n * (l % b)];
    return T.MathUtils.lerp(
      T.MathUtils.lerp(at(i, j), at(i + 1, j), x - i),
      T.MathUtils.lerp(at(i, j + 1), at(i + 1, j + 1), x - i),
      y - j,
    );
  };
  const h = new Float32Array(n * n);
  const normal = new Uint8Array(n * n * 4),
    orm = new Uint8Array(n * n * 4),
    albedo = new Uint8Array(n * n * 4);
  for (let i = 0; i < h.length; i++) {
    const u = (i % n) / n,
      v = Math.floor(i / n) / n;
    const f = 0.36 * sample(u, v, 5) + 0.26 * sample(u, v, 16) + 0.2 * sample(u, v, 48) + 0.18 * noise[i];
    const grain = sample(u, v, 96, 5) * 0.58 + 0.42 * sample(u, v, 23, 2);
    h[i] =
      kind === 'cedar'
        ? grain
        : kind === 'tile'
          ? 0.42 + 0.28 * Math.cos(u * Math.PI * 16) + 0.19 * ((v * 5) % 1) + 0.1 * f
          : f;
    const a = h[i];
    albedo.set(
      [1, 1, 1, 1].map((_, k) => (k === 3 ? 255 : Math.min(255, 137 + 119 * a + 35 * f))),
      4 * i,
    );
    orm.set(
      [Math.min(255, 166 + a * 159), Math.min(255, (kind === 'tile' ? 74 : 149) + f * 92), 255, 255],
      4 * i,
    );
  }
  for (let i = 0; i < h.length; i++) {
    const d = kind === 'tile' ? 6 : 1.2;
    const v = new T.Vector3(
      (h[i % 256 === 255 ? i - 255 : i + 1] - h[i]) * -d,
      (h[(i + n) % h.length] - h[i]) * -d,
      1,
    ).normalize();
    normal.set([127 + v.x * 127, 127 + v.y * 127, 127 + v.z * 127, 255], i * 4);
  }
  function map(data: Uint8Array) {
    const m = new T.DataTexture(data, n, n);
    m.wrapS = m.wrapT = T.RepeatWrapping;
    m.repeat.setScalar(repeat);
    m.generateMipmaps = true;
    m.magFilter = T.LinearFilter;
    m.minFilter = T.LinearMipmapLinearFilter;
    m.anisotropy = 4;
    m.needsUpdate = true;
    return m;
  }
  const channels = map(orm),
    base = map(albedo);
  base.colorSpace = T.SRGBColorSpace;
  return new T.MeshStandardMaterial({
    color,
    map: base,
    normalMap: map(normal),
    aoMap: channels,
    roughnessMap: channels,
    metalness: kind === 'iron' ? 0.58 : kind === 'tile' ? 0.17 : 0.01,
    roughness: kind === 'moss' ? 1 : 0.88,
  });
}

export function disposeGroup(g: T.Group) {
  const materials = new Set<T.Material>(),
    geometries = new Set<T.BufferGeometry>();
  g.traverse((o) => {
    if (o instanceof T.Mesh) {
      geometries.add(o.geometry);
      materials.add(o.material);
      if (o instanceof T.InstancedMesh) o.dispose();
    }
  });
  geometries.forEach((m) => m.dispose());
  materials.forEach((m) => {
    for (const value of Object.values(m)) if (value instanceof T.Texture) value.dispose();
    m.dispose();
  });
}

export function batch(group: T.Group, geo: T.BufferGeometry, mat: T.Material) {
  const transforms: T.Matrix4[] = [],
    colors: T.Color[] = [];
  const obj = new T.Object3D();
  return {
    add(
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
      tint: T.ColorRepresentation = 0xffffff,
      rot = 0,
    ) {
      obj.position.set(x, y, z);
      obj.scale.set(w, h, d);
      obj.rotation.set(0, rot, 0);
      obj.updateMatrix();
      transforms.push(obj.matrix.clone());
      colors.push(new T.Color(tint));
    },
    build(shadow = true) {
      const mesh = new T.InstancedMesh(geo, mat, transforms.length);
      transforms.forEach((m, i) => {
        mesh.setMatrixAt(i, m);
        mesh.setColorAt(i, colors[i]);
      });
      mesh.castShadow = shadow;
      mesh.receiveShadow = true;
      group.add(mesh);
      return mesh;
    },
  };
}
