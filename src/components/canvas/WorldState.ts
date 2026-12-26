import { blocked, car, resetCar, overlapsCar } from '@/lib/garden';
import * as THREE from 'three';

// Mutable runtime state shared between 3D components inside useFrame (zero React re-renders!)
export const worldRuntime = {
  dronePos: new THREE.Vector3(0, 1.25, 35.5),
  droneVel: new THREE.Vector3(0, 0, 0),
  droneYaw: 0, // 0 faces -Z
  droneSpeed: 0,
  isBoosting: false,
  boostTimer: 0,

  // Click-to-fly waypoint target
  waypoint: null as THREE.Vector2 | null,
  waypointActiveTime: 0,

  // Teleport target (from top navbar buttons)
  teleportTarget: null as { x: number; z: number; yaw?: number } | null,

  // Camera shake intensity (decays every frame)
  shake: 0,

  // Expanding camera-flash shockwave pulse ring
  pulse: {
    active: false,
    origin: new THREE.Vector3(),
    radius: 0,
    maxRadius: 9.5,
    age: 0,
  },

  // Keyboard & touch virtual joystick state
  keys: {
    forward: false,
    backward: false,
    left: false,
    right: false,
    up: false,
    down: false,
    boost: false,
  },
  touchInput: {
    x: 0, // -1..1
    y: 0, // -1..1 (positive = forward)
    boost: false,
  },

  // Queue a camera-flash pulse, instant respawn, or camera snap from UI
  requestPulse: false,
  requestCar: false,
  brake: false,
  requestRespawn: false,
  snapCamera: false,

  // Walkable rx.glb terrain/plaza/path meshes for smooth height sampling
  groundMeshes: [] as THREE.Object3D[],

  // Solid obstacle meshes + precomputed world bounding spheres for ultra-fast collision culling!
  obstacleMeshes: [] as THREE.Object3D[],
  obstacleBounds: [] as Array<{ obj: THREE.Object3D; cx: number; cz: number; r: number }>,

  // Pending fireworks celebration burst center
  burstQueue: [] as Array<{ x: number; y: number; z: number; color: string; count: number }>,
};

export function triggerWorldPulse() {
  worldRuntime.requestPulse = true;
}

export function triggerRespawn() {
  resetCar();
  worldRuntime.requestCar = false;
  worldRuntime.requestRespawn = true;
  worldRuntime.waypoint = null;
  worldRuntime.teleportTarget = null;
}

export function setWaypointTarget(x: number, z: number) {
  if (car.driving) return;
  worldRuntime.waypoint = new THREE.Vector2(x, z);
  worldRuntime.waypointActiveTime = 0;
  worldRuntime.teleportTarget = null;
}

export function teleportDroneTo(x: number, z: number, lookAtX?: number, lookAtZ?: number, instant = true) {
  if (blocked(x, z, 0.47, 0, true)) return;
  if (overlapsCar(x, z)) resetCar();
  car.driving = false;
  car.speed = car.steer = 0;
  worldRuntime.requestCar = false;
  const yaw =
    lookAtX !== undefined && lookAtZ !== undefined
      ? Math.atan2(-(lookAtX - x), -(lookAtZ - z))
      : worldRuntime.droneYaw;
  if (instant) {
    worldRuntime.dronePos.set(x, 0, z);
    worldRuntime.droneVel.set(0, 0, 0);
    worldRuntime.droneYaw = yaw;
    worldRuntime.teleportTarget = null;
    worldRuntime.waypoint = null;
    worldRuntime.snapCamera = true;
    return;
  }
  worldRuntime.teleportTarget = { x, z, yaw };
  worldRuntime.waypoint = null;
}

export function queueParticleBurst(x: number, y: number, z: number, color: string, count = 22) {
  worldRuntime.burstQueue.push({ x, y, z, color, count });
}
