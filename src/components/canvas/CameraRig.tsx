'use client';

import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useSceneStore } from '@/store/useSceneStore';

// Waypoints for each scroll milestone (0.0 -> 1.0)
const WAYPOINTS = [
  { pos: new THREE.Vector3(0, 0.15, 6.4), look: new THREE.Vector3(0, 0, 0) },       // 01 Hero
  { pos: new THREE.Vector3(-2.6, 1.25, 5.2), look: new THREE.Vector3(0.4, 0, 0) },  // 02 Studio DNA
  { pos: new THREE.Vector3(0.2, 0.3, 6.8), look: new THREE.Vector3(0, 0, -1.8) },   // 03 Capabilities
  { pos: new THREE.Vector3(2.4, -0.35, 4.9), look: new THREE.Vector3(0, 0, -1.6) }, // 04 Selected Works
  { pos: new THREE.Vector3(0, 0.1, 5.1), look: new THREE.Vector3(0, 0, 0) },        // 05 Launchpad
];

const tempPos = new THREE.Vector3();
const tempLook = new THREE.Vector3();

export default function CameraRig() {
  const { camera } = useThree();

  useFrame(() => {
    const { scrollProgress, mouse } = useSceneStore.getState();

    const scaled = THREE.MathUtils.clamp(scrollProgress, 0, 1) * (WAYPOINTS.length - 1);
    const index = Math.min(Math.floor(scaled), WAYPOINTS.length - 2);
    const localT = scaled - index;
    // Smooth cubic easing between waypoints
    const easedT = localT * localT * (3 - 2 * localT);

    const from = WAYPOINTS[index];
    const to = WAYPOINTS[index + 1];

    tempPos.lerpVectors(from.pos, to.pos, easedT);
    tempPos.x += mouse.x * 0.55;
    tempPos.y += -mouse.y * 0.35;

    tempLook.lerpVectors(from.look, to.look, easedT);

    camera.position.lerp(tempPos, 0.06);
    camera.lookAt(tempLook);
  });

  return null;
}
