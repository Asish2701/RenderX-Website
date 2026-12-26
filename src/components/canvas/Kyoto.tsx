'use client';

import { useEffect, useMemo } from 'react';
import Supercar from './Supercar';

import PavilionArt from './PavilionArt';
import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { gates, halls, lanterns, ponds, randomStream, trees } from '@/lib/garden';
import { batch, finish, disposeGroup } from './GardenMaterials';

function build() {
  const g = new T.Group(),
    rand = randomStream(44);
  const cube = new T.BoxGeometry(),
    stone = finish('granite', '#ccbfad'),
    cedar = finish('cedar', '#603e32');
  const tile = finish('tile', '#46515a'),
    iron = finish('iron', '#484141');
  const moss = finish('moss', '#829451', 135);
  const paper = new T.MeshStandardMaterial({
    color: '#ffdda9',
    emissive: '#ff994b',
    emissiveIntensity: 0.48,
  });
  const flame = new T.MeshStandardMaterial({ emissive: '#ffb460', emissiveIntensity: 4 });
  const glow = new T.MeshStandardMaterial({ emissive: '#fb518d', emissiveIntensity: 1.55 });
  const wood = batch(g, cube, cedar),
    rock = batch(g, cube, stone),
    paving = batch(g, new T.PlaneGeometry().rotateX(-Math.PI / 2), stone),
    metal = batch(g, cube, iron);
  const shoji = batch(g, cube, paper),
    lamp = batch(g, cube, flame),
    trim = batch(g, cube, glow);
  const posts = batch(g, new T.CylinderGeometry(0.44, 0.5, 1, 24), finish('cedar', '#c04125'));
  const boulders = batch(g, new T.IcosahedronGeometry(0.5, 2), finish('granite', '#716962'));
  const roofs: T.BufferGeometry[] = [];
  // Hipped kawara courses with a concave pitch and upswept corners.
  function roof(x: number, y: number, z: number, w: number, d: number, rise: number) {
    for (let side = 0; side < 4; side++) {
      const a = (side * Math.PI) / 2,
        half = side % 2 ? d : w,
        depth = side % 2 ? w : d;
      const surface = new T.PlaneGeometry(1, 1, 48, 16);
      const { position: p, uv } = surface.attributes;
      for (let i = 0; i < p.count; i++) {
        const u = 2 * uv.getX(i) - 1,
          v = uv.getY(i);
        const span = half - v * Math.min(w, d) * 0.96;
        const front = depth - v * Math.min(w, d) * 0.96;
        p.setXYZ(
          i,
          u * span,
          rise * (0.42 * v + 0.58 * v * v) + 0.43 * Math.pow(Math.abs(u), 5) * (1 - v) ** 3,
          front,
        );
        uv.setXY(i, u * span * 0.58, v * 2.5);
      }
      surface.rotateY(a).translate(x, y, z);
      surface.computeVertexNormals();
      roofs.push(surface);
      for (let j = -12; j <= 12; j++) {
        const u = j / 12;
        wood.add(
          x + Math.cos(a) * u * half + Math.sin(a) * depth,
          y - 0.08 + 0.43 * Math.abs(u) ** 5,
          z + Math.cos(a) * depth - Math.sin(a) * u * half,
          half / 12 + 0.02,
          0.17,
          0.2,
          0xffffff,
          a,
        );
      }
    }
    metal.add(x, y + rise, z, 2 * (w - 0.96 * d) + 0.32, 0.24, 0.33);
  }
  tile.side = T.DoubleSide;
  // The walkable terrace is level. All structural plinths penetrate it.
  const land = new T.Shape();
  land.moveTo(-420, -420);
  land.lineTo(420, -420);
  land.lineTo(420, 420);
  land.lineTo(-420, 420);
  land.closePath();
  for (const [x, z, r] of ponds) {
    const hole = new T.Path();
    hole.absarc(x, -z, r, 0, Math.PI * 2, true);
    land.holes.push(hole);
    const rim = new T.Mesh(
      new T.CylinderGeometry(r, r - 0.15, 0.65, 128, 1, true),
      finish('granite', '#413d39', 22),
    );
    rim.material.side = T.DoubleSide;
    rim.position.set(x, -0.33, z);
    g.add(rim);
    for (let j = 0; j < r * 9; j++) {
      const a = (j * Math.PI * 2) / (r * 9);
      boulders.add(
        x + Math.sin(a) * r,
        -0.06,
        z + Math.cos(a) * r,
        0.66 + rand() * 0.68,
        0.28 + rand() * 0.55,
        0.5 + rand() * 0.34,
        rand() > 0.45 ? '#b4aaa0' : '#827c78',
        a,
      );
    }
  }
  const lawn = new T.Mesh(new T.ShapeGeometry(land, 96).rotateX(-Math.PI / 2), moss);
  const uv = lawn.geometry.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 840, uv.getY(i) / 840);
  lawn.position.y = -0.012;
  lawn.receiveShadow = true;
  g.add(lawn);
  // Lay a single grid with shared seams at intersecting paths.
  const slabs = new Set<string>();
  function path(x: number, z: number, w: number, d: number) {
    for (let i = Math.round(x - w / 2); i < x + w / 2; i++)
      for (let j = Math.round((z - d / 2) * 2); j < (z + d / 2) * 2; j++) {
        const k = i + ',' + j;
        if (slabs.has(k)) continue;
        slabs.add(k);
        const shade = 0.72 + rand() * 0.28;
        paving.add(i + 0.5, 0, j * 0.5 + 0.25, 0.988, 1, 0.491, new T.Color(shade, shade, shade));
      }
  }
  path(0, 48, 6, 280);
  path(4, 15, 2, 6);
  path(0, -15, 110, 6);
  path(0, 23, 180, 5);
  path(0, -37, 47, 4);
  path(0, -7, 20, 10);
  path(-86, 8, 6, 30);
  path(94, 14, 26, 22);
  for (const [x, z] of halls) {
    const cross = z < -40 ? -37 : z < 0 ? -15 : 23;
    path(x, (cross + z + 4) / 2, 5, cross - z - 4);
    path(x, z, 12, 8);
    rock.add(x, -0.22, z, 12.32, 0.43, 8.32);
    for (const sign of [-1, 1]) {
      wood.add(x + sign * 6, 1.38, z, 0.22, 2.85, 8);
      wood.add(x + sign * 3.65, 0.28, z + 4, 5, 0.56, 0.22);
      shoji.add(x + sign * 3.65, 1.42, z + 4, 5, 1.76, 0.12);
      for (let i = 0; i < 20; i++) wood.add(x + sign * (1.16 + i * 0.25), 1.4, z + 4.09, 0.043, 1.82, 0.07);
      for (let i = 0; i < 6; i++) wood.add(x + sign * 3.65, 0.54 + i * 0.35, z + 4.09, 5, 0.043, 0.07);
      for (const off of [1.22, 3.6, 6]) wood.add(x + sign * off, 1.32, z + 4, 0.21, 2.94, 0.3);
    }
    wood.add(x, 1.36, z - 4, 12, 2.9, 0.24);
    wood.add(x, 2.53, z + 4, 12.3, 0.46, 0.32);
    trim.add(x, 2.49, z + 4.17, 4.9, 0.025, 0.03);
    wood.add(x, 2.8, z, 13, 0.23, 9);
    roof(x, 2.91, z, 7.1, 5.15, 2.1);
  }
  // Five diminishing storeys on a granite podium and a bronze sorin.
  rock.add(0, 0.18, -99, 14, 1, 14);
  for (let i = 0; i < 4; i++) rock.add(0, 0.085 * i, -90.95 - i * 0.3, 5, 0.32 + i * 0.17, 0.32);
  for (let i = 0; i < 5; i++) {
    const w = 5.35 - i * 0.68,
      y = 0.68 + 3.12 * i;
    wood.add(0, y + 1.35, -99, w * 2, 2.8, w * 2);
    rock.add(0, y, -99, 2 * w + 1.2, 0.28, 2 * w + 1.2);
    for (const sign of [-1, 1]) {
      for (let j = -3; j <= 3; j++) {
        const off = (w * j) / 3;
        posts.add(off, y + 1.23, -99 + sign * w, 0.25, 2.62, 0.25);
        posts.add(sign * w, y + 1.23, -99 + off, 0.25, 2.62, 0.25);
        if (j < 3) {
          for (const yOffset of [1.15, 1.58, 2.01]) {
            wood.add(off + w / 6, y + yOffset, -99 + sign * (w + 0.042), w * 0.29, 0.044, 0.05);
            wood.add(sign * (w + 0.042), y + yOffset, -99 + off + w / 6, 0.05, 0.044, w * 0.29);
          }
          wood.add(off + w / 6, y + 1.58, -99 + sign * (w + 0.046), 0.05, 1.28, 0.045);
          wood.add(sign * (w + 0.046), y + 1.58, -99 + off + w / 6, 0.045, 1.28, 0.05);
          shoji.add(off + w / 6, y + 1.58, -99 + sign * w, w * 0.26, 1.22, 0.055);
          shoji.add(sign * w, y + 1.58, -99 + off, 0.055, 1.22, w * 0.26);
        }
      }
    }
    for (const side of [-1, 1]) {
      wood.add(0, y + 2.33, -99 + side * w, 2 * w + 0.7, 0.22, 0.38);
      wood.add(side * w, y + 2.33, -99, 0.38, 0.22, 2 * w + 0.7);
    }
    roof(0, y + 2.53, -99, w + 1.52, w + 1.52, 1.79);
  }
  const finial = batch(g, new T.CylinderGeometry(0.35, 0.5, 1, 32), iron);
  finial.add(0, 19, -99, 0.24, 4.8, 0.24);
  for (let i = 0; i < 9; i++) finial.add(0, 17.9 + i * 0.32, -99, 1.3 - i * 0.09, 0.13, 1.3 - i * 0.09);
  finial.build();
  for (const z of gates) {
    for (const x of [-3, 3]) {
      rock.add(x, 0.03, z, 0.78, 0.48, 0.78);
      posts.add(x, 2.24, z, 0.51, 4.65, 0.51);
      metal.add(x, 0.44, z, 0.56, 0.47, 0.56);
    }
    posts.add(0, 4, z, 0.46, 1, 0.4);
    wood.add(0, 3.51, z, 8, 0.24, 0.32);
    for (let i = -16; i <= 16; i++) {
      const lift = 0.43 * (i / 16) ** 4;
      metal.add(i * 0.29, 4.68 + lift, z, 0.31, 0.22, 0.68);
      wood.add(i * 0.29, 4.48 + lift, z, 0.31, 0.22, 0.5);
    }
  }
  for (const [x, z] of lanterns) {
    rock.add(x, 0.01, z, 0.45, 0.24, 0.45);
    rock.add(x, 0.36, z, 0.19, 0.56, 0.19);
    metal.add(x, 0.62, z, 0.41, 0.07, 0.41);
    lamp.add(x, 0.81, z, 0.28, 0.34, 0.28);
    for (const a of [-0.15, 0.15])
      for (const b of [-0.15, 0.15]) wood.add(x + a, 0.81, z + b, 0.035, 0.36, 0.035);
    metal.add(x, 1, z, 0.48, 0.085, 0.48);
    metal.add(x, 1.08, z, 0.32, 0.08, 0.32);
  }
  for (let i = 0; i < 9; i++)
    boulders.add(
      84 + rand() * 16,
      -0.05,
      6 + rand() * 12,
      1 + rand() * 2,
      0.65 + rand() * 2,
      1.5,
      '#beb8ae',
      rand() * 5,
    );
  const eaves = new T.Mesh(mergeGeometries(roofs), tile);
  eaves.castShadow = eaves.receiveShadow = true;
  g.add(eaves);
  roofs.forEach((r) => r.dispose());
  for (const b of [wood, metal, posts, shoji, boulders, rock]) b.build();
  // Soft pools of light and contact darkening underneath planted objects.
  const plane = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  const bytes = new Uint8Array(64 * 64 * 4);
  for (let i = 0; i < 4096; i++) {
    const d = Math.hypot((i % 64) - 31.5, Math.floor(i / 64) - 31.5) / 32;
    bytes.set([255, 255, 255, 255 * Math.max(0, 1 - d * d) ** 3], i * 4);
  }
  const falloff = new T.DataTexture(bytes, 64, 64);
  falloff.magFilter = T.LinearFilter;
  falloff.needsUpdate = true;
  const ao = batch(
    g,
    plane,
    new T.MeshBasicMaterial({
      map: falloff,
      transparent: true,
      opacity: 0.52,
      depthWrite: false,
      color: '#181021',
    }),
  );
  const pool = batch(
    g,
    plane,
    new T.MeshBasicMaterial({
      map: falloff,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
      color: '#ff9845',
      blending: T.AdditiveBlending,
    }),
  );
  for (const [x, z] of lanterns) {
    pool.add(x, 0.004, z, 2.94, 1, 2.94);
    ao.add(x, 0.007, z, 1.24, 1, 1.24);
  }
  for (const [x, z, s] of trees) ao.add(x, -0.004, z, 5 * s, 1, 4 * s);
  for (const [x, z] of halls) ao.add(x, 0.006, z, 23, 1, 16);
  ao.add(0, 0.007, -99, 25, 1, 24);
  for (const z of gates) for (const x of [-3, 3]) ao.add(x, 0.006, z, 2.3, 1, 2.3);
  ao.build(false);
  pool.build(false);
  paving.build(false);
  lamp.build(false);
  trim.build(false);
  return g;
}

export default function Kyoto() {
  const group = useMemo(build, []);
  useEffect(() => () => disposeGroup(group), [group]);
  return (
    <>
      <primitive object={group} />
      <Supercar />
      <PavilionArt />
    </>
  );
}
