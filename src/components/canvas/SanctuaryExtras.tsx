'use client';

import { useEffect, useMemo } from 'react';

import * as THREE from 'three';
import { PROJECTS } from '@/data/renderx';
import { useSceneStore } from '@/store/useSceneStore';
import { sound } from '@/lib/sound';

function makeCanvasTex(
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (ctx) draw(ctx, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

export default function SanctuaryExtras({ isMobile = false }: { isMobile?: boolean }) {
  const reelIndex = useSceneStore((s) => s.reelIndex);
  const setReelIndex = useSceneStore((s) => s.setReelIndex);
  const openPad = useSceneStore((s) => s.openPad);
  const setHasEntered = useSceneStore((s) => s.setHasEntered);

  const textures = useMemo(() => {
    const reelTexs = PROJECTS.slice(0, 4).map((proj, idx) =>
      makeCanvasTex(1024, 576, (ctx, w, h) => {
        const bg = ctx.createLinearGradient(0, 0, w, h);
        bg.addColorStop(0, '#0C0C12');
        bg.addColorStop(0.55, idx % 2 === 0 ? '#1C0D12' : '#0F1522');
        bg.addColorStop(1, '#09090D');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        // Cinema frame lines
        ctx.strokeStyle = 'rgba(255,255,255,0.05)';
        ctx.lineWidth = 2;
        for (let x = 0; x < w; x += 64) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, h);
          ctx.stroke();
        }
        // Subtle radial glow
        const rg = ctx.createRadialGradient(w * 0.68, h * 0.45, 24, w * 0.68, h * 0.45, 360);
        rg.addColorStop(0, 'rgba(225,29,46,0.35)');
        rg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = rg;
        ctx.fillRect(0, 0, w, h);

        // Border frame
        ctx.strokeStyle = 'rgba(225,29,46,0.75)';
        ctx.lineWidth = 5;
        ctx.strokeRect(26, 26, w - 52, h - 52);

        // Label badge
        ctx.fillStyle = '#E11D2E';
        ctx.fillRect(62, 66, 178, 42);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 24px monospace';
        ctx.fillText(`REEL 0${idx + 1} / 04`, 78, 95);

        // Title & category
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '900 72px sans-serif';
        ctx.fillText(proj.title.toUpperCase(), 62, 238, 660);
        ctx.fillStyle = '#D4D4D8';
        ctx.font = '32px sans-serif';
        ctx.fillText(proj.category.toUpperCase(), 62, 294);
        ctx.fillStyle = '#A1A1AA';
        ctx.font = '24px monospace';
        ctx.fillText('CLICK SCREEN TO PLAY REAL REEL  ▶', 62, 476);

        // Stylized play button graphic on right
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(w - 190, h * 0.5, 76, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#E11D2E';
        ctx.beginPath();
        ctx.moveTo(w - 210, h * 0.5 - 30);
        ctx.lineTo(w - 210, h * 0.5 + 30);
        ctx.lineTo(w - 156, h * 0.5);
        ctx.closePath();
        ctx.fill();

        // Pagination dots
        for (let d = 0; d < 4; d++) {
          ctx.fillStyle = d === idx ? '#E11D2E' : 'rgba(255,255,255,0.28)';
          ctx.beginPath();
          ctx.arc(62 + d * 36 + 10, 514, d === idx ? 10 : 7, 0, Math.PI * 2);
          ctx.fill();
        }
      }),
    );

    const chalkboard = makeCanvasTex(512, 640, (ctx, w, h) => {
      ctx.fillStyle = '#181A1F';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 10;
      ctx.strokeRect(18, 18, w - 36, h - 36);
      ctx.fillStyle = '#E11D2E';
      ctx.font = 'bold 34px monospace';
      ctx.fillText('CONTROLS', 52, 88);
      ctx.fillStyle = 'rgba(255,255,255,0.2)';
      ctx.fillRect(52, 108, w - 104, 3);

      const rows = [
        ['WALK', 'WASD'],
        ['DRIVE', 'F'],
        ['SPRINT', 'SHIFT'],
        ['LOOK', 'CURSOR'],
        ['PULSE', 'SPACE'],
        ['OPEN', 'E'],
        ['POV', 'C'],
        ['MUTE', 'M'],
        ['REEL', 'CLICK ← →'],
      ];
      rows.forEach(([k, v], i) => {
        const y = 158 + i * 50;
        ctx.fillStyle = '#D4D4D8';
        ctx.font = 'bold 26px monospace';
        ctx.fillText(k, 52, y);
        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'right';
        ctx.fillText(v, w - 52, y);
        ctx.textAlign = 'left';
      });
    });

    return { reelTexs, chalkboard };
  }, []);

  useEffect(() => {
    return () => {
      textures.reelTexs.forEach((t) => t.dispose());
      textures.chalkboard.dispose();
    };
  }, [textures]);

  const activeProject = PROJECTS[reelIndex] ?? PROJECTS[0];

  const handleOpenActiveReel = () => {
    sound.unlock();
    setHasEntered(true);
    openPad({
      id: `billboard-${activeProject.id}`,
      type: 'project',
      label: activeProject.title,
      actionLabel: `Watch ${activeProject.title}`,
      position: [0, 0],
      radius: 4,
      color: '#E11D2E',
      projectId: activeProject.id,
    });
  };

  return (
    <group>
      {/* 1. INTERACTIVE 3D REEL BILLBOARD — placed on an airy East Screening Terrace (zero spawn clutter!) */}
      <group position={[15.8, -0.02, 13.0]} rotation={[0, 0, 0]}>
        {/* Timber / Steel Support Posts */}
        {[-1.75, 1.75].map((px) => (
          <mesh key={px} position={[px, 1.65, 0]} castShadow={!isMobile}>
            <boxGeometry args={[0.18, 3.3, 0.18]} />
            <meshStandardMaterial color="#271B15" roughness={0.7} />
          </mesh>
        ))}
        {/* Top wooden header beam + crimson LED trim */}
        <mesh position={[0, 3.22, 0]} castShadow={!isMobile}>
          <boxGeometry args={[4.1, 0.2, 0.26]} />
          <meshStandardMaterial color="#201611" roughness={0.65} />
        </mesh>
        <mesh position={[0, 3.33, 0.08]}>
          <boxGeometry args={[3.9, 0.04, 0.04]} />
          <meshBasicMaterial color="#E11D2E" toneMapped={false} />
        </mesh>
        {/* Backing Frame */}
        <mesh position={[0, 2.05, 0]} castShadow={!isMobile}>
          <boxGeometry args={[3.72, 2.16, 0.14]} />
          <meshStandardMaterial color="#111116" metalness={0.65} roughness={0.35} />
        </mesh>
        {/* Clickable Live Reel Screen */}
        <mesh
          position={[0, 2.05, 0.08]}
          onClick={(e) => {
            e.stopPropagation();
            handleOpenActiveReel();
          }}
        >
          <planeGeometry args={[3.52, 1.98]} />
          <meshBasicMaterial map={textures.reelTexs[reelIndex]} />
        </mesh>
        {/* Clickable 3D Prev (←) & Next (→) Buttons below screen */}
        <mesh
          position={[-0.75, 0.72, 0.1]}
          onClick={(e) => {
            e.stopPropagation();
            sound.unlock();
            setHasEntered(true);
            setReelIndex(reelIndex - 1);
          }}
        >
          <boxGeometry args={[0.78, 0.34, 0.1]} />
          <meshStandardMaterial color="#18181E" roughness={0.4} metalness={0.5} />
        </mesh>
        <mesh position={[-0.75, 0.72, 0.16]} rotation={[0, 0, Math.PI / 2]}>
          <coneGeometry args={[0.09, 0.18, 3]} />
          <meshBasicMaterial color="#FFFFFF" />
        </mesh>

        <mesh
          position={[0.75, 0.72, 0.1]}
          onClick={(e) => {
            e.stopPropagation();
            sound.unlock();
            setHasEntered(true);
            setReelIndex(reelIndex + 1);
          }}
        >
          <boxGeometry args={[0.78, 0.34, 0.1]} />
          <meshStandardMaterial color="#18181E" roughness={0.4} metalness={0.5} />
        </mesh>
        <mesh position={[0.75, 0.72, 0.16]} rotation={[0, 0, -Math.PI / 2]}>
          <coneGeometry args={[0.09, 0.18, 3]} />
          <meshBasicMaterial color="#FFFFFF" />
        </mesh>

        {/* Center Watch indicator pill */}
        <mesh
          position={[0, 0.72, 0.1]}
          onClick={(e) => {
            e.stopPropagation();
            handleOpenActiveReel();
          }}
        >
          <boxGeometry args={[0.56, 0.34, 0.1]} />
          <meshBasicMaterial color="#E11D2E" />
        </mesh>
        <mesh position={[0, 0.72, 0.16]} rotation={[0, 0, -Math.PI / 2]}>
          <coneGeometry args={[0.085, 0.16, 3]} />
          <meshBasicMaterial color="#FFFFFF" />
        </mesh>

        {/* Ground glow pad beneath billboard */}
        <mesh position={[0, 0.04, 1.1]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.45, 0.62, 24]} />
          <meshBasicMaterial color="#E11D2E" transparent opacity={0.48} depthWrite={false} />
        </mesh>
      </group>

      {/* 2. DIEGETIC A-FRAME CHALKBOARD tucked gracefully beside the Screening Terrace */}
      <group position={[12.6, -0.04, 15.8]} rotation={[0, 0, 0]}>
        {/* Front tilted board */}
        <group rotation={[-0.18, 0, 0]} position={[0, 0.68, 0.12]}>
          <mesh castShadow={!isMobile}>
            <boxGeometry args={[1.05, 1.32, 0.06]} />
            <meshStandardMaterial color="#2E2018" roughness={0.75} />
          </mesh>
          <mesh position={[0, 0, 0.036]}>
            <planeGeometry args={[0.92, 1.16]} />
            <meshBasicMaterial map={textures.chalkboard} />
          </mesh>
        </group>
        {/* Back A-frame support panel */}
        <mesh rotation={[0.18, 0, 0]} position={[0, 0.68, -0.14]} castShadow={!isMobile}>
          <boxGeometry args={[1.02, 1.32, 0.06]} />
          <meshStandardMaterial color="#2A1D15" roughness={0.8} />
        </mesh>
      </group>
    </group>
  );
}
