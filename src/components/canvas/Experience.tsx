'use client';

import { Environment, Sparkles } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import { useSceneStore } from '@/store/useSceneStore';
import CameraRig from './CameraRig';
import RenderXCore from './RenderXCore';
import ServiceSculptures from './ServiceSculptures';
import ProjectHelix from './ProjectHelix';
import ParticleField from './ParticleField';

export default function Experience() {
  const accentColor = useSceneStore((s) => s.accentColor);
  const visualMode = useSceneStore((s) => s.visualMode);

  return (
    <>
      <color attach="background" args={['#05050A']} />
      <fog attach="fog" args={['#05050A', 7, 24]} />

      {/* Cinematic Three-Point + Accent Lighting */}
      <ambientLight intensity={0.35} />
      <directionalLight position={[6, 8, 5]} intensity={1.8} color="#E0E7FF" />
      <pointLight position={[-5, 3, 4]} intensity={2.4} color={accentColor} distance={18} />
      <pointLight position={[5, -3, 3]} intensity={2.0} color="#06B6D4" distance={18} />
      <pointLight position={[0, 4, -4]} intensity={1.5} color="#F59E0B" distance={16} />

      <Environment preset="city" />

      {/* Scroll-Driven Camera Choreography */}
      <CameraRig />

      {/* 3D World Objects */}
      <RenderXCore />
      <ServiceSculptures />
      <ProjectHelix />
      <ParticleField count={1800} />

      <Sparkles
        count={90}
        scale={[14, 10, 14]}
        size={2.2}
        speed={0.4}
        opacity={0.55}
        color={accentColor}
      />

      {/* Post-Processing */}
      <EffectComposer multisampling={0}>
        <Bloom
          luminanceThreshold={0.35}
          mipmapBlur
          intensity={visualMode === 'neon' ? 1.45 : 0.72}
          radius={0.65}
        />
        <Vignette eskil={false} offset={0.18} darkness={0.78} />
      </EffectComposer>
    </>
  );
}
