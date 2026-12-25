'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { INTERACTIVE_PADS } from '@/lib/worldLayout';
import { useSceneStore } from '@/store/useSceneStore';
import { sound } from '@/lib/sound';
import { worldRuntime } from './WorldState';

export default function WorldZones() {
  const activePadId = useSceneStore((s) => s.activePad?.id ?? null);
  const openPad = useSceneStore((s) => s.openPad);
  const padRingRefs = useRef<(THREE.Mesh | null)[]>([]);
  const beaconRefs = useRef<(THREE.Mesh | null)[]>([]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    padRingRefs.current.forEach((r, idx) => {
      if (!r) return;
      const pad = INTERACTIVE_PADS[idx];
      const active = pad && pad.id === activePadId;
      const s = active ? 1.08 + Math.sin(t * 7) * 0.04 : 1 + Math.sin(t * 2.2 + idx) * 0.025;
      r.scale.set(s, s, 1);
    });
    beaconRefs.current.forEach((b, idx) => {
      if (!b) return;
      b.visible = activePadId !== INTERACTIVE_PADS[idx].id;
      b.position.y = 1.55 + Math.sin(t * 2.4 + idx) * 0.35;
      b.rotation.y = t * 1.4 + idx;
    });
  });

  return (
    <group>
      {INTERACTIVE_PADS.map((pad, idx) => {
        const isActive = pad.id === activePadId;
        const y = 0.022;
        return (
          <group
            key={pad.id}
            position={[pad.position[0], y, pad.position[1]]}
            onClick={(e) => {
              if (e.delta > 6) return;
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
            {/* Subtle pulsing pavilion ground ring */}
            <mesh
              ref={(el) => {
                padRingRefs.current[idx] = el;
              }}
              rotation={[-Math.PI / 2, 0, 0]}
            >
              <ringGeometry args={[1.2, 1.245, 48]} />
              <meshBasicMaterial
                color={pad.color}
                transparent
                opacity={isActive ? 0.92 : 0.45}
                depthWrite={false}
                polygonOffset
                polygonOffsetFactor={-4}
              />
            </mesh>
            {/* Floating subtle diamond beacon marking each interactive zone */}
            <mesh
              ref={(el) => {
                beaconRefs.current[idx] = el;
              }}
              position={[0, 1.55, 0]}
            >
              <octahedronGeometry args={[0.18, 0]} />
              <meshBasicMaterial color={pad.color} transparent opacity={isActive ? 0.95 : 0.65} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}
