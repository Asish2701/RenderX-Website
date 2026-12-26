'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useWorldStore } from '@/store/useWorldStore';

const XR_PATH_X =
  'M 17.0 150.0 L 206.0 332.0 L 18.0 511.0 L 146.0 512.0 L 271.0 391.0 L 400.0 514.0 L 525.0 514.0 L 333.0 331.0 L 490.0 180.0 L 458.0 150.0 L 396.0 151.0 L 273.0 267.0 L 144.0 150.0 Z';
const XR_PATH_R =
  'M 89.0 18.0 L 272.0 194.0 L 337.0 146.0 L 283.0 96.0 L 481.0 98.0 L 578.0 189.0 L 422.0 338.0 L 609.0 514.0 L 677.0 514.0 L 677.0 460.0 L 543.0 336.0 L 671.0 220.0 L 671.0 160.0 L 509.0 19.0 Z';

const DRAW_DURATION_MS = 1020;
const MAX_WAIT_MS = 2600;
const FADE_DURATION_MS = 380;

interface LogoLoaderProps {
  /** Signals that the 3D scene has mounted its first frame / initial assets. */
  ready?: boolean;
  /** Optional real texture & chunk cache progress (0..1). */
  cacheProgress?: number;
}

export default function LogoLoader({ ready = true, cacheProgress = 1 }: LogoLoaderProps) {
  const reducedMotion = useWorldStore((s) => s.reducedMotion);
  const setLoaderDone = useWorldStore((s) => s.setLoaderDone);

  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<'loading' | 'fading' | 'done'>('loading');

  const readyRef = useRef(ready);
  readyRef.current = ready;
  const cacheProgressRef = useRef(cacheProgress);
  cacheProgressRef.current = cacheProgress;

  const dismissingRef = useRef(false);
  const fadeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const dismiss = useCallback(() => {
    if (dismissingRef.current) return;
    dismissingRef.current = true;
    setProgress(1);
    setPhase('fading');
    setLoaderDone(true);

    const fadeMs = reducedMotion ? 160 : FADE_DURATION_MS;
    fadeTimerRef.current = setTimeout(() => {
      setPhase('done');
    }, fadeMs);
  }, [reducedMotion, setLoaderDone]);

  useEffect(() => {
    return () => {
      if (fadeTimerRef.current) clearTimeout(fadeTimerRef.current);
    };
  }, []);

  // Fast, respectful animation capped at MAX_WAIT_MS
  useEffect(() => {
    if (dismissingRef.current) return;

    const prefersReduced =
      reducedMotion ||
      (typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    if (prefersReduced) {
      const t = setTimeout(() => dismiss(), 80);
      return () => clearTimeout(t);
    }

    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      if (dismissingRef.current) return;
      const elapsed = now - startTime;
      const raw = Math.min(1, elapsed / DRAW_DURATION_MS);
      // Smooth cubic ease-out blended with real browser cache progress
      const easedDraw = 1 - Math.pow(1 - raw, 3);
      const blended = Math.min(easedDraw, Math.max(0.18, cacheProgressRef.current));
      setProgress(readyRef.current ? Math.max(blended, easedDraw) : blended);

      if (elapsed >= MAX_WAIT_MS || (raw >= 1 && readyRef.current)) {
        dismiss();
        return;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    const hardCap = setTimeout(() => dismiss(), MAX_WAIT_MS + 40);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(hardCap);
    };
  }, [dismiss, reducedMotion]);

  // Escape key skips immediately
  useEffect(() => {
    if (phase === 'done') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        dismiss();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [dismiss, phase]);

  if (phase === 'done') return null;

  const pct = Math.round(progress * 100);
  const crimsonOffset = Math.max(0, 1 - Math.min(1, progress * 1.18));
  const creamOffset = Math.max(0, 1 - Math.max(0, (progress - 0.14) / 0.82));
  const fillOpacity = Math.max(0, Math.min(1, (progress - 0.56) / 0.36));

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={`Loading RenderX Visuals 3D Studio, ${pct}%`}
      onClick={dismiss}
      className={`fixed inset-0 z-[100] flex cursor-pointer select-none flex-col items-center justify-center bg-[#050505] px-6 transition-opacity ease-out ${
        reducedMotion ? 'duration-150' : 'duration-300'
      } ${phase === 'fading' ? 'pointer-events-none opacity-0' : 'opacity-100'}`}
    >
      {/* Subtle architectural burgundy zenith glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_46%,rgba(127,29,29,0.22)_0%,rgba(5,5,5,0)_60%)]"
      />

      <div className="relative flex w-full max-w-[300px] flex-col items-center sm:max-w-[340px]">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 693 531"
          className="h-auto w-[164px] overflow-visible sm:w-[210px]"
          fill="none"
          aria-hidden="true"
        >
          {/* Faint guide outline */}
          <g stroke="rgba(255,255,255,0.08)" strokeWidth="2.5" strokeLinejoin="miter">
            <path d={XR_PATH_X} />
            <path d={XR_PATH_R} />
          </g>

          {/* Lead crimson stroke draw */}
          <g
            stroke="#E11D2E"
            strokeWidth="5"
            strokeLinejoin="miter"
            strokeLinecap="square"
            style={{ opacity: Math.max(0, 1 - fillOpacity * 0.7) }}
          >
            <path
              d={XR_PATH_X}
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={crimsonOffset}
            />
            <path
              d={XR_PATH_R}
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={crimsonOffset}
            />
          </g>

          {/* Trailing warm cream stroke draw */}
          <g
            stroke="#F8E3C7"
            strokeWidth="3.2"
            strokeLinejoin="miter"
            strokeLinecap="square"
          >
            <path
              d={XR_PATH_X}
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={creamOffset}
            />
            <path
              d={XR_PATH_R}
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={creamOffset}
            />
          </g>

          {/* Solid warm cream ivory fill reveal */}
          <g fill="#F8E3C7" style={{ opacity: fillOpacity }}>
            <path d={XR_PATH_X} />
            <path d={XR_PATH_R} />
          </g>
        </svg>

        <div className="mt-7 flex w-full flex-col items-center gap-3">
          <div className="flex w-full items-center justify-between font-mono text-[10px] uppercase tracking-[0.3em] text-ivory/90 sm:text-[11px]">
            <span>RenderX Visuals</span>
            <span className="tabular-nums text-silver">
              {String(pct).padStart(3, '0')}%
            </span>
          </div>

          <div className="h-[1px] w-full overflow-hidden bg-hairline">
            <div
              className="h-full origin-left bg-gradient-to-r from-[#E11D2E] via-[#F8E3C7] to-[#F8E3C7]"
              style={{ transform: `scaleX(${progress})` }}
            />
          </div>

          <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.2em] text-silver/70">
            {ready ? 'Cache warm · Ready' : 'Caching textures & zones…'} · Click or Esc to skip
          </p>
        </div>
      </div>
    </div>
  );
}
