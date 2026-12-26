'use client';

import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { PROJECTS } from '@/data/renderx';
import { useSceneStore } from '@/store/useSceneStore';
import { getSharedSanctuaryPBR } from '@/lib/sanctuaryPBR';
import { sound } from '@/lib/sound';

export interface SanctuaryHoarding {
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

export interface SanctuaryLandmark {
  id: string;
  x: number;
  z: number;
  kind: 'gate' | 'pond' | 'grove' | 'pagoda' | 'zen';
  label: string;
}

// Exported so the Sanctuary Grounds Map renders exact garden landmarks & hoardings!
export const SANCTUARY_LANDMARKS: SanctuaryLandmark[] = [
  { id: 'lm-south-gate', x: 0, z: 68, kind: 'gate', label: 'South Gate' },
  { id: 'lm-west-pond', x: -86, z: -22, kind: 'pond', label: 'Sakura Pond' },
  { id: 'lm-west-grove', x: -94, z: 22, kind: 'grove', label: 'Maple Grove' },
  { id: 'lm-north-pagoda', x: 0, z: -96, kind: 'pagoda', label: 'North Pagoda' },
  { id: 'lm-east-zen', x: 94, z: 14, kind: 'zen', label: 'Zen Garden' },
  { id: 'lm-east-bamboo', x: 88, z: -26, kind: 'grove', label: 'Bamboo Forest' },
];

export const SANCTUARY_HOARDINGS: SanctuaryHoarding[] = [
  {
    id: 'hd-south',
    x: 13.5,
    z: 62,
    rotY: -0.42,
    w: 16.5,
    h: 7.8,
    poleH: 5.2,
    code: 'RENDERX VISUALS',
    title: 'YOUR IMAGINATION',
    sub: 'OUR CREATION · VIDEO · BRANDING · 3D',
    action: 'portfolio',
  },
  {
    id: 'hd-south-outer',
    x: -14,
    z: 92,
    rotY: 0.35,
    w: 14.5,
    h: 6.8,
    poleH: 4.8,
    code: 'BOOK A SPRINT',
    title: 'START YOUR PROJECT',
    sub: 'CLICK TO CONTACT THE STUDIO →',
    action: 'contact',
  },
  {
    id: 'hd-west-1',
    x: -66,
    z: -14,
    rotY: Math.PI / 2 - 0.32,
    w: 14.5,
    h: 6.8,
    poleH: 4.8,
    code: 'REEL 01 · FILM',
    title: 'CINEMA SHOWCASE',
    sub: 'CLICK TO PLAY SHOWCASE CUT ▶',
    action: 'reel',
    projectIndex: 0,
  },
  {
    id: 'hd-west-2',
    x: -92,
    z: 14,
    rotY: Math.PI / 2 + 0.25,
    w: 13.5,
    h: 6.4,
    poleH: 4.6,
    code: 'REEL 04 · FLOW',
    title: 'MIST VISUALS',
    sub: 'CLICK TO PLAY SHOWCASE CUT ▶',
    action: 'reel',
    projectIndex: 3,
  },
  {
    id: 'hd-north-1',
    x: -14,
    z: -86,
    rotY: 0.3,
    w: 15.0,
    h: 7.0,
    poleH: 4.9,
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
    w: 13.8,
    h: 6.5,
    poleH: 4.7,
    code: 'RENDERX STUDIO',
    title: 'RENDERX SANCTUARY',
    sub: 'VIDEO · MOTION · BRANDING · WEB',
    action: 'portfolio',
  },
  {
    id: 'hd-east-1',
    x: 66,
    z: -14,
    rotY: -Math.PI / 2 + 0.3,
    w: 14.5,
    h: 6.8,
    poleH: 4.8,
    code: 'REEL 03 · 3D',
    title: 'MERCH REVEAL',
    sub: 'CLICK TO WATCH 3D REVEAL ▶',
    action: 'reel',
    projectIndex: 2,
  },
  {
    id: 'hd-east-2',
    x: 92,
    z: 14,
    rotY: -Math.PI / 2 - 0.22,
    w: 13.5,
    h: 6.4,
    poleH: 4.6,
    code: 'STREAM PACK',
    title: 'STREAM OPENING',
    sub: 'EXPLORE IN DRIVE VAULT →',
    action: 'portfolio',
  },
];

function makeHoardingTex(h: SanctuaryHoarding) {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 480;
  const ctx = c.getContext('2d')!;
  const g = ctx.createLinearGradient(0, 0, 1024, 480);
  g.addColorStop(0, '#0D0C10');
  g.addColorStop(0.55, '#1F1115');
  g.addColorStop(1, '#121014');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 480);

