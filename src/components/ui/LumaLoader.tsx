'use client';

import { useEffect, useRef, useState } from 'react';
import { useProgress } from '@react-three/drei';
import { detectMobileDevice } from '@/lib/useIsMobile';
import { SANCTUARY_COPY } from '@/data/copy';

type Phase = 'loading' | 'revealing' | 'done';

const TOTAL_MIN_MS = 1850;
const REVEAL_MS = 1250;

export default function LumaLoader() {
  const { progress, active } = useProgress();
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    setIsMobile(detectMobileDevice());
  }, []);
  const [phase, setPhase] = useState<Phase>('loading');
  const [displayPct, setDisplayPct] = useState(0);
  const [revealT, setRevealT] = useState(0);
  const mountTimeRef = useRef<number>(Date.now());
  const revealedRef = useRef(false);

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

  useEffect(() => {
    if (phase !== 'revealing') return;
    let rafId = 0;
    const start = performance.now();

    const step = (now: number) => {
      const raw = Math.max(0, Math.min(1, (now - start) / REVEAL_MS));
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
  const logoMask = `linear-gradient(112deg, #ffffff ${Math.max(
    0,
    logoRevealPct - 18,
  )}%, rgba(255,255,255,0.22) ${logoRevealPct}%, transparent ${Math.min(
    100,
    logoRevealPct + 14,
  )}%)`;

  const safeT = Math.max(0, Math.min(1, revealT));
  const irisRadius = safeT * 920;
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

  const handleSkip = () => {
    if (phase === 'loading' && !revealedRef.current) {
      revealedRef.current = true;
      setDisplayPct(100);
      setPhase('revealing');
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] overflow-hidden select-none"
      role="status"
      aria-live="polite"
      aria-label={SANCTUARY_COPY.loaderAriaLabel}
    >
      {/* Mobile: GPU-composited pure CSS radial iris fade */}
      {isMobile ? (
        <div
          className="absolute inset-0 bg-[#050505] transition-opacity duration-300"
          style={{
            opacity: phase === 'revealing' ? Math.max(0, 1 - safeT) : 1,
            transform: phase === 'revealing' ? `scale(${1 + safeT * 0.08})` : 'scale(1)',
          }}
        />
      ) : (
        <svg
          className="absolute inset-0 h-full w-full"
          viewBox="0 0 1000 1000"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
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

            <mask id="rx-luma-mask">
              <rect x="0" y="0" width="1000" height="1000" fill="white" />
              <g filter="url(#rx-luma-edge)">
                <circle cx="500" cy="500" r={irisRadius} fill="black" />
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

          <rect
            x="0"
            y="0"
            width="1000"
            height="1000"
            fill="#050505"
            mask="url(#rx-luma-mask)"
          />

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

      {/* Centerpiece Logo & Progress */}
      <div
        className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 transition-opacity duration-300"
        style={{
          opacity: phase === 'revealing' ? Math.max(0, 1 - revealT * 1.9) : 1,
          transform:
            phase === 'revealing' ? `scale(${1 + revealT * 0.14})` : 'scale(1)',
        }}
      >
        <div className="relative">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/renderx-logo.png"
            alt=""
            aria-hidden="true"
            className="h-16 w-auto object-contain opacity-15 mix-blend-screen md:h-24"
          />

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

          <div
            className="pointer-events-none absolute inset-y-0 w-16 bg-gradient-to-r from-transparent via-crimson/70 to-transparent blur-md transition-opacity duration-200"
            style={{
              left: `${Math.min(100, logoRevealPct)}%`,
              transform: 'translateX(-50%) skewX(-20deg)',
              opacity: pctInt < 96 ? 0.9 : 0,
            }}
          />
        </div>

        <div className="pointer-events-auto mt-8 w-64 md:w-80">
          <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.22em]">
            <span className="text-zinc-300">{stageLabel}</span>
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

          <div className="mt-4 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-400">
            <span>LUMA MATTE</span>
            <button
              type="button"
              onClick={handleSkip}
              aria-label={SANCTUARY_COPY.skipLoaderLabel}
              className="rounded-full border border-white/20 bg-void/80 px-3 py-1 text-[10px] font-medium text-ivory transition hover:border-ivory/60 hover:text-white"
            >
              {SANCTUARY_COPY.skipLoaderLabel}
            </button>
          </div>
        </div>
      </div>

      {/* Top metadata bar — no unverified city/year */}
      <div
        className="pointer-events-none fixed inset-x-0 top-6 flex justify-between px-6 font-mono text-[10px] uppercase tracking-[0.22em] text-zinc-400 transition-opacity duration-300"
        style={{ opacity: phase === 'revealing' ? 0 : 1 }}
      >
        <span>RENDERX VISUALS</span>
        <span>{SANCTUARY_COPY.loaderFooterLabel}</span>
      </div>
    </div>
  );
}
