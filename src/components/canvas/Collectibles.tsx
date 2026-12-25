'use client';

import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { COLLECTIBLE_FRAMES } from '@/lib/worldLayout';
import { useSceneStore } from '@/store/useSceneStore';
import { queueParticleBurst, worldRuntime } from './WorldState';

interface BurstParticle {
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  life: number;
  maxLife: number;
  color: THREE.Color;
}

const MAX_BURST = 160;
const _dummy = new THREE.Object3D();

export default function Collectibles() {
  const collectedIds = useSceneStore((s) => s.collectedIds);
  const celebrationCount = useSceneStore((s) => s.celebrationCount);
  const visualMode = useSceneStore((s) => s.visualMode);

  const tokenRefs = useRef<(THREE.Group | null)[]>([]);
  const burstMeshRef = useRef<THREE.InstancedMesh>(null);
  const particlesRef = useRef<BurstParticle[]>([]);
  const prevCelebrationRef = useRef(0);

  // Trigger dramatic multi-burst fireworks when player unlocks 12/12 or Strike!
  useEffect(() => {
    if (celebrationCount > prevCelebrationRef.current) {
      prevCelebrationRef.current = celebrationCount;
      const colors = ['#E11D2E', '#FFFFFF', '#7F1D1D', '#A1A1AA', '#E11D2E'];
      const origin = worldRuntime.dronePos;
      for (let i = 0; i < 4; i++) {
        queueParticleBurst(
          origin.x + (Math.random() - 0.5) * 6,
          origin.y + 2.2 + Math.random() * 2.5,
          origin.z + (Math.random() - 0.5) * 6,
          colors[i % colors.length],
          32
        );
      }
    }
  }, [celebrationCount]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.getElapsedTime();
    const store = useSceneStore.getState();
    const dronePos = worldRuntime.dronePos;

    // Spin & check collection distance for each film frame token
    for (let i = 0; i < COLLECTIBLE_FRAMES.length; i++) {
      const f = COLLECTIBLE_FRAMES[i];
      const already = store.collectedIds.includes(f.id);
      const group = tokenRefs.current[i];
      if (!group) continue;

      group.visible = !already;
      if (already) continue;

      group.position.y = f.position[1] + Math.sin(t * 2.8 + f.id) * 0.25;
      group.rotation.y = t * 1.65 + f.id * 0.6;

      const dist = Math.hypot(dronePos.x - f.position[0], dronePos.z - f.position[2]);
      if (dist < 1.85) {
        store.collectFrame(f.id);
        worldRuntime.shake = Math.max(worldRuntime.shake, 0.16);
        queueParticleBurst(f.position[0], f.position[1], f.position[2], f.color, 26);
      }
    }

    // Drain burst queue into instanced particle pool
    while (worldRuntime.burstQueue.length > 0) {
      const b = worldRuntime.burstQueue.shift()!;
      for (let k = 0; k < b.count; k++) {
        if (particlesRef.current.length >= MAX_BURST) {
          particlesRef.current.shift();
        }
        const theta = Math.random() * Math.PI * 2;
        const up = 0.25 + Math.random() * 0.9;
        const spd = 2.8 + Math.random() * 6.8;
        particlesRef.current.push({
          pos: new THREE.Vector3(b.x, b.y, b.z),
          vel: new THREE.Vector3(Math.cos(theta) * spd, up * spd, Math.sin(theta) * spd),
          life: 0,
          maxLife: 0.55 + Math.random() * 0.45,
          color: new THREE.Color(b.color),
        });
      }
    }

    // Update burst instanced mesh
    const mesh = burstMeshRef.current;
    if (mesh) {
      const alive: BurstParticle[] = [];
      for (const p of particlesRef.current) {
        p.life += dt;
        if (p.life < p.maxLife) {
          p.vel.y -= 11 * dt;
          p.pos.addScaledVector(p.vel, dt);
          alive.push(p);
        }
      }
      particlesRef.current = alive;

      for (let i = 0; i < MAX_BURST; i++) {
        if (i < alive.length) {
          const p = alive[i];
          const frac = 1 - p.life / p.maxLife;
          _dummy.position.copy(p.pos);
          _dummy.scale.setScalar(frac * 0.28);
          _dummy.rotation.set(p.life * 6, p.life * 5, 0);
          _dummy.updateMatrix();
          mesh.setMatrixAt(i, _dummy.matrix);
          mesh.setColorAt(i, p.color);
        } else {
          _dummy.scale.setScalar(0);
          _dummy.updateMatrix();
          mesh.setMatrixAt(i, _dummy.matrix);
        }
      }
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
  });

  const isWire = visualMode === 'wireframe';

  return (
    <group>
      {COLLECTIBLE_FRAMES.map((frame, i) => (
        <group
          key={frame.id}
          ref={(el) => {
            tokenRefs.current[i] = el;
          }}
          position={frame.position}
          visible={!collectedIds.includes(frame.id)}
        >
          {/* Floating cinema frame diamond / film gate */}
          <mesh>
            <octahedronGeometry args={[0.16, 0]} />
            <meshStandardMaterial
              color={frame.color}
              emissive={frame.color}
              emissiveIntensity={visualMode === 'neon' ? 2.4 : 1.35}
              metalness={0.85}
              roughness={0.12}
              wireframe={isWire}
            />
          </mesh>
          <mesh>
            <torusGeometry args={[0.235, 0.015, 6, 24]} />
            <meshBasicMaterial color={frame.color} transparent opacity={0.85} />
          </mesh>
          {/* Ground halo shadow */}
          <mesh position={[0, -frame.position[1] + 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.16, 0.21, 24]} />
            <meshBasicMaterial
              color={frame.color}
              transparent
              opacity={0.32}
              depthWrite={false}
              polygonOffset
              polygonOffsetFactor={-4}
            />
          </mesh>
        </group>
      ))}

      {/* Instanced sparkle burst pool */}
      <instancedMesh ref={burstMeshRef} args={[undefined, undefined, MAX_BURST]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
    </group>
  );
}
