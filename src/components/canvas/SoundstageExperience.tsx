'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, Sky, Sparkles, Stars } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette, ToneMapping, FXAA } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import * as THREE from 'three';
import { WORLD_HALF_SIZE } from '@/lib/worldLayout';
import { useSceneStore } from '@/store/useSceneStore';
import { sound } from '@/lib/sound';
import { setWaypointTarget } from './WorldState';
import SanctuaryExpansion from './SanctuaryExpansion';
import SanctuaryProps from './SanctuaryProps';
import SanctuaryExtras from './SanctuaryExtras';
import Kyoto from './Kyoto';
import Groves from './Groves';
import Ponds from './Ponds';
import CinemaDrone from './CinemaDrone';
import Collectibles from './Collectibles';
import WorldZones from './WorldZones';

export default function SoundstageExperience({
  isMobile = false,
  reducedMotion = false,
}: {
  isMobile?: boolean;
  reducedMotion?: boolean;
}) {
  const { gl } = useThree();
  const sun = useRef<THREE.DirectionalLight>(null);
  // Re-centre cached shadows when walking between districts.
  useFrame(({ camera }) => {
    const key = sun.current;
    if (!key || isMobile) return;
    const p = key.target.position;
    if (Math.hypot(p.x - camera.position.x, p.z - camera.position.z) < 21 && !gl.shadowMap.needsUpdate)
      return;
    key.position.x = camera.position.x + (isDay ? 44 : isNight ? 34 : -40);
    key.position.z = camera.position.z + (isDay ? 28 : -26);
    p.set(camera.position.x, 0, camera.position.z);
    key.target.updateMatrixWorld();
    gl.shadowMap.needsUpdate = true;
  });
  const visualMode = useSceneStore((s) => s.visualMode);
  const timeOfDay = useSceneStore((s) => s.timeOfDay);

  const isDay = timeOfDay === 'day';
  const isNight = timeOfDay === 'night';

  useEffect(() => {
    gl.toneMappingExposure = isDay ? 1.05 : isNight ? 1.28 : 1.16;
  }, [gl, isDay, isNight]);

  // Reuse the static garden shadow map. The player has a separate contact shadow.
  useEffect(() => {
    if (isMobile) return;
    gl.shadowMap.autoUpdate = false;
    gl.shadowMap.needsUpdate = true;
    return () => {
      gl.shadowMap.autoUpdate = true;
    };
  }, [gl, isMobile, timeOfDay]);

  // Smooth radial gradient texture for a natural soft moon halo (no hard sphere edge)
  const moonGlowTex = useMemo(() => {
    if (typeof document === 'undefined') return null;
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    if (ctx) {
      const g = ctx.createRadialGradient(64, 64, 8, 64, 64, 64);
      g.addColorStop(0, 'rgba(220, 234, 255, 0.52)');
      g.addColorStop(0.28, 'rgba(130, 165, 235, 0.24)');
      g.addColorStop(0.62, 'rgba(72, 102, 185, 0.06)');
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 128, 128);
    }
    return new THREE.CanvasTexture(c);
  }, []);

  useEffect(() => {
    return () => {
      moonGlowTex?.dispose();
    };
  }, [moonGlowTex]);

  return (
    <>
      {/* Layer distant scenery into the sky while retaining the nearby paths */}
      {isDay ? (
        <fog attach="fog" args={['#C3DEEE', 22, 156]} />
      ) : isNight ? (
        <fog attach="fog" args={['#15172F', 20, 132]} />
      ) : (
        <fog attach="fog" args={['#D79A83', 26, 162]} />
      )}

      {/* Sky & IBL Environment */}
      {isDay && (
        <>
          <color attach="background" args={['#8FB9E6']} />
          <Sky
            distance={360}
            sunPosition={[48, 62, 26]}
            turbidity={3.0}
            rayleigh={1.1}
            mieCoefficient={0.004}
            mieDirectionalG={0.78}
          />
          {/* Clean Daylight Reflection Dome */}
          <Environment resolution={128} frames={1} environmentIntensity={isMobile ? 0.5 : 0.58}>
            <Lightformer
              form="ring"
              intensity={2.2}
              color="#FFFFFF"
              position={[24, 30, 14]}
              scale={18}
              target={[0, 0, 0]}
            />
            <Lightformer
              form="rect"
              intensity={1.6}
              color="#A5CCF5"
              position={[0, 20, 0]}
              rotation={[Math.PI / 2, 0, 0]}
              scale={[80, 80, 1]}
            />
            <Lightformer
              form="rect"
              intensity={0.55}
              color="#4B5F40"
              position={[0, -12, 0]}
              rotation={[-Math.PI / 2, 0, 0]}
              scale={[80, 80, 1]}
            />
          </Environment>
        </>
      )}

      {isNight && (
        <>
          <color attach="background" args={['#050812']} />
          <Stars
            radius={175}
            depth={65}
            count={isMobile ? 1200 : 2800}
            factor={3.6}
            saturation={0.18}
            fade
            speed={0.4}
          />
          {/* Pale Full Moon & smooth radial atmospheric glow */}
          <group position={[62, 68, -140]}>
            <mesh>
              <sphereGeometry args={[4.8, 24, 24]} />
              <meshBasicMaterial color="#ECF2FF" toneMapped={false} />
            </mesh>
            {moonGlowTex && (
              <sprite scale={[42, 42, 1]}>
                <spriteMaterial
                  map={moonGlowTex}
                  transparent
                  depthWrite={false}
                  blending={THREE.AdditiveBlending}
                />
              </sprite>
            )}
          </group>
          {/* Cool Moonlit Reflection Dome */}
          <Environment resolution={128} frames={1} environmentIntensity={isMobile ? 0.34 : 0.4}>
            <Lightformer
              form="ring"
              intensity={1.4}
              color="#9DBBF2"
              position={[26, 28, -32]}
              scale={18}
              target={[0, 0, 0]}
            />
            <Lightformer
              form="rect"
              intensity={0.55}
              color="#1A2648"
              position={[0, 22, 0]}
              rotation={[Math.PI / 2, 0, 0]}
              scale={[80, 80, 1]}
            />
            <Lightformer
              form="rect"
              intensity={0.2}
              color="#0B0B10"
              position={[0, -12, 0]}
              rotation={[-Math.PI / 2, 0, 0]}
              scale={[80, 80, 1]}
            />
          </Environment>
        </>
      )}

      {!isDay && !isNight && (
        /* Golden Hour: exact 360° Dusk Sunset HDRI from your Blender RTX pack */
        <Environment
          files="/env/renderx_dusk_sunset.hdr"
          background
          backgroundBlurriness={0.035}
          backgroundIntensity={0.95}
          environmentIntensity={isMobile ? 0.52 : 0.55}
        />
      )}

      {/* Key, Hemisphere, Ambient & Rim Lighting with rich colored shadows (no dead black shadows!) */}
      {isDay ? (
        <>
          <hemisphereLight args={['#B8DAFF', '#445C36', isMobile ? 0.78 : 0.68]} />
          <ambientLight intensity={isMobile ? 0.3 : 0.24} color="#F2F7FF" />
          <directionalLight
            position={[44, 58, 28]}
            intensity={isMobile ? 1.85 : 2.15}
            color="#FFF5E2"
            ref={sun}
            castShadow={!isMobile}
            shadow-mapSize={[2048, 2048]}
            shadow-camera-left={-50}
            shadow-camera-right={50}
            shadow-camera-top={50}
            shadow-camera-bottom={-50}
            shadow-camera-near={2}
            shadow-camera-far={125}
            shadow-bias={-0.0005}
            shadow-normalBias={0.05}
          />
          <directionalLight position={[-32, 22, -30]} intensity={0.68} color="#B4D2F5" />
        </>
      ) : isNight ? (
        <>
          <hemisphereLight args={['#3A5290', '#181428', isMobile ? 0.56 : 0.46]} />
          <ambientLight intensity={isMobile ? 0.2 : 0.14} color="#8BA6DC" />
          <directionalLight
            position={[34, 42, -26]}
            intensity={isMobile ? 0.92 : 1.12}
            color="#B4CEFF"
            ref={sun}
            castShadow={!isMobile}
            shadow-mapSize={[2048, 2048]}
            shadow-camera-left={-50}
            shadow-camera-right={50}
            shadow-camera-top={50}
            shadow-camera-bottom={-50}
            shadow-camera-near={2}
            shadow-camera-far={120}
            shadow-bias={-0.0005}
            shadow-normalBias={0.05}
          />
          <directionalLight position={[-28, 14, 24]} intensity={0.5} color="#685E9E" />
        </>
      ) : (
        <>
          <hemisphereLight args={['#B8CEFF', '#744854', isMobile ? 1.42 : 1.32]} />
          <ambientLight intensity={isMobile ? 0.2 : 0.14} color="#E6C6C8" />
          <directionalLight
            position={[-40, 24, -26]}
            intensity={isMobile ? 2.65 : 3.15}
            color="#FFD19A"
            ref={sun}
            castShadow={!isMobile}
            shadow-mapSize={[2048, 2048]}
            shadow-camera-left={-50}
            shadow-camera-right={50}
            shadow-camera-top={50}
            shadow-camera-bottom={-50}
            shadow-camera-near={2}
            shadow-camera-far={115}
            shadow-bias={-0.0005}
            shadow-normalBias={0.05}
          />
          <directionalLight position={[28, 16, -42]} intensity={1.05} color="#A6CFFF" />
        </>
      )}

      {/* Atmospheric Motes / Petals / Fireflies (paused for prefers-reduced-motion) */}
      {!reducedMotion && (
        <Sparkles
          count={isMobile ? 40 : 85}
          scale={[78, 14, 78]}
          position={[0, 5, -10]}
          size={isMobile ? 1.8 : isNight ? 2.6 : 2.2}
          speed={0.2}
          opacity={isDay ? 0.22 : isNight ? 0.68 : 0.44}
          color={isDay ? '#FFF6E8' : isNight ? '#FFD27A' : '#FFB8A8'}
        />
      )}

      {/* Invisible click-to-walk plane */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.08, 0]}
        onClick={(e) => {
          if (e.delta > 6) return;
          e.stopPropagation();
          const store = useSceneStore.getState();
          if (store.viewMode === 'portfolio' || store.cameraMode === 'free') return;
          sound.unlock();
          if (!store.hasEntered) store.setHasEntered(true);
          const x = Math.max(-WORLD_HALF_SIZE + 3, Math.min(WORLD_HALF_SIZE - 3, e.point.x));
          const z = Math.max(-WORLD_HALF_SIZE + 3, Math.min(WORLD_HALF_SIZE - 3, e.point.z));
          setWaypointTarget(x, z);
        }}
      >
        <planeGeometry args={[WORLD_HALF_SIZE * 2, WORLD_HALF_SIZE * 2]} />
        <meshBasicMaterial visible={false} />
      </mesh>

      <Kyoto />
      <Groves mobile={isMobile} still={reducedMotion} />
      <Ponds mobile={isMobile} still={reducedMotion} />
      <SanctuaryExpansion isMobile={isMobile} />
      <SanctuaryExtras isMobile={isMobile} />
      <SanctuaryProps isMobile={isMobile} />
      <WorldZones />
      <Collectibles />
      <CinemaDrone reducedMotion={reducedMotion} />

      {!isMobile && !reducedMotion && (
        <EffectComposer multisampling={0}>
          <Bloom
            mipmapBlur
            luminanceThreshold={1.35}
            intensity={visualMode === 'neon' ? 1.0 : isDay ? 0.18 : isNight ? 0.55 : 0.28}
            radius={isNight ? 0.78 : 0.7}
          />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
          <FXAA />
          <Vignette eskil={false} offset={0.28} darkness={isDay ? 0.2 : isNight ? 0.38 : 0.25} />
        </EffectComposer>
      )}
    </>
  );
}
