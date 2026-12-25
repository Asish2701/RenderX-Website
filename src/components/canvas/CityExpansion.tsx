'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PROJECTS } from '@/data/renderx';
import { useSceneStore } from '@/store/useSceneStore';
import { sound } from '@/lib/sound';
import { worldRuntime } from './WorldState';

export interface CityBuilding {
  id: string;
  x: number;
  z: number;
  w: number;
  d: number;
  h: number;
  color: string;
  accent?: string;
}

export interface CityHoarding {
  id: string;
  x: number;
  z: number;
  rotY: number;
  w: number;
  h: number;
  poleH: number;
  code: string;
  title: string;
  sub: string;
  action: 'reel' | 'portfolio' | 'contact';
  projectIndex?: number;
}

// Exported so the GPS City Map renders EXACT building block footprints & hoarding icons!
export const CITY_BUILDINGS: CityBuilding[] = [
  // North-West Quadrant (Film Row / Agency Towers)
  { id: 'b-nw1', x: -108, z: -108, w: 24, d: 22, h: 48, color: '#1A1E28', accent: '#E11D2E' },
  { id: 'b-nw2', x: -64, z: -112, w: 22, d: 18, h: 34, color: '#20222C' },
  { id: 'b-nw3', x: -32, z: -114, w: 20, d: 18, h: 56, color: '#171B24', accent: '#E11D2E' },
  { id: 'b-nw4', x: -112, z: -64, w: 20, d: 24, h: 38, color: '#1F202A' },
  { id: 'b-nw5', x: -114, z: -32, w: 18, d: 20, h: 28, color: '#232028', accent: '#FFFFFF' },
  { id: 'b-nw6', x: -62, z: -62, w: 14, d: 14, h: 22, color: '#1C1C24' },

  // North-East Quadrant (Neon Cross / Downtown Core)
  { id: 'b-ne1', x: 32, z: -114, w: 22, d: 20, h: 64, color: '#161A24', accent: '#E11D2E' },
  { id: 'b-ne2', x: 66, z: -112, w: 22, d: 18, h: 42, color: '#1E202A' },
  { id: 'b-ne3', x: 108, z: -108, w: 26, d: 24, h: 54, color: '#181B25', accent: '#E11D2E' },
  { id: 'b-ne4', x: 112, z: -62, w: 20, d: 22, h: 36, color: '#20222B' },
  { id: 'b-ne5', x: 114, z: -30, w: 18, d: 18, h: 30, color: '#1D1E26', accent: '#FFFFFF' },
  { id: 'b-ne6', x: 62, z: -62, w: 15, d: 15, h: 26, color: '#1C1E28' },

  // South-West Quadrant (Creative Studios & Lofts)
  { id: 'b-sw1', x: -112, z: 32, w: 20, d: 18, h: 26, color: '#22212A' },
  { id: 'b-sw2', x: -112, z: 66, w: 22, d: 20, h: 44, color: '#191D27', accent: '#E11D2E' },
  { id: 'b-sw3', x: -108, z: 108, w: 24, d: 24, h: 52, color: '#1B1F2A', accent: '#FFFFFF' },
  { id: 'b-sw4', x: -64, z: 112, w: 24, d: 18, h: 36, color: '#202028' },
  { id: 'b-sw5', x: -32, z: 112, w: 20, d: 18, h: 42, color: '#1A1C24', accent: '#E11D2E' },
  { id: 'b-sw6', x: -62, z: 62, w: 14, d: 14, h: 18, color: '#23222A' },

  // South-East Quadrant (Tech Ave & Broadcast Hub)
  { id: 'b-se1', x: 112, z: 32, w: 20, d: 18, h: 32, color: '#1E202A' },
  { id: 'b-se2', x: 112, z: 64, w: 22, d: 20, h: 48, color: '#181B24', accent: '#E11D2E' },
  { id: 'b-se3', x: 108, z: 108, w: 26, d: 24, h: 60, color: '#171A22', accent: '#E11D2E' },
  { id: 'b-se4', x: 64, z: 112, w: 24, d: 18, h: 38, color: '#1F202B' },
  { id: 'b-se5', x: 32, z: 112, w: 20, d: 18, h: 46, color: '#1B1D26', accent: '#FFFFFF' },
  { id: 'b-se6', x: 62, z: 62, w: 14, d: 14, h: 20, color: '#21222C' },
];

