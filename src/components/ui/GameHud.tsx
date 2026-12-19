'use client';

import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Play,
  LayoutGrid,
  RotateCcw,
  Zap,
  Trophy,
  Film,
  CornerDownLeft,
} from 'lucide-react';
import {
  COLLECTIBLE_FRAMES,
  CORRIDOR_HALF_L,
  CORRIDOR_HALF_W,
  INTERACTIVE_PADS,
} from '@/lib/worldLayout';
import { useSceneStore } from '@/store/useSceneStore';
import { triggerWorldPulse, worldRuntime } from '@/components/canvas/WorldState';
import { sound } from '@/lib/sound';

function MiniMap() {
  const telemetry = useSceneStore((s) => s.droneTelemetry);
  const collectedIds = useSceneStore((s) => s.collectedIds);
  const activePadId = useSceneStore((s) => s.activePad?.id ?? null);

  const mapW = 76;
  const mapH = 124;
  const toX = (x: number) => ((x + CORRIDOR_HALF_W) / (CORRIDOR_HALF_W * 2)) * mapW;
  const toZ = (z: number) => ((z + CORRIDOR_HALF_L) / (CORRIDOR_HALF_L * 2)) * mapH;
  const px = toX(telemetry.x);
  const pz = toZ(telemetry.z);
  const deg = (-telemetry.yaw * 180) / Math.PI;

  return (
    <div className="rx-glass relative overflow-hidden rounded-2xl p-2">
      <svg width={mapW} height={mapH} viewBox={`0 0 ${mapW} ${mapH}`} className="rounded-xl bg-black/55">
        <line x1={mapW / 2} y1={0} x2={mapW / 2} y2={mapH} stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
        <rect
          x={2}
          y={2}
          width={mapW - 4}
          height={mapH - 4}
          rx={8}
          fill="none"
          stroke="rgba(255,255,255,0.12)"
          strokeWidth="1"
        />

        {INTERACTIVE_PADS.map((pad) => (
          <circle
            key={pad.id}
            cx={toX(pad.position[0])}
            cy={toZ(pad.position[1])}
            r={pad.id === activePadId ? 4.4 : 2.8}
            fill={pad.color}
            opacity={pad.id === activePadId ? 1 : 0.7}
          />
        ))}

        {COLLECTIBLE_FRAMES.map((frame) => {
          if (collectedIds.includes(frame.id)) return null;
          return (
            <circle
              key={frame.id}
              cx={toX(frame.position[0])}
              cy={toZ(frame.position[2])}
              r={1.75}
              fill={frame.color}
            />
          );
        })}

        <g transform={`translate(${px}, ${pz}) rotate(${deg})`}>
          <polygon points="0,-6 4.2,4.2 0,1.8 -4.2,4.2" fill="#FFFFFF" stroke="#E11D2E" strokeWidth="1" />
        </g>
      </svg>
      <div className="mt-1.5 flex items-center justify-between px-1 font-mono text-[9px] tracking-[0.16em] text-zinc-500">
        <span>HALL</span>
        <span className="text-white">{telemetry.speed.toFixed(0)} m/s</span>
      </div>
    </div>
  );
}

