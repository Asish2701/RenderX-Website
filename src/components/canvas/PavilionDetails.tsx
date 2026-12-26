'use client';

import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';

interface RoomDef {
  id: 'gallery' | 'studiodna' | 'works' | 'capabilities';
  position: [number, number, number];
  quaternion: [number, number, number, number];
  halfW: number;
  floorY: number;
}

// Exact world transforms matching Zone_* pavilion groups inside rx.glb
const ROOMS: RoomDef[] = [
  {
    id: 'gallery',
    position: [-23, 0.7, -15],
    quaternion: [0, 0.476, 0, 0.879],
    halfW: 8.3,
    floorY: 0.28,
  },
  {
    id: 'studiodna',
    position: [-3, 3.2, -37],
    quaternion: [0, 0.04, 0, 0.999],
    halfW: 7.4,
    floorY: 0.28,
  },
  {
    id: 'works',
    position: [17, 2.0, -31],
    quaternion: [0, -0.248, 0, 0.969],
    halfW: 7.4,
    floorY: 0.28,
  },
  {
    id: 'capabilities',
    position: [31, 0.9, -13],
    quaternion: [0, -0.554, 0, 0.833],
    halfW: 7.8,
    floorY: 0.28,
  },
];

function makeScreenTexture(draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void, w = 1024, h = 512) {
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

// Reusable indoor architectural planter (brings warmth & life into studio interiors)
function PottedPlant({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      {/* Matte ceramic planter pot */}
      <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.28, 0.21, 0.56, 16]} />
        <meshStandardMaterial color="#1A1A20" roughness={0.62} metalness={0.18} />
      </mesh>
      <mesh position={[0, 0.55, 0]}>
        <cylinderGeometry args={[0.25, 0.25, 0.04, 16]} />
        <meshStandardMaterial color="#2C2017" roughness={0.95} />
      </mesh>
      {/* Woody stem */}
      <mesh position={[0, 0.92, 0]} castShadow>
        <cylinderGeometry args={[0.025, 0.04, 0.78, 8]} />
        <meshStandardMaterial color="#3E2C20" roughness={0.9} />
      </mesh>
      {/* Layered natural foliage canopy */}
      {[
        [0, 1.38, 0, 0.34],
        [-0.22, 1.24, 0.14, 0.24],
        [0.24, 1.22, -0.1, 0.25],
        [0.06, 1.15, 0.22, 0.21],
        [-0.14, 1.52, -0.12, 0.2],
      ].map(([x, y, z, r], i) => (
        <mesh key={i} position={[x, y, z]} castShadow>
          <dodecahedronGeometry args={[r, 0]} />
          <meshStandardMaterial
            color={i % 2 === 0 ? '#244A2B' : '#316137'}
            roughness={0.82}
          />
        </mesh>
      ))}
    </group>
  );
}

// Sleek cinema tripod camera rig for Gallery / Works realism
function CinemaCameraRig({ position, rotationY = 0 }: { position: [number, number, number]; rotationY?: number }) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* 3 Tripod legs */}
      {[0, 2.094, 4.188].map((a) => (
        <mesh
          key={a}
          position={[Math.sin(a) * 0.24, 0.62, Math.cos(a) * 0.24]}
          rotation={[Math.cos(a) * 0.24, 0, -Math.sin(a) * 0.24]}
          castShadow
        >
          <cylinderGeometry args={[0.018, 0.014, 1.32, 8]} />
          <meshStandardMaterial color="#18181D" metalness={0.82} roughness={0.32} />
        </mesh>
      ))}
      {/* Fluid head */}
      <mesh position={[0, 1.28, 0]} castShadow>
        <boxGeometry args={[0.16, 0.14, 0.2]} />
        <meshStandardMaterial color="#141418" metalness={0.75} roughness={0.35} />
      </mesh>
      {/* Camera body */}
      <mesh position={[0, 1.44, 0.04]} castShadow>
        <boxGeometry args={[0.24, 0.22, 0.36]} />
        <meshStandardMaterial color="#101014" metalness={0.68} roughness={0.38} />
      </mesh>
      {/* Crimson tally light */}
      <mesh position={[0, 1.56, -0.1]}>
        <boxGeometry args={[0.06, 0.03, 0.03]} />
        <meshBasicMaterial color="#E11D2E" toneMapped={false} />
      </mesh>
      {/* Matte box / lens barrel */}
      <mesh position={[0, 1.44, -0.26]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.085, 0.095, 0.24, 16]} />
        <meshStandardMaterial color="#19191E" metalness={0.85} roughness={0.22} />
      </mesh>
      <mesh position={[0, 1.44, -0.385]} rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.072, 16]} />
        <meshStandardMaterial color="#1E3A5F" metalness={0.95} roughness={0.08} />
      </mesh>
    </group>
  );
}

