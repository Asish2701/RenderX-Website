'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useSceneStore } from '@/store/useSceneStore';
import { sound } from '@/lib/sound';
import { queueParticleBurst, worldRuntime } from './WorldState';

type PropKind = 'block' | 'crate' | 'reel' | 'barrel' | 'clapper';

interface PropInit {
  id: string;
  kind: PropKind;
  x: number;
  z: number;
  radius: number;
  halfH: number;
  mass: number;
  color: string;
  letter?: string;
}

interface PropState extends PropInit {
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  rot: THREE.Euler;
  angVel: THREE.Vector3;
  groundY: number;
  kicked: boolean;
  exploded: boolean;
  respawnTimer: number;
  lastHit: number;
}

// Thoughtfully spaced playful studio props distributed across the outer courtyards & districts
// so the Central Plaza opens wide, clean, serene, and gallery-composed!
const INITIAL_PROPS: PropInit[] = [
  // Iconic "R" / "X" sculptural blocks welcoming visitors at the South Gate courtyard
  { id: 'blk-r', kind: 'block', x: -7.5, z: 58.0, radius: 0.62, halfH: 0.56, mass: 1.0, color: '#E11D2E', letter: 'R' },
  { id: 'blk-x', kind: 'block', x: 7.5, z: 58.0, radius: 0.62, halfH: 0.56, mass: 1.0, color: '#ECE8E1', letter: 'X' },
  // Studio film crates & explosive crimson barrel tucked cleanly near Launchpad
  { id: 'crt-1', kind: 'crate', x: 20.5, z: 10.5, radius: 0.52, halfH: 0.44, mass: 1.2, color: '#27232A' },
  { id: 'crt-2', kind: 'crate', x: 22.4, z: 9.8, radius: 0.52, halfH: 0.44, mass: 1.2, color: '#1F1B22' },
  { id: 'brl-1', kind: 'barrel', x: 23.6, z: 12.2, radius: 0.42, halfH: 0.52, mass: 0.9, color: '#E11D2E' },
  // Rolling cinema film reels leading softly toward Gallery & Works pavilions
  { id: 'rl-1', kind: 'reel', x: -15.5, z: -7.5, radius: 0.54, halfH: 0.14, mass: 0.85, color: '#D4D4D8' },
  { id: 'rl-2', kind: 'reel', x: 14.5, z: -18.5, radius: 0.54, halfH: 0.14, mass: 0.85, color: '#B4B4BC' },
  // Clapperboards placed out at the serene Sakura Pond & Zen Garden approaches
  { id: 'clp-1', kind: 'clapper', x: -62.0, z: 4.5, radius: 0.5, halfH: 0.36, mass: 0.65, color: '#151519' },
  { id: 'clp-2', kind: 'clapper', x: 62.0, z: -4.5, radius: 0.5, halfH: 0.36, mass: 0.65, color: '#151519' },
];

const _ray = new THREE.Raycaster();
const _rayOrig = new THREE.Vector3();
const _rayDown = new THREE.Vector3(0, -1, 0);

