'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { MeshReflectorMaterial, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import {
  createBrushedWallPBR,
  createFloatingHoloCardTexture,
  createHoloDisplayTexture,
  createLightBeamTexture,
  createObsidianTilePBR,
  createSunPatchTexture,
} from '@/lib/textures';
import { CORRIDOR_HALF_L, CORRIDOR_HALF_W } from '@/lib/worldLayout';
import { useSceneStore } from '@/store/useSceneStore';
import ExteriorWorld from './ExteriorWorld';

// Exact repeating chamfered curved-bulkhead rib positions matching the reference!
const ARCH_Z = [40, 20, 0, -20, -40];
// Bay centers between bulkhead arches
const BAY_Z = [30, 10, -10, -30];

export default function ArchitectureHall({ isMobile = false }: { isMobile?: boolean }) {
  const visualMode = useSceneStore((s) => s.visualMode);
  const holoRefs = useRef<(THREE.Mesh | null)[]>([]);
  const logoTex = useTexture('/brand/renderx-logo.png');

  const floorPBR = useMemo(() => createObsidianTilePBR(visualMode), [visualMode]);
  const wallPBR = useMemo(() => createBrushedWallPBR(), []);
  const beamTex = useMemo(() => createLightBeamTexture(), []);
  const sunPatchTex = useMemo(() => createSunPatchTexture(), []);
  const holoGlobe = useMemo(() => createHoloDisplayTexture('globe'), []);
  const holoWaves = useMemo(() => createHoloDisplayTexture('waves'), []);
  const holoNet = useMemo(() => createHoloDisplayTexture('network'), []);
  const cardTexA = useMemo(() => createFloatingHoloCardTexture('RX // 01'), []);
  const cardTexB = useMemo(() => createFloatingHoloCardTexture('TELEMETRY'), []);

  // Build exact extruded chamfered sci-fi archway bulkhead geometry!
  const archGeometry = useMemo(() => {
    const outerW = CORRIDOR_HALF_W + 1.2;
    const outerH = 11.2;
    const innerW = CORRIDOR_HALF_W - 1.35;
    const innerH = 7.45;
    const topChamfer = 1.9;
    const botChamfer = 0.72;

    const shape = new THREE.Shape();
    shape.moveTo(-outerW, 0);
    shape.lineTo(-outerW, outerH);
    shape.lineTo(outerW, outerH);
    shape.lineTo(outerW, 0);
    shape.closePath();

    // Inner chamfered octagonal portal cutout matching the reference bulkhead profile
    const hole = new THREE.Path();
    hole.moveTo(-innerW + botChamfer, 0);
    hole.lineTo(innerW - botChamfer, 0);
    hole.lineTo(innerW, botChamfer);
    hole.lineTo(innerW, innerH - topChamfer);
    hole.lineTo(innerW - topChamfer, innerH);
    hole.lineTo(-innerW + topChamfer, innerH);
    hole.lineTo(-innerW, innerH - topChamfer);
    hole.lineTo(-innerW, botChamfer);
    hole.closePath();
    shape.holes.push(hole);

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 1.55,
      bevelEnabled: true,
      bevelThickness: 0.14,
      bevelSize: 0.14,
      bevelSegments: 2,
    });
    geo.translate(0, 0, -0.775);
    return geo;
  }, []);

  useEffect(() => {
    return () => {
      floorPBR.map.dispose();
      floorPBR.roughnessMap.dispose();
      floorPBR.bumpMap.dispose();
    };
  }, [floorPBR]);

  useEffect(() => {
    return () => {
      wallPBR.map.dispose();
      wallPBR.bumpMap.dispose();
      beamTex.dispose();
      sunPatchTex.dispose();
      holoGlobe.dispose();
      holoWaves.dispose();
      holoNet.dispose();
      cardTexA.dispose();
      cardTexB.dispose();
      archGeometry.dispose();
    };
  }, [wallPBR, beamTex, sunPatchTex, holoGlobe, holoWaves, holoNet, cardTexA, cardTexB, archGeometry]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    holoRefs.current.forEach((m, idx) => {
      if (!m) return;
      m.position.y = 3.15 + Math.sin(t * 1.4 + idx * 1.2) * 0.12;
    });
  });

  const isWire = visualMode === 'wireframe';
  const em = visualMode === 'neon' ? 2.6 : 1.7;
  const W = CORRIDOR_HALF_W; // 8.4
  const L = CORRIDOR_HALF_L; // 48

  return (
    <group>
      {/* ================================================================= */}
      {/* 1. POLISHED DARK ARCHITECTURAL CONCRETE REFLECTIVE FLOOR          */}
      {/*    (Full planar reflector on desktop; rock-solid glossy PBR on    */}
      {/*     mobile so phones never flicker or drop reflection framebuffers)*/}
      {/* ================================================================= */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[W * 2 + 2, L * 2 + 4]} />
        {isMobile ? (
          <meshPhysicalMaterial
            map={floorPBR.map}
            roughnessMap={floorPBR.roughnessMap}
            bumpMap={floorPBR.bumpMap}
            bumpScale={0.025}
            roughness={0.34}
            metalness={0.58}
            clearcoat={0.72}
            clearcoatRoughness={0.22}
            envMapIntensity={1.35}
            color="#C8C4C2"
          />
        ) : (
          <MeshReflectorMaterial
            blur={[280, 100]}
            resolution={768}
            mixBlur={0.94}
            mixStrength={visualMode === 'neon' ? 2.2 : 1.55}
            mirror={visualMode === 'neon' ? 0.68 : 0.52}
            depthScale={0.5}
            minDepthThreshold={0.45}
            maxDepthThreshold={1.35}
            map={floorPBR.map}
            roughnessMap={floorPBR.roughnessMap}
            bumpMap={floorPBR.bumpMap}
            bumpScale={0.025}
            roughness={visualMode === 'neon' ? 0.42 : 0.56}
            metalness={0.5}
            color={visualMode === 'wireframe' ? '#707580' : '#B8B4B2'}
          />
        )}
      </mesh>

      {/* Warm Crisp Multi-Pane Sunlight Floor Patches (y=0.055 + polygonOffset: zero z-fighting!) */}
      {BAY_Z.map((bz) => (
        <mesh
          key={`sun-${bz}`}
          position={[-2.2, 0.055, bz]}
          rotation={[-Math.PI / 2, 0, Math.PI / 2]}
        >
          <planeGeometry args={[12.8, 5.2]} />
          <meshBasicMaterial
            map={sunPatchTex}
            color="#FFF4DA"
            transparent
            opacity={visualMode === 'neon' ? 0.08 : 0.24}
            depthWrite={false}
            polygonOffset
            polygonOffsetFactor={-2}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      ))}

      {/* ================================================================= */}
      {/* 2. BRUSHED GUNMETAL SIDE WALLS & DUAL CONTINUOUS CRIMSON LEDs     */}
      {/* ================================================================= */}
      {[-W, W].map((side) => {
        const isRight = side > 0;
        const innerX = isRight ? side - 0.18 : side + 0.18;
        return (
          <group key={side}>
            {/* Main vertical side wall */}
            <mesh position={[side, 3.65, 0]} receiveShadow>
              <boxGeometry args={[0.4, 7.3, L * 2]} />
              <meshStandardMaterial
                map={wallPBR.map}
                bumpMap={wallPBR.bumpMap}
                bumpScale={0.035}
                metalness={0.58}
                roughness={0.38}
                color="#413F46"
                wireframe={isWire}
              />
            </mesh>

            {/* Dark matte lower baseboard skirting */}
            <mesh position={[innerX, 0.28, 0]}>
              <boxGeometry args={[0.16, 0.56, L * 2]} />
              <meshStandardMaterial color="#101013" metalness={0.5} roughness={0.6} />
            </mesh>

            {/* CONTINUOUS BOTTOM SIGNAL CRIMSON LED COVE STRIP */}
            <mesh position={[innerX + (isRight ? -0.05 : 0.05), 0.62, 0]}>
              <boxGeometry args={[0.08, 0.09, L * 2]} />
              <meshStandardMaterial
                color="#E11D2E"
                emissive="#E11D2E"
                emissiveIntensity={em * 1.45}
                toneMapped={false}
              />
            </mesh>

            {/* Dark angled upper soffit cornice */}
            <mesh
              position={[innerX + (isRight ? -0.45 : 0.45), 6.25, 0]}
              rotation={[0, 0, isRight ? 0.52 : -0.52]}
            >
              <boxGeometry args={[0.4, 2.2, L * 2]} />
              <meshStandardMaterial
                map={wallPBR.map}
                metalness={0.66}
                roughness={0.38}
                color="#28272C"
              />
            </mesh>

            {/* CONTINUOUS TOP SIGNAL CRIMSON LED COVE STRIP */}
            <mesh position={[innerX + (isRight ? -0.08 : 0.08), 5.65, 0]}>
              <boxGeometry args={[0.09, 0.1, L * 2]} />
              <meshStandardMaterial
                color="#E11D2E"
                emissive="#E11D2E"
                emissiveIntensity={em * 1.5}
                toneMapped={false}
              />
            </mesh>

            {/* Subtle warm sunlit streaks on lower left wall (clear of wall face!) */}
            {!isRight &&
              BAY_Z.map((bz) => (
                <mesh
                  key={`wsun-${bz}`}
                  position={[innerX + 0.14, 5.2, bz + 2.5]}
                  rotation={[0, Math.PI / 2, 0]}
                >
                  <planeGeometry args={[4.4, 1.5]} />
                  <meshBasicMaterial
                    map={sunPatchTex}
                    color="#FFF4DA"
                    transparent
                    opacity={visualMode === 'neon' ? 0.06 : 0.2}
                    depthWrite={false}
                    polygonOffset
                    polygonOffsetFactor={-2}
                    blending={THREE.AdditiveBlending}
                  />
                </mesh>
              ))}
          </group>
        );
      })}

      {/* ================================================================= */}
      {/* 3. ANGLED BRIGHT DAYLIGHT SKYLIGHT CEILING + DIAGONAL GOD-RAYS    */}
      {/* ================================================================= */}
      {/* Left & Right sloped ceiling decks with skylight cutout framing */}
      {[-4.4, 4.4].map((cx) => {
        const isRight = cx > 0;
        return (
          <group key={cx}>
            {/* Bright glowing daylight skylight window glass pane */}
            <mesh
              position={[cx, 8.95, 0]}
              rotation={[Math.PI / 2, isRight ? 0.42 : -0.42, 0]}
            >
              <planeGeometry args={[4.6, L * 2]} />
              <meshBasicMaterial
                color={visualMode === 'neon' ? '#523034' : '#FAF6EE'}
                toneMapped={false}
              />
            </mesh>
            {/* Skylight structural steel mullions along length */}
            {Array.from({ length: 24 }).map((_, i) => {
              const mz = -46 + i * 4;
              return (
                <mesh
                  key={i}
                  position={[cx, 8.75, mz]}
                  rotation={[0, 0, isRight ? 0.42 : -0.42]}
                >
                  <boxGeometry args={[4.9, 0.28, 0.34]} />
                  <meshStandardMaterial color="#18181B" metalness={0.78} roughness={0.32} />
                </mesh>
              );
            })}
          </group>
        );
      })}

      {/* Central recessed skylight windows between side skylights (triple-row ceiling!) */}
      {BAY_Z.map((bz) => (
        <mesh
          key={`csky-${bz}`}
          position={[0, 9.42, bz]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <planeGeometry args={[3.4, 11.2]} />
          <meshBasicMaterial
            color={visualMode === 'neon' ? '#3B2024' : '#FAF6EE'}
            toneMapped={false}
          />
        </mesh>
      ))}
      {/* Central skylight structural cross-mullions */}
      {[-2.25, 2.25].map((sx) => (
        <mesh key={sx} position={[sx, 9.25, 0]}>
          <boxGeometry args={[0.38, 0.65, L * 2]} />
          <meshStandardMaterial color="#1D1C21" metalness={0.78} roughness={0.32} />
        </mesh>
      ))}
      {/* Overhead ribs framing the center ceiling bays */}
      {Array.from({ length: 18 }).map((_, i) => (
        <mesh key={`cr-${i}`} position={[0, 9.4, -44 + i * 5.2]}>
          <boxGeometry args={[4.8, 0.36, 0.42]} />
          <meshStandardMaterial color="#27262B" metalness={0.75} roughness={0.34} />
        </mesh>
      ))}

      {/* Volumetric Diagonal Sun-Shafts streaming down from Right Skylights! */}
      {BAY_Z.map((bz) => (
        <group key={`beam-${bz}`} position={[1.15, 4.7, bz]}>
          {[0, 0.4].map((ang) => (
            <mesh key={ang} rotation={[0, ang, -0.34]}>
              <planeGeometry args={[5.8, 10.6]} />
              <meshBasicMaterial
                map={beamTex}
                color="#FFF4DC"
                transparent
                opacity={visualMode === 'neon' ? 0.08 : 0.14}
                side={THREE.DoubleSide}
                depthWrite={false}
                blending={THREE.AdditiveBlending}
              />
            </mesh>
          ))}
        </group>
      ))}

      {/* ================================================================= */}
      {/* 4. REPEATING EXTRUDED CHAMFERED BULKHEAD ARCHWAYS                 */}
      {/* ================================================================= */}
      {ARCH_Z.map((az) => (
        <group key={az} position={[0, 0, az]}>
          <mesh geometry={archGeometry} castShadow receiveShadow>
            <meshStandardMaterial
              map={wallPBR.map}
              bumpMap={wallPBR.bumpMap}
              bumpScale={0.03}
              metalness={0.68}
              roughness={0.32}
              color="#434148"
              wireframe={isWire}
            />
          </mesh>

          {/* Vertical recessed Signal Crimson slits on lower inner faces of every arch! */}
          {[-W + 1.4, W - 1.4].map((sx) => (
            <group key={sx}>
              <mesh position={[sx, 2.2, 0.9]}>
                <boxGeometry args={[0.1, 2.8, 0.08]} />
                <meshStandardMaterial
                  color="#E11D2E"
                  emissive="#E11D2E"
                  emissiveIntensity={em * 1.5}
                  toneMapped={false}
                />
              </mesh>
              <mesh position={[sx, 2.2, -0.9]}>
                <boxGeometry args={[0.1, 2.8, 0.08]} />
                <meshStandardMaterial
                  color="#E11D2E"
                  emissive="#E11D2E"
                  emissiveIntensity={em * 1.5}
                  toneMapped={false}
                />
              </mesh>
            </group>
          ))}
        </group>
      ))}

      {/* ================================================================= */}
      {/* 5. RECESSED HOLOGRAPHIC DATA WALL DISPLAYS (Entry & Far Bays!)    */}
      {/*    (Mid bays 10 & -10 host the real interactive Project Displays) */}
      {/* ================================================================= */}
      {[30, -30].map((bz, idx) => (
        <group key={`holo-${bz}`}>
          {/* Left Wall Display (clean 0.18 clearance off wall face) */}
          <group position={[-W + 0.44, 3.1, bz]} rotation={[0, Math.PI / 2, 0]}>
            <mesh position={[0, 0, -0.09]}>
              <boxGeometry args={[12.4, 4.15, 0.16]} />
              <meshStandardMaterial color="#111114" metalness={0.85} roughness={0.22} />
            </mesh>
            <mesh position={[0, 0, 0.06]}>
              <planeGeometry args={[12.0, 3.85]} />
              <meshBasicMaterial
                map={idx === 0 ? holoGlobe : holoNet}
                toneMapped={false}
              />
            </mesh>
          </group>

          {/* Right Wall Display (clean 0.18 clearance off wall face) */}
          <group position={[W - 0.44, 3.1, bz]} rotation={[0, -Math.PI / 2, 0]}>
            <mesh position={[0, 0, -0.09]}>
              <boxGeometry args={[12.4, 4.15, 0.16]} />
              <meshStandardMaterial color="#111114" metalness={0.85} roughness={0.22} />
            </mesh>
            <mesh position={[0, 0, 0.06]}>
              <planeGeometry args={[12.0, 3.85]} />
              <meshBasicMaterial
                map={idx === 0 ? holoWaves : holoGlobe}
                toneMapped={false}
              />
            </mesh>
          </group>
        </group>
      ))}

      {/* Stacked Dual/Triple Floating Translucent Red Holographic Glass Clusters! */}
      {[
        { pos: [-5.85, 3.15, 22.4] as [number, number, number], rotY: 0.52, tex: cardTexA },
        { pos: [5.85, 3.15, 22.4] as [number, number, number], rotY: -0.52, tex: cardTexB },
        { pos: [-5.85, 3.15, 2.4] as [number, number, number], rotY: 0.52, tex: cardTexB },
        { pos: [5.85, 3.15, 2.4] as [number, number, number], rotY: -0.52, tex: cardTexA },
        { pos: [-5.85, 3.15, -17.6] as [number, number, number], rotY: 0.52, tex: cardTexA },
        { pos: [5.85, 3.15, -17.6] as [number, number, number], rotY: -0.52, tex: cardTexB },
      ].map((card, i) => (
        <group
          key={i}
          ref={(el) => {
            holoRefs.current[i] = el as unknown as THREE.Mesh | null;
          }}
          position={card.pos}
          rotation={[0, card.rotY, 0]}
        >
          {/* Main glowing translucent holographic pane */}
          <mesh>
            <planeGeometry args={[2.25, 1.65]} />
            <meshBasicMaterial
              map={card.tex}
              transparent
              opacity={0.78}
              side={THREE.DoubleSide}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
              toneMapped={false}
            />
          </mesh>
          {/* Secondary staggered floating micro-pane behind it */}
          <mesh position={[card.pos[0] > 0 ? -0.42 : 0.42, 0.24, -0.35]}>
            <planeGeometry args={[1.35, 0.98]} />
            <meshBasicMaterial
              map={i % 2 === 0 ? cardTexB : cardTexA}
              transparent
              opacity={0.48}
              side={THREE.DoubleSide}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
              toneMapped={false}
            />
          </mesh>
          {/* Soft crimson bloom halo core */}
          <mesh position={[0, 0, -0.18]}>
            <circleGeometry args={[1.2, 24]} />
            <meshBasicMaterial
              color="#E11D2E"
              transparent
              opacity={0.14}
              side={THREE.DoubleSide}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        </group>
      ))}

      {/* ================================================================= */}
      {/* 6. REAL 3D SUNLIT OUTDOOR WORLD OUTSIDE THE GLASS ATRIUM!         */}
      {/* ================================================================= */}
      <ExteriorWorld />
      {/* Warm sunlight flare spilling in through the glass atrium doors */}
      <mesh position={[0, 0.06, -L + 6.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[11.5, 12.4]} />
        <meshBasicMaterial
          map={sunPatchTex}
          color="#FFF6E5"
          transparent
          opacity={visualMode === 'neon' ? 0.04 : 0.09}
          depthWrite={false}
          polygonOffset
          polygonOffsetFactor={-3}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* South Entry End Wall with Official RenderX Visuals Illuminated Wordmark */}
      <group position={[0, 0, L]}>
        <mesh position={[0, 5.2, 0]} receiveShadow>
          <boxGeometry args={[W * 2 + 2, 11.4, 0.8]} />
          <meshStandardMaterial
            map={wallPBR.map}
            color="#2B2A2F"
            metalness={0.6}
            roughness={0.44}
          />
        </mesh>
        <mesh position={[0, 4.1, -0.45]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[8.8, 4.95]} />
          <meshBasicMaterial
            map={logoTex}
            transparent
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      </group>
    </group>
  );
}