// Color-grading / editing workstation desk with dual monitors & studio chair
function EditingDesk({ position, rotationY = 0, screenTex }: { position: [number, number, number]; rotationY?: number; screenTex: THREE.Texture }) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Walnut desktop */}
      <mesh position={[0, 0.76, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.5, 0.07, 0.96]} />
        <meshStandardMaterial color="#4A2E1F" roughness={0.56} metalness={0.08} />
      </mesh>
      {/* Matte black metal legs */}
      {[-1.1, 1.1].map((lx) => (
        <mesh key={lx} position={[lx, 0.37, 0]} castShadow>
          <boxGeometry args={[0.08, 0.74, 0.78]} />
          <meshStandardMaterial color="#141418" metalness={0.78} roughness={0.34} />
        </mesh>
      ))}
      {/* Primary ultrawide monitor */}
      <mesh position={[0, 1.18, -0.24]} castShadow>
        <boxGeometry args={[1.48, 0.62, 0.04]} />
        <meshStandardMaterial color="#0E0E12" metalness={0.65} roughness={0.3} />
      </mesh>
      <mesh position={[0, 1.18, -0.215]}>
        <planeGeometry args={[1.4, 0.54]} />
        <meshBasicMaterial map={screenTex} />
      </mesh>
      {/* Monitor stand */}
      <mesh position={[0, 0.88, -0.26]}>
        <cylinderGeometry args={[0.035, 0.045, 0.24, 10]} />
        <meshStandardMaterial color="#1A1A20" metalness={0.8} roughness={0.28} />
      </mesh>
      {/* Reference studio monitors (left & right speakers) */}
      {[-0.95, 0.95].map((sx) => (
        <group key={sx} position={[sx, 0.96, -0.22]}>
          <mesh castShadow>
            <boxGeometry args={[0.24, 0.34, 0.26]} />
            <meshStandardMaterial color="#16161B" roughness={0.52} />
          </mesh>
          <mesh position={[0, -0.04, 0.135]}>
            <circleGeometry args={[0.072, 16]} />
            <meshStandardMaterial color="#E11D2E" roughness={0.4} metalness={0.3} />
          </mesh>
          <mesh position={[0, 0.09, 0.135]}>
            <circleGeometry args={[0.036, 12]} />
            <meshStandardMaterial color="#D4D4D8" metalness={0.7} roughness={0.25} />
          </mesh>
        </group>
      ))}
      {/* Keyboard + grading panel */}
      <mesh position={[0, 0.81, 0.18]}>
        <boxGeometry args={[0.58, 0.025, 0.2]} />
        <meshStandardMaterial color="#1C1C22" roughness={0.5} />
      </mesh>
      {/* Studio chair */}
      <group position={[0, 0, 0.82]}>
        <mesh position={[0, 0.48, 0]} castShadow>
          <boxGeometry args={[0.54, 0.08, 0.5]} />
          <meshStandardMaterial color="#1A1A20" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.84, 0.22]} rotation={[-0.1, 0, 0]} castShadow>
          <boxGeometry args={[0.5, 0.68, 0.08]} />
          <meshStandardMaterial color="#1A1A20" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.24, 0]}>
          <cylinderGeometry args={[0.035, 0.035, 0.44, 10]} />
          <meshStandardMaterial color="#27272A" metalness={0.85} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.06, 0]}>
          <cylinderGeometry args={[0.28, 0.28, 0.04, 16]} />
          <meshStandardMaterial color="#121216" metalness={0.8} roughness={0.3} />
        </mesh>
      </group>
    </group>
  );
}

