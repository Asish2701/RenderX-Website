'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useSceneStore } from '@/store/useSceneStore';

export default function ParticleField({ count = 1800 }: { count?: number }) {
  const pointsRef = useRef<THREE.Points>(null);

  const { positions, colors } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const palette = [
      new THREE.Color('#7C3AED'),
      new THREE.Color('#06B6D4'),
      new THREE.Color('#F59E0B'),
      new THREE.Color('#E2E8F0'),
    ];

    for (let i = 0; i < count; i++) {
      // Deterministic pseudo-random distribution for consistent SSR/hydration
      const r1 = Math.sin(i * 12.9898) * 43758.5453;
      const r2 = Math.sin(i * 78.233) * 43758.5453;
      const r3 = Math.sin(i * 39.425) * 43758.5453;
      const f1 = r1 - Math.floor(r1);
      const f2 = r2 - Math.floor(r2);
      const f3 = r3 - Math.floor(r3);

      const radius = 5.5 + f1 * 18;
      const theta = f2 * Math.PI * 2;
      const y = (f3 - 0.5) * 20;

      pos[i * 3] = Math.cos(theta) * radius;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = Math.sin(theta) * radius - 4;

      const c = palette[i % palette.length];
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }
    return { positions: pos, colors: col };
  }, [count]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const { scrollProgress, mouse } = useSceneStore.getState();

    if (pointsRef.current) {
      pointsRef.current.rotation.y = t * 0.035 + scrollProgress * 1.6 + mouse.x * 0.12;
      pointsRef.current.rotation.x = Math.sin(t * 0.08) * 0.08 - mouse.y * 0.08;
      pointsRef.current.position.z = scrollProgress * 6.5;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
        <bufferAttribute
          attach="attributes-color"
          args={[colors, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.055}
        vertexColors
        transparent
        opacity={0.78}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
