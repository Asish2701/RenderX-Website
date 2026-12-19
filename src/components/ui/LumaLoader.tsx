'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useProgress } from '@react-three/drei';
import { detectMobileDevice } from '@/lib/useIsMobile';

type Phase = 'loading' | 'revealing' | 'done';

const TOTAL_MIN_MS = 1850; // Crisp cinematic pacing so the luma matte reads clearly
const REVEAL_MS = 1250; // Duration of the organic SVG luma iris cutout reveal

export default function LumaLoader() {
  const { progress, active } = useProgress();
  const isMobile = useMemo(() => detectMobileDevice(), []);
  const [phase, setPhase] = useState<Phase>('loading');
  const [displayPct, setDisplayPct] = useState(0);
  const [revealT, setRevealT] = useState(0); // 0 -> 1 eased reveal progress
  const mountTimeRef = useRef<number>(Date.now());
  const revealedRef = useRef(false);

  // Smoothly animate loading percentage toward real Drei progress (with safe fallback cap)
  useEffect(() => {
    let rafId = 0;

    const tick = () => {
      const elapsed = Date.now() - mountTimeRef.current;
      const timeTarget = Math.min(100, (elapsed / TOTAL_MIN_MS) * 100);
      const realTarget = active ? Math.max(progress, 12) : 100;
      const target = Math.min(timeTarget, realTarget);

      setDisplayPct((prev) => {
        const next = prev + (target - prev) * 0.14;
        return Math.abs(target - next) < 0.35 ? target : next;
      });

      // Trigger the luma matte reveal once minimum cinematic time elapsed & scene settled
      const readyByReal = !active || progress >= 99 || elapsed > 4200;
      if (!revealedRef.current && elapsed >= TOTAL_MIN_MS && readyByReal) {
        revealedRef.current = true;
        setDisplayPct(100);
        setPhase('revealing');
        return;
      }

      if (!revealedRef.current) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [active, progress]);

  // Animate the organic SVG Luma Matte iris cutout (0 -> 1 with dramatic cubic ease-in-out)
  useEffect(() => {
    if (phase !== 'revealing') return;
    let rafId = 0;
    const start = performance.now();

    const step = (now: number) => {
      const raw = Math.max(0, Math.min(1, (now - start) / REVEAL_MS));
      // Cinema ease: slow organic edge start, rapid punch-through sweep
      const eased =
        raw < 0.5 ? 4 * raw * raw * raw : 1 - Math.pow(-2 * raw + 2, 3) / 2;
      setRevealT(eased);

      if (raw < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        setPhase('done');
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [phase]);

  if (phase === 'done') return null;

  const pctInt = Math.round(displayPct);
  const logoRevealPct = Math.min(100, displayPct * 1.35);

  // Diagonal luminance wipe mask across the official RENDERX VISUALS logo
  const logoMask = `linear-gradient(112deg, #ffffff ${Math.max(
    0,
    logoRevealPct - 18
  )}%, rgba(255,255,255,0.22) ${logoRevealPct}%, transparent ${Math.min(
    100,
    logoRevealPct + 14
  )}%)`;

  // Expanding organic luma matte cutout radius (in SVG viewBox 1000x1000)
  const safeT = Math.max(0, Math.min(1, revealT));
  const irisRadius = safeT * 920;
  // Counter-expanding diagonal film-shutter bars carved into the luma matte
  const slitWidth = safeT * 1450;
  const slitHeight = safeT * 520;
  const edgeOpacity = phase === 'revealing' ? Math.max(0, Math.sin(safeT * Math.PI)) : 0;
  const turbulenceScale = phase === 'revealing' ? 42 * (1 - safeT * 0.55) : 0;

  const stageLabel =
    phase === 'revealing'
      ? 'OPENING LUMA MATTE'
      : pctInt < 45
      ? 'CALIBRATING LUMINANCE'
      : pctInt < 88
      ? 'WARMING SHADERS & REFLECTIONS'
      : 'READY FOR TAKE 01';

  return (
    <div
      onClick={() => {
        if (phase === 'loading' && !revealedRef.current) {
          revealedRef.current = true;
          setDisplayPct(100);
          setPhase('revealing');
        }
      }}
      className="fixed inset-0 z-[100] cursor-pointer overflow-hidden select-none"
      aria-label="Loading RenderX Visuals"
    >
      {/* Mobile: GPU-composited pure CSS radial iris fade (zero SVG filter flicker on phones!) */}
      {isMobile ? (
        <div
          className="absolute inset-0 bg-[#050505] transition-opacity duration-300"
          style={{
            opacity: phase === 'revealing' ? Math.max(0, 1 - safeT) : 1,
            transform: phase === 'revealing' ? `scale(${1 + safeT * 0.08})` : 'scale(1)',
          }}
        />
      ) : (
        /* Desktop: Full-screen SVG Luma Matte Curtain (White = solid obsidian, Black = transparent reveal!) */
        <svg
          className="absolute inset-0 h-full w-full"
          viewBox="0 0 1000 1000"
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            {/* Organic film-burn edge turbulence filter (After Effects Roughen Edges vibe!) */}
            <filter id="rx-luma-edge" x="-20%" y="-20%" width="140%" height="140%">
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.018 0.024"
                numOctaves="3"
                seed="7"
                result="noise"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="noise"
                scale={turbulenceScale}
                xChannelSelector="R"
                yChannelSelector="G"
                result="displaced"
              />
              <feGaussianBlur in="displaced" stdDeviation={phase === 'revealing' ? 12 : 0} />
            </filter>

            {/* True Luminance Track Matte Mask */}
            <mask id="rx-luma-mask">
              {/* Solid white base keeps the obsidian curtain opaque */}
              <rect x="0" y="0" width="1000" height="1000" fill="white" />

              {/* Black shapes punch straight through to the live 3D corridor! */}
              <g filter="url(#rx-luma-edge)">
                {/* Primary expanding organic radial iris */}
                <circle cx="500" cy="500" r={irisRadius} fill="black" />
                {/* Diagonal cinema shutter wipe slicing across frame */}
                <g transform="translate(500 500) rotate(-18)">
                  <rect
                    x={-slitWidth / 2}
                    y={-slitHeight / 2}
                    width={slitWidth}
                    height={slitHeight}
                    fill="black"
                  />
                </g>
              </g>
            </mask>
          </defs>

          {/* Obsidian Black curtain masked by the dynamic Luma Matte */}
          <rect
            x="0"
            y="0"
            width="1000"
            height="1000"
            fill="#050505"
            mask="url(#rx-luma-mask)"
          />

          {/* Subtle Signal Crimson film-burn glow hugging the expanding matte edge */}
          {phase === 'revealing' && (
            <g
              transform="translate(500 500)"
              opacity={edgeOpacity}
              style={{ mixBlendMode: 'screen' }}
            >
              <circle
                r={Math.max(10, irisRadius + 6)}
                fill="none"
                stroke="#E11D2E"
                strokeWidth="10"
                opacity="0.85"
              />
              <circle
                r={Math.max(10, irisRadius - 8)}
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="3"
                opacity="0.6"
              />
            </g>
          )}
        </svg>
      )}

      {/* Centerpiece Official Logo with Animated Luminance Sweep Matte */}
      <div
        className="absolute inset-0 flex flex-col items-center justify-center px-6 transition-opacity duration-300"
        style={{
          opacity: phase === 'revealing' ? Math.max(0, 1 - revealT * 1.9) : 1,
          transform:
            phase === 'revealing' ? `scale(${1 + revealT * 0.14})` : 'scale(1)',
        }}
      >
        <div className="relative">
          {/* Ghost faint base logo outline */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/renderx-logo.png"
            alt=""
            aria-hidden="true"
            className="h-16 w-auto object-contain opacity-15 mix-blend-screen md:h-24"
          />

          {/* Bright luminance-masked official logo sweeping into view */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/renderx-logo.png"
            alt="RenderX Visuals"
            className="absolute inset-0 h-16 w-auto object-contain mix-blend-screen md:h-24"
            style={{
              WebkitMaskImage: logoMask,
              maskImage: logoMask,
            }}
          />

          {/* Crisp leading-edge crimson/ivory light glint traveling across logo */}
          <div
            className="pointer-events-none absolute inset-y-0 w-16 bg-gradient-to-r from-transparent via-crimson/70 to-transparent blur-md transition-opacity duration-200"
            style={{
              left: `${Math.min(100, logoRevealPct)}%`,
              transform: 'translateX(-50%) skewX(-20deg)',
              opacity: pctInt < 96 ? 0.9 : 0,
            }}
          />
        </div>

        {/* Minimal AE Track-Matte Style Telemetry Bar */}
        <div className="mt-8 w-64 md:w-80">
          <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.22em]">
            <span className="text-zinc-400">{stageLabel}</span>
            <span className="font-semibold text-white">
              {String(pctInt).padStart(3, '0')}%
            </span>
          </div>

          <div className="relative mt-2.5 h-[2px] w-full overflow-hidden rounded-full bg-zinc-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-burgundy via-crimson to-white transition-[width] duration-75"
              style={{ width: `${pctInt}%` }}
            />
          </div>

          <div className="mt-3 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.2em] text-zinc-500">
            <span>LUMA MATTE · 60 FPS</span>
            <span>CLICK TO SKIP</span>
          </div>
        </div>
      </div>

      {/* Subtle top & bottom cinema letterbox ticks fading out on reveal */}
      <div
        className="pointer-events-none fixed inset-x-0 top-6 flex justify-between px-6 font-mono text-[9px] uppercase tracking-[0.24em] text-zinc-500 transition-opacity duration-300"
        style={{ opacity: phase === 'revealing' ? 0 : 1 }}
      >
        <span>RX // 2026</span>
        <span>KOLKATA · SOUNDSTAGE</span>
      </div>
    </div>
  );
}