// Low studio lounge sofa + walnut coffee table
function LoungeSet({ position, rotationY = 0 }: { position: [number, number, number]; rotationY?: number }) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Sofa seat & cushions */}
      <mesh position={[0, 0.34, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.3, 0.32, 0.88]} />
        <meshStandardMaterial color="#1D1D24" roughness={0.86} />
      </mesh>
      <mesh position={[0, 0.68, -0.34]} castShadow>
        <boxGeometry args={[2.3, 0.44, 0.22]} />
        <meshStandardMaterial color="#18181F" roughness={0.86} />
      </mesh>
      {[-1.08, 1.08].map((ax) => (
        <mesh key={ax} position={[ax, 0.54, 0]} castShadow>
          <boxGeometry args={[0.16, 0.44, 0.88]} />
          <meshStandardMaterial color="#18181F" roughness={0.86} />
        </mesh>
      ))}
      {/* Accent crimson throw pillow */}
      <mesh position={[-0.78, 0.62, -0.14]} rotation={[0.25, 0.2, 0.1]}>
        <boxGeometry args={[0.36, 0.3, 0.1]} />
        <meshStandardMaterial color="#8A1A26" roughness={0.9} />
      </mesh>
      {/* Walnut coffee table */}
      <mesh position={[0, 0.36, 1.05]} castShadow receiveShadow>
        <boxGeometry args={[1.38, 0.06, 0.64]} />
        <meshStandardMaterial color="#4D3121" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.18, 1.05]} castShadow>
        <boxGeometry args={[1.0, 0.32, 0.42]} />
        <meshStandardMaterial color="#16161B" metalness={0.6} roughness={0.4} />
      </mesh>
    </group>
  );
}