export const CITY_HOARDINGS: CityHoarding[] = [
  // Massive South Blvd Hero Hoarding welcoming players leaving the Sanctuary
  {
    id: 'hd-south',
    x: 13,
    z: 60,
    rotY: -0.45,
    w: 18,
    h: 8.5,
    poleH: 8.5,
    code: 'RENDERX VISUALS',
    title: 'BUILT TO OUTPERFORM',
    sub: '3D CGI · VFX · BRAND FILMS · KOLKATA',
    action: 'portfolio',
  },
  // South Blvd Outer Landmark Gantry Hoarding
  {
    id: 'hd-south-outer',
    x: -14,
    z: 96,
    rotY: 0.35,
    w: 16,
    h: 7.5,
    poleH: 7.8,
    code: 'BOOK A SPRINT',
    title: 'START YOUR PROJECT',
    sub: 'CLICK TO CONTACT THE STUDIO →',
    action: 'contact',
  },
  // West Avenue (Film Row) Hoarding 1
  {
    id: 'hd-west-1',
    x: -64,
    z: -14,
    rotY: Math.PI / 2 - 0.35,
    w: 16,
    h: 7.5,
    poleH: 7.6,
    code: 'REEL 01 · FILM',
    title: 'CINEMA SHOWCASE',
    sub: 'CLICK TO PLAY 3D SHORT FILM ▶',
    action: 'reel',
    projectIndex: 0,
  },
  // West Avenue (Film Row) Hoarding 2
  {
    id: 'hd-west-2',
    x: -94,
    z: 15,
    rotY: Math.PI / 2 + 0.25,
    w: 15,
    h: 7.0,
    poleH: 7.5,
    code: 'REEL 04 · VFX',
    title: 'MIST VISUALS',
    sub: 'CLICK TO WATCH VFX BREAKDOWN ▶',
    action: 'reel',
    projectIndex: 3,
  },
  // North Downtown (Neon Cross) Twin Hero Hoarding
  {
    id: 'hd-north-1',
    x: -14,
    z: -94,
    rotY: 0.3,
    w: 17,
    h: 8.0,
    poleH: 8.2,
    code: 'REEL 02 · MOTION',
    title: 'COMPX EDIT',
    sub: 'HIGH-ENERGY MOTION GRAPHICS ▶',
    action: 'reel',
    projectIndex: 1,
  },
  {
    id: 'hd-north-2',
    x: 15,
    z: -62,
    rotY: -0.35,
    w: 15,
    h: 7.0,
    poleH: 7.5,
    code: 'EST. 2026',
    title: 'RENDERX CITY',
    sub: 'FULL-STACK VISUAL POWERHOUSE',
    action: 'portfolio',
  },
  // East Avenue (Tech Ave) Hoardings
  {
    id: 'hd-east-1',
    x: 64,
    z: -14,
    rotY: -Math.PI / 2 + 0.3,
    w: 16,
    h: 7.5,
    poleH: 7.6,
    code: 'REEL 03 · CGI',
    title: 'MERCH REVEAL',
    sub: 'CLICK TO WATCH LAUNCH FILM ▶',
    action: 'reel',
    projectIndex: 2,
  },
  {
    id: 'hd-east-2',
    x: 94,
    z: 15,
    rotY: -Math.PI / 2 - 0.25,
    w: 15,
    h: 7.0,
    poleH: 7.5,
    code: 'STREAM & LIVE',
    title: 'BROADCAST PACKS',
    sub: 'REAL-TIME 3D & OVERLAY SYSTEMS',
    action: 'portfolio',
  },
];

