'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, MeshTransmissionMaterial } from '@react-three/drei';
import * as THREE from 'three';
import { useSceneStore } from '@/store/useSceneStore';
import { energyFragmentShader, energyVertexShader } from './shaders/energyShader';

interface ShardData {
  basePos: THREE.Vector3;
  explodeDir: THREE.Vector3;
  rotSpeed: [number, number, number];
  scale: number;
}

export default function RenderXCore() {
  const groupRef = useRef<THREE.Group>(null);
  const coreMeshRef = useRef<THREE.Mesh>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const ring3Ref = useRef<THREE.Mesh>(null);
  const shardsGroupRef = useRef<THREE.Group>(null);

  const shaderUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uDistort: { value: 1.0 },
      uColorA: { value: new THREE.Color('#130F26') },
      uColorB: { value: new THREE.Color('#7C3AED') },
      uColorC: { value: new THREE.Color('#06B6D4') },
      uNeonBoost: { value: 0.7 },
    }),
    []
  );

  // 28 kinetic geometric shards that burst outward during Section 02 (Studio DNA)
  const shards = useMemo<ShardData[]>(() => {
    const list: ShardData[] = [];
    for (let i = 0; i < 28; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / 28);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const dir = new THREE.Vector3(
        Math.sin(phi) * Math.cos(theta),
        Math.sin(phi) * Math.sin(theta),
        Math.cos(phi)
      ).normalize();

      list.push({
        basePos: dir.clone().multiplyScalar(1.75),
        explodeDir: dir.clone().multiplyScalar(2.4 + (i % 4) * 0.75),
        rotSpeed: [
          0.3 + (i % 5) * 0.12,
          0.4 + (i % 3) * 0.15,
          0.25 + (i % 4) * 0.1,
        ],
        scale: 0.11 + (i % 4) * 0.045,
      });
    }
    return list;
  }, []);

  const targetAccent = useMemo(() => new THREE.Color(), []);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const { scrollProgress, mouse, accentColor, visualMode } = useSceneStore.getState();

    // Update shader uniforms smoothly
    shaderUniforms.uTime.value = t;
    targetAccent.set(accentColor);
    shaderUniforms.uColorB.value.lerp(targetAccent, 0.06);
    shaderUniforms.uNeonBoost.value = THREE.MathUtils.lerp(
      shaderUniforms.uNeonBoost.value,
      visualMode === 'neon' ? 1.85 : 0.75,
      0.08
    );

    // Explode factor peaks during Section 02 (scroll 0.18 -> 0.45) and reassembles at Section 05 (0.85 -> 1.0)
    const explodeIn = THREE.MathUtils.smoothstep(scrollProgress, 0.14, 0.34);
    const explodeOut = 1 - THREE.MathUtils.smoothstep(scrollProgress, 0.78, 0.96);
    const explodeFactor = explodeIn * explodeOut;

    // Fade core gently when diving into Work Helix (0.58 -> 0.84), then return as Launchpad portal
    const portalReturn = THREE.MathUtils.smoothstep(scrollProgress, 0.82, 0.96);
    const coreScale = THREE.MathUtils.lerp(1.15, 0.62, explodeFactor) + portalReturn * 0.45;

    shaderUniforms.uDistort.value = 0.85 + explodeFactor * 1.45 + portalReturn * 0.6;

    if (groupRef.current) {
      // Follow mouse parallax subtly + drift along scroll depth
      const targetX = mouse.x * 0.45 + Math.sin(scrollProgress * Math.PI * 2) * 0.8;
      const targetY = -mouse.y * 0.3 + (scrollProgress - 0.5) * -1.2;
      const targetZ = THREE.MathUtils.lerp(0, -4.5, THREE.MathUtils.smoothstep(scrollProgress, 0.45, 0.72))
        + portalReturn * 4.2;

      groupRef.current.position.x = THREE.MathUtils.lerp(groupRef.current.position.x, targetX, 0.05);
      groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, targetY, 0.05);
      groupRef.current.position.z = THREE.MathUtils.lerp(groupRef.current.position.z, targetZ, 0.05);

      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        t * 0.18 + scrollProgress * Math.PI * 3.5 + mouse.x * 0.4,
        0.06
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        mouse.y * 0.25 + scrollProgress * 0.8,
        0.06
      );
    }

    if (coreMeshRef.current) {
      coreMeshRef.current.scale.setScalar(
        THREE.MathUtils.lerp(coreMeshRef.current.scale.x, coreScale, 0.08)
      );
      coreMeshRef.current.rotation.z += delta * 0.25;
    }

    if (ring1Ref.current && ring2Ref.current && ring3Ref.current) {
      const ringSpread = 1 + explodeFactor * 0.48 + portalReturn * 0.35;
      ring1Ref.current.scale.setScalar(ringSpread);
      ring2Ref.current.scale.setScalar(ringSpread * 1.12);
      ring3Ref.current.scale.setScalar(ringSpread * 1.24);

      ring1Ref.current.rotation.x = t * 0.42 + scrollProgress * 4.0;
      ring1Ref.current.rotation.y = t * 0.28;
      ring2Ref.current.rotation.y = -t * 0.36 + scrollProgress * 5.2;
      ring2Ref.current.rotation.z = t * 0.22;
      ring3Ref.current.rotation.x = -t * 0.24;
      ring3Ref.current.rotation.z = -t * 0.34 - scrollProgress * 3.0;
    }

    if (shardsGroupRef.current) {
      shardsGroupRef.current.children.forEach((child, idx) => {
        const s = shards[idx];
        const target = s.basePos
          .clone()
          .addScaledVector(s.explodeDir, explodeFactor * 1.35)
          .addScaledVector(s.explodeDir, portalReturn * 0.35);

        child.position.lerp(target, 0.08);
        child.rotation.x += delta * s.rotSpeed[0] * (1 + explodeFactor * 1.5);
        child.rotation.y += delta * s.rotSpeed[1] * (1 + explodeFactor * 1.5);
        child.rotation.z += delta * s.rotSpeed[2];
      });
    }
  });

  const visualMode = useSceneStore((s) => s.visualMode);
  const isWireframe = visualMode === 'wireframe';

  return (
    <group ref={groupRef}>
      <Float speed={1.6} rotationIntensity={0.25} floatIntensity={0.45}>
        {/* Primary Liquid-Shader Core */}
        <mesh ref={coreMeshRef}>
          <icosahedronGeometry args={[1.18, 24]} />
          {isWireframe ? (
            <meshStandardMaterial
              color="#06B6D4"
              emissive="#7C3AED"
              emissiveIntensity={1.4}
              wireframe
            />
          ) : (
            <shaderMaterial
              vertexShader={energyVertexShader}
              fragmentShader={energyFragmentShader}
              uniforms={shaderUniforms}
            />
          )}
        </mesh>

        {/* Outer Refractive Glass Shell */}
        {!isWireframe && (
          <mesh scale={1.32}>
            <icosahedronGeometry args={[1.1, 2]} />
            <MeshTransmissionMaterial
              backside
              samples={4}
              resolution={256}
              thickness={0.45}
              roughness={0.12}
              anisotropy={0.3}
              chromaticAberration={0.08}
              ior={1.3}
              color="#c4b5fd"
              transparent
              opacity={0.38}
            />
          </mesh>
        )}

        {/* Three Orbital Cinema Rings */}
        <mesh ref={ring1Ref}>
          <torusGeometry args={[2.05, 0.022, 16, 120]} />
          <meshStandardMaterial
            color="#A78BFA"
            emissive="#7C3AED"
            emissiveIntensity={visualMode === 'neon' ? 2.6 : 1.35}
            metalness={0.85}
            roughness={0.15}
            wireframe={isWireframe}
          />
        </mesh>

        <mesh ref={ring2Ref}>
          <torusGeometry args={[2.35, 0.016, 16, 120]} />
          <meshStandardMaterial
            color="#22D3EE"
            emissive="#06B6D4"
            emissiveIntensity={visualMode === 'neon' ? 2.8 : 1.4}
            metalness={0.9}
            roughness={0.1}
            wireframe={isWireframe}
          />
        </mesh>

        <mesh ref={ring3Ref}>
          <torusGeometry args={[2.68, 0.012, 16, 120]} />
          <meshStandardMaterial
            color="#FDE68A"
            emissive="#F59E0B"
            emissiveIntensity={visualMode === 'neon' ? 2.2 : 0.95}
            metalness={0.9}
            roughness={0.2}
            wireframe={isWireframe}
          />
        </mesh>
      </Float>

      {/* Deconstructing Kinetic Shards */}
      <group ref={shardsGroupRef}>
        {shards.map((s, idx) => (
          <mesh key={idx} position={s.basePos} scale={s.scale}>
            {idx % 2 === 0 ? (
              <octahedronGeometry args={[1, 0]} />
            ) : (
              <tetrahedronGeometry args={[1, 0]} />
            )}
            <meshStandardMaterial
              color={idx % 3 === 0 ? '#06B6D4' : idx % 3 === 1 ? '#7C3AED' : '#E2E8F0'}
              emissive={idx % 3 === 0 ? '#06B6D4' : '#7C3AED'}
              emissiveIntensity={visualMode === 'neon' ? 1.8 : 0.65}
              metalness={0.85}
              roughness={0.18}
              wireframe={isWireframe}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}
