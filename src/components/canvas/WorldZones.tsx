'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  BOOST_STRIPS,
  INTERACTIVE_PADS,
  PROJECT_SCREENS,
  SERVICE_STATIONS,
} from '@/lib/worldLayout';
import {
  createProjectBillboardTexture,
  createSignTexture,
} from '@/lib/textures';
import { useSceneStore } from '@/store/useSceneStore';
import { sound } from '@/lib/sound';
import { worldRuntime } from './WorldState';

export default function WorldZones() {
  const visualMode = useSceneStore((s) => s.visualMode);
  const activePadId = useSceneStore((s) => s.activePad?.id ?? null);
  const openPad = useSceneStore((s) => s.openPad);

  const rigRefs = useRef<(THREE.Mesh | null)[]>([]);
  const portalOuterRef = useRef<THREE.Mesh>(null);
  const portalInnerRef = useRef<THREE.Mesh>(null);
  const padRingRefs = useRef<(THREE.Mesh | null)[]>([]);

  const projectTextures = useMemo(
    () => PROJECT_SCREENS.map(({ project }) => createProjectBillboardTexture(project)),
    []
  );

  const zoneSigns = useMemo(
    () => ({
      contact: createSignTexture('05 · LAUNCHPAD', 'Start a Project', 'Fly into the portal to connect', '#FFFFFF'),
    }),
    []
  );

  useEffect(() => {
    return () => {
      projectTextures.forEach((t) => t.dispose());
      zoneSigns.contact.dispose();
    };
  }, [projectTextures, zoneSigns]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.getElapsedTime();

    rigRefs.current.forEach((m, i) => {
      if (!m) return;
      m.rotation.y += dt * (0.55 + i * 0.14);
      m.rotation.x = Math.sin(t * 0.8 + i) * 0.25;
      m.position.y = 2.35 + Math.sin(t * 1.9 + i * 1.3) * 0.22;
    });

    if (portalOuterRef.current) portalOuterRef.current.rotation.z += dt * 0.45;
    if (portalInnerRef.current) portalInnerRef.current.rotation.z -= dt * 0.8;

    padRingRefs.current.forEach((r, idx) => {
      if (!r) return;
      const pad = INTERACTIVE_PADS[idx];
      const active = pad && pad.id === activePadId;
      const s = active ? 1.12 + Math.sin(t * 8) * 0.06 : 1 + Math.sin(t * 2.5 + idx) * 0.03;
      r.scale.set(s, s, 1);
    });
  });

  const isWire = visualMode === 'wireframe';
  const em = visualMode === 'neon' ? 2.4 : 1.45;

  return (
    <group>
      {/* Speed Boost Chevron Strips (y=0.085 + polygonOffset for crisp zero-flicker mobile depth) */}
      {BOOST_STRIPS.map((strip) => (
        <group
          key={strip.id}
          position={[strip.position[0], 0.085, strip.position[1]]}
          rotation={[0, strip.rotationY, 0]}
        >
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[2.6, 3.4]} />
            <meshBasicMaterial
              color={strip.color}
              transparent
              opacity={0.1}
              depthWrite={false}
              polygonOffset
              polygonOffsetFactor={-4}
            />
          </mesh>
          {[-0.9, 0, 0.9].map((zOff, idx) => (
            <mesh key={idx} position={[0, 0.04, zOff]} rotation={[-Math.PI / 2, 0, Math.PI / 2]}>
              <ringGeometry args={[0.46, 0.7, 3]} />
              <meshBasicMaterial
                color={strip.color}
                transparent
                opacity={0.85}
                depthWrite={false}
                polygonOffset
                polygonOffsetFactor={-5}
                toneMapped={false}
              />
            </mesh>
          ))}
        </group>
      ))}

      {/* Interactive Ground Pads (y=0.10 + polygonOffset) */}
      {INTERACTIVE_PADS.map((pad, idx) => {
        const isActive = pad.id === activePadId;
        return (
          <group
            key={pad.id}
            position={[pad.position[0], 0.1, pad.position[1]]}
            onClick={(e) => {
              e.stopPropagation();
              sound.unlock();
              useSceneStore.getState().setHasEntered(true);
              if (isActive) {
                openPad(pad);
              } else {
                worldRuntime.waypoint = new THREE.Vector2(pad.position[0], pad.position[1]);
                worldRuntime.waypointActiveTime = 0;
              }
            }}
          >
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[pad.radius - 0.15, 36]} />
              <meshBasicMaterial
                color={pad.color}
                transparent
                opacity={isActive ? 0.18 : 0.08}
                depthWrite={false}
                polygonOffset
                polygonOffsetFactor={-4}
              />
            </mesh>
            <mesh
              ref={(el) => {
                padRingRefs.current[idx] = el;
              }}
              rotation={[-Math.PI / 2, 0, 0]}
              position={[0, 0.025, 0]}
            >
              <ringGeometry args={[pad.radius - 0.14, pad.radius, 40]} />
              <meshBasicMaterial
                color={pad.color}
                transparent
                opacity={isActive ? 0.85 : 0.52}
                polygonOffset
                polygonOffsetFactor={-5}
              />
            </mesh>
          </group>
        );
      })}

      {/* 04 · CAPABILITIES — 4 Sculpted Gallery Pedestals in Bay 4 */}
      {SERVICE_STATIONS.map(({ service, serviceIndex, position }, i) => {
        const isActive = activePadId === `pad-service-${service.id}`;
        return (
          <group
            key={service.id}
            position={[position[0], 0, position[1]]}
            onClick={(e) => {
              e.stopPropagation();
              sound.unlock();
              useSceneStore.getState().setHasEntered(true);
              const pad = INTERACTIVE_PADS.find((p) => p.id === `pad-service-${service.id}`);
              if (pad) openPad(pad);
            }}
          >
            <mesh position={[0, 0.38, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.92, 1.15, 0.76, 16]} />
              <meshPhysicalMaterial
                color="#18181B"
                metalness={0.86}
                roughness={0.24}
                clearcoat={0.75}
                wireframe={isWire}
              />
            </mesh>
            <mesh
              ref={(el) => {
                rigRefs.current[i] = el;
              }}
              position={[0, 2.35, 0]}
              castShadow
            >
              {serviceIndex === 0 && <torusKnotGeometry args={[0.62, 0.19, 64, 14]} />}
              {serviceIndex === 1 && <octahedronGeometry args={[0.95, 0]} />}
              {serviceIndex === 2 && <dodecahedronGeometry args={[0.85, 0]} />}
              {serviceIndex === 3 && <torusGeometry args={[0.78, 0.22, 16, 36]} />}
              <meshPhysicalMaterial
                color={service.accent}
                emissive={service.accent === '#FFFFFF' ? '#7F1D1D' : service.accent}
                emissiveIntensity={isActive ? em * 1.4 : em * 0.5}
                metalness={0.86}
                roughness={0.16}
                clearcoat={1}
                wireframe={isWire}
              />
            </mesh>
          </group>
        );
      })}

      {/* 03 · SELECTED WORKS — Wall-Recessed Glass Project Displays (Left & Right Bays!) */}
      {PROJECT_SCREENS.map(({ project, position, rotationY }, idx) => {
        const isActive = activePadId === `pad-project-${project.id}`;
        return (
          <group
            key={project.id}
            position={position}
            rotation={[0, rotationY, 0]}
            onClick={(e) => {
              e.stopPropagation();
              sound.unlock();
              useSceneStore.getState().setHasEntered(true);
              const pad = INTERACTIVE_PADS.find((p) => p.id === `pad-project-${project.id}`);
              if (pad) openPad(pad);
            }}
          >
            {/* Dark recessed display frame bezel */}
            <mesh position={[0, 0, -0.1]}>
              <boxGeometry args={[9.45, 4.45, 0.18]} />
              <meshStandardMaterial
                color="#111114"
                emissive={isActive ? '#E11D2E' : '#7F1D1D'}
                emissiveIntensity={isActive ? em * 1.3 : em * 0.28}
                metalness={0.86}
                roughness={0.22}
                wireframe={isWire}
              />
            </mesh>
            {/* Crisp wall-mounted real-project display (clean 0.08 Z clearance) */}
            <mesh position={[0, 0, 0.08]}>
              <planeGeometry args={[9.1, 4.15]} />
              <meshBasicMaterial map={projectTextures[idx]} toneMapped={false} />
            </mesh>
          </group>
        );
      })}

      {/* 05 · LAUNCHPAD / CONTACT PORTAL framing the sunlit Glass Conservatory Atrium! */}
      <group
        position={[0, 0, -44.6]}
        onClick={(e) => {
          e.stopPropagation();
          sound.unlock();
          useSceneStore.getState().setHasEntered(true);
          const pad = INTERACTIVE_PADS.find((p) => p.id === 'pad-contact');
          if (pad) openPad(pad);
        }}
      >
        <mesh position={[0, 5.25, 0.2]}>
          <planeGeometry args={[4.4, 1.32]} />
          <meshBasicMaterial map={zoneSigns.contact} transparent opacity={0.92} side={THREE.DoubleSide} />
        </mesh>
        <mesh ref={portalOuterRef} position={[0, 2.35, 0]}>
          <torusGeometry args={[2.35, 0.12, 16, 56]} />
          <meshStandardMaterial
            color="#E11D2E"
            emissive="#E11D2E"
            emissiveIntensity={em * 1.45}
            toneMapped={false}
            wireframe={isWire}
          />
        </mesh>
        <mesh ref={portalInnerRef} position={[0, 2.35, 0]}>
          <torusGeometry args={[1.92, 0.06, 14, 42]} />
          <meshStandardMaterial
            color="#FFFFFF"
            emissive="#E11D2E"
            emissiveIntensity={em * 0.9}
            wireframe={isWire}
          />
        </mesh>
      </group>
    </group>
  );
}
