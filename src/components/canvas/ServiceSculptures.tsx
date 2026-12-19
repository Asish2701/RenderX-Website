'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import * as THREE from 'three';
import { useSceneStore } from '@/store/useSceneStore';
import { SERVICES } from '@/data/renderx';

export default function ServiceSculptures() {
  const groupRef = useRef<THREE.Group>(null);
  const meshRefs = useRef<(THREE.Mesh | null)[]>([]);
  const visualMode = useSceneStore((s) => s.visualMode);
  const isWireframe = visualMode === 'wireframe';

  const positions: [number, number, number][] = [
    [-3.1, 0.85, -1.5],
    [3.1, 0.65, -1.8],
    [-2.75, -1.05, -2.4],
    [2.85, -0.95, -2.1],
  ];

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const { scrollProgress, hoveredService } = useSceneStore.getState();

    // Visible during Section 03 (Capabilities: scroll 0.36 -> 0.66)
    const enter = THREE.MathUtils.smoothstep(scrollProgress, 0.33, 0.44);
    const exit = 1 - THREE.MathUtils.smoothstep(scrollProgress, 0.59, 0.69);
    const visibility = enter * exit;

    if (groupRef.current) {
      groupRef.current.visible = visibility > 0.01;
      groupRef.current.position.y = THREE.MathUtils.lerp(
        groupRef.current.position.y,
        (0.5 - scrollProgress) * 5.0,
        0.08
      );
    }

    meshRefs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      const isHovered = hoveredService === idx;
      const targetScale = visibility * (isHovered ? 1.38 : 0.88);
      mesh.scale.setScalar(THREE.MathUtils.lerp(mesh.scale.x, targetScale, 0.1));
      mesh.rotation.x += delta * (isHovered ? 1.4 : 0.45);
      mesh.rotation.y += delta * (isHovered ? 1.8 : 0.6);
      mesh.position.y = positions[idx][1] + Math.sin(t * 1.4 + idx) * 0.18;
    });
  });

  return (
    <group ref={groupRef} visible={false}>
      {SERVICES.map((service, idx) => (
        <Float key={service.id} speed={2} rotationIntensity={0.4} floatIntensity={0.5}>
          <mesh
            ref={(el) => {
              meshRefs.current[idx] = el;
            }}
            position={positions[idx]}
          >
            {idx === 0 && <torusKnotGeometry args={[0.52, 0.16, 96, 16]} />}
            {idx === 1 && <octahedronGeometry args={[0.72, 0]} />}
            {idx === 2 && <dodecahedronGeometry args={[0.68, 0]} />}
            {idx === 3 && <torusGeometry args={[0.58, 0.2, 24, 64]} />}
            <meshStandardMaterial
              color={service.accent}
              emissive={service.accent}
              emissiveIntensity={visualMode === 'neon' ? 2.2 : 0.9}
              metalness={0.82}
              roughness={0.18}
              wireframe={isWireframe}
            />
          </mesh>
        </Float>
      ))}
    </group>
  );
}
