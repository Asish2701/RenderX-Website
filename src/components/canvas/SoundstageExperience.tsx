'use client';

import { Environment, Lightformer, Sparkles } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import { CORRIDOR_HALF_L, CORRIDOR_HALF_W } from '@/lib/worldLayout';
import { useSceneStore } from '@/store/useSceneStore';
import { sound } from '@/lib/sound';
import { setWaypointTarget } from './WorldState';
import ArchitectureHall from './ArchitectureHall';
import CinemaDrone from './CinemaDrone';
import DynamicProps from './DynamicProps';
import Collectibles from './Collectibles';
import WorldZones from './WorldZones';

export default function SoundstageExperience({ isMobile = false }: { isMobile?: boolean }) {
  const visualMode = useSceneStore((s) => s.visualMode);

  // Soft sunlit warm-charcoal mist down the corridor matching all 4 reference angles!
  const fogColor =
    visualMode === 'neon' ? '#080507' : visualMode === 'wireframe' ? '#16171E' : '#353033';

  return (
    <>
      <color attach="background" args={[fogColor]} />
      <fog attach="fog" args={[fogColor, 32, 108]} />

      {/* Daylight Skylight + Crimson Wall Wash Studio Reflections */}
      <Environment resolution={256} frames={1} environmentIntensity={0.95}>
        <Lightformer
          form="rect"
          intensity={3.6}
          color="#FFF7E8"
          scale={[8, 72, 1]}
          position={[0, 12, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={2.6}
          color="#E11D2E"
          scale={[72, 2.5, 1]}
          position={[-9, 3.2, 0]}
          rotation={[0, Math.PI / 2, 0]}
        />
        <Lightformer
          form="rect"
          intensity={2.6}
          color="#E11D2E"
          scale={[72, 2.5, 1]}
          position={[9, 3.2, 0]}
          rotation={[0, -Math.PI / 2, 0]}
        />
        <Lightformer
          form="rect"
          intensity={2.0}
          color="#E5E1DD"
          scale={[18, 8, 1]}
          position={[0, 5, -44]}
        />
      </Environment>

      {/* Bright Overhead Daylight Fill + Warm Angled Sun Directional Light */}
      <ambientLight intensity={visualMode === 'neon' ? 0.22 : isMobile ? 0.72 : 0.62} color="#F2ECE4" />
      <directionalLight
        position={[14, 22, 12]}
        intensity={visualMode === 'neon' ? 1.1 : 2.35}
        color="#FFF5E0"
        castShadow={!isMobile}
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-18}
        shadow-camera-right={18}
        shadow-camera-top={52}
        shadow-camera-bottom={-52}
        shadow-camera-near={2}
        shadow-camera-far={96}
        shadow-bias={-0.0005}
        shadow-normalBias={0.04}
      />

      {/* Crimson Cove Bounce Lights running down the corridor bays */}
      {[30, 10, -10, -30].map((bz) => (
        <group key={bz}>
          <pointLight position={[-6.8, 3.4, bz]} intensity={14} distance={18} color="#E11D2E" />
          <pointLight position={[6.8, 3.4, bz]} intensity={14} distance={18} color="#E11D2E" />
          <pointLight position={[0, 7.6, bz]} intensity={18} distance={22} color="#FFF4DC" />
        </group>
      ))}

      {/* Subtle floating sunlit dust motes inside the skylight beams */}
      <Sparkles
        count={120}
        scale={[14, 7.5, 86]}
        position={[0, 4.2, 0]}
        size={1.6}
        speed={0.18}
        opacity={0.35}
        color="#FFF4DC"
      />
      <Sparkles
        count={60}
        scale={[15, 6.0, 82]}
        position={[0, 3.0, 0]}
        size={1.8}
        speed={0.22}
        opacity={0.3}
        color="#E11D2E"
      />

      {/* Invisible click-to-fly ground plane (clear of floor at y=0.04) */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.04, 0]}
        onClick={(e) => {
          if (e.delta > 6) return;
          e.stopPropagation();
          const store = useSceneStore.getState();
          if (store.viewMode === 'portfolio' || store.cameraMode === 'free') return;
          sound.unlock();
          if (!store.hasEntered) store.setHasEntered(true);
          const x = Math.max(-CORRIDOR_HALF_W + 1.8, Math.min(CORRIDOR_HALF_W - 1.8, e.point.x));
          const z = Math.max(-CORRIDOR_HALF_L + 2.2, Math.min(CORRIDOR_HALF_L - 2.2, e.point.z));
          setWaypointTarget(x, z);
        }}
      >
        <planeGeometry args={[CORRIDOR_HALF_W * 2, CORRIDOR_HALF_L * 2]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      <ArchitectureHall isMobile={isMobile} />
      <WorldZones />
      <DynamicProps />
      <Collectibles />
      <CinemaDrone />

      {/* Skip multisampled EffectComposer on mobile to prevent iOS/Android framebuffer flicker */}
      {!isMobile && (
        <EffectComposer multisampling={0}>
          <Bloom
            mipmapBlur
            luminanceThreshold={0.9}
            intensity={visualMode === 'neon' ? 1.05 : 0.45}
            radius={0.72}
          />
          <Vignette eskil={false} offset={0.28} darkness={0.56} />
        </EffectComposer>
      )}
    </>
  );
}
