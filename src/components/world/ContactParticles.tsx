'use client';

import { useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { MeshSurfaceSampler } from 'three/examples/jsm/math/MeshSurfaceSampler.js';
import { createXRMonogramShapes } from './XRMonogram';
import { useWorldStore, type DeviceTier } from '@/store/useWorldStore';

// Match XRMonogram.tsx exact transform & extrusion profile
const EXTRUDE_DEPTH = 0.44;
const BASE_FLOAT_Y = 2.35;

const PARTICLE_COUNTS: Record<DeviceTier, number> = {
  high: 10000,
  medium: 5500,
  low: 2000,
};

const VERTEX_SHADER = /* glsl */ `
  uniform float uDissolve;
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uReducedMotion;
  uniform float uPointScale;

  attribute vec3 aOrigin;
  attribute vec3 aTarget;
  attribute float aRand;
  attribute float aSize;
  attribute vec3 aColor;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float motion = 1.0 - uReducedMotion;

    // 0.00 - 0.15: particles stay hidden while solid XRMonogram gleams cleanly
    float revealAlpha = smoothstep(0.11, 0.24, uDissolve);

    // Staggered morph progression: guarantees full arrival at uDissolve = 1.0
    float localP = clamp((uDissolve - 0.12 - aRand * 0.14) / 0.74, 0.0, 1.0);
    float easeP = smoothstep(0.0, 1.0, localP);

    // Base interpolation from monogram surface to elliptical portal halo
    vec3 pos = mix(aOrigin, aTarget, easeP);

    // 0.15 - 0.65: outward radial burst + smooth sinusoidal curl turbulence
    float burst = sin(localP * 3.14159265);
    vec2 radialXY = length(aOrigin.xy) > 0.001 ? normalize(aOrigin.xy) : vec2(1.0, 0.0);
    vec3 outwardDir = normalize(vec3(radialXY * (0.75 + aRand * 0.65), (aRand - 0.5) * 1.4));
    float burstAmp = burst * (0.85 + aRand * 1.15);
    pos += outwardDir * burstAmp;

    // Smooth sinusoidal curl-like swirl turbulence peaking mid-dissolve
    float swirlPhase = uTime * 0.9 * motion + aRand * 6.2831853;
    vec3 curl = vec3(
      sin(aOrigin.y * 1.7 + swirlPhase) + cos(aOrigin.z * 2.2 - swirlPhase * 0.7),
      cos(aOrigin.x * 1.5 - swirlPhase * 0.85) + sin(aOrigin.y * 1.9 + swirlPhase * 0.5),
      sin(aOrigin.x * 1.4 + aOrigin.y * 1.6 + swirlPhase * 0.9)
    );
    pos += curl * burst * 0.48;

    // 0.65 - 1.00: gentle slow-breathing elliptical halo drift (frozen if reducedMotion)
    float haloWeight = smoothstep(0.58, 1.0, localP) * motion;
    float breath = sin(uTime * 0.75 + aRand * 6.2831853) * 0.085;
    float angleDrift = uTime * 0.16 * (aRand > 0.5 ? 1.0 : -1.0) * haloWeight;
    float cs = cos(angleDrift);
    float sn = sin(angleDrift);
    vec2 driftedXY = vec2(pos.x * cs - pos.y * sn * 0.06, pos.y + breath);
    pos.x = mix(pos.x, driftedXY.x, haloWeight);
    pos.y = mix(pos.y, driftedXY.y, haloWeight);
    pos.z += cos(uTime * 0.55 + aRand * 12.566) * 0.14 * haloWeight;

    // Subtle twinkle shimmer on settled halo particles
    float shimmer = 0.78 + 0.22 * sin(uTime * (2.2 + aRand * 2.4) * motion + aRand * 40.0);
    vColor = aColor * (0.95 + burst * 0.45);
    vAlpha = revealAlpha * mix(0.62, 0.95, shimmer) * mix(0.9, 1.0, easeP);

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float dist = max(1.5, -mvPosition.z);
    float sizeFactor = (uPointScale * aSize * uPixelRatio) / dist;
    gl_PointSize = clamp(sizeFactor * (1.0 + burst * 0.35), 1.5, 22.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;

    // Crisp luminous core with soft additive halo falloff
    float core = smoothstep(0.5, 0.04, d);
    float glow = pow(core, 2.2);
    vec3 finalColor = mix(vColor, vec3(1.0, 0.96, 0.90), smoothstep(0.24, 0.0, d) * 0.45);

    gl_FragColor = vec4(finalColor, glow * vAlpha);
  }
`;

function seededRandom(seedStart: number): () => number {
  let seed = seedStart;
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

export interface ContactParticlesProps {
  /** Normalized dissolve progress in [0, 1]. Ignored if dissolveRef is provided. */
  progress?: number;
  /** Optional mutable ref for zero-rerender GSAP / scroll-driven updates. */
  dissolveRef?: MutableRefObject<number>;
}

export function ContactParticles({ progress = 0, dissolveRef }: ContactParticlesProps) {
  const pointsRef = useRef<THREE.Points>(null);
  const deviceTier = useWorldStore((s) => s.deviceTier);
  const reducedMotion = useWorldStore((s) => s.reducedMotion);
  const gl = useThree((s) => s.gl);

  const count = PARTICLE_COUNTS[deviceTier];

  const { geometry, material } = useMemo(() => {
    // 1. Recreate exact XRMonogram surface geometry for sampling
    const shapes = createXRMonogramShapes();
    const sourceGeo = new THREE.ExtrudeGeometry(shapes, {
      depth: EXTRUDE_DEPTH,
      bevelEnabled: true,
      bevelThickness: 0.065,
      bevelSize: 0.048,
      bevelOffset: 0,
      bevelSegments: 4,
      curveSegments: 8,
    });
    sourceGeo.translate(0, 0, -EXTRUDE_DEPTH * 0.5);
    sourceGeo.computeVertexNormals();

    const tempMat = new THREE.MeshBasicMaterial();
    const tempMesh = new THREE.Mesh(sourceGeo, tempMat);
    const sampler = new MeshSurfaceSampler(tempMesh).build();

    const origins = new Float32Array(count * 3);
    const targets = new Float32Array(count * 3);
    const rands = new Float32Array(count);
    const sizes = new Float32Array(count);
    const colors = new Float32Array(count * 3);

    const rand = seededRandom(70431);
    const sampled = new THREE.Vector3();

    const cCream = new THREE.Color('#F8E3C7');
    const cCrimson = new THREE.Color('#E11D2E');
    const cSilver = new THREE.Color('#E4E4E7');

    for (let i = 0; i < count; i++) {
      sampler.sample(sampled);

      const i3 = i * 3;
      origins[i3] = sampled.x;
      origins[i3 + 1] = sampled.y;
      origins[i3 + 2] = sampled.z;

      // Elliptical portal halo ring framing "Start a project" with clear dark center
      // rx = 3.5..4.6, ry = 2.2..3.0
      const angle = rand() * Math.PI * 2;
      const bandT = Math.pow(rand(), 0.85); // slightly denser near inner crisp rim
      const rx = 3.5 + bandT * 1.1;
      const ry = 2.2 + bandT * 0.8;
      const rz = (rand() - 0.5) * 0.95;

      targets[i3] = Math.cos(angle) * rx;
      targets[i3 + 1] = Math.sin(angle) * ry;
      targets[i3 + 2] = rz;

      rands[i] = rand();
      sizes[i] = 0.72 + rand() * 0.92;

      // Color distribution: Warm Cream 55%, Signal Crimson 30%, Silver 15%
      const cRoll = rand();
      const picked = cRoll < 0.55 ? cCream : cRoll < 0.85 ? cCrimson : cSilver;
      colors[i3] = picked.r;
      colors[i3 + 1] = picked.g;
      colors[i3 + 2] = picked.b;
    }

    // Dispose temporary sampling mesh & source geometry immediately
    sourceGeo.dispose();
    tempMat.dispose();

    const bufferGeo = new THREE.BufferGeometry();
    bufferGeo.setAttribute('position', new THREE.BufferAttribute(origins, 3));
    bufferGeo.setAttribute('aOrigin', new THREE.BufferAttribute(origins, 3));
    bufferGeo.setAttribute('aTarget', new THREE.BufferAttribute(targets, 3));
    bufferGeo.setAttribute('aRand', new THREE.BufferAttribute(rands, 1));
    bufferGeo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    bufferGeo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    // Generous bounding sphere so particles never frustum-cull during burst/halo
    bufferGeo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), 7.5);

    const shaderMat = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms: {
        uDissolve: { value: 0 },
        uTime: { value: 0 },
        uPixelRatio: { value: Math.min(gl.getPixelRatio(), 2) },
        uReducedMotion: { value: 0 },
        uPointScale: { value: deviceTier === 'high' ? 42 : deviceTier === 'medium' ? 46 : 56 },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    return { geometry: bufferGeo, material: shaderMat };
  }, [count, deviceTier, gl]);

  // Dispose GPU buffers & shader material cleanly on unmount or tier change
  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((state) => {
    const rawP = dissolveRef ? dissolveRef.current : progress;
    const p = THREE.MathUtils.clamp(rawP, 0, 1);

    material.uniforms.uDissolve.value = p;
    material.uniforms.uTime.value = reducedMotion ? 0 : state.clock.elapsedTime;
    material.uniforms.uReducedMotion.value = reducedMotion ? 1 : 0;
    material.uniforms.uPixelRatio.value = Math.min(state.gl.getPixelRatio(), 2);

    if (pointsRef.current) {
      // Skip draw call entirely while virtually invisible (0.00 - 0.11)
      pointsRef.current.visible = p > 0.105;
    }
  });

  return (
    <points
      ref={pointsRef}
      position={[0, BASE_FLOAT_Y, 0]}
      geometry={geometry}
      material={material}
      frustumCulled={false}
      name="contact-particles-halo"
    />
  );
}

export default ContactParticles;