export default function GameHud() {
  const hasEntered = useSceneStore((s) => s.hasEntered);
  const setHasEntered = useSceneStore((s) => s.setHasEntered);
  const viewMode = useSceneStore((s) => s.viewMode);
  const setViewMode = useSceneStore((s) => s.setViewMode);
  const cameraMode = useSceneStore((s) => s.cameraMode);
  const collectedIds = useSceneStore((s) => s.collectedIds);
  const pinsDown = useSceneStore((s) => s.pinsDown);
  const activePad = useSceneStore((s) => s.activePad);
  const openPad = useSceneStore((s) => s.openPad);
  const triggerReset = useSceneStore((s) => s.triggerReset);
  const toastMessage = useSceneStore((s) => s.toastMessage);
  const showToast = useSceneStore((s) => s.showToast);

  // Auto-dismiss toasts
  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => showToast(null), 4200);
    return () => clearTimeout(timer);
  }, [toastMessage, showToast]);

  if (viewMode === 'portfolio') return null;

  const setTouchDir = (x: number, y: number) => {
    sound.unlock();
    if (!hasEntered) setHasEntered(true);
    worldRuntime.touchInput.x = x;
    worldRuntime.touchInput.y = y;
    if (x !== 0 || y !== 0) {
      worldRuntime.waypoint = null;
      worldRuntime.teleportTarget = null;
    }
  };

  return (
    <div className="fixed inset-0 z-30 pointer-events-none">
      {/* Compact Welcome Hero Overlay — leaves live 3D Drone & RENDERX letters visible! */}
      <AnimatePresence>
        {!hasEntered && (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 14, scale: 0.96 }}
            transition={{ duration: 0.35 }}
            className="absolute inset-x-0 bottom-6 flex justify-center px-4"
          >
            <div className="rx-glass pointer-events-auto relative w-full max-w-md overflow-hidden rounded-3xl px-6 py-5 text-center md:px-7 md:py-6">
              <span className="pointer-events-none absolute inset-x-12 top-0 h-px bg-gradient-to-r from-transparent via-crimson/70 to-transparent" />
              <div className="flex justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/brand/renderx-logo.png"
                  alt="RenderX Visuals"
                  className="h-11 w-auto object-contain mix-blend-screen md:h-12"
                />
              </div>
              <div className="mt-2 font-mono text-[9px] uppercase tracking-[0.28em] text-zinc-400">
                Interactive 3D Studio · Kolkata · Est. 2026
              </div>
              <p className="mx-auto mt-2.5 max-w-sm text-[12px] leading-relaxed text-zinc-300/90">
                Explore the sunlit gallery by drone, inspect real reels on the wall displays, or jump straight to the portfolio.
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    sound.unlock();
                    sound.playBoost();
                    setHasEntered(true);
                  }}
                  className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-2.5 text-[11px] font-semibold tracking-[0.04em] text-obsidian shadow-[0_8px_30px_rgba(255,255,255,0.18)] transition duration-200 hover:scale-[1.03] hover:bg-crimson hover:text-white hover:shadow-[0_8px_30px_rgba(225,29,46,0.45)]"
                >
                  <Play className="h-3 w-3 fill-current" />
                  Enter Soundstage
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sound.unlock();
                    setHasEntered(true);
                    setViewMode('portfolio');
                  }}
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 py-2.5 text-[11px] font-medium tracking-[0.04em] text-zinc-200 transition duration-200 hover:border-white/30 hover:bg-white/[0.1] hover:text-white"
                >
                  <LayoutGrid className="h-3 w-3 text-zinc-400" />
                  Portfolio
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Achievement / Notification Toast */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="fixed left-1/2 top-20 z-40 -translate-x-1/2 rounded-full border border-crimson/50 bg-void/95 px-4 py-2 font-mono text-[11px] font-medium text-white backdrop-blur-xl shadow-2xl shadow-burgundy/40"
          >
            <span className="mr-2 inline-block h-2 w-2 rounded-full bg-crimson animate-pulse" />
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Contextual Action Pill when hovering over a Zone / Billboard Pad */}
      <AnimatePresence>
        {hasEntered && activePad && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="pointer-events-auto fixed bottom-24 left-1/2 -translate-x-1/2 md:bottom-8"
          >
            <button
              type="button"
              onClick={() => openPad(activePad)}
              className="group flex items-center gap-2.5 rounded-full border border-white/25 bg-obsidian/85 px-5 py-2.5 text-xs font-semibold text-white backdrop-blur-xl shadow-2xl transition hover:scale-105"
              style={{ boxShadow: `0 0 28px ${activePad.color}55` }}
            >
              <span
                className="flex h-6 w-6 items-center justify-center rounded-md font-mono text-[11px] font-bold text-obsidian"
                style={{ backgroundColor: activePad.color }}
              >
                E
              </span>
              <span>{activePad.actionLabel}</span>
              <CornerDownLeft className="h-3.5 w-3.5 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-white" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Active Play HUD (Mini-Map, Counters, Controls, Mobile Pad) */}
      {hasEntered && (
        <>
          {/* Top-Left Minimal Telemetry Score Chips */}
          <div className="fixed left-4 top-[4.8rem] flex flex-wrap gap-2 md:left-7">
            <div className="rx-glass flex items-center gap-2 rounded-full px-3.5 py-1.5 font-mono text-[10px] tracking-[0.12em] text-zinc-200">
              <Film className="h-3 w-3 text-crimson" />
              <span>
                {String(collectedIds.length).padStart(2, '0')} / {COLLECTIBLE_FRAMES.length}
              </span>
              <span className="hidden text-zinc-500 sm:inline">FRAMES</span>
            </div>
            <div className="rx-glass flex items-center gap-2 rounded-full px-3.5 py-1.5 font-mono text-[10px] tracking-[0.12em] text-zinc-200">
              <Trophy className="h-3 w-3 text-zinc-400" />
              <span>{String(pinsDown).padStart(2, '0')} / 10</span>
              <span className="hidden text-zinc-500 sm:inline">PINS</span>
            </div>
          </div>

          {/* Bottom-Left Live Radar Mini-Map */}
          <div className="fixed bottom-5 left-4 hidden sm:block md:bottom-6 md:left-7 pointer-events-auto">
            <MiniMap />
          </div>

          {/* Bottom-Right Minimal Controls Pill & Actions */}
          <div className="fixed bottom-5 right-4 flex flex-col items-end gap-2 md:bottom-6 md:right-7 pointer-events-auto">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  sound.unlock();
                  triggerWorldPulse();
                }}
                className="rx-glass inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono text-[10px] tracking-[0.08em] text-white transition hover:border-crimson/60 hover:bg-crimson/20"
              >
                <Zap className="h-3 w-3 text-crimson" />
                Pulse
              </button>
              <button
                type="button"
                onClick={triggerReset}
                className="rx-glass inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono text-[10px] tracking-[0.08em] text-zinc-300 transition hover:text-white"
              >
                <RotateCcw className="h-3 w-3 text-zinc-400" />
                Reset
              </button>
            </div>
            <div className="rx-glass hidden rounded-full px-3.5 py-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-zinc-400 md:block">
              {cameraMode === 'free' ? (
                <>
                  <span className="text-crimson">FREE POV</span> ·{' '}
                  <span className="text-zinc-200">Cursor</span> Look ·{' '}
                  <span className="text-zinc-200">WASD / Q·E</span> Fly ·{' '}
                  <span className="text-zinc-200">Dbl-Click</span> Lock ·{' '}
                  <span className="text-zinc-200">C</span> Follow
                </>
              ) : (
                <>
                  <span className="text-zinc-200">Cursor</span> POV ·{' '}
                  <span className="text-zinc-200">Scroll</span> Zoom ·{' '}
                  <span className="text-zinc-200">WASD</span> Fly ·{' '}
                  <span className="text-zinc-200">C</span> Free POV ·{' '}
                  <span className="text-zinc-200">E</span> Open
                </>
              )}
            </div>
          </div>

          {/* Touch D-Pad for Mobile Phones */}
          <div className="fixed bottom-4 left-4 grid grid-cols-3 gap-1 sm:hidden pointer-events-auto">
            <div />
            <button
              type="button"
              onTouchStart={() => setTouchDir(0, 1)}
              onTouchEnd={() => setTouchDir(0, 0)}
              onMouseDown={() => setTouchDir(0, 1)}
              onMouseUp={() => setTouchDir(0, 0)}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-obsidian/75 font-mono text-xs text-white backdrop-blur-md active:bg-electric/60"
            >
              ▲
            </button>
            <div />
            <button
              type="button"
              onTouchStart={() => setTouchDir(-1, 0)}
              onTouchEnd={() => setTouchDir(0, 0)}
              onMouseDown={() => setTouchDir(-1, 0)}
              onMouseUp={() => setTouchDir(0, 0)}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-obsidian/75 font-mono text-xs text-white backdrop-blur-md active:bg-electric/60"
            >
              ◄
            </button>
            <button
              type="button"
              onTouchStart={() => setTouchDir(0, -1)}
              onTouchEnd={() => setTouchDir(0, 0)}
              onMouseDown={() => setTouchDir(0, -1)}
              onMouseUp={() => setTouchDir(0, 0)}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-obsidian/75 font-mono text-xs text-white backdrop-blur-md active:bg-electric/60"
            >
              ▼
            </button>
            <button
              type="button"
              onTouchStart={() => setTouchDir(1, 0)}
              onTouchEnd={() => setTouchDir(0, 0)}
              onMouseDown={() => setTouchDir(1, 0)}
              onMouseUp={() => setTouchDir(0, 0)}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-obsidian/75 font-mono text-xs text-white backdrop-blur-md active:bg-electric/60"
            >
              ►
            </button>
          </div>
        </>
      )}
    </div>
  );
}
