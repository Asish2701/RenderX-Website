'use client';

import React, { useEffect, useMemo, useRef, type ReactNode } from 'react';
import * as THREE from 'three';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { Environment, Lightformer, MeshReflectorMaterial } from '@react-three/drei';
import { WORLD_ZONES, type ZoneMeta } from '@/components/world/worldConfig';
import { useWorldStore, type ZoneId } from '@/store/useWorldStore';
import { sound } from '@/lib/sound';

export interface StudioStageProps {
  zoneSlots?: Partial<Record<ZoneId, ReactNode>>;
  visibleZones?: Partial<Record<ZoneId, boolean>>;
}

const PORTAL_ZONES = WORLD_ZONES.filter((z) => z.id !== 'contact');

const ZONE_SCROLL_STOPS: Record<Exclude<ZoneId, 'contact'>, number> = {
  product: 0.24,
  apparel: 0.37,
  video: 0.5,
  podcast: 0.63,
  brand: 0.76,
  web: 0.88,
};

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function computeZoneFocusWeight(
  zoneId: Exclude<ZoneId, 'contact'>,
  activeZone: ZoneId | null,
  hoveredZone: ZoneId | null,
  scrollProgress: number,
): number {
  if (activeZone === zoneId) return 1.0;
  if (activeZone !== null) return 0.0;
  const stop = ZONE_SCROLL_STOPS[zoneId];
  const dist = Math.abs(scrollProgress - stop);
  const sigma = 0.088;
  let w = Math.exp(-(dist * dist) / (2 * sigma * sigma));
  if (hoveredZone === zoneId) {
    w = Math.max(w, 0.76);
  }
  return w;
}

/* -------------------------------------------------------------------------- */
/* Soft Procedural Floor Pool & Contact-Shadow AO Textures                    */
/* -------------------------------------------------------------------------- */

