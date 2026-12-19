'use client';

import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  BOOST_STRIPS,
  CORRIDOR_HALF_L,
  CORRIDOR_HALF_W,
  DRONE_BASE_Y,
  INTERACTIVE_PADS,
} from '@/lib/worldLayout';
import { useSceneStore } from '@/store/useSceneStore';
import { sound } from '@/lib/sound';
import { queueParticleBurst, worldRuntime } from './WorldState';

const _fwd = new THREE.Vector3();
const _right = new THREE.Vector3();
const _dir = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);
const _camGoal = new THREE.Vector3();
const _lookEuler = new THREE.Euler(0, 0, 0, 'YXZ');

// Wide sculptural ducted quadcopter rotor pod positions matching drone reference!
const DUCTS: Array<{ x: number; z: number; rimColor: string; outerArc: string }> = [
  { x: -1.12, z: -0.92, rimColor: '#FFFFFF', outerArc: '#E11D2E' }, // Front-Left
  { x: 1.12, z: -0.92, rimColor: '#FFFFFF', outerArc: '#E11D2E' },  // Front-Right
  { x: -1.12, z: 0.92, rimColor: '#E11D2E', outerArc: '#FFFFFF' },  // Rear-Left
  { x: 1.12, z: 0.92, rimColor: '#E11D2E', outerArc: '#FFFFFF' },   // Rear-Right
];