// Sealed acoustic slat back/side walls + polished floor + recessed crimson cove strip + track lights
function RoomShell({
  halfW,
  floorY,
  heroTex,
  isMobile,
}: {
  halfW: number;
  floorY: number;
  heroTex: THREE.Texture;
  isMobile: boolean;
}) {
  const fullW = halfW * 2;
  const slatCount = Math.floor(fullW / 0.85);
  const backZ = -3.44;
  const wallH = 4.35;

  return (
    <group>
      {/* Clean polished dark concrete/walnut interior floor (no gaps!) */}
      <mesh position={[0, floorY, -0.1]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow={!isMobile}>
        <planeGeometry args={[fullW - 0.1, 8.6]} />
        <meshStandardMaterial color="#1A181B" roughness={0.46} metalness={0.14} />
      </mesh>
      {/* Subtle inlaid crimson threshold runner leading in from the open door */}
      <mesh position={[0, floorY + 0.008, 1.65]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3.4, 4.9]} />
        <meshStandardMaterial color="#241619" roughness={0.85} />
      </mesh>
      <mesh position={[-1.7, floorY + 0.01, 1.65]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.04, 4.9]} />
        <meshBasicMaterial color="#E11D2E" />
      </mesh>
      <mesh position={[1.7, floorY + 0.01, 1.65]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.04, 4.9]} />
        <meshBasicMaterial color="#E11D2E" />
      </mesh>

      {/* Solid Dark Charcoal Acoustic Back Wall (sits cleanly in front of rx.glb's blank back wall & cyan screen!) */}
      <mesh position={[0, floorY + wallH / 2, backZ]} receiveShadow={!isMobile}>
        <boxGeometry args={[fullW + 0.2, wallH, 0.16]} />
        <meshStandardMaterial color="#121216" roughness={0.86} metalness={0.08} />
      </mesh>

      {/* Warm Vertical Walnut Acoustic Slats across back wall */}
      {Array.from({ length: slatCount }).map((_, i) => {
        const x = -halfW + 0.45 + i * 0.85;
        return (
          <mesh key={i} position={[x, floorY + wallH / 2, backZ + 0.1]}>
            <boxGeometry args={[0.14, wallH - 0.25, 0.045]} />
            <meshStandardMaterial color="#4E3222" roughness={0.65} />
          </mesh>
        );
      })}

      {/* Solid Side Return Walls sealing the back-left & back-right corners */}
      {[-halfW, halfW].map((sx) => (
        <mesh key={sx} position={[sx, floorY + wallH / 2, -1.55]} receiveShadow={!isMobile}>
          <boxGeometry args={[0.18, wallH, 3.85]} />
          <meshStandardMaterial color="#141419" roughness={0.82} metalness={0.08} />
        </mesh>
      ))}

      {/* Subtle Signal Crimson Floor & Ceiling Grazing Cove LED Strips */}
      <mesh position={[0, floorY + 0.08, backZ + 0.15]}>
        <boxGeometry args={[fullW - 0.4, 0.04, 0.04]} />
        <meshBasicMaterial color="#E11D2E" toneMapped={false} />
      </mesh>
      <mesh position={[0, floorY + wallH - 0.14, backZ + 0.15]}>
        <boxGeometry args={[fullW - 0.4, 0.04, 0.04]} />
        <meshBasicMaterial color="#FFB87A" toneMapped={false} />
      </mesh>

      {/* Large Framed Branded Hero Display Screen centered on the back wall */}
      <group position={[0, floorY + 2.28, backZ + 0.18]}>
        <mesh castShadow>
          <boxGeometry args={[6.1, 2.94, 0.08]} />
          <meshStandardMaterial color="#09090C" metalness={0.78} roughness={0.26} />
        </mesh>
        <mesh position={[0, 0, 0.048]}>
          <planeGeometry args={[5.82, 2.68]} />
          <meshBasicMaterial map={heroTex} />
        </mesh>
      </group>

      {/* Ceiling Track-Lighting Rail + Glowing Downlights */}
      <mesh position={[0, floorY + wallH - 0.22, -0.5]}>
        <boxGeometry args={[fullW - 2.6, 0.08, 0.16]} />
        <meshStandardMaterial color="#111115" metalness={0.8} roughness={0.3} />
      </mesh>
      {[-4.2, -1.4, 1.4, 4.2].map((lx) => (
        <group key={lx} position={[lx, floorY + wallH - 0.34, -0.5]}>
          <mesh>
            <cylinderGeometry args={[0.09, 0.12, 0.2, 12]} />
            <meshStandardMaterial color="#18181D" metalness={0.8} roughness={0.25} />
          </mesh>
          <mesh position={[0, -0.105, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.085, 12]} />
            <meshBasicMaterial color="#FFE2BC" toneMapped={false} />
          </mesh>
        </group>
      ))}

      {/* Warm Interior Fill Light so every room reads crisply from outside */}
      {!isMobile && (
        <pointLight
          position={[0, floorY + 3.4, -0.8]}
          intensity={14}
          distance={14}
          decay={2}
          color="#FFD8B2"
        />
      )}
    </group>
  );
}