function makeWindowTex(isNight: boolean, isDay: boolean) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = isDay ? '#2B3A4A' : isNight ? '#0B0D14' : '#171620';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle floor concrete bands
  for (let y = 0; y < 512; y += 32) {
    ctx.fillStyle = isDay ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.04)';
    ctx.fillRect(0, y, 512, 4);
  }
  // Lit office window grid
  for (let row = 0; row < 16; row++) {
    for (let col = 0; col < 10; col++) {
      const litChance = isNight ? 0.42 : isDay ? 0.65 : 0.34;
      const seed = Math.sin(row * 12.9898 + col * 78.233) * 43758.5453;
      const rand = seed - Math.floor(seed);
      const wx = col * 50 + 8;
      const wy = row * 32 + 7;
      if (rand < litChance) {
        if (isDay) {
          ctx.fillStyle = rand < 0.28 ? '#8FB6DC' : '#6A94BD';
        } else {
          ctx.fillStyle =
            rand < 0.12
              ? '#E11D2E'
              : rand < 0.3
              ? '#FFE0B2'
              : '#FFD08A';
        }
      } else {
        ctx.fillStyle = isDay ? '#1D2936' : '#10131C';
      }
      ctx.fillRect(wx, wy, 36, 18);
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(1, 2);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeHoardingTex(h: CityHoarding) {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 480;
  const ctx = c.getContext('2d')!;
  const g = ctx.createLinearGradient(0, 0, 1024, 480);
  g.addColorStop(0, '#09090D');
  g.addColorStop(0.55, '#1D0C12');
  g.addColorStop(1, '#0C111E');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 480);

  // Diagonal architectural lines
  ctx.strokeStyle = 'rgba(255,255,255,0.05)';
  ctx.lineWidth = 2;
  for (let x = -200; x < 1200; x += 72) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 180, 480);
    ctx.stroke();
  }

  // Crimson glow wash
  const rg = ctx.createRadialGradient(800, 220, 20, 800, 220, 420);
  rg.addColorStop(0, 'rgba(225,29,46,0.42)');
  rg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = rg;
  ctx.fillRect(0, 0, 1024, 480);

  // Outer crimson accent frame
  ctx.strokeStyle = '#E11D2E';
  ctx.lineWidth = 10;
  ctx.strokeRect(18, 18, 988, 444);

  // Code pill
  ctx.fillStyle = '#E11D2E';
  ctx.fillRect(62, 62, 290, 46);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 26px monospace';
  ctx.fillText(h.code, 82, 94);

  // Huge headline (clamped cleanly inside frame border!)
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 72px sans-serif';
  ctx.fillText(h.title, 62, 248, 900);

  // Subline
  ctx.fillStyle = '#D4D4D8';
  ctx.font = 'bold 28px monospace';
  ctx.fillText(h.sub, 62, 326, 900);

  // Bottom bar
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.fillRect(62, 388, 900, 3);
  ctx.fillStyle = '#A1A1AA';
  ctx.font = '22px monospace';
  ctx.fillText('RENDERX VISUALS · INTERACTIVE CITY DISTRICT', 62, 426);

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

const CAR_COUNT = 12;
const RING_RADIUS = 80;

