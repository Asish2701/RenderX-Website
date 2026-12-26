'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useSceneStore } from '@/store/useSceneStore';

interface Petal {
  x: number;
  y: number;
  z: number;
  speedY: number;
  driftPhase: number;
  driftAmp: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  rotSpd: number;
  scale: number;
  color: THREE.Color;
}

const RIPPLE_COORDS: Array<[number, number, number]> = [
  [-13.5, -0.32, 9.2],
  [-18.2, -0.32, 13.0],
  [-22.0, -0.32, 8.4],
  [-10.8, -0.32, 14.5],
];

const _dummy = new THREE.Object3D();

export default function AtmosphereFX({
  isMobile = false,
  reducedMotion = false,
}: {
  isMobile?: boolean;
  reducedMotion?: boolean;
}) {
  const timeOfDay = useSceneStore((s) => s.timeOfDay);
  const count = reducedMotion ? 0 : isMobile ? 38 : 90;
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const rippleRefs = useRef<(THREE.Mesh | null)[]>([]);

  const petals = useMemo<Petal[]>(() => {
    const palette = ['#F49BB2', '#E86C8C', '#FFB8C8', '#D97C3C', '#E8A85A'];
    return Array.from({ length: count }).map((_, i) => ({
      x: (Math.random() - 0.5) * 84,
      y: 1.5 + Math.random() * 14,
      z: (Math.random() - 0.5) * 84 - 6,
      speedY: 0.45 + Math.random() * 0.52,
      driftPhase: Math.random() * Math.PI * 2,
      driftAmp: 0.6 + Math.random() * 1.0,
      rotX: Math.random() * Math.PI,
      rotY: Math.random() * Math.PI,
      rotZ: Math.random() * Math.PI,
      rotSpd: 0.75 + Math.random() * 1.5,
      scale: 0.1 + Math.random() * 0.11,
      color: new THREE.Color(palette[i % palette.length]),
    }));
  }, [count]);

  // Upload static instance colors ONCE on mount instead of every single animation frame!
  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh || petals.length === 0) return;
    for (let i = 0; i < petals.length; i++) {
      mesh.setColorAt(i, petals[i].color);
    }
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [petals]);

  useFrame((state, rawDelta) => {
    if (reducedMotion || document.hidden) return;
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.getElapsedTime();

    const mesh = meshRef.current;
    if (mesh && petals.length > 0) {
      for (let i = 0; i < petals.length; i++) {
        const p = petals[i];
        p.y -= p.speedY * dt;
        p.x += Math.sin(t * 0.8 + p.driftPhase) * p.driftAmp * dt;
        p.z += Math.cos(t * 0.65 + p.driftPhase) * p.driftAmp * 0.55 * dt;
        p.rotX += p.rotSpd * dt;
        p.rotY += p.rotSpd * 0.7 * dt;
        if (p.y < 0.25) {
          p.y = 13 + Math.random() * 4;
          p.x = (Math.random() - 0.5) * 84;
          p.z = (Math.random() - 0.5) * 84 - 6;
        }
        _dummy.position.set(p.x, p.y, p.z);
        _dummy.rotation.set(p.rotX, p.rotY, p.rotZ);
        _dummy.scale.set(p.scale * 1.4, p.scale * 0.18, p.scale * 0.85);
        _dummy.updateMatrix();
        mesh.setMatrixAt(i, _dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    }

    rippleRefs.current.forEach((m, i) => {
      if (!m) return;
      const phase = (t * 0.4 + i * 0.37) % 1;
      const s = 0.35 + phase * 3.0;
      m.scale.set(s, s, 1);
      const mat = m.material as THREE.MeshBasicMaterial;
      mat.opacity = (1 - phase) * (timeOfDay === 'night' ? 0.3 : 0.4);
    });
  });

  const rippleColor =
    timeOfDay === 'day' ? '#E4F4FF' : timeOfDay === 'night' ? '#8EB4FF' : '#FFD4BA';

  return (
    <group>
      {count > 0 && (
        <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshBasicMaterial side={THREE.DoubleSide} transparent opacity={0.86} />
        </instancedMesh>
      )}

      {RIPPLE_COORDS.map((pos, i) => (
        <mesh
          key={i}
          ref={(el) => {
            rippleRefs.current[i] = el;
          }}
          position={pos}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <ringGeometry args={[0.88, 1.0, 24]} />
          <meshBasicMaterial
            color={rippleColor}
            transparent
            opacity={0.32}
            depthWrite={false}
            polygonOffset
            polygonOffsetFactor={-3}
          />
        </mesh>
      ))}
    </group>
  );
}
