'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CORRIDOR_HALF_L, CORRIDOR_HALF_W } from '@/lib/worldLayout';

// ---------------------------------------------------------------------------
// Procedural High-Detail Outdoor Textures (Zero external assets, zero toys!)
// ---------------------------------------------------------------------------
function createLeafCardTexture(): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, size, size);

  // Paint ~120 overlapping organic sunlit leaves in varied olive/emerald/sage tones
  const palette = ['#2F4A2B', '#3E6035', '#4E7541', '#60894D', '#759D5D', '#273D24'];
  for (let i = 0; i < 120; i++) {
    const angle = Math.random() * Math.PI * 2;
    const rad = Math.sqrt(Math.random()) * 92;
    const x = size / 2 + Math.cos(angle) * rad;
    const y = size / 2 + Math.sin(angle) * rad;
    const rot = Math.random() * Math.PI * 2;
    const rx = 10 + Math.random() * 14;
    const ry = 4.5 + Math.random() * 6.5;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = palette[Math.floor(Math.random() * palette.length)];
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    // Subtle sunlit leaf vein highlight
    ctx.fillStyle = 'rgba(220, 240, 180, 0.14)';
    ctx.beginPath();
    ctx.ellipse(rx * 0.15, -ry * 0.15, rx * 0.55, ry * 0.35, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBarkTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#3B2F27';
  ctx.fillRect(0, 0, 128, 256);
  for (let i = 0; i < 240; i++) {
    const x = Math.random() * 128;
    const y = Math.random() * 256;
    const h = 14 + Math.random() * 44;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(25,18,14,0.55)' : 'rgba(92,76,62,0.38)';
    ctx.fillRect(x, y, 2 + Math.random() * 3, h);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createGrassGroundTexture(): THREE.CanvasTexture {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#344B2F';
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 160; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 24 + Math.random() * 72;
    const g = ctx.createRadialGradient(x, y, 4, x, y, r);
    g.addColorStop(0, Math.random() > 0.5 ? 'rgba(92,126,72,0.28)' : 'rgba(28,44,24,0.26)');
    g.addColorStop(1, 'transparent');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // Fine meadow blade strokes
  for (let i = 0; i < 2800; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    ctx.strokeStyle = Math.random() > 0.45 ? 'rgba(116,152,86,0.28)' : 'rgba(34,50,28,0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (Math.random() - 0.5) * 4, y - 4 - Math.random() * 6);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(12, 10);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createLimestonePaverTexture(): THREE.CanvasTexture {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#4A4640'; // mortar joint color
  ctx.fillRect(0, 0, size, size);

  const rows = 4;
  const cols = 2;
  const rw = size / cols;
  const rh = size / rows;
  for (let r = 0; r < rows; r++) {
    const offset = r % 2 === 0 ? 0 : rw * 0.5;
    for (let col = -1; col <= cols; col++) {
      const shade = 112 + Math.floor((Math.random() - 0.5) * 20);
      ctx.fillStyle = `rgb(${shade + 8}, ${shade + 4}, ${shade - 4})`;
      ctx.fillRect(col * rw + offset + 4, r * rh + 4, rw - 8, rh - 8);
      // Subtle mineral speckle
      for (let s = 0; s < 40; s++) {
        ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,250,240,0.08)' : 'rgba(20,18,15,0.1)';
        ctx.fillRect(
          col * rw + offset + 6 + Math.random() * (rw - 12),
          r * rh + 6 + Math.random() * (rh - 12),
          2 + Math.random() * 5,
          2 + Math.random() * 4
        );
      }
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1.5, 9);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createAtmosphericSkyTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 512;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0.0, '#3C6EA5');
  grad.addColorStop(0.28, '#7AA9D4');
  grad.addColorStop(0.56, '#C9DCEB');
  grad.addColorStop(0.76, '#EFE6D5');
  grad.addColorStop(1.0, '#D6CEBF');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Soft wispy painted cirrus & cumulus cloud banks (ZERO ball spheres!)
  for (let i = 0; i < 65; i++) {
    const x = Math.random() * w;
    const y = 70 + Math.random() * 230;
    const rx = 55 + Math.random() * 145;
    const ry = 10 + Math.random() * 26;
    const g = ctx.createRadialGradient(x, y, 4, x, y, rx);
    g.addColorStop(0, `rgba(255, 252, 246, ${0.14 + Math.random() * 0.18})`);
    g.addColorStop(1, 'transparent');
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, ry / rx);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Soft layered atmospheric mountain ridge silhouette strip
function createMountainRidgeTexture(color: string, amp: number, seed: number): THREE.CanvasTexture {
  const w = 1024;
  const h = 256;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, w, h);

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, h);
  for (let x = 0; x <= w; x += 12) {
    const t = x / w;
    const ridge =
      Math.sin(t * Math.PI * 3.1 + seed) * amp * 0.5 +
      Math.sin(t * Math.PI * 7.4 + seed * 1.9) * amp * 0.25 +
      Math.cos(t * Math.PI * 13.7 + seed * 0.7) * amp * 0.12;
    ctx.lineTo(x, h * 0.58 - ridge);
  }
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Custom Real-Time GLSL Animated Rippling Reflective Water Shader!
const WATER_VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldPos;
  uniform float uTime;
  void main() {
    vUv = uv;
    vec3 p = position;
    float wave = sin(p.x * 2.2 + uTime * 1.5) * 0.015 + cos(p.y * 1.8 - uTime * 1.2) * 0.015;
    p.z += wave;
    vec4 wp = modelMatrix * vec4(p, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const WATER_FRAG = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldPos;
  uniform float uTime;

  void main() {
    vec2 p = vUv * vec2(6.0, 18.0);
    float w1 = sin(p.x * 2.8 + uTime * 1.3 + sin(p.y * 1.5)) * 0.5;
    float w2 = cos(p.y * 3.1 - uTime * 1.1 + cos(p.x * 2.2)) * 0.5;
    float w3 = sin((p.x + p.y) * 4.2 + uTime * 1.9) * 0.3;
    float ripple = (w1 + w2 + w3) * 0.33;

    // Animated micro-normal for crisp Fresnel sky reflection & sun glints
    vec3 n = normalize(vec3(ripple * 0.18, 1.0, (w2 - w1) * 0.16));
    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    float fresnel = pow(1.0 - max(dot(viewDir, n), 0.0), 3.0);

    vec3 deepCol = vec3(0.08, 0.16, 0.19);
    vec3 skyCol = vec3(0.76, 0.85, 0.92);
    vec3 warmSun = vec3(1.0, 0.95, 0.84);

    vec3 lightDir = normalize(vec3(0.32, 0.45, -0.84));
    vec3 halfVec = normalize(lightDir + viewDir);
    float spec = pow(max(dot(n, halfVec), 0.0), 96.0);

    // Subtle edge darkening right against the stone pool curb
    float edge = smoothstep(0.0, 0.14, min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y)));
    vec3 col = mix(deepCol * 0.65, mix(deepCol, skyCol, clamp(0.28 + fresnel * 0.72, 0.0, 1.0)), edge);
    col += warmSun * spec * 0.85;

    gl_FragColor = vec4(col, 0.94);
  }
`;

// Pre-baked organic canopy card positions relative to each tree crown
const CROWN_CARDS: Array<{ pos: [number, number, number]; rot: [number, number, number]; scale: number }> = [
  { pos: [0, 3.65, 0], rot: [0.1, 0.2, 0], scale: 2.8 },
  { pos: [0, 3.8, 0], rot: [-0.15, 1.25, 0.1], scale: 2.75 },
  { pos: [0, 3.6, 0], rot: [0.2, 2.3, -0.1], scale: 2.7 },
  { pos: [-1.05, 3.05, 0.35], rot: [0.25, 0.5, 0.2], scale: 2.15 },
  { pos: [-0.95, 3.1, -0.45], rot: [-0.2, 1.8, -0.15], scale: 2.1 },
  { pos: [1.05, 3.15, -0.25], rot: [0.15, 0.9, -0.2], scale: 2.2 },
  { pos: [0.9, 2.95, 0.55], rot: [-0.25, 2.6, 0.15], scale: 2.05 },
  { pos: [0.15, 4.45, -0.1], rot: [0.4, 0.7, 0.15], scale: 2.1 },
  { pos: [-0.2, 4.35, 0.25], rot: [-0.35, 2.1, -0.1], scale: 2.0 },
  { pos: [0, 2.8, 0.95], rot: [0.35, 0.1, 0], scale: 1.95 },
  { pos: [0, 2.85, -0.9], rot: [-0.3, 3.0, 0], scale: 1.95 },
  { pos: [0, 3.4, 0], rot: [Math.PI / 2 - 0.18, 0, 0.3], scale: 2.5 },
];

const TREES: Array<{ x: number; z: number; scale: number; rotY: number; phase: number }> = [
  { x: -8.6, z: -57, scale: 1.15, rotY: 0.4, phase: 0.2 },
  { x: 8.8, z: -56, scale: 1.28, rotY: 1.7, phase: 1.5 },
  { x: -14.2, z: -63, scale: 1.52, rotY: 2.4, phase: 2.1 },
  { x: 13.8, z: -64, scale: 1.48, rotY: 0.9, phase: 0.9 },
  { x: -6.2, z: -69, scale: 1.25, rotY: 3.1, phase: 2.8 },
  { x: 6.4, z: -70, scale: 1.38, rotY: 4.0, phase: 1.8 },
  { x: -19, z: -74, scale: 1.8, rotY: 1.1, phase: 2.6 },
  { x: 19, z: -76, scale: 1.75, rotY: 5.0, phase: 0.4 },
  { x: -11, z: -80, scale: 1.65, rotY: 2.8, phase: 3.4 },
  { x: 11.5, z: -81, scale: 1.7, rotY: 0.6, phase: 1.2 },
  { x: 0.4, z: -85, scale: 1.85, rotY: 1.9, phase: 0.7 },
];

export default function ExteriorWorld() {
  const treeRefs = useRef<(THREE.Group | null)[]>([]);

  const leafTex = useMemo(() => createLeafCardTexture(), []);
  const barkTex = useMemo(() => createBarkTexture(), []);
  const grassTex = useMemo(() => createGrassGroundTexture(), []);
  const paverTex = useMemo(() => createLimestonePaverTexture(), []);
  const skyTex = useMemo(() => createAtmosphericSkyTexture(), []);
  const ridgeNear = useMemo(() => createMountainRidgeTexture('#3E5840', 88, 0.8), []);
  const ridgeMid = useMemo(() => createMountainRidgeTexture('#6B8472', 110, 2.3), []);
  const ridgeFar = useMemo(() => createMountainRidgeTexture('#9BB0AD', 95, 4.1), []);

  const waterMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: WATER_VERT,
        fragmentShader: WATER_FRAG,
        uniforms: { uTime: { value: 0 } },
        transparent: true,
        fog: false,
      }),
    []
  );

  useEffect(() => {
    return () => {
      leafTex.dispose();
      barkTex.dispose();
      grassTex.dispose();
      paverTex.dispose();
      skyTex.dispose();
      ridgeNear.dispose();
      ridgeMid.dispose();
      ridgeFar.dispose();
      waterMat.dispose();
    };
  }, [leafTex, barkTex, grassTex, paverTex, skyTex, ridgeNear, ridgeMid, ridgeFar, waterMat]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    waterMat.uniforms.uTime.value = t;
    treeRefs.current.forEach((g, idx) => {
      const def = TREES[idx];
      if (!g || !def) return;
      g.rotation.z = Math.sin(t * 0.75 + def.phase) * 0.018;
      g.rotation.x = Math.cos(t * 0.55 + def.phase) * 0.012;
    });
  });

  const W = CORRIDOR_HALF_W; // 8.4
  const zWall = -CORRIDOR_HALF_L; // -48

  // Unobstructed center double glass doorway + diamond steel mullions on upper arch & flanks
  const mullions = useMemo(() => {
    const bars: Array<{ x: number; y: number; rotZ: number; len: number }> = [];
    for (let x = -11; x <= 11; x += 3.2) {
      if (Math.abs(x) < 3.4) {
        bars.push({ x, y: 6.55, rotZ: 0.58, len: 4.9 });
        bars.push({ x, y: 6.55, rotZ: -0.58, len: 4.9 });
      } else {
        bars.push({ x, y: 4.3, rotZ: 0.58, len: 10.6 });
        bars.push({ x, y: 4.3, rotZ: -0.58, len: 10.6 });
      }
    }
    return bars;
  }, []);

  return (
    <group>
      {/* ================================================================= */}
      {/* 1. REAL 3D TRANSPARENT GLASS CONSERVATORY FACADE (z = -48)        */}
      {/* ================================================================= */}
      <group position={[0, 0, zWall]}>
        <mesh position={[-W + 0.2, 4.4, 0]}>
          <boxGeometry args={[0.5, 8.8, 0.5]} />
          <meshStandardMaterial color="#1E1E22" metalness={0.85} roughness={0.28} />
        </mesh>
        <mesh position={[W - 0.2, 4.4, 0]}>
          <boxGeometry args={[0.5, 8.8, 0.5]} />
          <meshStandardMaterial color="#1E1E22" metalness={0.85} roughness={0.28} />
        </mesh>
        <mesh position={[0, 8.5, 0]}>
          <boxGeometry args={[W * 2, 0.6, 0.5]} />
          <meshStandardMaterial color="#1E1E22" metalness={0.85} roughness={0.28} />
        </mesh>
        <mesh position={[0, 4.5, 0]}>
          <boxGeometry args={[W * 2, 0.26, 0.34]} />
          <meshStandardMaterial color="#232328" metalness={0.82} roughness={0.3} />
        </mesh>
        {[-2.85, 2.85].map((dx) => (
          <mesh key={dx} position={[dx, 2.25, 0]}>
            <boxGeometry args={[0.24, 4.5, 0.36]} />
            <meshStandardMaterial color="#1D1D22" metalness={0.85} roughness={0.28} />
          </mesh>
        ))}
        {mullions.map((m, i) => (
          <mesh key={i} position={[m.x, m.y, 0]} rotation={[0, 0, m.rotZ]}>
            <boxGeometry args={[0.14, m.len, 0.2]} />
            <meshStandardMaterial color="#25252B" metalness={0.82} roughness={0.32} />
          </mesh>
        ))}
        <mesh position={[0, 4.4, 0.04]}>
          <planeGeometry args={[W * 1.94, 8.4]} />
          <meshPhysicalMaterial
            color="#E8F4FA"
            transparent
            opacity={0.08}
            roughness={0.05}
            metalness={0.1}
            clearcoat={1}
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* ================================================================= */}
      {/* 2. ATMOSPHERIC DAYLIGHT SKY, PAINTED CLOUDS & MISTY RIDGES        */}
      {/* ================================================================= */}
      <mesh position={[0, 14, -108]}>
        <planeGeometry args={[170, 58]} />
        <meshBasicMaterial map={skyTex} fog={false} />
      </mesh>

      {/* Soft natural sun glow high behind mountain haze */}
      <mesh position={[18, 25, -106]}>
        <circleGeometry args={[9.5, 32]} />
        <meshBasicMaterial
          color="#FFF7E2"
          transparent
          opacity={0.42}
          fog={false}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* 3 Layered Atmospheric Distant Mountain Silhouettes (aerial perspective!) */}
      <mesh position={[0, 5.2, -104]}>
        <planeGeometry args={[155, 22]} />
        <meshBasicMaterial map={ridgeFar} transparent fog={false} depthWrite={false} />
      </mesh>
      <mesh position={[0, 3.8, -96]}>
        <planeGeometry args={[140, 20]} />
        <meshBasicMaterial map={ridgeMid} transparent fog={false} depthWrite={false} />
      </mesh>
      <mesh position={[0, 2.5, -88]}>
        <planeGeometry args={[128, 17]} />
        <meshBasicMaterial map={ridgeNear} transparent fog={false} depthWrite={false} />
      </mesh>

      {/* ================================================================= */}
      {/* 3. TEXTURED MEADOW LAWN, LIMESTONE WALKWAY & BOLLARD LIGHTS       */}
      {/* ================================================================= */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.08, -78]} receiveShadow>
        <planeGeometry args={[110, 62]} />
        <meshStandardMaterial map={grassTex} roughness={0.96} metalness={0.02} fog={false} />
      </mesh>

      {/* Textured travertine/limestone paver walkway (clean clearance above lawn) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, -68]} receiveShadow>
        <planeGeometry args={[5.4, 42]} />
        <meshStandardMaterial map={paverTex} roughness={0.86} metalness={0.04} fog={false} />
      </mesh>

      {/* Warm low architectural bollard path lights flanking walkway */}
      {[-52, -59, -66, -73].map((bz) => (
        <group key={bz}>
          {[-3.05, 3.05].map((bx) => (
            <group key={bx} position={[bx, 0, bz]}>
              <mesh position={[0, 0.36, 0]}>
                <boxGeometry args={[0.14, 0.72, 0.14]} />
                <meshStandardMaterial color="#1E1E22" metalness={0.8} roughness={0.35} fog={false} />
              </mesh>
              <mesh position={[0, 0.62, 0]}>
                <boxGeometry args={[0.16, 0.1, 0.16]} />
                <meshBasicMaterial color="#FFE7C2" fog={false} />
              </mesh>
            </group>
          ))}
        </group>
      ))}

      {/* ================================================================= */}
      {/* 4. REAL-TIME ANIMATED GLSL REFLECTIVE WATER POOLS + STONE CURBS   */}
      {/* ================================================================= */}
      {[-5.6, 5.6].map((px) => (
        <group key={px} position={[px, 0, -58.5]}>
          {/* Dark beveled architectural stone pool coping curb */}
          <mesh position={[0, 0.1, 0]}>
            <boxGeometry args={[4.15, 0.2, 13.6]} />
            <meshStandardMaterial color="#2C2A27" roughness={0.72} metalness={0.18} fog={false} />
          </mesh>
          {/* Animated rippling Fresnel sky-reflecting water surface */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.28, 0]}>
            <planeGeometry args={[3.75, 13.2, 16, 32]} />
            <primitive object={waterMat} attach="material" />
          </mesh>
        </group>
      ))}

      {/* ================================================================= */}
      {/* 5. REALISTIC ORGANIC BRANCHING TREES (Alpha-Cutout Leaf Crowns!)  */}
      {/* ================================================================= */}
      {TREES.map((tree, idx) => (
        <group
          key={idx}
          ref={(el) => {
            treeRefs.current[idx] = el;
          }}
          position={[tree.x, 0, tree.z]}
          rotation={[0, tree.rotY, 0]}
          scale={tree.scale}
        >
          {/* Tapered bark trunk */}
          <mesh position={[0, 1.45, 0]}>
            <cylinderGeometry args={[0.11, 0.24, 2.9, 10]} />
            <meshStandardMaterial map={barkTex} roughness={0.94} fog={false} />
          </mesh>
          {/* Forked organic structural branches */}
          {[
            { pos: [-0.45, 2.45, 0.15] as [number, number, number], rot: [0.22, 0, 0.58] as [number, number, number] },
            { pos: [0.48, 2.55, -0.1] as [number, number, number], rot: [-0.15, 0, -0.52] as [number, number, number] },
            { pos: [0.05, 2.65, 0.42] as [number, number, number], rot: [0.5, 0, 0.08] as [number, number, number] },
          ].map((br, bi) => (
            <mesh key={bi} position={br.pos} rotation={br.rot}>
              <cylinderGeometry args={[0.045, 0.1, 1.5, 7]} />
              <meshStandardMaterial map={barkTex} roughness={0.94} fog={false} />
            </mesh>
          ))}
          {/* Layered crossed alpha-cutout botanical leaf-cluster cards! */}
          {CROWN_CARDS.map((card, ci) => (
            <mesh key={ci} position={card.pos} rotation={card.rot}>
              <planeGeometry args={[card.scale, card.scale]} />
              <meshStandardMaterial
                map={leafTex}
                alphaTest={0.35}
                side={THREE.DoubleSide}
                roughness={0.86}
                fog={false}
              />
            </mesh>
          ))}
        </group>
      ))}

      {/* Soft natural ornamental shrubs along the stone pool edges */}
      {[-4.0, 4.0].map((sx) =>
        [-51.8, -65.2].map((sz) => (
          <group key={`${sx}-${sz}`} position={[sx, 0.45, sz]}>
            {[0, 1.0, 2.0].map((ang) => (
              <mesh key={ang} rotation={[0.15, ang, 0]}>
                <planeGeometry args={[1.45, 1.15]} />
                <meshStandardMaterial
                  map={leafTex}
                  alphaTest={0.35}
                  side={THREE.DoubleSide}
                  roughness={0.88}
                  fog={false}
                />
              </mesh>
            ))}
          </group>
        ))
      )}

      {/* Soft warm outdoor daylight filling the garden */}
      <directionalLight position={[16, 22, -92]} intensity={0.85} color="#FFF4DE" />
    </group>
  );
}
