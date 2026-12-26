'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useAnimations, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { worldRuntime } from './WorldState';

const ANKIT_MODEL = '/models/ankit.glb';

const _parentWorldQ = new THREE.Quaternion();
const _axis = new THREE.Vector3();
const _deltaQ = new THREE.Quaternion();

// Rotates a rigged bone cleanly around one of the character root's local axes
// (X = pitch/swing forward-back, Y = twist/yaw, Z = lateral tilt/lean),
// converted into the bone parent's local frame so motion is ALWAYS anatomical
// regardless of Mixamo/Avaturn/Maya bind-pose roll!
function rotateBoneAroundRootAxis(
  bone: THREE.Object3D | null | undefined,
  root: THREE.Object3D,
  ax: number,
  ay: number,
  az: number,
  angleRad: number,
) {
  if (!bone || !bone.parent || Math.abs(angleRad) < 0.0004) return;
  _axis.set(ax, ay, az).applyQuaternion(root.quaternion).normalize();
  bone.parent.updateWorldMatrix(true, false);
  bone.parent.getWorldQuaternion(_parentWorldQ);
  _axis.applyQuaternion(_parentWorldQ.invert()).normalize();
  _deltaQ.setFromAxisAngle(_axis, angleRad);
  bone.quaternion.premultiply(_deltaQ);
}

// Smooth frame-rate-independent exponential damping
function dampVal(current: number, target: number, lambda: number, dt: number): number {
  return THREE.MathUtils.lerp(current, target, 1 - Math.exp(-lambda * dt));
}

