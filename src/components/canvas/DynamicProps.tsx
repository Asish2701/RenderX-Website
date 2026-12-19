'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  buildInitialProps,
  CORRIDOR_HALF_L,
  CORRIDOR_HALF_W,
  type DynamicPropDef,
} from '@/lib/worldLayout';
import { createLetterTexture } from '@/lib/textures';
import { useSceneStore } from '@/store/useSceneStore';
import { sound } from '@/lib/sound';
import { worldRuntime } from './WorldState';

interface PropPhysicsBody {
  def: DynamicPropDef;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  rot: THREE.Euler;
  angVel: THREE.Vector3;
  sleeping: boolean;
  knockedDown: boolean;
}

export default function DynamicProps() {
  const visualMode = useSceneStore((s) => s.visualMode);
  const resetCounter = useSceneStore((s) => s.resetCounter);

  const defs = useMemo(() => buildInitialProps(), []);
  const meshRefs = useRef<(THREE.Group | null)[]>([]);
  const bodiesRef = useRef<PropPhysicsBody[]>([]);
  const lastPulseAgeRef = useRef(-1);
  const lastPinsDownRef = useRef(0);

  // Build crisp CanvasTextures once for the 7 RENDERX letters
  const letterTextures = useMemo(() => {
    const map = new Map<string, THREE.CanvasTexture>();
    defs.forEach((d) => {
      if (d.kind === 'letter' && d.letter) {
        map.set(d.id, createLetterTexture(d.letter, d.color));
      }
    });
    return map;
  }, [defs]);

  useEffect(() => {
    return () => {
      letterTextures.forEach((tex) => tex.dispose());
    };
  }, [letterTextures]);

  // Initialize / Reset bodies whenever resetCounter increments
  useEffect(() => {
    bodiesRef.current = defs.map((def) => ({
      def,
      pos: new THREE.Vector3(...def.position),
      vel: new THREE.Vector3(0, 0, 0),
      rot: new THREE.Euler(0, 0, 0),
      angVel: new THREE.Vector3(0, 0, 0),
      sleeping: true,
      knockedDown: false,
    }));
    lastPinsDownRef.current = 0;
  }, [defs, resetCounter]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.04);
    const bodies = bodiesRef.current;
    if (!bodies.length) return;

    const dronePos = worldRuntime.dronePos;
    const droneVel = worldRuntime.droneVel;
    const droneRadius = 1.05;

    // Detect fresh shockwave pulse trigger
    const pulseJustFired =
      worldRuntime.pulse.active && worldRuntime.pulse.age < 0.06 && lastPulseAgeRef.current !== 0;
    if (pulseJustFired) {
      lastPulseAgeRef.current = 0;
      const origin = worldRuntime.pulse.origin;
      for (const b of bodies) {
        const dx = b.pos.x - origin.x;
        const dz = b.pos.z - origin.z;
        const dist = Math.hypot(dx, dz);
        if (dist < worldRuntime.pulse.maxRadius && dist > 0.001) {
          const force = (1 - dist / worldRuntime.pulse.maxRadius) * (20 / b.def.mass);
          b.vel.x += (dx / dist) * force;
          b.vel.z += (dz / dist) * force;
          b.vel.y += 4.5 + force * 0.35;
          b.angVel.x += (Math.random() - 0.5) * 9;
          b.angVel.y += (Math.random() - 0.5) * 7;
          b.angVel.z += (Math.random() - 0.5) * 9;
          b.sleeping = false;
        }
      }
    } else if (!worldRuntime.pulse.active) {
      lastPulseAgeRef.current = -1;
    }

    // Step physics bodies
    const gravity = -22;
    const limitX = CORRIDOR_HALF_W - 1.6;
    const limitZ = CORRIDOR_HALF_L - 1.6;

    for (let i = 0; i < bodies.length; i++) {
      const b = bodies[i];

      // Drone -> Prop collision
      const dx = b.pos.x - dronePos.x;
      const dz = b.pos.z - dronePos.z;
      const dist = Math.hypot(dx, dz);
      const minDist = droneRadius + b.def.radius;
      if (dist < minDist && dist > 0.0001 && Math.abs(b.pos.y - dronePos.y) < b.def.halfHeight + 0.95) {
        const nx = dx / dist;
        const nz = dz / dist;
        const overlap = minDist - dist;
        b.pos.x += nx * overlap * 0.9;
        b.pos.z += nz * overlap * 0.9;

        const impactSpeed = Math.max(4.5, worldRuntime.droneSpeed * 1.45);
        b.vel.x += (nx * impactSpeed + droneVel.x * 0.55) / b.def.mass;
        b.vel.z += (nz * impactSpeed + droneVel.z * 0.55) / b.def.mass;
        b.vel.y += Math.min(6.5, 2.2 + worldRuntime.droneSpeed * 0.28);

        b.angVel.x += nz * (impactSpeed * 0.55);
        b.angVel.z -= nx * (impactSpeed * 0.55);
        b.angVel.y += (Math.random() - 0.5) * 4.5;
        b.sleeping = false;

        worldRuntime.shake = Math.max(worldRuntime.shake, Math.min(0.24, impactSpeed * 0.015));
        sound.playBonk(Math.min(1, impactSpeed / 14));
      }

      if (b.sleeping) continue;

      // Gravity & linear integration
      b.vel.y += gravity * dt;
      b.pos.x += b.vel.x * dt;
      b.pos.y += b.vel.y * dt;
      b.pos.z += b.vel.z * dt;

      // Angular integration
      b.rot.x += b.angVel.x * dt;
      b.rot.y += b.angVel.y * dt;
      b.rot.z += b.angVel.z * dt;

      // Floor collision & bounce
      const floorY = b.knockedDown && b.def.kind === 'pin' ? 0.28 : b.def.halfHeight;
      if (b.pos.y <= floorY) {
        b.pos.y = floorY;
        if (Math.abs(b.vel.y) > 1.2) {
          b.vel.y *= -0.36;
          sound.playBonk(Math.min(0.6, Math.abs(b.vel.y) / 10));
        } else {
          b.vel.y = 0;
        }
        // Ground friction
        b.vel.x *= Math.exp(-4.2 * dt);
        b.vel.z *= Math.exp(-4.2 * dt);
        b.angVel.multiplyScalar(Math.exp(-5.0 * dt));

        // Gently settle tipped pins sideways or keep fallen boxes resting
        if (b.def.kind === 'pin' && (Math.abs(b.rot.x) > 0.65 || Math.abs(b.rot.z) > 0.65)) {
          b.knockedDown = true;
        }
      } else {
        b.vel.x *= Math.exp(-0.55 * dt);
        b.vel.z *= Math.exp(-0.55 * dt);
      }

      // Corridor wall bounce
      if (b.pos.x > limitX) {
        b.pos.x = limitX;
        b.vel.x *= -0.6;
      } else if (b.pos.x < -limitX) {
        b.pos.x = -limitX;
        b.vel.x *= -0.6;
      }
      if (b.pos.z > limitZ) {
        b.pos.z = limitZ;
        b.vel.z *= -0.6;
      } else if (b.pos.z < -limitZ) {
        b.pos.z = -limitZ;
        b.vel.z *= -0.6;
      }

      // Sleep tiny residual motion
      if (
        b.pos.y <= floorY + 0.02 &&
        b.vel.lengthSq() < 0.02 &&
        b.angVel.lengthSq() < 0.04
      ) {
        b.vel.set(0, 0, 0);
        b.angVel.set(0, 0, 0);
        b.sleeping = true;
      }
    }

    // Simple Prop <-> Prop collisions (domino & bowling pin chain reactions!)
    for (let i = 0; i < bodies.length; i++) {
      const a = bodies[i];
      for (let j = i + 1; j < bodies.length; j++) {
        const b = bodies[j];
        if (a.sleeping && b.sleeping) continue;
        const dx = b.pos.x - a.pos.x;
        const dz = b.pos.z - a.pos.z;
        const minDist = a.def.radius + b.def.radius;
        if (Math.abs(dx) > minDist || Math.abs(dz) > minDist) continue;
        if (Math.abs(a.pos.y - b.pos.y) > a.def.halfHeight + b.def.halfHeight) continue;

        const dist = Math.hypot(dx, dz);
        if (dist < minDist && dist > 0.0001) {
          const nx = dx / dist;
          const nz = dz / dist;
          const overlap = (minDist - dist) * 0.52;
          a.pos.x -= nx * overlap;
          a.pos.z -= nz * overlap;
          b.pos.x += nx * overlap;
          b.pos.z += nz * overlap;

          const rvx = b.vel.x - a.vel.x;
          const rvz = b.vel.z - a.vel.z;
          const vn = rvx * nx + rvz * nz;
          if (vn < 0) {
            const jImp = (-1.35 * vn) / (1 / a.def.mass + 1 / b.def.mass);
            a.vel.x -= (jImp * nx) / a.def.mass;
            a.vel.z -= (jImp * nz) / a.def.mass;
            b.vel.x += (jImp * nx) / b.def.mass;
            b.vel.z += (jImp * nz) / b.def.mass;
            a.angVel.x += (Math.random() - 0.5) * 3.2;
            b.angVel.z += (Math.random() - 0.5) * 3.2;
            a.sleeping = false;
            b.sleeping = false;
            if (Math.abs(vn) > 2.0) sound.playBonk(Math.min(0.65, Math.abs(vn) / 12));
          }
        }
      }
    }

    // Sync rendered groups & count knocked-down bowling pins
    let downCount = 0;
    for (let i = 0; i < bodies.length; i++) {
      const b = bodies[i];
      const g = meshRefs.current[i];
      if (g) {
        g.position.copy(b.pos);
        g.rotation.copy(b.rot);
      }
      if (b.def.kind === 'pin') {
        const tilt = Math.abs(b.rot.x) + Math.abs(b.rot.z);
        const moved = Math.hypot(b.pos.x - b.def.position[0], b.pos.z - b.def.position[2]);
        if (b.knockedDown || tilt > 0.55 || moved > 0.85) {
          b.knockedDown = true;
          downCount++;
        }
      }
    }

    if (downCount !== lastPinsDownRef.current) {
      lastPinsDownRef.current = downCount;
      useSceneStore.getState().setPinsDown(downCount);
    }
  });

  const isWire = visualMode === 'wireframe';
  const emissiveMult = visualMode === 'neon' ? 1.8 : 0.7;

  return (
    <group>
      {defs.map((def, idx) => (
        <group
          key={def.id}
          ref={(el) => {
            meshRefs.current[idx] = el;
          }}
          position={def.position}
        >
          {def.kind === 'letter' && (
            <mesh castShadow receiveShadow>
              <boxGeometry args={def.size} />
              {[0, 1, 2, 3, 4, 5].map((face) => (
                <meshStandardMaterial
                  key={face}
                  attach={`material-${face}`}
                  map={face === 4 || face === 5 ? letterTextures.get(def.id) : undefined}
                  color={face === 4 || face === 5 ? '#FFFFFF' : def.color}
                  emissive={def.color === '#E11D2E' || def.color === '#7F1D1D' ? def.color : '#7F1D1D'}
                  emissiveIntensity={face === 4 || face === 5 ? emissiveMult * 0.45 : emissiveMult * 0.6}
                  metalness={0.45}
                  roughness={0.28}
                  wireframe={isWire}
                />
              ))}
            </mesh>
          )}

          {def.kind === 'pin' && (
            <group>
              {/* Pin body */}
              <mesh position={[0, -0.1, 0]} castShadow>
                <cylinderGeometry args={[0.17, 0.28, 1.15, 16]} />
                <meshStandardMaterial
                  color={def.color}
                  emissive={def.accent ?? '#E11D2E'}
                  emissiveIntensity={visualMode === 'neon' ? 0.85 : 0.2}
                  roughness={0.25}
                  metalness={0.35}
                  wireframe={isWire}
                />
              </mesh>
              {/* Neon stripe ring */}
              <mesh position={[0, 0.34, 0]}>
                <cylinderGeometry args={[0.18, 0.18, 0.14, 16]} />
                <meshStandardMaterial
                  color={def.accent ?? '#E11D2E'}
                  emissive={def.accent ?? '#E11D2E'}
                  emissiveIntensity={emissiveMult * 1.4}
                  wireframe={isWire}
                />
              </mesh>
              {/* Pin head */}
              <mesh position={[0, 0.62, 0]} castShadow>
                <sphereGeometry args={[0.2, 16, 14]} />
                <meshStandardMaterial
                  color={def.color}
                  emissive={def.accent ?? '#E11D2E'}
                  emissiveIntensity={visualMode === 'neon' ? 0.65 : 0.12}
                  roughness={0.22}
                  wireframe={isWire}
                />
              </mesh>
            </group>
          )}

          {def.kind === 'crate' && (
            <mesh castShadow receiveShadow>
              <boxGeometry args={def.size} />
              <meshStandardMaterial
                color={def.color}
                emissive={def.color}
                emissiveIntensity={emissiveMult * 0.48}
                metalness={0.55}
                roughness={0.25}
                wireframe={isWire}
              />
            </mesh>
          )}

          {def.kind === 'reel' && (
            <group rotation={[Math.PI / 2, 0, 0]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.72, 0.72, 0.38, 24]} />
                <meshStandardMaterial
                  color={def.color}
                  emissive={def.color}
                  emissiveIntensity={emissiveMult * 0.55}
                  metalness={0.75}
                  roughness={0.22}
                  wireframe={isWire}
                />
              </mesh>
              <mesh>
                <cylinderGeometry args={[0.28, 0.28, 0.44, 16]} />
                <meshBasicMaterial color="#F8FAFC" />
              </mesh>
            </group>
          )}
        </group>
      ))}
    </group>
  );
}