export default function CityExpansion({ isMobile = false }: { isMobile?: boolean }) {
  const timeOfDay = useSceneStore((s) => s.timeOfDay);
  const openPad = useSceneStore((s) => s.openPad);
  const setViewMode = useSceneStore((s) => s.setViewMode);
  const setContactOpen = useSceneStore((s) => s.setContactOpen);
  const setHasEntered = useSceneStore((s) => s.setHasEntered);

  const groundRef = useRef<THREE.Mesh>(null);
  const carRefs = useRef<(THREE.Group | null)[]>([]);
  const beaconRefs = useRef<(THREE.Mesh | null)[]>([]);
  const isDay = timeOfDay === 'day';
  const isNight = timeOfDay === 'night';

  // Register outer city ground mesh so the player walks seamlessly across all 280×280 m!
  useEffect(() => {
    const mesh = groundRef.current;
    if (!mesh) return;
    worldRuntime.groundMeshes.push(mesh);
    return () => {
      const idx = worldRuntime.groundMeshes.indexOf(mesh);
      if (idx !== -1) worldRuntime.groundMeshes.splice(idx, 1);
    };
  }, []);

  const windowTex = useMemo(() => makeWindowTex(isNight, isDay), [isNight, isDay]);
  useEffect(() => {
    return () => windowTex.dispose();
  }, [windowTex]);

  const hoardingTexs = useMemo(
    () => CITY_HOARDINGS.map((h) => makeHoardingTex(h)),
    []
  );
  useEffect(() => {
    return () => hoardingTexs.forEach((t) => t.dispose());
  }, [hoardingTexs]);

  // Ambient streetlamps & trees lining all 4 radial avenues + outer ring intersections
  const streetlamps = useMemo(() => {
    const arr: Array<[number, number]> = [];
    for (const d of [-104, -64, 64, 104]) {
      arr.push([-10.5, d], [10.5, d]);
      arr.push([d, -10.5], [d, 10.5]);
    }
    return arr;
  }, []);

  const roadColor = isDay ? '#353840' : isNight ? '#11131A' : '#1E1D24';
  const sidewalkColor = isDay ? '#787A82' : isNight ? '#1E2028' : '#35323A';
  const baseGroundColor = isDay ? '#3E4D36' : isNight ? '#0B0F18' : '#1C1A1E';
  const lampGlow = isDay ? 0.35 : isNight ? 2.1 : 1.4;
  const hoardingEm = isDay ? 0.35 : isNight ? 0.92 : 0.65;

  // Animate autonomous city cars looping cleanly along the outer square ring road (±80m)!
  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const perim = RING_RADIUS * 8;
    for (let i = 0; i < CAR_COUNT; i++) {
      const car = carRefs.current[i];
      if (!car) continue;
      const laneOffset = i % 2 === 0 ? 3.2 : -3.2;
      const dir = i % 2 === 0 ? 1 : -1;
      const spd = 15 + (i % 3) * 3.5;
      const rawDist = ((t * spd * dir + (i / CAR_COUNT) * perim) % perim + perim) % perim;
      const R = RING_RADIUS + laneOffset;
      const side = R * 2;
      let x = 0;
      let z = 0;
      let yaw = 0;

      if (rawDist < side) {
        x = -R + rawDist;
        z = R;
        yaw = dir > 0 ? Math.PI / 2 : -Math.PI / 2;
      } else if (rawDist < side * 2) {
        x = R;
        z = R - (rawDist - side);
        yaw = dir > 0 ? Math.PI : 0;
      } else if (rawDist < side * 3) {
        x = R - (rawDist - side * 2);
        z = -R;
        yaw = dir > 0 ? -Math.PI / 2 : Math.PI / 2;
      } else {
        x = -R;
        z = -R + (rawDist - side * 3);
        yaw = dir > 0 ? 0 : Math.PI;
      }
      car.position.set(x, 0.28, z);
      car.rotation.y = yaw;
    }

    // Softly blink red aviation beacons atop tall skyscrapers
    beaconRefs.current.forEach((b, i) => {
      if (!b) return;
      const mat = b.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.25 + 0.75 * Math.max(0, Math.sin(t * 2.4 + i * 1.1));
    });
  });

  const handleHoardingClick = (h: CityHoarding) => {
    sound.unlock();
    sound.playUiClick();
    setHasEntered(true);
    if (h.action === 'portfolio') {
      setViewMode('portfolio');
    } else if (h.action === 'contact') {
      setContactOpen(true);
    } else if (h.action === 'reel' && h.projectIndex !== undefined) {
      const p = PROJECTS[h.projectIndex];
      if (p) {
        openPad({
          id: `hoarding-${p.id}`,
          type: 'project',
          label: p.title,
          actionLabel: `Watch ${p.title}`,
          position: [0, 0],
          radius: 4,
          color: '#E11D2E',
          projectId: p.id,
        });
      }
    }
  };

  return (
    <group>
      {/* 1. Expansive Outer City Ground Base (registered in groundMeshes!) */}
      <mesh
        ref={groundRef}
        position={[0, -0.44, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow={!isMobile}
      >
        <planeGeometry args={[360, 360]} />
        <meshStandardMaterial color={baseGroundColor} roughness={0.92} metalness={0.04} />
      </mesh>

      {/* 2. Wide 4-Lane Radial Boulevards (North-South & East-West) */}
      {/* North-South */}
      <mesh position={[0, -0.36, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow={!isMobile}>
        <planeGeometry args={[18, 280]} />
        <meshStandardMaterial color={roadColor} roughness={0.58} metalness={0.18} />
      </mesh>
      {/* East-West */}
      <mesh position={[0, -0.35, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow={!isMobile}>
        <planeGeometry args={[280, 18]} />
        <meshStandardMaterial color={roadColor} roughness={0.58} metalness={0.18} />
      </mesh>

      {/* Outer Square Ring Road (±80 m centerlines, 16 m wide asphalt!) */}
      {[
        { pos: [0, -0.33, RING_RADIUS] as [number, number, number], size: [RING_RADIUS * 2 + 16, 16] as [number, number] },
        { pos: [0, -0.33, -RING_RADIUS] as [number, number, number], size: [RING_RADIUS * 2 + 16, 16] as [number, number] },
        { pos: [RING_RADIUS, -0.33, 0] as [number, number, number], size: [16, RING_RADIUS * 2 + 16] as [number, number] },
        { pos: [-RING_RADIUS, -0.33, 0] as [number, number, number], size: [16, RING_RADIUS * 2 + 16] as [number, number] },
      ].map((seg, i) => (
        <mesh key={i} position={seg.pos} rotation={[-Math.PI / 2, 0, 0]} receiveShadow={!isMobile}>
          <planeGeometry args={seg.size} />
          <meshStandardMaterial color={roadColor} roughness={0.54} metalness={0.22} />
        </mesh>
      ))}

      {/* Crisp Sidewalk Strips framing the Radial Boulevards */}
      {[
        { pos: [-10.8, -0.32, 92] as [number, number, number], size: [3.6, 84] as [number, number] },
        { pos: [10.8, -0.32, 92] as [number, number, number], size: [3.6, 84] as [number, number] },
        { pos: [-10.8, -0.32, -92] as [number, number, number], size: [3.6, 84] as [number, number] },
        { pos: [10.8, -0.32, -92] as [number, number, number], size: [3.6, 84] as [number, number] },
        { pos: [-92, -0.32, -10.8] as [number, number, number], size: [84, 3.6] as [number, number] },
        { pos: [-92, -0.32, 10.8] as [number, number, number], size: [84, 3.6] as [number, number] },
        { pos: [92, -0.32, -10.8] as [number, number, number], size: [84, 3.6] as [number, number] },
        { pos: [92, -0.32, 10.8] as [number, number, number], size: [84, 3.6] as [number, number] },
      ].map((sw, i) => (
        <mesh key={i} position={sw.pos} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={sw.size} />
          <meshStandardMaterial color={sidewalkColor} roughness={0.78} />
        </mesh>
      ))}

      {/* Dashed Crimson/White Boulevard Lane Dividers */}
      {[-118, -102, -62, 62, 102, 118].map((d) => (
        <group key={d}>
          <mesh position={[0, -0.3, d]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.32, 6]} />
            <meshBasicMaterial color="#FFFFFF" transparent opacity={0.55} />
          </mesh>
          <mesh position={[d, -0.3, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[6, 0.32]} />
            <meshBasicMaterial color="#FFFFFF" transparent opacity={0.55} />
          </mesh>
        </group>
      ))}

      {/* Zebra Crosswalks at all 4 Major Ring Road Intersections */}
      {[
        { x: 0, z: RING_RADIUS - 10, horiz: false },
        { x: 0, z: -RING_RADIUS + 10, horiz: false },
        { x: RING_RADIUS - 10, z: 0, horiz: true },
        { x: -RING_RADIUS + 10, z: 0, horiz: true },
      ].map((cw, idx) => (
        <group key={idx} position={[cw.x, -0.29, cw.z]}>
          {[-6, -3, 0, 3, 6].map((off) => (
            <mesh
              key={off}
              position={cw.horiz ? [0, 0, off] : [off, 0, 0]}
              rotation={[-Math.PI / 2, 0, 0]}
            >
              <planeGeometry args={cw.horiz ? [3.2, 1.3] : [1.3, 3.2]} />
              <meshBasicMaterial color="#EAEAEF" transparent opacity={0.62} />
            </mesh>
          ))}
        </group>
      ))}

      {/* 3. Modern City Skyline Buildings with Lit Window Facades & Rooftop Details */}
      {CITY_BUILDINGS.map((b, i) => (
        <group key={b.id} position={[b.x, -0.4, b.z]}>
          {/* Main tower volume */}
          <mesh position={[0, b.h / 2, 0]} castShadow={!isMobile} receiveShadow={!isMobile}>
            <boxGeometry args={[b.w, b.h, b.d]} />
            <meshStandardMaterial
              color={isDay ? '#8CA0B6' : b.color}
              map={windowTex}
              emissive={isDay ? '#000000' : '#FFFFFF'}
              emissiveMap={windowTex}
              emissiveIntensity={isNight ? 0.55 : isDay ? 0 : 0.28}
              roughness={isDay ? 0.42 : 0.35}
              metalness={0.45}
            />
          </mesh>
          {/* Rooftop architectural parapet crown + optional crimson/white LED rim */}
          <mesh position={[0, b.h + 0.6, 0]}>
            <boxGeometry args={[b.w + 0.8, 1.2, b.d + 0.8]} />
            <meshStandardMaterial color="#121318" roughness={0.5} metalness={0.6} />
          </mesh>
          {b.accent && (
            <mesh position={[0, b.h + 0.15, 0]}>
              <boxGeometry args={[b.w + 1.0, 0.35, b.d + 1.0]} />
              <meshBasicMaterial color={b.accent} toneMapped={false} />
            </mesh>
          )}
          {/* Rooftop HVAC mechanical penthouse */}
          <mesh position={[b.w * 0.18, b.h + 2.2, -b.d * 0.16]}>
            <boxGeometry args={[b.w * 0.36, 2.2, b.d * 0.34]} />
            <meshStandardMaterial color="#1C1E26" roughness={0.65} />
          </mesh>
          {/* Tall skyscraper spire + blinking red aviation beacon */}
          {b.h >= 44 && (
            <>
              <mesh position={[0, b.h + 6.5, 0]}>
                <cylinderGeometry args={[0.14, 0.35, 11, 8]} />
                <meshStandardMaterial color="#2C2F3A" metalness={0.85} roughness={0.25} />
              </mesh>
              <mesh
                ref={(el) => {
                  beaconRefs.current[i] = el;
                }}
                position={[0, b.h + 12.2, 0]}
              >
                <sphereGeometry args={[0.52, 8, 8]} />
                <meshBasicMaterial color="#E11D2E" transparent opacity={0.9} toneMapped={false} />
              </mesh>
            </>
          )}
        </group>
      ))}

      {/* 4. MASSIVE ROADSIDE & INTERSECTION CITY HOARDINGS (Clickable!) */}
      {CITY_HOARDINGS.map((h, i) => (
        <group key={h.id} position={[h.x, -0.36, h.z]} rotation={[0, h.rotY, 0]}>
          {/* Heavy steel monopole / twin truss legs */}
          {[-h.w * 0.32, h.w * 0.32].map((lx) => (
            <mesh key={lx} position={[lx, h.poleH / 2, -0.45]}>
              <cylinderGeometry args={[0.42, 0.56, h.poleH, 10]} />
              <meshStandardMaterial color="#1C1D24" metalness={0.82} roughness={0.34} />
            </mesh>
          ))}
          {/* Backing structural frame */}
          <mesh position={[0, h.poleH + h.h / 2 - 0.5, -0.25]}>
            <boxGeometry args={[h.w + 0.9, h.h + 0.9, 0.65]} />
            <meshStandardMaterial color="#111217" metalness={0.78} roughness={0.32} />
          </mesh>
          {/* Glowing Front Digital LED Hoarding Face */}
          <mesh
            position={[0, h.poleH + h.h / 2 - 0.5, 0.14]}
            onClick={(e) => {
              e.stopPropagation();
              handleHoardingClick(h);
            }}
          >
            <planeGeometry args={[h.w, h.h]} />
            <meshStandardMaterial
              map={hoardingTexs[i]}
              emissive="#FFFFFF"
              emissiveMap={hoardingTexs[i]}
              emissiveIntensity={hoardingEm}
              roughness={0.28}
            />
          </mesh>
          {/* Overhead billboard spotlight bar */}
          <mesh position={[0, h.poleH + h.h - 0.1, 0.7]}>
            <boxGeometry args={[h.w * 0.85, 0.18, 0.28]} />
            <meshBasicMaterial color="#FFE6C2" toneMapped={false} />
          </mesh>
          {/* Crimson under-beam accent */}
          <mesh position={[0, h.poleH - 0.95, 0.18]}>
            <boxGeometry args={[h.w + 0.6, 0.16, 0.16]} />
            <meshBasicMaterial color="#E11D2E" toneMapped={false} />
          </mesh>
        </group>
      ))}

      {/* 5. Boulevard Streetlamps lining all 4 avenues */}
      {streetlamps.map(([x, z], i) => (
        <group key={i} position={[x, -0.32, z]}>
          <mesh position={[0, 3.6, 0]}>
            <cylinderGeometry args={[0.1, 0.16, 7.2, 8]} />
            <meshStandardMaterial color="#1C1D24" metalness={0.8} roughness={0.35} />
          </mesh>
          <mesh position={[x < 0 ? 0.85 : -0.85, 7.1, 0]}>
            <boxGeometry args={[1.8, 0.14, 0.34]} />
            <meshStandardMaterial color="#15161C" metalness={0.7} />
          </mesh>
          <mesh position={[x < 0 ? 1.4 : -1.4, 6.95, 0]}>
            <boxGeometry args={[0.8, 0.1, 0.28]} />
            <meshStandardMaterial
              color="#FFE2B2"
              emissive="#FFB866"
              emissiveIntensity={lampGlow}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}

      {/* 6. Ambient Moving Autonomous City Cars cruising the Outer Ring Road! */}
      {Array.from({ length: CAR_COUNT }).map((_, i) => (
        <group
          key={i}
          ref={(el) => {
            carRefs.current[i] = el;
          }}
        >
          {/* Sleek low-poly sedan chassis */}
          <mesh position={[0, 0.35, 0]}>
            <boxGeometry args={[1.85, 0.7, 4.2]} />
            <meshStandardMaterial
              color={i % 3 === 0 ? '#E11D2E' : i % 3 === 1 ? '#1C1E26' : '#E4E4EA'}
              metalness={0.75}
              roughness={0.28}
            />
          </mesh>
          {/* Cabin roof */}
          <mesh position={[0, 0.9, -0.2]}>
            <boxGeometry args={[1.52, 0.56, 2.2]} />
            <meshStandardMaterial color="#101218" metalness={0.85} roughness={0.18} />
          </mesh>
          {/* White glowing headlights (+Z forward) */}
          {[-0.58, 0.58].map((lx) => (
            <mesh key={`h-${lx}`} position={[lx, 0.36, 2.13]}>
              <boxGeometry args={[0.38, 0.16, 0.08]} />
              <meshBasicMaterial color="#FFF6E5" toneMapped={false} />
            </mesh>
          ))}
          {/* Signal Crimson taillights (-Z rear) */}
          {[-0.58, 0.58].map((lx) => (
            <mesh key={`t-${lx}`} position={[lx, 0.38, -2.13]}>
              <boxGeometry args={[0.42, 0.14, 0.08]} />
              <meshBasicMaterial color="#E11D2E" toneMapped={false} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}