function createLightPoolTexture(size = 256): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const half = size / 2;
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0.0, 'rgba(255, 240, 218, 0.92)');
  grad.addColorStop(0.28, 'rgba(248, 227, 199, 0.56)');
  grad.addColorStop(0.62, 'rgba(225, 29, 46, 0.16)');
  grad.addColorStop(0.86, 'rgba(127, 29, 29, 0.04)');
  grad.addColorStop(1.0, 'rgba(0, 0, 0, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createContactShadowTexture(size = 256): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const half = size / 2;
  const grad = ctx.createRadialGradient(half, half, half * 0.08, half, half, half);
  grad.addColorStop(0.0, 'rgba(0, 0, 0, 0.72)');
  grad.addColorStop(0.45, 'rgba(0, 0, 0, 0.42)');
  grad.addColorStop(0.75, 'rgba(0, 0, 0, 0.14)');
  grad.addColorStop(1.0, 'rgba(0, 0, 0, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/* -------------------------------------------------------------------------- */
/* Soft Additive GLSL Volumetric Spotlight Cone                               */
/* -------------------------------------------------------------------------- */

const SPOT_CONE_VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vViewNormal;
  varying vec3 vViewDir;

  void main() {
    vUv = uv;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vViewNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const SPOT_CONE_FRAG = /* glsl */ `
  uniform float uIntensity;
  uniform vec3 uColorTop;
  uniform vec3 uColorBottom;

  varying vec2 vUv;
  varying vec3 vViewNormal;
  varying vec3 vViewDir;

  void main() {
    // Soft Fresnel edge fade so cone edges read softly without sharp geometry lines
    float ndotv = abs(dot(normalize(vViewNormal), normalize(vViewDir)));
    float edgeFade = pow(ndotv, 1.55);

    // Smooth vertical falloff: feather near floor (0.0) and near overhead fixture (1.0)
    float bottomFade = smoothstep(0.0, 0.2, vUv.y);
    float topFade = 1.0 - smoothstep(0.5, 1.0, vUv.y);
    float vertical = bottomFade * (0.42 + 0.58 * topFade) * smoothstep(1.0, 0.82, vUv.y);

    vec3 col = mix(uColorBottom, uColorTop, vUv.y);
    float alpha = edgeFade * vertical * uIntensity;
    if (alpha < 0.002) discard;

    gl_FragColor = vec4(col * 0.72, clamp(alpha, 0.0, 0.28));
  }
`;

function createSpotlightConeMaterial(
  colorTop = '#F8E3C7',
  colorBottom = '#F4D8BE',
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: SPOT_CONE_VERT,
    fragmentShader: SPOT_CONE_FRAG,
    uniforms: {
      uIntensity: { value: 0.06 },
      uColorTop: { value: new THREE.Color(colorTop) },
      uColorBottom: { value: new THREE.Color(colorBottom) },
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
}

const BADGE_LABELS: Record<Exclude<ZoneId, 'contact'>, string> = {
  apparel: '01 APPAREL',
  product: '02 PRODUCTS',
  video: '03 VIDEO',
  podcast: '04 PODCASTS',
  brand: '05 BRANDING',
  web: '06 WEB & APPS',
};

/* -------------------------------------------------------------------------- */
/* Procedural Cyclorama Dome (zero external downloads)                        */
/* -------------------------------------------------------------------------- */

const CYCLORAMA_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const CYCLORAMA_FRAG = /* glsl */ `
  varying vec2 vUv;

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  void main() {
    float h = clamp(vUv.y, 0.0, 1.0);
    vec3 voidBlack = vec3(0.0196, 0.0196, 0.0196);   // #050505
    vec3 burgundyBand = vec3(0.086, 0.031, 0.043);   // #16080b
    vec3 midCharcoal = vec3(0.036, 0.022, 0.025);

    // Smooth horizon glow rising from floor edge and fading to obsidian zenith
    float band = smoothstep(0.0, 0.22, h) * (1.0 - smoothstep(0.22, 0.62, h));
    float upperFade = smoothstep(0.45, 0.95, h);

    vec3 col = mix(voidBlack, burgundyBand, band);
    col = mix(col, midCharcoal, smoothstep(0.32, 0.52, h) * (1.0 - upperFade) * 0.45);
    col = mix(col, voidBlack, upperFade);

    // Subtle 8-bit anti-banding dither
    col += (hash12(gl_FragCoord.xy) - 0.5) * 0.004;

    gl_FragColor = vec4(col, 1.0);
  }
`;

function CycloramaDome() {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: CYCLORAMA_VERT,
        fragmentShader: CYCLORAMA_FRAG,
        side: THREE.BackSide,
        depthWrite: false,
      }),
    [],
  );

  useEffect(() => {
    return () => {
      material.dispose();
    };
  }, [material]);

  return (
    <group name="cyclorama-dome">
      <mesh position={[0, 10, 0]} material={material} renderOrder={-10}>
        <cylinderGeometry args={[38, 38, 24, 72, 1, true]} />
      </mesh>
      <mesh position={[0, 21.95, 0]} rotation={[Math.PI / 2, 0, 0]} renderOrder={-10}>
        <circleGeometry args={[38.1, 48]} />
        <meshBasicMaterial color="#050505" depthWrite={false} />
      </mesh>
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/* Architectural Polar-Grid Floor Overlay                                     */
/* -------------------------------------------------------------------------- */

const POLAR_GRID_VERT = /* glsl */ `
  varying vec2 vWorldXZ;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldXZ = wp.xz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const POLAR_GRID_FRAG = /* glsl */ `
  varying vec2 vWorldXZ;

  void main() {
    float r = length(vWorldXZ);
    if (r > 27.6) discard;

    // Fade smoothly past 18 m into the obsidian void
    float fade = 1.0 - smoothstep(18.0, 26.8, r);
    float innerFade = smoothstep(1.9, 3.0, r);

    // Concentric rings every 2.5 m (crisp anti-aliased hairlines)
    float ringFreq = 2.5;
    float dRing = abs(fract(r / ringFreq + 0.5) - 0.5) * ringFreq;
    float rw = max(fwidth(r) * 1.15, 0.018);
    float ringLine = 1.0 - smoothstep(0.0, rw, dRing);

    // Architectural studio accent rings at orbital zone radius (13.4 m) and hero radius (6.5 m)
    float dOrbit = abs(r - 13.4);
    float orbitLine = 1.0 - smoothstep(0.0, max(fwidth(r) * 1.4, 0.03), dOrbit);
    float dMid = abs(r - 6.5);
    float midLine = 1.0 - smoothstep(0.0, max(fwidth(r) * 1.2, 0.024), dMid);

    // 16 radial spokes (every 22.5 deg)
    float angle = atan(vWorldXZ.y, vWorldXZ.x);
    float spokeCount = 16.0;
    float aUnit = (angle + 3.14159265) / 6.28318530 * spokeCount;
    float dSpoke = abs(fract(aUnit + 0.5) - 0.5) * (6.28318530 / spokeCount) * r;
    float sw = max(fwidth(dSpoke) * 1.15, 0.016);
    float spokeLine = (1.0 - smoothstep(0.0, sw, dSpoke)) * innerFade;

    vec3 gridCol = vec3(0.153, 0.153, 0.165);     // #27272A
    vec3 crimsonHint = vec3(0.882, 0.114, 0.180); // #E11D2E

    float gridAlpha = max(ringLine * 0.28, spokeLine * 0.16) * fade;
    gridAlpha = max(gridAlpha, midLine * 0.22 * fade);
    gridAlpha = max(gridAlpha, orbitLine * 0.34 * fade);

    vec3 col = mix(gridCol, vec3(0.28, 0.25, 0.25), orbitLine * 0.45);
    // Faint warm crimson ground reflection aura directly beneath centerpiece
    float coreAura = exp(-r * r * 0.085) * 0.12;
    col = mix(col, crimsonHint, coreAura / max(gridAlpha + coreAura, 0.0001));

    float totalAlpha = clamp(gridAlpha + coreAura * 0.45, 0.0, 0.55);
    if (totalAlpha < 0.004) discard;

    gl_FragColor = vec4(col, totalAlpha);
  }
`;

function StageFloor() {
  const deviceTier = useWorldStore((s) => s.deviceTier);

  const gridMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: POLAR_GRID_VERT,
        fragmentShader: POLAR_GRID_FRAG,
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      }),
    [],
  );

  useEffect(() => {
    return () => {
      gridMaterial.dispose();
    };
  }, [gridMaterial]);

  return (
    <group name="stage-floor">
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 0]}
        receiveShadow={deviceTier !== 'low'}
      >
        <circleGeometry args={[28, 96]} />
        {deviceTier === 'high' ? (
          <MeshReflectorMaterial
            resolution={256}
            mirror={0.28}
            mixBlur={0.9}
            mixStrength={0.78}
            blur={[120, 40]}
            roughness={0.72}
            metalness={0.34}
            color="#141419"
            depthScale={0}
          />
        ) : deviceTier === 'medium' ? (
          <meshStandardMaterial
            color="#15151b"
            roughness={0.38}
            metalness={0.52}
            envMapIntensity={0.95}
          />
        ) : (
          <meshStandardMaterial color="#131318" roughness={0.58} metalness={0.25} />
        )}
      </mesh>

      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.005, 0]}
        material={gridMaterial}
        renderOrder={1}
      >
        <circleGeometry args={[27.8, 96]} />
      </mesh>
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/* Zero-KB Procedural Studio IBL + Lighting Rig                               */
/* -------------------------------------------------------------------------- */

function StudioLighting() {
  const deviceTier = useWorldStore((s) => s.deviceTier);

  return (
    <>
      <Environment resolution={256} frames={1} environmentIntensity={1.48}>
        {/* Overhead warm cream softbox key */}
        <Lightformer
          form="rect"
          intensity={3.4}
          color="#F8E3C7"
          position={[4, 9, 6]}
          rotation={[Math.PI / 2.6, -0.35, 0]}
          scale={[10, 4, 1]}
        />
        {/* Cool neutral left fill strip */}
        <Lightformer
          form="rect"
          intensity={1.75}
          color="#d4d4d8"
          position={[-9, 5, 4]}
          rotation={[0, Math.PI / 2.4, 0]}
          scale={[8, 3, 1]}
        />
        {/* Front-key warm ivory softbox so the 3D XR Monogram face gleams cleanly */}
        <Lightformer
          form="rect"
          intensity={3.2}
          color="#F8E3C7"
          position={[0, 3.8, 12]}
          rotation={[0.25, Math.PI, 0]}
          scale={[14, 6, 1]}
        />
        {/* Diagonal front-right sheen strip for brushed gunmetal reflection */}
        <Lightformer
          form="rect"
          intensity={2.5}
          color="#fdeee0"
          position={[8, 2.6, 10]}
          rotation={[0.1, -2.4, 0]}
          scale={[6, 9, 1]}
        />
        {/* Signal Crimson dramatic rear-left rim */}
        <Lightformer
          form="rect"
          intensity={3.4}
          color="#E11D2E"
          position={[-8, 3.5, -10]}
          rotation={[0, 0.55, 0]}
          scale={[6, 5, 1]}
        />
        {/* Deep Burgundy right edge kicker */}
        <Lightformer
          form="ring"
          intensity={2.4}
          color="#7F1D1D"
          position={[9, 4, -7]}
          rotation={[0, -Math.PI / 2.5, 0]}
          scale={5}
        />
        {/* Soft front-bottom warm bounce so lower XR monogram legs gleam */}
        <Lightformer
          form="rect"
          intensity={2.8}
          color="#F8E3C7"
          position={[0, -1.6, 10]}
          rotation={[-0.3, Math.PI, 0]}
          scale={[12, 4, 1]}
        />
        {/* Soft floor bounce */}
        <Lightformer
          form="rect"
          intensity={0.75}
          color="#464044"
          position={[0, -3, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[20, 20, 1]}
        />
      </Environment>

      <ambientLight intensity={0.56} color="#faf3ea" />
      <hemisphereLight args={['#fff2e0', '#2b181d', 0.78]} />

      {/* Single shadow-casting hero key light */}
      <directionalLight
        position={[7, 13, 9]}
        intensity={2.35}
        color="#F8E3C7"
        castShadow={deviceTier !== 'low'}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.00035}
        shadow-normalBias={0.03}
        shadow-radius={4}
        shadow-camera-near={1}
        shadow-camera-far={44}
        shadow-camera-left={-18}
        shadow-camera-right={18}
        shadow-camera-top={18}
        shadow-camera-bottom={-18}
      />

      {/* Dramatic rear-left Signal Crimson rim */}
      <directionalLight position={[-11, 5.5, -12]} intensity={1.75} color="#E11D2E" />

      {/* Gentle front-right cool fill so dark wood, cotton, metal & leather hold rich detail */}
      <directionalLight position={[9, 6, 12]} intensity={0.95} color="#e5e7eb" />

      {/* Deep burgundy right kicker */}
      <directionalLight position={[12, 4.5, -8]} intensity={0.85} color="#7F1D1D" />
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* Subtle Floating Studio Dust Motes                                          */
/* -------------------------------------------------------------------------- */

const DUST_VERT = /* glsl */ `
  attribute float aScale;
  attribute float aPhase;
  attribute vec3 aColor;
  uniform float uTime;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec3 p = position;
    float t = uTime * 0.22 + aPhase * 6.28318;
    p.x += sin(t * 0.7 + aPhase * 12.0) * 0.28;
    p.y += sin(t * 0.55) * 0.34;
    p.z += cos(t * 0.65 + aPhase * 9.0) * 0.28;

    vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mvPos;
    gl_PointSize = clamp(aScale * (180.0 / max(-mvPos.z, 1.0)), 1.5, 14.0);

    vColor = aColor;
    vAlpha = 0.26 + 0.22 * sin(t * 1.15);
  }
`;

const DUST_FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float glow = smoothstep(0.5, 0.05, d);
    gl_FragColor = vec4(vColor, glow * glow * vAlpha);
  }
`;

function StudioDustMotes() {
  const deviceTier = useWorldStore((s) => s.deviceTier);
  const reducedMotion = useWorldStore((s) => s.reducedMotion);

  const count = deviceTier === 'high' ? 160 : deviceTier === 'medium' ? 80 : 0;

  const { geometry, material } = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const safeCount = Math.max(count, 1);
    const positions = new Float32Array(safeCount * 3);
    const scales = new Float32Array(safeCount);
    const phases = new Float32Array(safeCount);
    const colors = new Float32Array(safeCount * 3);

    const cream = new THREE.Color('#F8E3C7');
    const crimson = new THREE.Color('#E11D2E');

    let seed = 7021;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < safeCount; i++) {
      const theta = rand() * Math.PI * 2;
      const radius = 2.6 + Math.pow(rand(), 0.7) * 18.0;
      positions[i * 3] = Math.cos(theta) * radius;
      positions[i * 3 + 1] = 0.45 + rand() * 7.2;
      positions[i * 3 + 2] = Math.sin(theta) * radius;

      scales[i] = 0.14 + rand() * 0.24;
      phases[i] = rand();

      const c = rand() > 0.32 ? cream : crimson;
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.ShaderMaterial({
      vertexShader: DUST_VERT,
      fragmentShader: DUST_FRAG,
      uniforms: {
        uTime: { value: 0 },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    return { geometry: geo, material: mat };
  }, [count]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((_, rawDelta) => {
    if (count === 0 || reducedMotion) return;
    material.uniforms.uTime.value += Math.min(rawDelta, 0.05);
  });

  if (count === 0) return null;

  return <points name="studio-dust-motes" geometry={geometry} material={material} frustumCulled={false} />;
}

/* -------------------------------------------------------------------------- */
/* Canvas Floor Index Badge Texture                                           */
/* -------------------------------------------------------------------------- */

function createPortalBadgeTexture(label: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 96;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Thin obsidian pill backing
  const padX = 24;
  const padY = 14;
  const w = canvas.width - padX * 2;
  const h = canvas.height - padY * 2;
  const radius = h / 2;

  ctx.beginPath();
  ctx.roundRect(padX, padY, w, h, radius);
  ctx.fillStyle = 'rgba(10, 10, 13, 0.82)';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(248, 227, 199, 0.28)';
  ctx.stroke();

  // Leading crimson indicator dot
  ctx.beginPath();
  ctx.arc(padX + 34, canvas.height / 2, 6, 0, Math.PI * 2);
  ctx.fillStyle = '#E11D2E';
  ctx.fill();

  // Label typography
  ctx.font = '600 30px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#F8E3C7';
  ctx.fillText(label, canvas.width / 2 + 10, canvas.height / 2 + 1);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/* -------------------------------------------------------------------------- */
/* Minimalist Architectural Pedestal Marker (Stage 1 empty zone slots)        */
/* -------------------------------------------------------------------------- */

function MinimalPedestalMarker({ radius, highlighted }: { radius: number; highlighted: boolean }) {
  const beamMatRef = useRef<THREE.MeshBasicMaterial | null>(null);
  const rimMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const reducedMotion = useWorldStore((s) => s.reducedMotion);

  const beamGradient = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 4;
    canvas.height = 128;
    const ctx = canvas.getContext('2d')!;
    const grad = ctx.createLinearGradient(0, 0, 0, 128);
    grad.addColorStop(0.0, 'rgba(225, 29, 46, 0.0)');
    grad.addColorStop(0.45, 'rgba(225, 29, 46, 0.14)');
    grad.addColorStop(0.88, 'rgba(225, 29, 46, 0.42)');
    grad.addColorStop(1.0, 'rgba(248, 227, 199, 0.65)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 4, 128);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  useEffect(() => {
    return () => {
      beamGradient.dispose();
    };
  }, [beamGradient]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const pulse = reducedMotion ? 1 : 0.88 + Math.sin(state.clock.elapsedTime * 1.45) * 0.12;
    if (beamMatRef.current) {
      const targetOpacity = (highlighted ? 0.46 : 0.22) * pulse;
      beamMatRef.current.opacity = THREE.MathUtils.damp(beamMatRef.current.opacity, targetOpacity, 5, dt);
    }
    if (rimMatRef.current) {
      const targetEmissive = (highlighted ? 1.4 : 0.55) * pulse;
      rimMatRef.current.emissiveIntensity = THREE.MathUtils.damp(
        rimMatRef.current.emissiveIntensity,
        targetEmissive,
        5,
        dt,
      );
    }
  });

  const plinthRadius = Math.min(radius * 0.52, 1.25);

  return (
    <group name="stage-pedestal-marker">
      {/* Lower beveled riser */}
      <mesh position={[0, 0.07, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[plinthRadius, plinthRadius + 0.12, 0.14, 48]} />
        <meshStandardMaterial color="#111114" roughness={0.42} metalness={0.28} />
      </mesh>
      {/* Upper carbon cap */}
      <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[plinthRadius * 0.72, plinthRadius * 0.78, 0.16, 48]} />
        <meshStandardMaterial color="#15151a" roughness={0.32} metalness={0.55} />
      </mesh>
      {/* Recessed crimson halo collar */}
      <mesh position={[0, 0.145, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[plinthRadius - 0.02, 0.016, 12, 64]} />
        <meshStandardMaterial
          ref={rimMatRef}
          color="#b81624"
          emissive="#E11D2E"
          emissiveIntensity={0.55}
          metalness={0.65}
          roughness={0.22}
          toneMapped={false}
        />
      </mesh>
      {/* Subtle vertical light shaft */}
      <mesh position={[0, 1.85, 0]}>
        <cylinderGeometry args={[0.04, plinthRadius * 0.52, 3.1, 32, 1, true]} />
        <meshBasicMaterial
          ref={beamMatRef}
          map={beamGradient}
          transparent
          opacity={0.22}
          depthWrite={false}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      {/* Tiny brushed cream finial pin */}
      <mesh position={[0, 0.48, 0]}>
        <cylinderGeometry args={[0.022, 0.028, 0.36, 16]} />
        <meshStandardMaterial color="#F8E3C7" metalness={0.9} roughness={0.22} />
      </mesh>
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/* Clickable Orbital Floor Portal (01–06)                                     */
/* -------------------------------------------------------------------------- */

function OrbitalPortal({
  zone,
  slot,
  visible = true,
  poolTexture,
  contactShadowTexture,
}: {
  zone: ZoneMeta;
  slot?: ReactNode;
  visible?: boolean;
  poolTexture: THREE.CanvasTexture;
  contactShadowTexture: THREE.CanvasTexture;
}) {
  const activeZone = useWorldStore((s) => s.activeZone);
  const hoveredZone = useWorldStore((s) => s.hoveredZone);
  const setHoveredZone = useWorldStore((s) => s.setHoveredZone);
  const flyToZone = useWorldStore((s) => s.flyToZone);
  const reducedMotion = useWorldStore((s) => s.reducedMotion);
  const deviceTier = useWorldStore((s) => s.deviceTier);

  const isActive = activeZone === zone.id;
  const isHovered = hoveredZone === zone.id;
  const highlighted = isActive || isHovered;
  const portalId = zone.id as Exclude<ZoneId, 'contact'>;

  const ringGroupRef = useRef<THREE.Group | null>(null);
  const outerRingMatRef = useRef<THREE.MeshBasicMaterial | null>(null);
  const badgeMatRef = useRef<THREE.MeshBasicMaterial | null>(null);
  const poolMatRef = useRef<THREE.MeshBasicMaterial | null>(null);
  const spotLightRef = useRef<THREE.PointLight | null>(null);
  const focusWeightRef = useRef(0.25);

  const badgeLabel = BADGE_LABELS[portalId];
  const badgeTexture = useMemo(() => createPortalBadgeTexture(badgeLabel), [badgeLabel]);
  const coneMaterial = useMemo(
    () => createSpotlightConeMaterial('#FFF2DF', '#F3D4B8'),
    [],
  );

  useEffect(() => {
    return () => {
      badgeTexture.dispose();
    };
  }, [badgeTexture]);

  useEffect(() => {
    return () => {
      coneMaterial.dispose();
    };
  }, [coneMaterial]);

  useEffect(() => {
    return () => {
      if (useWorldStore.getState().hoveredZone === zone.id) {
        useWorldStore.getState().setHoveredZone(null, null);
        if (typeof document !== 'undefined') document.body.style.cursor = '';
      }
    };
  }, [zone.id]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const store = useWorldStore.getState();
    const targetFocus = computeZoneFocusWeight(
      portalId,
      store.activeZone,
      store.hoveredZone,
      store.scrollProgress,
    );
    focusWeightRef.current = reducedMotion
      ? targetFocus
      : THREE.MathUtils.damp(focusWeightRef.current, targetFocus, 5.2, dt);

    const fw = focusWeightRef.current;
    // Non-focused zones gently dim to 0.30–0.42 while remaining clearly readable
    const energy = 0.30 + 0.70 * fw;
    const pulse = reducedMotion ? 1 : 0.94 + Math.sin(state.clock.elapsedTime * 2.1 + zone.rotY) * 0.06;

    if (ringGroupRef.current) {
      const targetScale = isHovered ? 1.035 : isActive ? 1.015 : 1.0;
      const s = THREE.MathUtils.damp(ringGroupRef.current.scale.x, targetScale, 6, dt);
      ringGroupRef.current.scale.set(s, 1, s);
    }
    if (outerRingMatRef.current) {
      const targetOpacity = (isActive ? 0.95 : isHovered ? 0.88 : 0.32 + 0.38 * fw) * pulse;
      outerRingMatRef.current.opacity = THREE.MathUtils.damp(
        outerRingMatRef.current.opacity,
        targetOpacity,
        6,
        dt,
      );
      const targetColor = highlighted || fw > 0.7 ? '#E11D2E' : '#F8E3C7';
      outerRingMatRef.current.color.lerp(new THREE.Color(targetColor), Math.min(1, dt * 6));
    }
    if (badgeMatRef.current) {
      const targetOpacity = isActive ? 0.2 : isHovered ? 1.0 : 0.45 + 0.45 * fw;
      badgeMatRef.current.opacity = THREE.MathUtils.damp(
        badgeMatRef.current.opacity,
        targetOpacity,
        6,
        dt,
      );
    }
    if (poolMatRef.current) {
      const targetPool = visible ? (0.18 + 0.56 * fw) * pulse : 0;
      poolMatRef.current.opacity = THREE.MathUtils.damp(
        poolMatRef.current.opacity,
        targetPool,
        5.5,
        dt,
      );
    }
    coneMaterial.uniforms.uIntensity.value = visible
      ? (isActive ? 0.075 : 0.03 + 0.14 * fw) * pulse
      : 0;
    if (spotLightRef.current) {
      const targetLight = !visible ? 0 : deviceTier === 'low' ? 0 : 0.8 + 3.4 * energy * fw;
      spotLightRef.current.intensity = THREE.MathUtils.damp(
        spotLightRef.current.intensity,
        targetLight,
        5.2,
        dt,
      );
    }
  });

  const handleOver = (e: ThreeEvent<PointerEvent>) => {
    if (isActive || !visible) return;
    e.stopPropagation();
    setHoveredZone(zone.id, zone.label);
    if (typeof document !== 'undefined') {
      document.body.style.cursor = 'pointer';
    }
  };

  const handleOut = () => {
    if (useWorldStore.getState().hoveredZone === zone.id) {
      setHoveredZone(null, null);
      if (typeof document !== 'undefined') {
        document.body.style.cursor = '';
      }
    }
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    if (isActive || !visible) return;
    e.stopPropagation();
    if (useWorldStore.getState().audioEnabled) {
      sound.setEnabled(true);
      sound.playUiClick();
    }
    flyToZone(zone.id);
  };

  const r = zone.portalRadius;

  return (
    <group
      name={`zone-portal-${zone.id}`}
      position={zone.position}
      rotation={[0, zone.rotY, 0]}
      visible={visible}
    >
      {/* Lightweight fake volumetric spotlight cone descending from y = 10.5 m (ALL tiers — 1 draw call!) */}
      <mesh
        position={[0, 5.25, 0]}
        material={coneMaterial}
        renderOrder={4}
        raycast={() => null}
      >
        <cylinderGeometry args={[0.32, r * 1.16, 10.5, 40, 1, true]} />
      </mesh>

      {/* Local non-shadow-casting overhead zone key light fading smoothly with focusWeight */}
      <pointLight
        ref={spotLightRef}
        position={[0, 4.9, 1.1]}
        color="#fff1df"
        intensity={1.1}
        distance={11.5}
        decay={1.8}
        castShadow={false}
      />

      {/* Crisp soft radial contact-shadow AO disk directly under the plinth */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.012, 0]}
        renderOrder={1}
        raycast={() => null}
      >
        <planeGeometry args={[r * 2.15, r * 2.15]} />
        <meshBasicMaterial
          map={contactShadowTexture}
          transparent
          opacity={0.72}
          depthWrite={false}
          polygonOffset
          polygonOffsetFactor={-1}
          polygonOffsetUnits={-2}
        />
      </mesh>

      {/* Smooth radial additive floor light pool decal */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.018, 0]}
        renderOrder={2}
        raycast={() => null}
      >
        <planeGeometry args={[r * 2.65, r * 2.65]} />
        <meshBasicMaterial
          ref={poolMatRef}
          map={poolTexture}
          transparent
          opacity={0.14}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Portal floor rings + badge */}
      <group ref={ringGroupRef}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} renderOrder={3}>
          <ringGeometry args={[r - 0.085, r, 72]} />
          <meshBasicMaterial
            ref={outerRingMatRef}
            color="#F8E3C7"
            transparent
            opacity={0.42}
            depthWrite={false}
          />
        </mesh>

        {/* Recessed subtle inner hairline */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.016, 0]} renderOrder={2}>
          <ringGeometry args={[r - 0.24, r - 0.22, 72]} />
          <meshBasicMaterial color="#3a3a42" transparent opacity={0.65} depthWrite={false} />
        </mesh>

        {/* Canvas-textured floor index badge facing toward center/orbit (+Z local) */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.022, r - 0.42]} renderOrder={3}>
          <planeGeometry args={[2.08, 0.39]} />
          <meshBasicMaterial
            ref={badgeMatRef}
            map={badgeTexture}
            transparent
            opacity={0.82}
            depthWrite={false}
          />
        </mesh>

        {/* Raycast hitbox — disabled when already focused inside this zone */}
        {!isActive && (
          <mesh
            rotation={[-Math.PI / 2, 0, 0]}
            position={[0, 0.024, 0]}
            onPointerOver={handleOver}
            onPointerOut={handleOut}
            onClick={handleClick}
            raycast={visible ? undefined : () => null}
            visible={false}
          >
            <circleGeometry args={[r, 36]} />
            <meshBasicMaterial transparent opacity={0} />
          </mesh>
        )}
      </group>

      {/* Lazy-loaded zone slot OR minimalist Stage 1 architectural pedestal */}
      {slot ? (
        slot
      ) : (
        <group
          onPointerOver={handleOver}
          onPointerOut={handleOut}
          onClick={handleClick}
        >
          <MinimalPedestalMarker radius={r} highlighted={highlighted} />
        </group>
      )}
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/* Centerpiece XR Monogram / Contact Zone Spotlight                           */
/* -------------------------------------------------------------------------- */

function CenterpieceSpotlight({
  poolTexture,
  contactShadowTexture,
}: {
  poolTexture: THREE.CanvasTexture;
  contactShadowTexture: THREE.CanvasTexture;
}) {
  const deviceTier = useWorldStore((s) => s.deviceTier);
  const reducedMotion = useWorldStore((s) => s.reducedMotion);

  const poolMatRef = useRef<THREE.MeshBasicMaterial | null>(null);
  const spotLightRef = useRef<THREE.PointLight | null>(null);
  const focusWeightRef = useRef(1.0);

  const coneMaterial = useMemo(
    () => createSpotlightConeMaterial('#FFF2DF', '#F3D4B8'),
    [],
  );

  useEffect(() => {
    return () => {
      coneMaterial.dispose();
    };
  }, [coneMaterial]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const s = useWorldStore.getState();

    const heroWeight = s.activeZone === null ? 1.0 - smoothstep(0.05, 0.16, s.scrollProgress) : 0.0;
    const contactWeight =
      s.activeZone === 'contact'
        ? 1.0
        : s.activeZone !== null
          ? 0.0
          : smoothstep(0.84, 0.96, s.scrollProgress);
    const targetFocus = Math.max(heroWeight, contactWeight);

    focusWeightRef.current = reducedMotion
      ? targetFocus
      : THREE.MathUtils.damp(focusWeightRef.current, targetFocus, 4.8, dt);

    const fw = focusWeightRef.current;
    const pulse = reducedMotion ? 1 : 0.95 + Math.sin(state.clock.elapsedTime * 1.6) * 0.05;

    // Strong iconic cone on Hero, subtle fade-off when Contact card sits in center so text stays razor sharp!
    const coneFactor = contactWeight > 0.1 ? Math.max(0.18, 1.0 - contactWeight * 0.82) : 1.0;
    coneMaterial.uniforms.uIntensity.value = (0.035 + 0.21 * fw) * pulse * coneFactor;
    if (poolMatRef.current) {
      poolMatRef.current.opacity = THREE.MathUtils.damp(
        poolMatRef.current.opacity,
        (0.18 + 0.58 * fw) * pulse,
        5.0,
        dt,
      );
    }
    if (spotLightRef.current) {
      const targetLight = deviceTier === 'low' ? 0 : 0.4 + 3.2 * fw;
      spotLightRef.current.intensity = THREE.MathUtils.damp(
        spotLightRef.current.intensity,
        targetLight,
        4.8,
        dt,
      );
    }
  });

  return (
    <group name="centerpiece-spotlight" position={[0, 0, 0]}>
      {/* Lightweight fake volumetric hero spotlight cone (ALL tiers — 1 draw call!) */}
      <mesh
        position={[0, 5.25, 0]}
        material={coneMaterial}
        renderOrder={4}
        raycast={() => null}
      >
        <cylinderGeometry args={[0.42, 3.45, 10.5, 40, 1, true]} />
      </mesh>

      <pointLight
        ref={spotLightRef}
        position={[0, 5.2, 1.4]}
        color="#fff2e0"
        intensity={3.4}
        distance={13}
        decay={1.7}
        castShadow={false}
      />

      {/* Soft grounding AO disk directly under centerpiece monogram */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.012, 0]}
        renderOrder={1}
        raycast={() => null}
      >
        <planeGeometry args={[5.4, 5.4]} />
        <meshBasicMaterial
          map={contactShadowTexture}
          transparent
          opacity={0.62}
          depthWrite={false}
          polygonOffset
          polygonOffsetFactor={-1}
          polygonOffsetUnits={-2}
        />
      </mesh>

      {/* Smooth radial floor pool decal fading on hero & contact */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.018, 0]}
        renderOrder={2}
        raycast={() => null}
      >
        <planeGeometry args={[7.4, 7.4]} />
        <meshBasicMaterial
          ref={poolMatRef}
          map={poolTexture}
          transparent
          opacity={0.36}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/* Root StudioStage                                                           */
/* -------------------------------------------------------------------------- */

export function StudioStage({ zoneSlots, visibleZones }: StudioStageProps) {
  const poolTexture = useMemo(() => createLightPoolTexture(256), []);
  const contactShadowTexture = useMemo(() => createContactShadowTexture(256), []);

  useEffect(() => {
    return () => {
      poolTexture.dispose();
      contactShadowTexture.dispose();
    };
  }, [poolTexture, contactShadowTexture]);

  return (
    <group name="renderx-studio-stage">
      <CycloramaDome />
      <StudioLighting />
      <StageFloor />
      <StudioDustMotes />
      <CenterpieceSpotlight
        poolTexture={poolTexture}
        contactShadowTexture={contactShadowTexture}
      />
      {PORTAL_ZONES.map((zone) => (
        <OrbitalPortal
          key={zone.id}
          zone={zone}
          slot={zoneSlots?.[zone.id]}
          visible={visibleZones ? (visibleZones[zone.id] ?? false) : true}
          poolTexture={poolTexture}
          contactShadowTexture={contactShadowTexture}
        />
      ))}
    </group>
  );
}

export default StudioStage;