// Rigged real 3D character ("Ankit") from businessman_character_ankit_rigged.glb!
// - Blends smoothly between embedded IdleV4.2 animation and speed-synced Walk / Run gaits
// - Synchronizes stride cycle directly to actual ground velocity (prevents foot sliding!)
// - Applies hip dip/rise, ankle heel-to-toe roll, knee bend, arm swing, elbow flexion,
//   torso counter-twist, athletic forward lean, and head stabilization.
export default function PlayerCharacter() {
  const rootRef = useRef<THREE.Group>(null);
  const { scene, animations } = useGLTF(ANKIT_MODEL);
  const metric = useMemo(() => {
    const bounds = new THREE.Box3().setFromObject(scene, true);
    const scale = 1.78 / (bounds.max.y - bounds.min.y);
    return { scale, sole: -bounds.min.y * scale };
  }, [scene]);
  const { actions } = useAnimations(animations, scene);

  const stridePhaseRef = useRef(0);
  const locoBlendRef = useRef(0); // 0 = idle, 1 = moving
  const runBlendRef = useRef(0); // 0 = walk, 1 = run/sprint
  const turnBankRef = useRef(0);
  const prevYawRef = useRef(0);
  const groundHaloRef = useRef<THREE.Mesh>(null);

  const bones = useMemo(() => {
    const find = (name: string) => scene.getObjectByName(name) ?? null;
    return {
      hips: find('Hips_53'),
      spine: find('Spine_48'),
      spine1: find('Spine1_47'),
      head: find('Head_6'),
      leftUpLeg: find('LeftUpLeg_3'),
      leftLeg: find('LeftLeg_2'),
      leftFoot: find('LeftFoot_1'),
      rightUpLeg: find('RightUpLeg_52'),
      rightLeg: find('RightLeg_51'),
      rightFoot: find('RightFoot_50'),
      leftArm: find('LeftArm_25'),
      leftForeArm: find('LeftForeArm_24'),
      rightArm: find('RightArm_44'),
      rightForeArm: find('RightForeArm_43'),
    };
  }, [scene]);

  useEffect(() => {
    scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.castShadow = false;
        mesh.receiveShadow = true;
        mesh.frustumCulled = false;
      }
    });
  }, [scene]);

  // Start embedded Idle animation cleanly
  const idleActionRef = useRef<THREE.AnimationAction | null>(null);
  useEffect(() => {
    const idle = actions['IdleV4.2(maya_head)'] ?? Object.values(actions)[0] ?? null;
    idleActionRef.current = idle;
    if (idle) {
      idle.reset().setEffectiveWeight(1).play();
    }
    return () => {
      idle?.fadeOut(0.2);
    };
  }, [actions]);

  useFrame((state, rawDelta) => {
    if (document.hidden) return;
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.getElapsedTime();
    const root = rootRef.current;
    if (!root) return;

    const speed = worldRuntime.droneSpeed;
    const isSprinting = worldRuntime.isBoosting && speed > 1.8;

    // Smooth blend targets: prevents ALL snapping between idle ↔ walk ↔ run!
    const targetLoco = THREE.MathUtils.clamp((speed - 0.12) / 2.2, 0, 1);
    const targetRun = isSprinting
      ? THREE.MathUtils.clamp((speed - 4.2) / 4.2, 0, 1)
      : THREE.MathUtils.clamp((speed - 5.2) / 4.5, 0, 1);

    locoBlendRef.current = dampVal(locoBlendRef.current, targetLoco, 9.5, dt);
    runBlendRef.current = dampVal(runBlendRef.current, targetRun, 7.5, dt);

    const loco = locoBlendRef.current;
    const run = runBlendRef.current;

    // The bind pose has outstretched arms. Keep the relaxed pose at full
    // weight and layer procedural strides on top of the mixer each frame.
    const idle = idleActionRef.current;
    if (idle) {
      idle.setEffectiveTimeScale(THREE.MathUtils.lerp(1.0, 0.55, loco));
    }

    // Track angular turn velocity for natural subtle body banking into corners
    let yawDelta = worldRuntime.droneYaw - prevYawRef.current;
    while (yawDelta > Math.PI) yawDelta -= Math.PI * 2;
    while (yawDelta < -Math.PI) yawDelta += Math.PI * 2;
    prevYawRef.current = worldRuntime.droneYaw;
    const targetBank = THREE.MathUtils.clamp((yawDelta / Math.max(dt, 0.008)) * 0.025 * loco, -0.1, 0.1);
    turnBankRef.current = dampVal(turnBankRef.current, targetBank, 9.0, dt);

    // Velocity-matched stride phase (1 full cycle = 2 steps)
    // Walk stride length ~1.45 m/step (0.725 * 2); Run stride length ~2.25 m/step
    const effectiveStrideLen = THREE.MathUtils.lerp(0.89, 1.48, run);
    if (speed > 0.14) {
      stridePhaseRef.current += (speed * Math.PI * dt) / effectiveStrideLen;
    } else {
      // Gently glide phase to the nearest neutral planted stance when stopping
      const nearestNeutral = Math.round(stridePhaseRef.current / Math.PI) * Math.PI;
      stridePhaseRef.current = dampVal(stridePhaseRef.current, nearestNeutral, 6.5, dt);
    }

    const p = stridePhaseRef.current;
    const sinP = Math.sin(p);
    const cosP = Math.cos(p);

    if (loco > 0.008) {
      root.updateWorldMatrix(true, false);

      // Leg stride amplitudes tuned for realistic human biomechanics (walk vs run)
      const legAmp = (0.48 + 0.36 * run) * loco;
      const lLeg = sinP * legAmp;
      const rLeg = -sinP * legAmp;

      // Natural backward knee flexion ONLY during swing/passing phase (never hyper-extends!)
      const lSwing = Math.max(0, cosP * 0.72 + 0.28);
      const rSwing = Math.max(0, -cosP * 0.72 + 0.28);
      const kneeAmp = (0.72 + 0.48 * run) * loco;
      const lKnee = -lSwing * kneeAmp;
      const rKnee = -rSwing * kneeAmp;

      // Subtle ankle heel-to-toe roll so shoes push off & land naturally
      const ankleAmp = (0.2 + 0.14 * run) * loco;
      const lAnkle = -sinP * ankleAmp + lSwing * 0.12 * loco;
      const rAnkle = sinP * ankleAmp + rSwing * 0.12 * loco;

      // Opposite arm swing + natural elbow flexion (bent ~90° when running!)
      const armAmp = (0.34 + 0.42 * run) * loco;
      const lArm = -sinP * armAmp;
      const rArm = sinP * armAmp;
      const baseElbow = (0.18 + 0.68 * run) * loco;
      const lElbow = baseElbow + Math.max(0, -sinP) * (0.22 + 0.18 * run) * loco;
      const rElbow = baseElbow + Math.max(0, sinP) * (0.22 + 0.18 * run) * loco;

      // Subtle pelvis sway + spine counter-twist + athletic forward lean + head stabilization
      const spineLean = (0.045 + 0.155 * run) * loco;
      const twist = sinP * (0.065 + 0.055 * run) * loco;

      rotateBoneAroundRootAxis(bones.leftUpLeg, root, 1, 0, 0, lLeg);
      rotateBoneAroundRootAxis(bones.rightUpLeg, root, 1, 0, 0, rLeg);
      rotateBoneAroundRootAxis(bones.leftLeg, root, 1, 0, 0, lKnee);
      rotateBoneAroundRootAxis(bones.rightLeg, root, 1, 0, 0, rKnee);
      rotateBoneAroundRootAxis(bones.leftFoot, root, 1, 0, 0, lAnkle);
      rotateBoneAroundRootAxis(bones.rightFoot, root, 1, 0, 0, rAnkle);

      rotateBoneAroundRootAxis(bones.leftArm, root, 1, 0, 0, lArm);
      rotateBoneAroundRootAxis(bones.rightArm, root, 1, 0, 0, rArm);
      rotateBoneAroundRootAxis(bones.leftForeArm, root, 1, 0, 0, lElbow);
      rotateBoneAroundRootAxis(bones.rightForeArm, root, 1, 0, 0, rElbow);

      // Slight pelvis sway + opposite chest counter-rotation
      rotateBoneAroundRootAxis(bones.hips, root, 0, 1, 0, -twist * 0.7);
      rotateBoneAroundRootAxis(bones.hips, root, 0, 0, 1, sinP * 0.024 * loco);
      rotateBoneAroundRootAxis(bones.spine, root, 1, 0, 0, spineLean);
      rotateBoneAroundRootAxis(bones.spine1, root, 0, 1, 0, twist);
      // Natural turn bank into corners
      rotateBoneAroundRootAxis(bones.spine, root, 0, 0, 1, -turnBankRef.current);
      // Keep head level and looking forward even during forward running lean
      rotateBoneAroundRootAxis(bones.head, root, 1, 0, 0, -spineLean * 0.65);

      // Grounded vertical hip arc: lowest at full leg spread (mid-stride contact),
      // rising gently through passing stance so feet stay planted (zero floating bounce!)
      const legSpreadDrop = (1 - Math.cos(legAmp * 0.72)) * 0.14;
      const passingLift = Math.abs(Math.cos(p)) * (0.032 + 0.038 * run) * loco;
      const targetRootY = Math.max(-0.045, passingLift - legSpreadDrop * 0.55);
      root.position.y = dampVal(root.position.y, targetRootY, 16, dt);
    } else {
      // Subtle grounded posture & gentle idle breath stabilization
      root.position.y = dampVal(root.position.y, 0, 12, dt);
    }

    // Subtle ground indicator beneath Ankit's shoes
    if (groundHaloRef.current) {
      const mat = groundHaloRef.current.material as THREE.MeshBasicMaterial;
      const targetOp = isSprinting ? 0.38 + Math.sin(t * 10) * 0.06 : 0.16;
      mat.opacity = dampVal(mat.opacity, targetOp, 8, dt);
      const s = isSprinting ? 1.18 : 1.0;
      groundHaloRef.current.scale.set(s, s, 1);
    }
  });

  return (
    <group>
      {/* Grounded contact shadow disc + subtle RenderX rim halo */}
      <mesh position={[0, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.48, 28]} />
        <meshBasicMaterial
          color="#050507"
          transparent
          opacity={0.48}
          depthWrite={false}
          polygonOffset
          polygonOffsetFactor={-4}
        />
      </mesh>
      <mesh ref={groundHaloRef} position={[0, 0.032, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.46, 0.55, 32]} />
        <meshBasicMaterial
          color="#E11D2E"
          transparent
          opacity={0.16}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          polygonOffset
          polygonOffsetFactor={-4}
        />
      </mesh>

      <group ref={rootRef} rotation={[0, Math.PI, 0]}>
        <group position={[0, metric.sole, 0]} scale={metric.scale}>
          <primitive object={scene} />
        </group>
      </group>
    </group>
  );
}

useGLTF.preload(ANKIT_MODEL);