export default function PavilionDetails({ isMobile = false }: { isMobile?: boolean }) {
  // Keep room shells and lights present so approaching a pavilion never recompiles lighting shaders.
  const interiors = useRef<Array<THREE.Group | null>>([]);
  useFrame(({ camera }) => {
    interiors.current.forEach((group, i) => {
      if (!group) return;
      const [x, , z] = ROOMS[i].position;
      const range = (isMobile ? 22 : 29) + (group.visible ? 3 : 0);
      group.visible = (camera.position.x - x) ** 2 + (camera.position.z - z) ** 2 < range ** 2;
    });
  });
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
      ctx.fillText('Directing Films · CGI Commercials · VFX Finishing', 48, 254);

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
      ctx.fillStyle = '#E11D2E';
      ctx.font = 'bold 26px monospace';
      ctx.fillText('03 · STUDIO DNA', 48, 96);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 72px sans-serif';
      ctx.fillText('BUILT TO OUTPERFORM', 48, 198);
      ctx.fillStyle = '#E11D2E';
      ctx.font = 'bold 46px sans-serif';
      ctx.fillText('YOUR COMPETITOR.', 48, 260);
      ctx.fillStyle = '#A1A1AA';
      ctx.font = '26px monospace';
      ctx.fillText('KOLKATA · EST. 2026  |  CONCEPT → 3D → VFX → GRADE', 48, 355);

      // Minimalist pipeline nodes
      const steps = ['01 STORY', '02 3D LOOKDEV', '03 MOTION', '04 FINISH'];
      steps.forEach((s, i) => {
        const x = 48 + i * 235;
        ctx.fillStyle = 'rgba(225,29,46,0.18)';
        ctx.fillRect(x, 392, 206, 54);
        ctx.strokeStyle = '#E11D2E';
        ctx.strokeRect(x, 392, 206, 54);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 20px monospace';
        ctx.fillText(s, x + 20, 427);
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
      ctx.fillStyle = '#E11D2E';
      ctx.font = 'bold 26px monospace';
      ctx.fillText('05 · CAPABILITIES', 48, 96);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 66px sans-serif';
      ctx.fillText('FULL-STACK VISUAL STUDIO', 48, 192);
      const caps = [
        ['3D CGI & PRODUCT FILMS', 'Unreal · Blender · Houdini'],
        ['MOTION GRAPHICS', 'Title Systems · Launch Reels'],
        ['LOGO REVEALS', 'Signature Brand Idents'],
        ['STREAM & BROADCAST', 'Real-Time Overlays · Packages'],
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
        ctx.font = 'bold 26px sans-serif';
        ctx.fillText(title, x + 24, y + 42);
        ctx.fillStyle = '#A1A1AA';
        ctx.font = '21px monospace';
        ctx.fillText(sub, x + 24, y + 74);
      });
    });

    // Crisp miniature NLE monitor texture for editing desks
    const monitorTex = makeScreenTexture((ctx, w, h) => {
      ctx.fillStyle = '#0B0B10';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#181822';
      ctx.fillRect(16, 16, w * 0.62, h * 0.56);
      ctx.strokeStyle = '#E11D2E';
      ctx.lineWidth = 3;
      ctx.strokeRect(16, 16, w * 0.62, h * 0.56);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 34px sans-serif';
      ctx.fillText('RX GRADE', 40, 86);
      // Color wheels
      ['#E11D2E', '#F59E0B', '#38BDF8'].forEach((c, i) => {
        ctx.strokeStyle = c;
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.arc(w * 0.72 + i * 90, h * 0.34, 30, 0, Math.PI * 2);
        ctx.stroke();
      });
      // Timeline bars
      ['#E11D2E', '#60A5FA', '#FBBF24'].forEach((c, r) => {
        ctx.fillStyle = c;
        ctx.fillRect(24, h * 0.68 + r * 36, w * (0.45 + r * 0.14), 22);
      });
    }, 512, 256);

    // 4 crisp vertical outdoor poster textures for the standing boards in front of Works!
    const makeBoardPoster = (code: string, title: string, sub: string) =>
      makeScreenTexture((ctx, w, h) => {
        drawPosterBase(ctx, w, h);
        ctx.fillStyle = '#E11D2E';
        ctx.font = 'bold 34px monospace';
        ctx.fillText(code, 52, 128);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 62px sans-serif';
        ctx.fillText(title, 52, h * 0.48);
        ctx.fillStyle = '#A1A1AA';
        ctx.font = '28px monospace';
        ctx.fillText(sub, 52, h * 0.56);
        // Subtle film frame accent graphic
        ctx.strokeStyle = 'rgba(225,29,46,0.75)';
        ctx.lineWidth = 4;
        ctx.strokeRect(52, h * 0.68, w - 104, h * 0.2);
        ctx.fillStyle = 'rgba(255,255,255,0.08)';
        ctx.fillRect(68, h * 0.7, w - 136, h * 0.16);
      }, 512, 768);

    const boards = [
      makeBoardPoster('REEL 01', 'CINEMA', '3D SHORT FILM'),
      makeBoardPoster('REEL 02', 'COMPX', 'MOTION EDIT'),
      makeBoardPoster('REEL 03', 'MERCH', 'LAUNCH REVEAL'),
      makeBoardPoster('REEL 04', 'MIST', 'VFX SHOWCASE'),
    ];

    return { galleryHero, dnaHero, worksHero, capsHero, monitorTex, boards };
  }, []);

  useEffect(() => {
    return () => {
      textures.galleryHero.dispose();
      textures.dnaHero.dispose();
      textures.worksHero.dispose();
      textures.capsHero.dispose();
      textures.monitorTex.dispose();
      textures.boards.forEach((b) => b.dispose());
    };
  }, [textures]);

  return (
    <group>
      {ROOMS.map((room, index) => {
        const heroTex =
          room.id === 'gallery'
            ? textures.galleryHero
            : room.id === 'studiodna'
            ? textures.dnaHero
            : room.id === 'works'
            ? textures.worksHero
            : textures.capsHero;

        return (
          <group key={room.id} position={room.position} quaternion={room.quaternion}>
            {/* Sealed Acoustic Walls, Floor, Crimson Cove LEDs, Hero Screen & Track Lights */}
            <RoomShell halfW={room.halfW} floorY={room.floorY} heroTex={heroTex} isMobile={isMobile} />

            <group ref={(node) => { interiors.current[index] = node; }}>
              {room.id === 'gallery' && (
                <>
                  <CinemaCameraRig position={[-4.6, room.floorY, 1.25]} rotationY={-0.38} />
                  <LoungeSet position={[4.5, room.floorY, -1.25]} rotationY={-0.32} />
                  <PottedPlant position={[-6.7, room.floorY, -2.55]} scale={1.15} />
                  <PottedPlant position={[6.7, room.floorY, -2.55]} scale={1.05} />
                </>
              )}

              {room.id === 'studiodna' && (
                <>
                  <EditingDesk position={[-3.6, room.floorY, -1.75]} rotationY={0.28} screenTex={textures.monitorTex} />
                  <LoungeSet position={[3.6, room.floorY, -1.35]} rotationY={-0.42} />
                  <PottedPlant position={[-6.0, room.floorY, -2.55]} scale={1.12} />
                  <PottedPlant position={[6.0, room.floorY, -2.55]} scale={1.0} />
                </>
              )}

              {room.id === 'works' && (
                <>
                  <EditingDesk position={[-3.8, room.floorY, -1.65]} rotationY={0.22} screenTex={textures.monitorTex} />
                  <LoungeSet position={[3.7, room.floorY, -1.25]} rotationY={-0.36} />
                  <CinemaCameraRig position={[5.6, room.floorY, 1.3]} rotationY={0.55} />
                  <PottedPlant position={[-6.0, room.floorY, -2.55]} scale={1.08} />
                  <PottedPlant position={[6.0, room.floorY, -2.55]} scale={1.1} />

                  {/* Branded graphic posters mounted flush onto the 4 standing outdoor boards outside Works! */}
                  {[
                    { pos: [-4.6, 2.792, 7.515] as [number, number, number], size: [1.56, 2.22] as [number, number], tex: textures.boards[0] },
                    { pos: [4.6, 2.792, 7.515] as [number, number, number], size: [1.56, 2.22] as [number, number], tex: textures.boards[1] },
                    { pos: [-7.6, 2.592, 6.715] as [number, number, number], size: [1.25, 1.82] as [number, number], tex: textures.boards[2] },
                    { pos: [7.6, 2.592, 6.715] as [number, number, number], size: [1.25, 1.82] as [number, number], tex: textures.boards[3] },
                  ].map((b, i) => (
                    <mesh key={i} position={b.pos} rotation={[-0.1, 0, 0]}>
                      <planeGeometry args={b.size} />
                      <meshStandardMaterial
                        map={b.tex}
                        emissive="#FFFFFF"
                        emissiveMap={b.tex}
                        emissiveIntensity={0.42}
                        roughness={0.35}
                        metalness={0.12}
                      />
                    </mesh>
                  ))}
                </>
              )}

              {room.id === 'capabilities' && (
                <>
                  <EditingDesk position={[-3.9, room.floorY, -1.75]} rotationY={0.25} screenTex={textures.monitorTex} />
                  <EditingDesk position={[3.9, room.floorY, -1.75]} rotationY={-0.25} screenTex={textures.monitorTex} />
                  <CinemaCameraRig position={[0, room.floorY, 0.25]} rotationY={0} />
                  <PottedPlant position={[-6.3, room.floorY, -2.5]} scale={1.12} />
                  <PottedPlant position={[6.3, room.floorY, -2.5]} scale={1.12} />
                </>
              )}
            </group>
          </group>
        );
      })}
    </group>
  );
}