  // Subtle architectural shoji/lattice lines
  ctx.strokeStyle = 'rgba(255,255,255,0.045)';
  ctx.lineWidth = 2;
  for (let x = 64; x < 1024; x += 96) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 480);
    ctx.stroke();
  }

  // Crimson dusk wash
  const rg = ctx.createRadialGradient(820, 220, 20, 820, 220, 420);
  rg.addColorStop(0, 'rgba(225,29,46,0.36)');
  rg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = rg;
  ctx.fillRect(0, 0, 1024, 480);

  // Outer crimson/gold frame
  ctx.strokeStyle = '#E11D2E';
  ctx.lineWidth = 10;
  ctx.strokeRect(20, 20, 984, 440);

  // Code badge
  ctx.fillStyle = '#E11D2E';
  ctx.fillRect(62, 62, 290, 46);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 26px monospace';
  ctx.fillText(h.code, 82, 94, 260);

  // Huge headline (clamped cleanly inside border!)
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 72px sans-serif';
  ctx.fillText(h.title, 62, 248, 900);

  // Subline
  ctx.fillStyle = '#E4D8D2';
  ctx.font = 'bold 28px monospace';
  ctx.fillText(h.sub, 62, 326, 900);

  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.fillRect(62, 388, 900, 3);
  ctx.fillStyle = '#A1A1AA';
  ctx.font = '22px monospace';
  ctx.fillText('RENDERX VISUALS · SANCTUARY GROUNDS', 62, 426, 900);

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

// Traditional/Modern Crimson Torii-inspired Gateway Arch matching rx.glb's aesthetic
export default function SanctuaryExpansion({ isMobile = false }: { isMobile?: boolean }) {
  const timeOfDay = useSceneStore((s) => s.timeOfDay);
  const openPad = useSceneStore((s) => s.openPad);
  const setViewMode = useSceneStore((s) => s.setViewMode);
  const setContactOpen = useSceneStore((s) => s.setContactOpen);
  const setHasEntered = useSceneStore((s) => s.setHasEntered);

  const isDay = timeOfDay === 'day';
  const isNight = timeOfDay === 'night';

  const pbr = useMemo(() => getSharedSanctuaryPBR(), []);

  const hoardingTexs = useMemo(() => SANCTUARY_HOARDINGS.map((h) => makeHoardingTex(h)), []);
  useEffect(() => {
    return () => hoardingTexs.forEach((t) => t.dispose());
  }, [hoardingTexs]);

  const handleHoardingClick = (h: SanctuaryHoarding) => {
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

  const hoardingEm = isDay ? 0.32 : isNight ? 0.88 : 0.62;
  return (
    <group>
      {SANCTUARY_HOARDINGS.map((h, i) => (
        <group key={h.id} scale={0.2} position={[h.x, -0.03, h.z]} rotation={[0, h.rotY, 0]}>
          {/* Dark cedar support pillars */}
          {[-h.w * 0.34, h.w * 0.34].map((lx) => (
            <mesh key={lx} position={[lx, h.poleH / 2 + 0.8, -0.35]} castShadow={!isMobile}>
              <boxGeometry args={[0.62, h.poleH + 1.6, 0.62]} />
              <meshStandardMaterial map={pbr.woodMap} color="#3B261C" roughness={0.72} />
            </mesh>
          ))}
          {/* Protective Sanctuary Eave Roof capping each hoarding */}
          <mesh position={[0, h.poleH + h.h - 0.1, 0.1]} castShadow={!isMobile}>
            <boxGeometry args={[h.w + 2.2, 0.48, 2.1]} />
            <meshStandardMaterial color="#18151B" roughness={0.46} metalness={0.35} />
          </mesh>
          {/* Backing dark timber frame */}
          <mesh position={[0, h.poleH + h.h / 2 - 0.45, -0.2]}>
            <boxGeometry args={[h.w + 0.9, h.h + 0.9, 0.55]} />
            <meshStandardMaterial color="#161316" roughness={0.62} />
          </mesh>
          {/* Glowing Front Digital Display Face */}
          <mesh
            position={[0, h.poleH + h.h / 2 - 0.45, 0.12]}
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
              roughness={0.3}
            />
          </mesh>
          {/* Subtle crimson accent bar under roof */}
          <mesh position={[0, h.poleH + h.h - 0.36, 0.85]}>
            <boxGeometry args={[h.w + 1.2, 0.1, 0.08]} />
            <meshBasicMaterial color="#E11D2E" toneMapped={false} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
