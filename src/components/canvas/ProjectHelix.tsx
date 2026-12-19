'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { PROJECTS } from '@/data/renderx';
import { useSceneStore } from '@/store/useSceneStore';

export default function ProjectHelix() {
  const helixRef = useRef<THREE.Group>(null);
  const frameRefs = useRef<(THREE.Group | null)[]>([]);
  const visualMode = useSceneStore((s) => s.visualMode);
  const isWireframe = visualMode === 'wireframe';

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const { scrollProgress, activeProjectId, mouse } = useSceneStore.getState();

    // Active during Section 04 (Selected Works: scroll 0.58 -> 0.88)
    const enter = THREE.MathUtils.smoothstep(scrollProgress, 0.56, 0.67);
    const exit = 1 - THREE.MathUtils.smoothstep(scrollProgress, 0.82, 0.91);
    const visibility = enter * exit;

    if (helixRef.current) {
      helixRef.current.visible = visibility > 0.01;
      helixRef.current.rotation.y = THREE.MathUtils.lerp(
        helixRef.current.rotation.y,
        (scrollProgress - 0.68) * Math.PI * 2.4 + mouse.x * 0.35,
        0.06
      );
      helixRef.current.position.z = THREE.MathUtils.lerp(
        helixRef.current.position.z,
        THREE.MathUtils.lerp(-5.5, -1.2, visibility),
        0.08
      );
    }

    frameRefs.current.forEach((grp, idx) => {
      if (!grp) return;
      const project = PROJECTS[idx];
      const isActive = activeProjectId === project.id;
      const targetScale = visibility * (isActive ? 1.24 : 0.92);
      grp.scale.setScalar(THREE.MathUtils.lerp(grp.scale.x, targetScale, 0.1));
      grp.position.y = Math.sin(t * 1.1 + idx * 1.5) * 0.2 + (idx - 1.5) * 0.55;
      grp.rotation.z = Math.sin(t * 0.6 + idx) * 0.06 + delta * 0;
    });
  });

  return (
    <group ref={helixRef} visible={false}>
      {PROJECTS.map((project, idx) => {
        const angle = (idx / PROJECTS.length) * Math.PI * 2;
        const radius = 3.25;
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;

        return (
          <group
            key={project.id}
            ref={(el) => {
              frameRefs.current[idx] = el;
            }}
            position={[x, 0, z]}
            rotation={[0, -angle + Math.PI / 2, 0]}
          >
            {/* Outer Cinema Frame */}
            <RoundedBox args={[2.1, 1.28, 0.08]} radius={0.08} smoothness={4}>
              <meshStandardMaterial
                color="#0B0C18"
                emissive={project.accent}
                emissiveIntensity={visualMode === 'neon' ? 1.5 : 0.42}
                metalness={0.8}
                roughness={0.2}
                wireframe={isWireframe}
              />
            </RoundedBox>
            {/* Glowing Accent Bezel */}
            <mesh position={[0, 0, 0.05]}>
              <planeGeometry args={[1.92, 1.1]} />
              <meshStandardMaterial
                color={project.accent}
                emissive={project.secondaryAccent}
                emissiveIntensity={visualMode === 'neon' ? 2.1 : 0.85}
                transparent
                opacity={0.38}
                wireframe={isWireframe}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}