export default function CinemaDrone() {
  const { camera, gl } = useThree();
  const droneRef = useRef<THREE.Group>(null);
  const rotorRefs = useRef<(THREE.Group | null)[]>([]);
  const pulseRingRef = useRef<THREE.Mesh>(null);
  const waypointRef = useRef<THREE.Group>(null);
  const coreRingRef = useRef<THREE.Mesh>(null);
  const trailRef = useRef<THREE.Mesh>(null);

  const visualMode = useSceneStore((s) => s.visualMode);
  const gyroEnabled = useSceneStore((s) => s.gyroEnabled);
  const lastTelemetryRef = useRef(0);
  const boostCooldownRef = useRef(0);

  // Smooth Cursor-Driven & Gyroscope POV state
  const targetYawRef = useRef(0);
  const targetPitchRef = useRef(-0.22);
  const currentYawRef = useRef(0);
  const currentPitchRef = useRef(-0.22);
  const zoomDistRef = useRef(9.2);
  const pointerLockedRef = useRef(false);
  const freeCamPosRef = useRef(new THREE.Vector3(0, 3.3, 44.5));
  const lastModeRef = useRef<'follow' | 'free'>('follow');
  const gyroBaseRef = useRef<{ alpha: number; beta: number; gamma: number } | null>(null);
  const gyroMoveRef = useRef({ fwd: 0, right: 0 });

  useEffect(() => {
    worldRuntime.dronePos.set(0, DRONE_BASE_Y, 35.5);
    worldRuntime.droneYaw = 0;
  }, []);

  // Mobile Gyroscope (DeviceOrientation) POV Look + Tilt-to-Fly Movement (Android & iOS 13+!)
  useEffect(() => {
    if (!gyroEnabled || typeof window === 'undefined') {
      gyroBaseRef.current = null;
      gyroMoveRef.current.fwd = 0;
      gyroMoveRef.current.right = 0;
      return;
    }

    // Re-calibrate neutral holding pose every time Gyro is enabled
    const gyroMove = gyroMoveRef.current;
    gyroBaseRef.current = null;
    gyroMove.fwd = 0;
    gyroMove.right = 0;

    const wrapDeg = (deg: number) => {
      let d = deg;
      while (d > 180) d -= 360;
      while (d < -180) d += 360;
      return d;
    };

    const applyDeadzone = (val: number, dead: number, maxRange: number) => {
      const abs = Math.abs(val);
      if (abs <= dead) return 0;
      return Math.sign(val) * Math.min(1, (abs - dead) / (maxRange - dead));
    };

    const onOrientation = (e: DeviceOrientationEvent) => {
      if (e.alpha === null || e.beta === null) return;
      const store = useSceneStore.getState();
      if (
        store.viewMode === 'portfolio' ||
        store.selectedProjectId ||
        store.selectedServiceIndex !== null ||
        store.studioOpen ||
        store.contactOpen
      ) {
        gyroMoveRef.current.fwd = 0;
        gyroMoveRef.current.right = 0;
        return;
      }

      const gamma = e.gamma ?? 0;
      if (!gyroBaseRef.current) {
        gyroBaseRef.current = { alpha: e.alpha, beta: e.beta, gamma };
        return;
      }

      const dAlpha = wrapDeg(e.alpha - gyroBaseRef.current.alpha);
      const dBeta = THREE.MathUtils.clamp(e.beta - gyroBaseRef.current.beta, -48, 48);
      const dGamma = THREE.MathUtils.clamp(wrapDeg(gamma - gyroBaseRef.current.gamma), -45, 45);

      // 1. Yaw turn rotates POV smoothly around you
      targetYawRef.current = THREE.MathUtils.degToRad(dAlpha * 1.35);

      // 2. Tilt phone forward (dBeta < 0) = fly FORWARD, tilt back (dBeta > 0) = fly BACKWARD!
      //    5° deadzone keeps hover rock-steady when holding comfortably; 26° reaches full throttle
      gyroMoveRef.current.fwd = -applyDeadzone(dBeta, 5, 26);

      // 3. Roll phone left/right (dGamma) = smooth strafe left/right!
      gyroMoveRef.current.right = applyDeadzone(dGamma, 6, 28);

      // 4. Subtle pitch tilt feedback following your tilt so flying feels alive
      if (store.cameraMode === 'free') {
        targetPitchRef.current = THREE.MathUtils.clamp(
          THREE.MathUtils.degToRad(dBeta * 0.65),
          -1.05,
          1.05
        );
      } else {
        targetPitchRef.current = THREE.MathUtils.clamp(
          -0.22 + THREE.MathUtils.degToRad(dBeta * 0.38),
          -0.85,
          0.25
        );
      }

      if (!store.hasEntered && (Math.abs(gyroMoveRef.current.fwd) > 0.1 || Math.abs(gyroMoveRef.current.right) > 0.1)) {
        store.setHasEntered(true);
      }
      if (Math.abs(gyroMoveRef.current.fwd) > 0.05 || Math.abs(gyroMoveRef.current.right) > 0.05) {
        worldRuntime.waypoint = null;
        worldRuntime.teleportTarget = null;
      }
    };

    window.addEventListener('deviceorientation', onOrientation, true);
    return () => {
      window.removeEventListener('deviceorientation', onOrientation, true);
      gyroMove.fwd = 0;
      gyroMove.right = 0;
    };
  }, [gyroEnabled]);

  // Mouse cursor POV rotation + scroll wheel zoom + optional pointer-lock FPS look
  useEffect(() => {
    const dom = gl.domElement;

    const onMouseMove = (e: MouseEvent) => {
      const store = useSceneStore.getState();
      if (store.gyroEnabled) return;
      if (store.viewMode === 'portfolio') return;
      if (
        store.selectedProjectId ||
        store.selectedServiceIndex !== null ||
        store.studioOpen ||
        store.contactOpen
      ) {
        return;
      }

      if (pointerLockedRef.current) {
        // Infinite 360° FPS pointer-lock mouse delta
        const sensitivity = 0.0028;
        targetYawRef.current -= e.movementX * sensitivity;
        targetPitchRef.current = THREE.MathUtils.clamp(
          targetPitchRef.current - e.movementY * sensitivity,
          -1.15,
          1.15
        );
      } else {
        // Immediate smooth POV rotation just from moving your cursor (no click/drag needed!)
        const nx = (e.clientX / window.innerWidth) * 2 - 1; // -1..1
        const ny = (e.clientY / window.innerHeight) * 2 - 1; // -1..1
        // Full 360° yaw sweep (-PI..+PI) & comfortable vertical pitch
        targetYawRef.current = -nx * Math.PI * 0.92;
        if (store.cameraMode === 'free') {
          targetPitchRef.current = THREE.MathUtils.clamp(-ny * 0.95, -1.25, 1.25);
        } else {
          // In follow mode, map cursor Y between low heroic sky-view & high top-down overview
          targetPitchRef.current = THREE.MathUtils.clamp(-0.22 - ny * 0.58, -1.02, 0.36);
        }
      }
    };

    const onWheel = (e: WheelEvent) => {
      const store = useSceneStore.getState();
      if (store.viewMode === 'portfolio') return;
      if (
        store.selectedProjectId ||
        store.selectedServiceIndex !== null ||
        store.studioOpen ||
        store.contactOpen
      ) {
        return;
      }
      zoomDistRef.current = THREE.MathUtils.clamp(
        zoomDistRef.current + e.deltaY * 0.012,
        4.2,
        28
      );
    };

    const onPointerLockChange = () => {
      pointerLockedRef.current = document.pointerLockElement === dom;
    };

    const onDoubleClick = () => {
      const store = useSceneStore.getState();
      if (store.viewMode !== 'play') return;
      if (document.pointerLockElement !== dom) {
        dom.requestPointerLock?.();
      } else {
        document.exitPointerLock?.();
      }
    };

    window.addEventListener('mousemove', onMouseMove);
    dom.addEventListener('wheel', onWheel, { passive: true });
    dom.addEventListener('dblclick', onDoubleClick);
    document.addEventListener('pointerlockchange', onPointerLockChange);
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      dom.removeEventListener('wheel', onWheel);
      dom.removeEventListener('dblclick', onDoubleClick);
      document.removeEventListener('pointerlockchange', onPointerLockChange);
    };
  }, [gl]);

  // Keyboard controls
  useEffect(() => {
    const isBlocked = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      return !!target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA');
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (isBlocked(e)) return;
      const store = useSceneStore.getState();

      if (e.code === 'Escape') {
        if (store.selectedProjectId || store.selectedServiceIndex !== null || store.studioOpen || store.contactOpen) {
          store.closeAllOverlays();
        } else if (store.viewMode === 'portfolio') {
          store.setViewMode('play');
        }
        return;
      }

      if (e.code === 'KeyM') {
        store.toggleSound();
        return;
      }

      if (e.code === 'KeyC') {
        if (!store.hasEntered) store.setHasEntered(true);
        store.toggleCameraMode();
        return;
      }

      if (
        !store.hasEntered &&
        ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)
      ) {
        store.setHasEntered(true);
      }

      if (store.viewMode === 'portfolio') return;

      const modalOpen =
        !!store.selectedProjectId ||
        store.selectedServiceIndex !== null ||
        store.studioOpen ||
        store.contactOpen;

      if (e.code === 'KeyE' && store.cameraMode !== 'free' && store.activePad && !modalOpen) {
        store.openPad(store.activePad);
        return;
      }

      if (e.code === 'KeyR' && !modalOpen) {
        store.triggerReset();
        return;
      }

      if (modalOpen) return;

      switch (e.code) {
        case 'KeyW':
        case 'ArrowUp':
          worldRuntime.keys.forward = true;
          worldRuntime.waypoint = null;
          worldRuntime.teleportTarget = null;
          e.preventDefault();
          break;
        case 'KeyS':
        case 'ArrowDown':
          worldRuntime.keys.backward = true;
          worldRuntime.waypoint = null;
          worldRuntime.teleportTarget = null;
          e.preventDefault();
          break;
        case 'KeyA':
        case 'ArrowLeft':
          worldRuntime.keys.left = true;
          worldRuntime.waypoint = null;
          worldRuntime.teleportTarget = null;
          e.preventDefault();
          break;
        case 'KeyD':
        case 'ArrowRight':
          worldRuntime.keys.right = true;
          worldRuntime.waypoint = null;
          worldRuntime.teleportTarget = null;
          e.preventDefault();
          break;
        case 'KeyE':
        case 'PageUp':
          worldRuntime.keys.up = true;
          break;
        case 'KeyQ':
        case 'PageDown':
          worldRuntime.keys.down = true;
          break;
        case 'ShiftLeft':
        case 'ShiftRight':
          worldRuntime.keys.boost = true;
          break;
        case 'Space':
          if (store.cameraMode !== 'free') {
            e.preventDefault();
            worldRuntime.requestPulse = true;
          }
          break;
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      switch (e.code) {
        case 'KeyW':
        case 'ArrowUp':
          worldRuntime.keys.forward = false;
          break;
        case 'KeyS':
        case 'ArrowDown':
          worldRuntime.keys.backward = false;
          break;
        case 'KeyA':
        case 'ArrowLeft':
          worldRuntime.keys.left = false;
          break;
        case 'KeyD':
        case 'ArrowRight':
          worldRuntime.keys.right = false;
          break;
        case 'KeyE':
        case 'PageUp':
          worldRuntime.keys.up = false;
          break;
        case 'KeyQ':
        case 'PageDown':
          worldRuntime.keys.down = false;
          break;
        case 'ShiftLeft':
        case 'ShiftRight':
          worldRuntime.keys.boost = false;
          break;
      }
    };

    const onBlur = () => {
      worldRuntime.keys.forward = false;
      worldRuntime.keys.backward = false;
      worldRuntime.keys.left = false;
      worldRuntime.keys.right = false;
      worldRuntime.keys.up = false;
      worldRuntime.keys.down = false;
      worldRuntime.keys.boost = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, []);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.getElapsedTime();
    const store = useSceneStore.getState();

    const inputPaused =
      store.viewMode === 'portfolio' ||
      !!store.selectedProjectId ||
      store.selectedServiceIndex !== null ||
      store.studioOpen ||
      store.contactOpen;

    // Capture current camera position when switching into Free Cam
    if (store.cameraMode === 'free' && lastModeRef.current !== 'free') {
      freeCamPosRef.current.copy(camera.position);
    }
    lastModeRef.current = store.cameraMode;

    // Smoothly damp cursor-driven POV yaw & pitch
    const lookLerp = Math.min(1, dt * (pointerLockedRef.current ? 18 : 7.5));
    currentYawRef.current = THREE.MathUtils.lerp(
      currentYawRef.current,
      targetYawRef.current,
      lookLerp
    );
    currentPitchRef.current = THREE.MathUtils.lerp(
      currentPitchRef.current,
      targetPitchRef.current,
      lookLerp
    );

    // 1. Camera-Flash Shockwave Pulse
    if (worldRuntime.requestPulse) {
      worldRuntime.requestPulse = false;
      worldRuntime.pulse.active = true;
      worldRuntime.pulse.origin.copy(worldRuntime.dronePos);
      worldRuntime.pulse.radius = 0.7;
      worldRuntime.pulse.age = 0;
      worldRuntime.shake = Math.max(worldRuntime.shake, 0.42);
      sound.playPulse();
      queueParticleBurst(
        worldRuntime.dronePos.x,
        worldRuntime.dronePos.y,
        worldRuntime.dronePos.z,
        '#E11D2E',
        28
      );
    }

    if (worldRuntime.pulse.active) {
      worldRuntime.pulse.age += dt;
      worldRuntime.pulse.radius += dt * 28;
      if (worldRuntime.pulse.radius >= worldRuntime.pulse.maxRadius) {
        worldRuntime.pulse.active = false;
      }
    }

    // Derive horizontal forward & right vectors directly from current POV yaw
    _fwd.set(-Math.sin(currentYawRef.current), 0, -Math.cos(currentYawRef.current)).normalize();
    _right.crossVectors(_fwd, _up).normalize();

    const isFreeCam = store.cameraMode === 'free';
    let moveX = 0;
    let moveZ = 0;

    if (!inputPaused && isFreeCam) {
      // First-person free-roam fly-through camera (keyboard + gyro tilt-to-fly!)
      const k = worldRuntime.keys;
      const gFwd = store.gyroEnabled ? gyroMoveRef.current.fwd : 0;
      const gRight = store.gyroEnabled ? gyroMoveRef.current.right : 0;
      const fwdAmt = (k.forward ? 1 : 0) - (k.backward ? 1 : 0) + gFwd;
      const rightAmt = (k.right ? 1 : 0) - (k.left ? 1 : 0) + gRight;
      const upAmt = (k.up ? 1 : 0) - (k.down ? 1 : 0);
      const flySpd = k.boost ? 28 : 15;

      // Full 3D look direction for intuitive W/S flight
      const lookDir = new THREE.Vector3(0, 0, -1).applyEuler(
        new THREE.Euler(currentPitchRef.current, currentYawRef.current, 0, 'YXZ')
      );
      if (fwdAmt !== 0) freeCamPosRef.current.addScaledVector(lookDir, fwdAmt * flySpd * dt);
      if (rightAmt !== 0) freeCamPosRef.current.addScaledVector(_right, rightAmt * flySpd * dt);
      if (upAmt !== 0) freeCamPosRef.current.y += upAmt * flySpd * 0.72 * dt;

      freeCamPosRef.current.x = THREE.MathUtils.clamp(freeCamPosRef.current.x, -CORRIDOR_HALF_W + 1.4, CORRIDOR_HALF_W - 1.4);
      freeCamPosRef.current.y = THREE.MathUtils.clamp(freeCamPosRef.current.y, 0.7, 7.6);
      freeCamPosRef.current.z = THREE.MathUtils.clamp(freeCamPosRef.current.z, -CORRIDOR_HALF_L + 1.6, CORRIDOR_HALF_L - 1.6);
      worldRuntime.isBoosting = false;
    } else if (!inputPaused) {
      // Camera-relative drone flight (keyboard + touch D-pad + gyro tilt-to-fly!)
      const k = worldRuntime.keys;
      const touch = worldRuntime.touchInput;
      const gFwd = store.gyroEnabled ? gyroMoveRef.current.fwd : 0;
      const gRight = store.gyroEnabled ? gyroMoveRef.current.right : 0;
      const rawFwd = (k.forward ? 1 : 0) - (k.backward ? 1 : 0) + touch.y + gFwd;
      const rawRight = (k.right ? 1 : 0) - (k.left ? 1 : 0) + touch.x + gRight;

      if (Math.abs(rawFwd) > 0.01 || Math.abs(rawRight) > 0.01) {
        moveX = _fwd.x * rawFwd + _right.x * rawRight;
        moveZ = _fwd.z * rawFwd + _right.z * rawRight;
      } else if (worldRuntime.teleportTarget) {
        const dx = worldRuntime.teleportTarget.x - worldRuntime.dronePos.x;
        const dz = worldRuntime.teleportTarget.z - worldRuntime.dronePos.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 0.5) {
          moveX = dx / dist;
          moveZ = dz / dist;
        } else {
          worldRuntime.teleportTarget = null;
        }
      } else if (worldRuntime.waypoint) {
        worldRuntime.waypointActiveTime += dt;
        const dx = worldRuntime.waypoint.x - worldRuntime.dronePos.x;
        const dz = worldRuntime.waypoint.y - worldRuntime.dronePos.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 0.7 && worldRuntime.waypointActiveTime < 7) {
          const slowFactor = Math.min(1, dist / 2.6);
          moveX = (dx / dist) * slowFactor;
          moveZ = (dz / dist) * slowFactor;
        } else {
          worldRuntime.waypoint = null;
        }
      }
    }

    const inputMag = Math.hypot(moveX, moveZ);
    if (inputMag > 1) {
      moveX /= inputMag;
      moveZ /= inputMag;
    }

    const wantsBoost =
      !inputPaused && !isFreeCam && (worldRuntime.keys.boost || worldRuntime.touchInput.boost) && inputMag > 0.1;
    if (wantsBoost && !worldRuntime.isBoosting) sound.playBoost();
    worldRuntime.isBoosting = wantsBoost || worldRuntime.boostTimer > 0;
    if (worldRuntime.boostTimer > 0) worldRuntime.boostTimer -= dt;

    const accel = worldRuntime.isBoosting ? 50 : 32;
    const maxSpeed = worldRuntime.isBoosting ? 21 : 12.6;
    const damping = inputMag > 0.05 ? 3.0 : 4.8;

    worldRuntime.droneVel.x += moveX * accel * dt;
    worldRuntime.droneVel.z += moveZ * accel * dt;
    worldRuntime.droneVel.x *= Math.exp(-damping * dt);
    worldRuntime.droneVel.z *= Math.exp(-damping * dt);

    const speed = Math.hypot(worldRuntime.droneVel.x, worldRuntime.droneVel.z);
    if (speed > maxSpeed) {
      const s = maxSpeed / speed;
      worldRuntime.droneVel.x *= s;
      worldRuntime.droneVel.z *= s;
    }
    worldRuntime.droneSpeed = Math.hypot(worldRuntime.droneVel.x, worldRuntime.droneVel.z);

    // Boost strips
    if (boostCooldownRef.current > 0) boostCooldownRef.current -= dt;
    if (boostCooldownRef.current <= 0) {
      for (const strip of BOOST_STRIPS) {
        const dx = worldRuntime.dronePos.x - strip.position[0];
        const dz = worldRuntime.dronePos.z - strip.position[1];
        if (Math.hypot(dx, dz) < 2.2) {
          worldRuntime.droneVel.x = strip.direction[0] * 21;
          worldRuntime.droneVel.z = strip.direction[1] * 21;
          worldRuntime.boostTimer = 0.72;
          worldRuntime.shake = Math.max(worldRuntime.shake, 0.24);
          boostCooldownRef.current = 0.9;
          sound.playBoost();
          queueParticleBurst(worldRuntime.dronePos.x, 0.85, worldRuntime.dronePos.z, strip.color, 20);
          break;
        }
      }
    }

    // Integrate drone & boundary bounce
    worldRuntime.dronePos.x += worldRuntime.droneVel.x * dt;
    worldRuntime.dronePos.z += worldRuntime.droneVel.z * dt;
    worldRuntime.dronePos.y =
      DRONE_BASE_Y + Math.sin(t * 2.8) * 0.14 + (worldRuntime.isBoosting ? 0.22 : 0);

    const limitX = CORRIDOR_HALF_W - 2.1;
    const limitZ = CORRIDOR_HALF_L - 2.4;
    if (Math.abs(worldRuntime.dronePos.x) > limitX) {
      worldRuntime.dronePos.x = Math.sign(worldRuntime.dronePos.x) * limitX;
      worldRuntime.droneVel.x *= -0.55;
      worldRuntime.shake = Math.max(worldRuntime.shake, 0.16);
      sound.playBonk(0.45);
    }
    if (Math.abs(worldRuntime.dronePos.z) > limitZ) {
      worldRuntime.dronePos.z = Math.sign(worldRuntime.dronePos.z) * limitZ;
      worldRuntime.droneVel.z *= -0.55;
      worldRuntime.shake = Math.max(worldRuntime.shake, 0.16);
      sound.playBonk(0.45);
    }

    // Smooth drone yaw
    if (worldRuntime.droneSpeed > 0.45) {
      const targetYaw = Math.atan2(-worldRuntime.droneVel.x, -worldRuntime.droneVel.z);
      let diff = targetYaw - worldRuntime.droneYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      worldRuntime.droneYaw += diff * Math.min(1, dt * 8.5);
    } else if (worldRuntime.teleportTarget?.yaw !== undefined) {
      let diff = worldRuntime.teleportTarget.yaw - worldRuntime.droneYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      worldRuntime.droneYaw += diff * Math.min(1, dt * 6);
    }

    // Visual banking & rotor spin
    if (droneRef.current) {
      droneRef.current.position.copy(worldRuntime.dronePos);
      droneRef.current.rotation.y = worldRuntime.droneYaw;
      _dir.set(-Math.sin(worldRuntime.droneYaw), 0, -Math.cos(worldRuntime.droneYaw));
      const fwdSpd = worldRuntime.droneVel.x * _dir.x + worldRuntime.droneVel.z * _dir.z;
      const sideSpd = worldRuntime.droneVel.x * -_dir.z + worldRuntime.droneVel.z * _dir.x;
      droneRef.current.rotation.x = THREE.MathUtils.lerp(
        droneRef.current.rotation.x,
        -fwdSpd * 0.024,
        Math.min(1, dt * 9)
      );
      droneRef.current.rotation.z = THREE.MathUtils.lerp(
        droneRef.current.rotation.z,
        -sideSpd * 0.032,
        Math.min(1, dt * 9)
      );
    }

    rotorRefs.current.forEach((rotor, idx) => {
      if (rotor) {
        rotor.rotation.y += dt * (worldRuntime.isBoosting ? 38 : 20) * (idx % 2 === 0 ? 1 : -1);
      }
    });
    if (coreRingRef.current) coreRingRef.current.rotation.z -= dt * 1.1;
    if (trailRef.current) {
      const s = worldRuntime.isBoosting
        ? 1.7 + Math.sin(t * 36) * 0.3
        : 0.45 + worldRuntime.droneSpeed * 0.045;
      trailRef.current.scale.set(1, s, 1);
    }

    // Shockwave ring & waypoint beacon
    if (pulseRingRef.current) {
      pulseRingRef.current.visible = worldRuntime.pulse.active;
      if (worldRuntime.pulse.active) {
        pulseRingRef.current.position.set(worldRuntime.pulse.origin.x, 0.25, worldRuntime.pulse.origin.z);
        pulseRingRef.current.scale.set(worldRuntime.pulse.radius, worldRuntime.pulse.radius, 1);
        const mat = pulseRingRef.current.material as THREE.MeshBasicMaterial;
        mat.opacity = Math.max(0, 1 - worldRuntime.pulse.radius / worldRuntime.pulse.maxRadius);
      }
    }
    if (waypointRef.current) {
      waypointRef.current.visible = !!worldRuntime.waypoint;
      if (worldRuntime.waypoint) {
        waypointRef.current.position.set(worldRuntime.waypoint.x, 0.08, worldRuntime.waypoint.y);
        const s = 1 + Math.sin(t * 7) * 0.2;
        waypointRef.current.scale.set(s, 1, s);
      }
    }

    // Interactive pad proximity
    let nearestPad = null;
    let nearestDist = Infinity;
    for (const pad of INTERACTIVE_PADS) {
      const d = Math.hypot(
        worldRuntime.dronePos.x - pad.position[0],
        worldRuntime.dronePos.z - pad.position[1]
      );
      if (d < pad.radius && d < nearestDist) {
        nearestDist = d;
        nearestPad = pad;
      }
    }
    store.setActivePad(nearestPad);

    // =========================================================================
    // CURSOR-DRIVEN FREE POV CAMERA UPDATE
    // =========================================================================
    if (isFreeCam) {
      camera.position.lerp(freeCamPosRef.current, Math.min(1, dt * 12));
      _lookEuler.set(currentPitchRef.current, currentYawRef.current, 0, 'YXZ');
      camera.quaternion.setFromEuler(_lookEuler);
    } else {
      // Orbit smoothly around the drone based directly on cursor yaw & pitch!
      const dist = zoomDistRef.current;
      const cosP = Math.cos(currentPitchRef.current);
      const offsetX = Math.sin(currentYawRef.current) * cosP * dist;
      const offsetY = -Math.sin(currentPitchRef.current) * dist + 1.85;
      const offsetZ = Math.cos(currentYawRef.current) * cosP * dist;

      _camGoal.set(
        THREE.MathUtils.clamp(worldRuntime.dronePos.x + offsetX, -CORRIDOR_HALF_W + 1.45, CORRIDOR_HALF_W - 1.45),
        THREE.MathUtils.clamp(worldRuntime.dronePos.y + offsetY, 0.9, 7.2),
        THREE.MathUtils.clamp(worldRuntime.dronePos.z + offsetZ, -CORRIDOR_HALF_L + 1.6, CORRIDOR_HALF_L - 1.6)
      );
      camera.position.lerp(_camGoal, Math.min(1, dt * 7.5));

      if (worldRuntime.shake > 0.005) {
        camera.position.x += (Math.random() - 0.5) * worldRuntime.shake * 0.65;
        camera.position.y += (Math.random() - 0.5) * worldRuntime.shake * 0.45;
        worldRuntime.shake *= Math.exp(-8 * dt);
      } else {
        worldRuntime.shake = 0;
      }

      camera.lookAt(
        worldRuntime.dronePos.x,
        worldRuntime.dronePos.y + 0.55,
        worldRuntime.dronePos.z
      );
    }

    if (t - lastTelemetryRef.current > 0.08) {
      lastTelemetryRef.current = t;
      store.setDroneTelemetry({
        x: worldRuntime.dronePos.x,
        z: worldRuntime.dronePos.z,
        yaw: worldRuntime.droneYaw,
        speed: worldRuntime.droneSpeed,
      });
    }
  });

  const isWire = visualMode === 'wireframe';
  const em = visualMode === 'neon' ? 2.6 : 1.7;

  return (
    <>
      <group ref={droneRef} position={[0, DRONE_BASE_Y, 35.5]}>
        {/* Sculpted Low-Profile Gunmetal Fuselage Spine */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.38, 0.34, 2.08]} />
          <meshPhysicalMaterial
            color={isWire ? '#A1A1AA' : '#1A1A20'}
            metalness={0.92}
            roughness={0.22}
            clearcoat={0.85}
            clearcoatRoughness={0.14}
            wireframe={isWire}
          />
        </mesh>

        {/* Central Raised Aero Hood / Spine Ridge */}
        <mesh position={[0, 0.19, -0.05]} castShadow>
          <boxGeometry args={[0.74, 0.16, 1.56]} />
          <meshPhysicalMaterial
            color={isWire ? '#FFFFFF' : '#23232A'}
            metalness={0.94}
            roughness={0.18}
            clearcoat={1}
            clearcoatRoughness={0.1}
            wireframe={isWire}
          />
        </mesh>

        {/* Diagonal Structural Fairing Bridges */}
        {DUCTS.map((d, i) => (
          <mesh
            key={`bridge-${i}`}
            position={[d.x * 0.56, 0.02, d.z * 0.56]}
            rotation={[0, Math.atan2(d.x, d.z), 0]}
            castShadow
          >
            <boxGeometry args={[0.68, 0.24, 0.92]} />
            <meshPhysicalMaterial
              color="#16161B"
              metalness={0.9}
              roughness={0.24}
              clearcoat={0.8}
              wireframe={isWire}
            />
          </mesh>
        ))}

        {/* Top Circular Recessed Core Dial + Dual Glowing Rings */}
        <group position={[0, 0.28, -0.02]}>
          <mesh>
            <cylinderGeometry args={[0.38, 0.44, 0.1, 32]} />
            <meshPhysicalMaterial color="#111114" metalness={0.95} roughness={0.15} clearcoat={1} />
          </mesh>
          <mesh ref={coreRingRef} position={[0, 0.055, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.28, 0.34, 32]} />
            <meshBasicMaterial color="#FFFFFF" toneMapped={false} />
          </mesh>
          <mesh position={[0, 0.058, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.19, 0.24, 24]} />
            <meshBasicMaterial color="#E11D2E" toneMapped={false} />
          </mesh>
          <mesh position={[0, 0.04, 0]}>
            <cylinderGeometry args={[0.16, 0.16, 0.06, 20]} />
            <meshPhysicalMaterial color="#27272A" metalness={0.95} roughness={0.1} />
          </mesh>
        </group>

        {/* Front Recessed Cinema Camera Visor Slit */}
        <group position={[0, -0.02, -1.06]}>
          <mesh>
            <boxGeometry args={[0.62, 0.14, 0.1]} />
            <meshBasicMaterial color="#050505" />
          </mesh>
          <mesh position={[0, 0, -0.052]}>
            <boxGeometry args={[0.42, 0.055, 0.02]} />
            <meshBasicMaterial color="#FFFFFF" toneMapped={false} />
          </mesh>
          <mesh position={[0, -0.18, -2.5]} rotation={[Math.PI / 2 - 0.12, 0, 0]}>
            <coneGeometry args={[1.3, 4.9, 24, 1, true]} />
            <meshBasicMaterial
              color="#FFF6E8"
              transparent
              opacity={visualMode === 'neon' ? 0.08 : 0.042}
              side={THREE.DoubleSide}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        </group>

        {/* Rear Signal Crimson Brake Bar + Boost Exhaust */}
        <mesh position={[0, 0.04, 1.06]}>
          <boxGeometry args={[0.56, 0.065, 0.04]} />
          <meshBasicMaterial color="#E11D2E" toneMapped={false} />
        </mesh>
        <mesh ref={trailRef} position={[0, 0.01, 1.48]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.2, 0.85, 16]} />
          <meshBasicMaterial
            color="#E11D2E"
            transparent
            opacity={0.78}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>

        {/* 4 WIDE SCULPTED DUCTED ROTOR SHROUDS */}
        {DUCTS.map((d, idx) => (
          <group key={idx} position={[d.x, 0.02, d.z]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
              <torusGeometry args={[0.68, 0.155, 16, 42]} />
              <meshPhysicalMaterial
                color={isWire ? '#A1A1AA' : '#1E1E24'}
                metalness={0.93}
                roughness={0.2}
                clearcoat={0.9}
                clearcoatRoughness={0.12}
                wireframe={isWire}
              />
            </mesh>
            <mesh>
              <cylinderGeometry args={[0.56, 0.56, 0.24, 32, 1, true]} />
              <meshStandardMaterial color="#09090C" side={THREE.DoubleSide} metalness={0.7} roughness={0.4} />
            </mesh>
            <mesh position={[0, 0.145, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.64, 0.024, 10, 42]} />
              <meshStandardMaterial
                color={d.rimColor}
                emissive={d.rimColor}
                emissiveIntensity={em * 1.45}
                toneMapped={false}
              />
            </mesh>
            <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.835, 0.018, 8, 42]} />
              <meshStandardMaterial
                color={d.outerArc}
                emissive={d.outerArc}
                emissiveIntensity={em * 1.35}
                toneMapped={false}
              />
            </mesh>
            <mesh>
              <cylinderGeometry args={[0.11, 0.13, 0.18, 16]} />
              <meshStandardMaterial color="#27272A" metalness={0.9} roughness={0.2} />
            </mesh>
            <group
              ref={(el) => {
                rotorRefs.current[idx] = el;
              }}
              position={[0, 0.03, 0]}
            >
              {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((ang) => (
                <mesh
                  key={ang}
                  rotation={[0.18, ang, 0]}
                  position={[Math.sin(ang) * 0.25, 0, Math.cos(ang) * 0.25]}
                >
                  <boxGeometry args={[0.11, 0.018, 0.44]} />
                  <meshStandardMaterial color="#18181B" metalness={0.7} roughness={0.35} />
                </mesh>
              ))}
            </group>
            <mesh position={[0, -0.18, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[0.48, 24]} />
              <meshBasicMaterial
                color={d.rimColor}
                transparent
                opacity={0.14}
                depthWrite={false}
                blending={THREE.AdditiveBlending}
              />
            </mesh>
          </group>
        ))}

        {/* Soft Red Ground Reflection Halo */}
        <mesh position={[0, -DRONE_BASE_Y + 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[1.65, 32]} />
          <meshBasicMaterial
            color="#7F1D1D"
            transparent
            opacity={0.35}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      </group>

      {/* Shockwave Pulse Ring */}
      <mesh ref={pulseRingRef} visible={false} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.86, 1.0, 48]} />
        <meshBasicMaterial
          color="#E11D2E"
          transparent
          opacity={0.95}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>

      {/* Waypoint Beacon */}
      <group ref={waypointRef} visible={false}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.55, 0.78, 32]} />
          <meshBasicMaterial color="#E11D2E" transparent opacity={0.85} depthWrite={false} />
        </mesh>
        <mesh position={[0, 0.9, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 1.8, 10]} />
          <meshBasicMaterial color="#FFFFFF" transparent opacity={0.6} depthWrite={false} />
        </mesh>
      </group>
    </>
  );
}