function makeLetterTex(letter: string, bg: string, fg: string) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = 'rgba(0,0,0,0.22)';
  ctx.lineWidth = 14;
  ctx.strokeRect(10, 10, 236, 236);
  ctx.fillStyle = fg;
  ctx.font = '900 156px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(letter, 128, 138);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export default function SanctuaryProps({ isMobile = false }: { isMobile?: boolean }) {
  const resetCounter = useSceneStore((s) => s.resetCounter);
  const meshRefs = useRef<(THREE.Group | null)[]>([]);
  const statesRef = useRef<PropState[]>(
    INITIAL_PROPS.map((p) => ({
      ...p,
      pos: new THREE.Vector3(p.x, p.halfH, p.z),
      vel: new THREE.Vector3(),
      rot: new THREE.Euler(0, Math.random() * 0.4 - 0.2, 0),
      angVel: new THREE.Vector3(),
      groundY: 0,
      kicked: false,
      exploded: false,
      respawnTimer: 0,
      lastHit: -10,
    }))
  );
  const groundInitRef = useRef(false);

  const letterTextures = useMemo(() => {
    return {
      R: makeLetterTex('R', '#E11D2E', '#FFFFFF'),
      X: makeLetterTex('X', '#ECE8E1', '#141418'),
    };
  }, []);

  useEffect(() => {
    return () => {
      letterTextures.R.dispose();
      letterTextures.X.dispose();
    };
  }, [letterTextures]);

  // Reset all props cleanly whenever user hits Reset in HUD or Menu
  useEffect(() => {
    if (resetCounter === 0) return;
    groundInitRef.current = false;
    statesRef.current.forEach((p, i) => {
      const init = INITIAL_PROPS[i];
      p.pos.set(init.x, p.groundY + init.halfH + 0.15, init.z);
      p.vel.set(0, 0, 0);
      p.rot.set(0, (i % 3) * 0.15, 0);
      p.angVel.set(0, 0, 0);
      p.kicked = false;
      p.exploded = false;
      p.respawnTimer = 0;
    });
  }, [resetCounter]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.getElapsedTime();
    const props = statesRef.current;
    const player = worldRuntime.dronePos;
    const pVel = worldRuntime.droneVel;
    const playerSpd = worldRuntime.droneSpeed;
    const store = useSceneStore.getState();

    // Sample initial ground height once rx.glb groundMeshes are ready
    if (!groundInitRef.current && worldRuntime.groundMeshes.length > 0) {
      groundInitRef.current = true;
      props.forEach((p) => {
        _rayOrig.set(p.x, 12, p.z);
        _ray.set(_rayOrig, _rayDown);
        _ray.far = 26;
        const hits = _ray.intersectObjects(worldRuntime.groundMeshes, false);
        if (hits.length > 0) {
          p.groundY = hits[0].point.y;
          p.pos.y = p.groundY + p.halfH;
        }
      });
    }

    const pulseActive = worldRuntime.pulse.active;

    for (let i = 0; i < props.length; i++) {
      const p = props[i];
      const grp = meshRefs.current[i];

      if (p.exploded) {
        p.respawnTimer -= dt;
        if (p.respawnTimer <= 0) {
          p.exploded = false;
          p.pos.set(p.x, p.groundY + p.halfH + 2.5, p.z);
          p.vel.set(0, 0, 0);
          p.rot.set(0, 0, 0);
          p.angVel.set(0, 0, 0);
        }
        if (grp) grp.visible = false;
        continue;
      }
      if (grp) grp.visible = true;

      // 1. Shockwave Pulse launches nearby props radially!
      if (pulseActive) {
        const pdx = p.pos.x - worldRuntime.pulse.origin.x;
        const pdz = p.pos.z - worldRuntime.pulse.origin.z;
        const dist = Math.hypot(pdx, pdz);
        if (Math.abs(dist - worldRuntime.pulse.radius) < 1.1 && t - p.lastHit > 0.35) {
          const inv = dist > 0.01 ? 1 / dist : 1;
          p.vel.x += pdx * inv * 9.5 / p.mass;
          p.vel.z += pdz * inv * 9.5 / p.mass;
          p.vel.y += 4.2 / p.mass;
          p.angVel.set((Math.random() - 0.5) * 9, (Math.random() - 0.5) * 7, (Math.random() - 0.5) * 9);
          p.lastHit = t;
          if (!p.kicked) {
            p.kicked = true;
            store.incrementKicked();
          }
        }
      }

      // 2. Player-to-prop collision / kick impulse!
      const dx = p.pos.x - player.x;
      const dz = p.pos.z - player.z;
      const dist = Math.hypot(dx, dz);
      const minDist = p.radius + 0.62;
      if (dist < minDist && Math.abs(p.pos.y - (player.y + 0.6)) < 1.45) {
        const nx = dist > 0.001 ? dx / dist : 0;
        const nz = dist > 0.001 ? dz / dist : 1;
        const overlap = minDist - dist;
        p.pos.x += nx * overlap * 0.9;
        p.pos.z += nz * overlap * 0.9;

        const kickStrength = Math.max(4.5, playerSpd * 1.45) / p.mass;
        p.vel.x += (nx * kickStrength + pVel.x * 0.55) * 0.72;
        p.vel.z += (nz * kickStrength + pVel.z * 0.55) * 0.72;
        p.vel.y = Math.max(p.vel.y, (playerSpd > 6 ? 3.8 : 1.9) / p.mass);
        p.angVel.x += nz * kickStrength * 0.85;
        p.angVel.z -= nx * kickStrength * 0.85;
        p.angVel.y += (Math.random() - 0.5) * 3.5;

        if (t - p.lastHit > 0.25) {
          p.lastHit = t;
          sound.playBonk(Math.min(0.85, 0.25 + playerSpd / 16));
          worldRuntime.shake = Math.max(worldRuntime.shake, Math.min(0.18, 0.04 + playerSpd * 0.01));
          queueParticleBurst(p.pos.x, p.pos.y, p.pos.z, p.color, 10);
          if (!p.kicked) {
            p.kicked = true;
            store.incrementKicked();
          }

          // Explosive stylized crimson barrel blast!
          if (p.kind === 'barrel' && playerSpd > 3.2) {
            p.exploded = true;
            p.respawnTimer = 6.5;
            worldRuntime.shake = Math.max(worldRuntime.shake, 0.45);
            sound.playPulse();
            queueParticleBurst(p.pos.x, p.pos.y + 0.3, p.pos.z, '#FF7A18', 26);
            queueParticleBurst(p.pos.x, p.pos.y + 0.5, p.pos.z, '#E11D2E', 22);
            queueParticleBurst(p.pos.x, p.pos.y + 0.6, p.pos.z, '#FFE88A', 16);
            // Knock neighboring props outward from blast
            props.forEach((other) => {
              if (other === p || other.exploded) return;
              const bx = other.pos.x - p.pos.x;
              const bz = other.pos.z - p.pos.z;
              const bd = Math.hypot(bx, bz);
              if (bd < 5.5 && bd > 0.01) {
                const force = ((5.5 - bd) / 5.5) * 12 / other.mass;
                other.vel.x += (bx / bd) * force;
                other.vel.z += (bz / bd) * force;
                other.vel.y += 4.5 + (5.5 - bd) * 0.5;
                other.angVel.set((Math.random() - 0.5) * 10, (Math.random() - 0.5) * 8, (Math.random() - 0.5) * 10);
              }
            });
            if (grp) grp.visible = false;
            continue;
          }
        }
      }

      // 3. Lightweight prop-to-prop separation & bounce
      for (let j = i + 1; j < props.length; j++) {
        const o = props[j];
        if (o.exploded) continue;
        const ox = o.pos.x - p.pos.x;
        const oz = o.pos.z - p.pos.z;
        const od = Math.hypot(ox, oz);
        const minO = p.radius + o.radius;
        if (od < minO && od > 0.001 && Math.abs(o.pos.y - p.pos.y) < p.halfH + o.halfH) {
          const nx = ox / od;
          const nz = oz / od;
          const push = (minO - od) * 0.5;
          p.pos.x -= nx * push;
          p.pos.z -= nz * push;
          o.pos.x += nx * push;
          o.pos.z += nz * push;
          const rvx = o.vel.x - p.vel.x;
          const rvz = o.vel.z - p.vel.z;
          const relN = rvx * nx + rvz * nz;
          if (relN < 0) {
            const imp = -relN * 0.72;
            p.vel.x -= nx * imp;
            p.vel.z -= nz * imp;
            o.vel.x += nx * imp;
            o.vel.z += nz * imp;
          }
        }
      }

      // 4. Gravity, ground bounce, friction & angular damping
      const speedSq = p.vel.lengthSq() + p.angVel.lengthSq();
      if (speedSq > 0.0005 || p.pos.y > p.groundY + p.halfH + 0.01) {
        p.vel.y -= 19.5 * dt;
        p.pos.addScaledVector(p.vel, dt);
        p.rot.x += p.angVel.x * dt;
        p.rot.y += p.angVel.y * dt;
        p.rot.z += p.angVel.z * dt;

        // Re-sample ground smoothly when sliding fast
        if (Math.hypot(p.vel.x, p.vel.z) > 1.2 && worldRuntime.groundMeshes.length > 0 && Math.random() < 0.25) {
          _rayOrig.set(p.pos.x, p.groundY + 6, p.pos.z);
          _ray.set(_rayOrig, _rayDown);
          _ray.far = 14;
          const hits = _ray.intersectObjects(worldRuntime.groundMeshes, false);
          if (hits.length > 0) p.groundY = hits[0].point.y;
        }

        const floor = p.groundY + p.halfH;
        if (p.pos.y <= floor) {
          p.pos.y = floor;
          if (p.vel.y < -1.8) {
            p.vel.y = -p.vel.y * 0.36;
          } else {
            p.vel.y = 0;
            // Gently level blocks & barrels upright when nearly resting
            if (p.kind !== 'reel') {
              p.rot.x = THREE.MathUtils.lerp(p.rot.x, 0, Math.min(1, dt * 6));
              p.rot.z = THREE.MathUtils.lerp(p.rot.z, 0, Math.min(1, dt * 6));
            }
          }
          const drag = Math.exp(-3.4 * dt);
          p.vel.x *= drag;
          p.vel.z *= drag;
          p.angVel.multiplyScalar(Math.exp(-4.2 * dt));
        }

        // Keep props inside expanded Sanctuary grounds
        p.pos.x = THREE.MathUtils.clamp(p.pos.x, -124, 124);
        p.pos.z = THREE.MathUtils.clamp(p.pos.z, -124, 124);
      }

      if (grp) {
        grp.position.copy(p.pos);
        grp.rotation.copy(p.rot);
      }
    }
  });

  return (
    <group>
      {INITIAL_PROPS.map((p, i) => (
        <group
          key={p.id}
          ref={(el) => {
            meshRefs.current[i] = el;
          }}
          position={[p.x, p.halfH, p.z]}
        >
          {p.kind === 'block' && (
            <mesh receiveShadow={!isMobile}>
              <boxGeometry args={[1.12, 1.12, 1.12]} />
              <meshStandardMaterial
                map={p.letter === 'R' ? letterTextures.R : letterTextures.X}
                roughness={0.42}
                metalness={0.14}
              />
            </mesh>
          )}

          {p.kind === 'crate' && (
            <group>
              <mesh receiveShadow={!isMobile}>
                <boxGeometry args={[0.88, 0.88, 0.88]} />
                <meshStandardMaterial color={p.color} roughness={0.68} metalness={0.16} />
              </mesh>
              <mesh>
                <boxGeometry args={[0.91, 0.14, 0.91]} />
                <meshStandardMaterial color="#E11D2E" roughness={0.45} metalness={0.4} />
              </mesh>
              <mesh>
                <boxGeometry args={[0.9, 0.9, 0.1]} />
                <meshStandardMaterial color="#111114" roughness={0.5} metalness={0.6} />
              </mesh>
            </group>
          )}

          {p.kind === 'reel' && (
            <group>
              <mesh receiveShadow={!isMobile}>
                <cylinderGeometry args={[0.52, 0.52, 0.22, 24]} />
                <meshStandardMaterial color="#16161B" metalness={0.85} roughness={0.28} />
              </mesh>
              <mesh position={[0, 0.12, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[0.18, 0.48, 24]} />
                <meshStandardMaterial color={p.color} metalness={0.9} roughness={0.22} side={THREE.DoubleSide} />
              </mesh>
              <mesh position={[0, 0.125, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[0.08, 0.15, 16]} />
                <meshBasicMaterial color="#E11D2E" />
              </mesh>
            </group>
          )}

          {p.kind === 'clapper' && (
            <group>
              <mesh>
                <boxGeometry args={[0.88, 0.58, 0.12]} />
                <meshStandardMaterial color="#141418" roughness={0.45} metalness={0.35} />
              </mesh>
              <mesh position={[0, 0.36, 0]} rotation={[0, 0, 0.16]}>
                <boxGeometry args={[0.92, 0.14, 0.14]} />
                <meshStandardMaterial color="#FFFFFF" roughness={0.5} />
              </mesh>
              <mesh position={[-0.22, 0.36, 0.01]} rotation={[0, 0, 0.16]}>
                <boxGeometry args={[0.18, 0.15, 0.15]} />
                <meshBasicMaterial color="#E11D2E" />
              </mesh>
              <mesh position={[0.18, 0.36, 0.01]} rotation={[0, 0, 0.16]}>
                <boxGeometry args={[0.18, 0.15, 0.15]} />
                <meshBasicMaterial color="#0A0A0D" />
              </mesh>
            </group>
          )}

          {p.kind === 'barrel' && (
            <group>
              <mesh receiveShadow={!isMobile}>
                <cylinderGeometry args={[0.38, 0.38, 1.02, 20]} />
                <meshStandardMaterial color="#B91524" roughness={0.38} metalness={0.45} />
              </mesh>
              {[-0.24, 0.24].map((ry) => (
                <mesh key={ry} position={[0, ry, 0]}>
                  <cylinderGeometry args={[0.405, 0.405, 0.08, 20]} />
                  <meshStandardMaterial color="#18181D" metalness={0.8} roughness={0.3} />
                </mesh>
              ))}
              {/* Subtle glowing warning stripe */}
              <mesh position={[0, 0, 0]}>
                <cylinderGeometry args={[0.39, 0.39, 0.1, 20]} />
                <meshBasicMaterial color="#FFE082" toneMapped={false} />
              </mesh>
            </group>
          )}
        </group>
      ))}
    </group>
  );
}
