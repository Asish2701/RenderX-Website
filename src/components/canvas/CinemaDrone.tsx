'use client';

import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { BOOST_STRIPS, CORRIDOR_HALF_L, CORRIDOR_HALF_W, INTERACTIVE_PADS } from '@/lib/worldLayout';
import { useSceneStore } from '@/store/useSceneStore';
import { sound } from '@/lib/sound';
import { queueParticleBurst, worldRuntime } from './WorldState';
import { walk, blocked } from '@/lib/garden';
import { car, besideCar, exitPosition, drive, resetCar } from '@/lib/garden';
import PlayerCharacter from './PlayerCharacter';

const _fwd = new THREE.Vector3();
const _right = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);
const _camGoal = new THREE.Vector3();
const _lookEuler = new THREE.Euler(0, 0, 0, 'YXZ');
const _lookDir = new THREE.Vector3();
const _freeEuler = new THREE.Euler(0, 0, 0, 'YXZ');
export default function CinemaDrone({ reducedMotion = false }: { reducedMotion?: boolean }) {
  const { camera, gl } = useThree();
  const playerRef = useRef<THREE.Group>(null);
  const pulseRingRef = useRef<THREE.Mesh>(null);
  const waypointRef = useRef<THREE.Group>(null);

  const gyroEnabled = useSceneStore((s) => s.gyroEnabled);
  const lastTelemetryRef = useRef(0);
  const boostCooldownRef = useRef(0);

  // Smooth Cursor-Driven & Gyroscope POV state
  const targetYawRef = useRef(0);
  const targetPitchRef = useRef(-0.13);
  const currentYawRef = useRef(0);
  const currentPitchRef = useRef(-0.13);
  const zoomDistRef = useRef(5.1);
  const followDistance = useRef(5.1);
  const focus = useRef(new THREE.Vector3(0, 1.02, 20.5));
  const pointerLockedRef = useRef(false);
  const freeCamPosRef = useRef(new THREE.Vector3(0, 3.3, 27.2));
  const lastModeRef = useRef<'follow' | 'free'>('follow');
  const gyroBaseRef = useRef<{ alpha: number; beta: number; gamma: number } | null>(null);
  const gyroMoveRef = useRef({ fwd: 0, right: 0 });
  const groundYRef = useRef(0);

  useEffect(() => {
    resetCar();
    worldRuntime.dronePos.set(0, 0, 20.5);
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
        targetPitchRef.current = THREE.MathUtils.clamp(THREE.MathUtils.degToRad(dBeta * 0.65), -1.05, 1.05);
      } else {
        targetPitchRef.current = THREE.MathUtils.clamp(
          -0.22 + THREE.MathUtils.degToRad(dBeta * 0.38),
          -0.85,
          0.25,
        );
      }

      if (
        !store.hasEntered &&
        (Math.abs(gyroMoveRef.current.fwd) > 0.1 || Math.abs(gyroMoveRef.current.right) > 0.1)
      ) {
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
      if (store.gyroEnabled || store.mapOpen || store.menuOpen) return;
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
          1.15,
        );
      } else {
        // Immediate smooth POV rotation just from moving your cursor (no click/drag needed!)
        const nx = (e.clientX / window.innerWidth) * 2 - 1; // -1..1
        const ny = (e.clientY / window.innerHeight) * 2 - 1; // -1..1
        // Gentle centre response, with the entire orbit still accessible at the edges.
        const sweep = store.cameraMode === 'free' ? nx : nx * (0.16 + 0.84 * nx ** 4);
        targetYawRef.current = -sweep * Math.PI * 0.92;
        if (store.cameraMode === 'free') {
          targetPitchRef.current = THREE.MathUtils.clamp(-ny * 0.95, -1.25, 1.25);
        } else {
          // In follow mode, map cursor Y between low heroic sky-view & high top-down overview
          targetPitchRef.current = THREE.MathUtils.clamp(-0.13 - ny * 0.48, -1.04, 0.1);
        }
      }
    };

    const onWheel = (e: WheelEvent) => {
      const store = useSceneStore.getState();
      if (store.viewMode === 'portfolio') return;
      if (
        store.menuOpen ||
        store.mapOpen ||
        store.selectedProjectId ||
        store.selectedServiceIndex !== null ||
        store.studioOpen ||
        store.contactOpen
      ) {
        return;
      }
      zoomDistRef.current = THREE.MathUtils.clamp(zoomDistRef.current + e.deltaY * 0.012, 2.8, 30);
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
        if (
          store.selectedProjectId ||
          store.selectedServiceIndex !== null ||
          store.studioOpen ||
          store.contactOpen
        ) {
          store.closeAllOverlays();
        } else if (store.menuOpen) {
          store.setMenuOpen(false);
        } else if (store.mapOpen) {
          store.setMapOpen(false);
        } else if (store.viewMode === 'portfolio') {
          store.setViewMode('play');
        }
        return;
      }

      if (e.code === 'KeyM') {
        store.toggleSound();
        return;
      }

      if (e.code === 'KeyF' && !e.repeat) {
        worldRuntime.requestCar = true;
        return;
      }
      if (car.driving && e.code === 'Space') {
        worldRuntime.brake = true;
        e.preventDefault();
        return;
      }
      if (car.driving && e.code === 'KeyC') return;
      if (e.code === 'KeyC') {
        if (!store.hasEntered) store.setHasEntered(true);
        store.toggleCameraMode();
        return;
      }

      if (
        !store.hasEntered &&
        ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(
          e.code,
        )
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
        worldRuntime.requestRespawn = true;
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
      if (e.code === 'Space') worldRuntime.brake = false;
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
      worldRuntime.brake = false;
      worldRuntime.touchInput.x = worldRuntime.touchInput.y = 0;
      car.speed = 0;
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
    if (worldRuntime.snapCamera) {
      currentYawRef.current = targetYawRef.current = worldRuntime.droneYaw;
      const pagodaView = Math.abs(worldRuntime.dronePos.z + 70) < 0.1;
      currentPitchRef.current = targetPitchRef.current = pagodaView ? 0.08 : -0.13;
      zoomDistRef.current = followDistance.current = pagodaView ? 6.8 : 5.1;
    }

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
    const lookLerp = 1 - Math.exp(-dt * (pointerLockedRef.current ? 22 : 10));
    currentYawRef.current = THREE.MathUtils.lerp(currentYawRef.current, targetYawRef.current, lookLerp);
    currentPitchRef.current = THREE.MathUtils.lerp(currentPitchRef.current, targetPitchRef.current, lookLerp);

    // Handle Respawn request from Menu ("I'm stuck! Respawn")
    if (worldRuntime.requestRespawn) {
      resetCar();
      worldRuntime.requestRespawn = false;
      worldRuntime.dronePos.set(0, groundYRef.current + 0.02, 20.5);
      worldRuntime.droneVel.set(0, 0, 0);
      worldRuntime.droneYaw = 0;
      targetYawRef.current = 0;
      targetPitchRef.current = -0.13;
      worldRuntime.teleportTarget = null;
      worldRuntime.waypoint = null;
      worldRuntime.snapCamera = true;
    }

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
        worldRuntime.dronePos.y + 1.0,
        worldRuntime.dronePos.z,
        '#E11D2E',
        28,
      );
    }

    if (worldRuntime.pulse.active) {
      worldRuntime.pulse.age += dt;
      worldRuntime.pulse.radius += dt * 28;
      if (worldRuntime.pulse.radius >= worldRuntime.pulse.maxRadius) {
        worldRuntime.pulse.active = false;
      }
    }

    if (worldRuntime.requestCar) {
      worldRuntime.requestCar = false;
      if (!inputPaused && !store.menuOpen && !store.mapOpen) {
        if (car.driving) {
          const exit = exitPosition();
          if (exit) {
            car.speed = car.steer = 0;
            car.driving = false;
            worldRuntime.dronePos.set(exit.x, 0, exit.z);
            worldRuntime.droneYaw = car.yaw + Math.PI;
            currentYawRef.current = targetYawRef.current = worldRuntime.droneYaw;
            currentPitchRef.current = targetPitchRef.current = -0.13;
            worldRuntime.snapCamera = true;
          } else store.showToast('No room to exit. Move the car first.');
        } else if (besideCar(worldRuntime.dronePos.x, worldRuntime.dronePos.z)) {
          car.driving = true;
          store.setHasEntered(true);
          store.setCameraMode('follow');
          store.setActivePad(null);
          sound.unlock();
          sound.playBoost();
          worldRuntime.snapCamera = true;
        }
        worldRuntime.droneVel.set(0, 0, 0);
        worldRuntime.waypoint = worldRuntime.teleportTarget = null;
        worldRuntime.touchInput.x = worldRuntime.touchInput.y = 0;
        worldRuntime.brake = false;
      }
    }
    if (car.driving) {
      if (playerRef.current) playerRef.current.visible = false;
      if (waypointRef.current) waypointRef.current.visible = false;
      if (pulseRingRef.current) pulseRingRef.current.visible = false;
      worldRuntime.waypoint = worldRuntime.teleportTarget = null;
      const keys = worldRuntime.keys;
      const paused = inputPaused || store.menuOpen || store.mapOpen || document.hidden;
      if (paused) {
        car.speed = 0;
      } else {
        const throttle = THREE.MathUtils.clamp(
          +keys.forward - +keys.backward + worldRuntime.touchInput.y,
          -1,
          1,
        );
        const turn = THREE.MathUtils.clamp(+keys.left - +keys.right - worldRuntime.touchInput.x, -1, 1);
        const impact = drive(dt, throttle, turn, worldRuntime.brake, keys.boost);
        if (impact > 2) sound.playBonk(Math.min(1, impact / 14));
      }
      const f = Math.sin(car.yaw),
        g = Math.cos(car.yaw);
      worldRuntime.dronePos.set(car.x, 0, car.z);
      worldRuntime.droneYaw = car.yaw + Math.PI;
      worldRuntime.droneSpeed = Math.abs(car.speed);
      worldRuntime.droneVel.set(f * car.speed, 0, g * car.speed);
      const trail = 7 + (reducedMotion ? 0 : Math.abs(car.speed) * 0.05);
      _camGoal.set(car.x - f * trail, 3.14, car.z - g * trail);
      camera.position.lerp(_camGoal, worldRuntime.snapCamera ? 1 : 1 - Math.exp(-8 * dt));
      worldRuntime.snapCamera = false;
      // Shorten the chase arm if it would pass through a structure.
      const dx = camera.position.x - car.x,
        dz = camera.position.z - car.z;
      for (let i = 1; i <= 60; i++) {
        const a = i / 60;
        if (blocked(car.x + dx * a, car.z + dz * a, 0.16, 1.3 + 1.84 * a, true)) {
          const safe = Math.max(0, a - 0.04);
          camera.position.set(car.x + dx * safe, 1.3 + 1.84 * safe, car.z + dz * safe);
          break;
        }
      }
      camera.lookAt(car.x + f * 1.6, 0.64, car.z + g * 1.6);
      if (t - lastTelemetryRef.current > 0.08) {
        lastTelemetryRef.current = t;
        store.setDroneTelemetry({ x: car.x, z: car.z, yaw: worldRuntime.droneYaw, speed: car.speed });
      }
      return;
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

      // Full 3D look direction for intuitive W/S flight (reuses hoisted objects — zero GC!)
      _freeEuler.set(currentPitchRef.current, currentYawRef.current, 0, 'YXZ');
      _lookDir.set(0, 0, -1).applyEuler(_freeEuler);
      if (fwdAmt !== 0) freeCamPosRef.current.addScaledVector(_lookDir, fwdAmt * flySpd * dt);
      if (rightAmt !== 0) freeCamPosRef.current.addScaledVector(_right, rightAmt * flySpd * dt);
      if (upAmt !== 0) freeCamPosRef.current.y += upAmt * flySpd * 0.72 * dt;

      freeCamPosRef.current.x = THREE.MathUtils.clamp(
        freeCamPosRef.current.x,
        -CORRIDOR_HALF_W + 2,
        CORRIDOR_HALF_W - 2,
      );
      freeCamPosRef.current.y = THREE.MathUtils.clamp(freeCamPosRef.current.y, 1.0, 28);
      freeCamPosRef.current.z = THREE.MathUtils.clamp(
        freeCamPosRef.current.z,
        -CORRIDOR_HALF_L + 2,
        CORRIDOR_HALF_L - 2,
      );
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
        if (dist > 0.7 && worldRuntime.waypointActiveTime < 180) {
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
      !inputPaused &&
      !isFreeCam &&
      (worldRuntime.keys.boost || worldRuntime.touchInput.boost) &&
      inputMag > 0.1;
    if (wantsBoost && !worldRuntime.isBoosting) sound.playBoost();
    worldRuntime.isBoosting = wantsBoost || worldRuntime.boostTimer > 0;
    if (worldRuntime.boostTimer > 0) worldRuntime.boostTimer -= dt;

    const maxSpeed = worldRuntime.isBoosting ? 5.8 : 2.15;
    const targetVx = moveX * maxSpeed;
    const targetVz = moveZ * maxSpeed;
    const responseLambda = inputMag > 0.05 ? (worldRuntime.isBoosting ? 10.5 : 12.0) : 14.5;
    const blend = 1 - Math.exp(-responseLambda * dt);

    worldRuntime.droneVel.x = THREE.MathUtils.lerp(worldRuntime.droneVel.x, targetVx, blend);
    worldRuntime.droneVel.z = THREE.MathUtils.lerp(worldRuntime.droneVel.z, targetVz, blend);

    // Cleanly snap microscopic residual drift to true zero when idle
    if (inputMag <= 0.01 && Math.hypot(worldRuntime.droneVel.x, worldRuntime.droneVel.z) < 0.06) {
      worldRuntime.droneVel.x = 0;
      worldRuntime.droneVel.z = 0;
    }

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

    const p = worldRuntime.dronePos;
    const ox = p.x,
      oz = p.z;
    walk(p, worldRuntime.droneVel.x * dt, worldRuntime.droneVel.z * dt);
    p.y = 0;
    if (p.x === ox) worldRuntime.droneVel.x = 0;
    if (p.z === oz) worldRuntime.droneVel.z = 0;
    worldRuntime.droneSpeed = Math.hypot(worldRuntime.droneVel.x, worldRuntime.droneVel.z);
    if (inputMag > 0.05 && worldRuntime.droneSpeed < 0.001) {
      worldRuntime.waypoint = null;
      worldRuntime.teleportTarget = null;
    }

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

    // Smooth, natural shortest-angle character rotation toward movement direction
    if (worldRuntime.droneSpeed > 0.28) {
      const targetYaw = Math.atan2(-worldRuntime.droneVel.x, -worldRuntime.droneVel.z);
      let diff = targetYaw - worldRuntime.droneYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      const turnLambda = worldRuntime.isBoosting ? 12.5 : 10.5;
      worldRuntime.droneYaw += diff * (1 - Math.exp(-turnLambda * dt));
    } else if (worldRuntime.teleportTarget?.yaw !== undefined) {
      let diff = worldRuntime.teleportTarget.yaw - worldRuntime.droneYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      worldRuntime.droneYaw += diff * (1 - Math.exp(-7 * dt));
    }

    // Apply grounded world position & facing yaw to player character
    if (playerRef.current) {
      playerRef.current.position.copy(worldRuntime.dronePos);
      playerRef.current.rotation.y = worldRuntime.droneYaw;
    }

    // Shockwave ring & waypoint beacon
    if (pulseRingRef.current) {
      pulseRingRef.current.visible = worldRuntime.pulse.active;
      if (worldRuntime.pulse.active) {
        pulseRingRef.current.position.set(
          worldRuntime.pulse.origin.x,
          worldRuntime.pulse.origin.y + 0.12,
          worldRuntime.pulse.origin.z,
        );
        pulseRingRef.current.scale.set(worldRuntime.pulse.radius, worldRuntime.pulse.radius, 1);
        const mat = pulseRingRef.current.material as THREE.MeshBasicMaterial;
        mat.opacity = Math.max(0, 1 - worldRuntime.pulse.radius / worldRuntime.pulse.maxRadius);
      }
    }
    if (waypointRef.current) {
      waypointRef.current.visible = !!worldRuntime.waypoint;
      if (worldRuntime.waypoint) {
        waypointRef.current.position.set(
          worldRuntime.waypoint.x,
          groundYRef.current + 0.09,
          worldRuntime.waypoint.y,
        );
        const s = 1 + Math.sin(t * 7) * 0.16;
        waypointRef.current.scale.set(s, 1, s);
      }
    }

    // Interactive pad proximity
    let nearestPad = null;
    let nearestDist = Infinity;
    for (const pad of INTERACTIVE_PADS) {
      const d = Math.hypot(
        worldRuntime.dronePos.x - pad.position[0],
        worldRuntime.dronePos.z - pad.position[1],
      );
      const inside =
        Math.abs(worldRuntime.dronePos.x - pad.position[0]) < 6 &&
        Math.abs(worldRuntime.dronePos.z - pad.position[1] + 7) < 4;
      if ((inside || d < pad.radius) && d < nearestDist) {
        nearestDist = d;
        nearestPad = pad;
      }
    }
    store.setActivePad(nearestPad);
    if (nearestPad) {
      store.markZoneVisited(nearestPad.id);
    }

    // =========================================================================
    // CURSOR-DRIVEN FREE POV CAMERA UPDATE
    // =========================================================================
    if (isFreeCam) {
      if (playerRef.current) playerRef.current.visible = true;
      camera.position.lerp(freeCamPosRef.current, 1 - Math.exp(-dt * 14));
      _lookEuler.set(currentPitchRef.current, currentYawRef.current, 0, 'YXZ');
      camera.quaternion.setFromEuler(_lookEuler);
    } else {
      // Smooth Follow POV orbit with anti-wall-clipping spring-arm raycast!
      const speedRatio = reducedMotion ? 0 : Math.min(1, worldRuntime.droneSpeed / 5.8);
      const desiredDist = (followDistance.current = THREE.MathUtils.damp(
        followDistance.current,
        zoomDistRef.current * (1 + speedRatio * 0.075),
        7,
        dt,
      ));
      const cosP = Math.cos(currentPitchRef.current);
      const offsetX = Math.sin(currentYawRef.current) * cosP * desiredDist;
      const offsetY = -Math.sin(currentPitchRef.current) * desiredDist + 1.65;
      const offsetZ = Math.cos(currentYawRef.current) * cosP * desiredDist;

      const goalX = THREE.MathUtils.clamp(
        worldRuntime.dronePos.x + offsetX,
        -CORRIDOR_HALF_W + 2,
        CORRIDOR_HALF_W - 2,
      );
      const goalY = Math.max(
        groundYRef.current + 1.25,
        THREE.MathUtils.clamp(worldRuntime.dronePos.y + offsetY, 1.25, 24),
      );
      const goalZ = THREE.MathUtils.clamp(
        worldRuntime.dronePos.z + offsetZ,
        -CORRIDOR_HALF_L + 2,
        CORRIDOR_HALF_L - 2,
      );

      _camGoal.set(goalX, goalY, goalZ);
      const snap = worldRuntime.snapCamera;
      if (snap) {
        worldRuntime.snapCamera = false;
        camera.position.copy(_camGoal);
      } else {
        camera.position.lerp(_camGoal, 1 - Math.exp(-8.5 * dt));
      }

      if (!reducedMotion && worldRuntime.shake > 0.005) {
        camera.position.x += (Math.random() - 0.5) * worldRuntime.shake * 0.45;
        camera.position.y += (Math.random() - 0.5) * worldRuntime.shake * 0.3;
        worldRuntime.shake *= Math.exp(-9 * dt);
      } else {
        worldRuntime.shake = 0;
      }

      // Filter terrain steps and lead the player slightly during a run.
      const lead = speedRatio * 0.085;
      _camGoal.copy(worldRuntime.dronePos).addScaledVector(worldRuntime.droneVel, lead);
      _camGoal.y = worldRuntime.dronePos.y + 1.02 + Math.max(0, currentPitchRef.current) * 14;
      focus.current.lerp(_camGoal, snap ? 1 : 1 - Math.exp(-14 * dt));
      // Clip the smoothed camera arm too, including during sudden turns.
      const origin = worldRuntime.dronePos;
      const samples = Math.ceil(camera.position.distanceTo(origin) / 0.12);
      for (let i = 1; i <= samples; i++) {
        _camGoal.copy(origin);
        _camGoal.y = 1.38;
        _camGoal.lerp(camera.position, i / samples);
        if (blocked(_camGoal.x, _camGoal.z, 0.18, _camGoal.y)) {
          _camGoal.copy(origin);
          _camGoal.y = 1.38;
          camera.position.copy(_camGoal.lerp(camera.position, (i - 1) / samples));
          break;
        }
      }
      if (camera.position.distanceToSquared(origin) < 2.5) {
        camera.quaternion.setFromEuler(_lookEuler.set(-0.12, currentYawRef.current, 0, 'YXZ'));
      } else camera.lookAt(focus.current);
      if (playerRef.current) playerRef.current.visible = camera.position.distanceToSquared(origin) > 2.5;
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

  return (
    <>
      <group ref={playerRef} position={[0, 0, 20.5]}>
        <PlayerCharacter />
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
