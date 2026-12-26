import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { halls } from '@/lib/garden';
import { INTERACTIVE_PADS } from '@/lib/worldLayout';
import { useSceneStore } from '@/store/useSceneStore';
function makeScreenTexture(
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  w = 1024,
  h = 512,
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

function drawPosterBase(ctx: CanvasRenderingContext2D, w: number, h: number, accent = '#E11D2E') {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#121218');
  g.addColorStop(0.55, '#09090D');
  g.addColorStop(1, '#190B0E');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // Subtle architectural grid
  ctx.strokeStyle = 'rgba(255,255,255,0.035)';
  ctx.lineWidth = 1;
  for (let x = 0; x < w; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 0; y < h; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  // Crimson glow wash
  const rg = ctx.createRadialGradient(w * 0.5, h * 0.42, 20, w * 0.5, h * 0.42, Math.max(w, h) * 0.55);
  rg.addColorStop(0, 'rgba(225,29,46,0.22)');
  rg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = rg;
  ctx.fillRect(0, 0, w, h);

  // Crisp inner hairline border
  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.lineWidth = 3;
  ctx.strokeRect(20, 20, w - 40, h - 40);

  // Accent bar
  ctx.fillStyle = accent;
  ctx.fillRect(48, 44, 68, 6);
}

export default function PavilionArt() {
  const textures = useMemo(() => {
    const galleryHero = makeScreenTexture((ctx, w, h) => {
      drawPosterBase(ctx, w, h);
      ctx.fillStyle = '#E11D2E';
      ctx.font = 'bold 26px monospace';
      ctx.fillText('02 · CINEMA ARCHIVE', 48, 96);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 74px sans-serif';
      ctx.fillText('RENDERX VISUALS', 48, 198);
      ctx.fillStyle = '#A1A1AA';
      ctx.font = '30px sans-serif';
      ctx.fillText('Video Editing · Motion Graphics · 3D Reveals', 48, 254);

      const reels = ['CINEMA', 'COMPX', 'MERCH REVEAL', 'MIST'];
      reels.forEach((label, i) => {
        const bx = 48 + i * 234;
        ctx.fillStyle = i % 2 === 0 ? '#1C1418' : '#14171D';
        ctx.fillRect(bx, 310, 212, 134);
        ctx.strokeStyle = i === 0 ? '#E11D2E' : 'rgba(255,255,255,0.2)';
        ctx.lineWidth = 2;
        ctx.strokeRect(bx, 310, 212, 134);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 22px monospace';
        ctx.fillText(label, bx + 18, 412);
      });
    });

    const dnaHero = makeScreenTexture((ctx, w, h) => {
      drawPosterBase(ctx, w, h);
      ctx.fillStyle = '#F8E3C7';
      ctx.font = 'bold 26px monospace';
      ctx.fillText('03 · STUDIO DNA', 48, 96);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 64px sans-serif';
      ctx.fillText('YOUR IMAGINATION', 48, 196);
      ctx.fillStyle = '#F87171';
      ctx.font = 'bold 54px sans-serif';
      ctx.fillText('OUR CREATION.', 48, 258);
      ctx.fillStyle = '#A1A1AA';
      ctx.font = '24px monospace';
      ctx.fillText('VIDEO  |  PODCASTS  |  BRANDING  |  MOTION  |  3D WEB', 48, 348);

      const steps = ['01 CONCEPT', '02 DESIGN', '03 POST-PROD'];
      steps.forEach((s, i) => {
        const x = 48 + i * 314;
        ctx.fillStyle = 'rgba(225,29,46,0.18)';
        ctx.fillRect(x, 392, 286, 54);
        ctx.strokeStyle = '#E11D2E';
        ctx.strokeRect(x, 392, 286, 54);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 21px monospace';
        ctx.fillText(s, x + 22, 427);
      });
    });

    const worksHero = makeScreenTexture((ctx, w, h) => {
      drawPosterBase(ctx, w, h);
      ctx.fillStyle = '#E11D2E';
      ctx.font = 'bold 26px monospace';
      ctx.fillText('04 · SELECTED WORKS', 48, 96);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 72px sans-serif';
      ctx.fillText('POST & MOTION SUITE', 48, 196);
      // Stylish NLE timeline graphic
      const trackColors = ['#E11D2E', '#3B82F6', '#F59E0B', '#10B981', '#A855F7'];
      trackColors.forEach((c, row) => {
        const y = 250 + row * 40;
        ctx.fillStyle = 'rgba(255,255,255,0.06)';
        ctx.fillRect(48, y, w - 96, 26);
        for (let b = 0; b < 5; b++) {
          const bx = 60 + b * 178 + (row % 2) * 32;
          const bw = 96 + ((b * 37 + row * 19) % 58);
          ctx.fillStyle = c;
          ctx.globalAlpha = 0.78;
          ctx.fillRect(bx, y + 3, bw, 20);
          ctx.globalAlpha = 1;
        }
      });
      // Playhead line
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(420, 240, 3, 214);
    });

    const capsHero = makeScreenTexture((ctx, w, h) => {
      drawPosterBase(ctx, w, h);
      ctx.fillStyle = '#F8E3C7';
      ctx.font = 'bold 26px monospace';
      ctx.fillText('05 · CAPABILITIES', 48, 96);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 60px sans-serif';
      ctx.fillText('VISUAL PRODUCTION STUDIO', 48, 190);
      const caps = [
        ['MOTION & 3D REVEALS', 'After Effects · Blender'],
        ['VIDEO & PODCASTS', 'Premiere Pro · Multi-Cam'],
        ['BRANDING & GRAPHICS', 'Photoshop · Identity Kits'],
        ['APPAREL & 3D WEB', 'Print Concepts · WebGL'],
      ];
      caps.forEach(([title, sub], i) => {
        const col = i % 2;
        const row = Math.floor(i / 2);
        const x = 48 + col * 476;
        const y = 240 + row * 116;
        ctx.fillStyle = 'rgba(255,255,255,0.045)';
        ctx.fillRect(x, y, 444, 94);
        ctx.fillStyle = '#E11D2E';
        ctx.fillRect(x, y, 6, 94);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 25px sans-serif';
        ctx.fillText(title, x + 24, y + 42);
        ctx.fillStyle = '#D4D4D8';
        ctx.font = '20px monospace';
        ctx.fillText(sub, x + 24, y + 74);
      });
    });

    const launch = makeScreenTexture((ctx, w, h) => {
      drawPosterBase(ctx, w, h);
      ctx.fillStyle = '#F87171';
      ctx.font = 'bold 26px monospace';
      ctx.fillText('06 · LAUNCHPAD', 48, 96);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 58px sans-serif';
      ctx.fillText('Start your next big move', 48, 248);
      ctx.fillStyle = '#F8E3C7';
      ctx.font = '30px sans-serif';
      ctx.fillText('Connect with RenderX Visuals', 48, 332);
    });
    return [galleryHero, dnaHero, worksHero, capsHero, launch];
  }, []);
  useEffect(() => () => textures.forEach((t) => t.dispose()), [textures]);
  return (
    <>
      {halls.map(([x, z], i) => (
        <group key={i} position={[x, 1.4, z - 3.82]}>
          <mesh>
            <boxGeometry args={[4.4, 2.29, 0.14]} />
            <meshStandardMaterial color="#231b17" />
          </mesh>
          <mesh
            position={[0, 0, 0.08]}
            onClick={(e) => {
              if (e.delta > 6) return;
              e.stopPropagation();
              useSceneStore.getState().openPad(INTERACTIVE_PADS[i]);
            }}
          >
            <planeGeometry args={[4.18, 2.09]} />
            <meshBasicMaterial map={textures[i]} />
          </mesh>
        </group>
      ))}
    </>
  );
}
