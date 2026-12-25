'use client';
import DriverHud from './DriverHud';
import {car} from '@/lib/garden';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Play,
  LayoutGrid,
  RotateCcw,
  Zap,
  Film,
  CornerDownLeft,
  Sun,
  Sunset,
  Moon,
  Trophy,
  Compass,
  Video,
  Volume2,
  VolumeX,
  Check,
  MapPin,
  Crosshair,
  X,
} from 'lucide-react';
import {
  COLLECTIBLE_FRAMES,
  CORRIDOR_HALF_L,
  CORRIDOR_HALF_W,
  INTERACTIVE_PADS,
  ZONE_TELEPORTS,
} from '@/lib/worldLayout';
import { ACHIEVEMENTS, type TimeOfDay, useSceneStore } from '@/store/useSceneStore';
import { SANCTUARY_HOARDINGS } from '@/components/canvas/SanctuaryExpansion';
import {
  teleportDroneTo,
  triggerRespawn,
  triggerWorldPulse,
  worldRuntime,
} from '@/components/canvas/WorldState';
import { sound } from '@/lib/sound';

interface IOSDeviceOrientationEvent extends DeviceOrientationEvent {
  requestPermission?: () => Promise<'granted' | 'denied'>;
}

function InteractiveMapDrawer() {
  const telemetry = useSceneStore((s) => s.droneTelemetry);
  const collectedIds = useSceneStore((s) => s.collectedIds);
  const activePadId = useSceneStore((s) => s.activePad?.id ?? null);
  const visitedZones = useSceneStore((s) => s.visitedZones);
  const setMapOpen = useSceneStore((s) => s.setMapOpen);
  const setHasEntered = useSceneStore((s) => s.setHasEntered);
  const [mapScope, setMapScope] = useState<'city' | 'core'>('city');

  const mapSize = 272;
  const half = mapScope === 'city' ? Math.min(CORRIDOR_HALF_W,118) : 68;
  const toX = (x: number) => ((x + half) / (half * 2)) * mapSize;
  const toZ = (z: number) => ((z + half) / (half * 2)) * mapSize;
  const px = toX(telemetry.x);
  const pz = toZ(telemetry.z);
  const deg = (-telemetry.yaw * 180) / Math.PI;
  const scaleLen = (w: number) => (w / (half * 2)) * mapSize;

  const jumpTo = (idx: number) => {
    const z = ZONE_TELEPORTS[idx];
    if (!z) return;
    sound.unlock();
    sound.playUiClick();
    setHasEntered(true);
    teleportDroneTo(z.position[0], z.position[1], z.lookAt[0], z.lookAt[1], true);
    setMapOpen(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 24, scale: 0.96 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 24, scale: 0.96 }}
      transition={{ duration: 0.22 }}
      className="rx-glass pointer-events-auto fixed right-4 top-20 z-50 max-h-[84dvh] w-[312px] overflow-y-auto rounded-3xl p-4 md:right-7"
    >
      <div className="mb-2.5 flex items-center justify-between">
        <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-200">
          <MapPin className="h-3.5 w-3.5 text-crimson" />
          Sanctuary Map
        </div>
        <button
          type="button"
          onClick={() => setMapOpen(false)}
          aria-label="Close sanctuary map"
          className="rounded-full p-1 text-zinc-400 transition hover:bg-white/10 hover:text-white"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* Full Sanctuary Grounds vs Core Zoom Toggle */}
      <div className="mb-2.5 grid grid-cols-2 gap-1 rounded-xl border border-white/10 bg-black/40 p-0.5 font-mono text-[9px] uppercase tracking-[0.12em]">
        <button
          type="button"
          onClick={() => setMapScope('city')}
          className={`rounded-lg py-1 transition ${mapScope === 'city' ? 'bg-crimson text-white' : 'text-zinc-400 hover:text-white'}`}
        >
          Full Grounds
        </button>
        <button
          type="button"
          onClick={() => setMapScope('core')}
          className={`rounded-lg py-1 transition ${mapScope === 'core' ? 'bg-crimson text-white' : 'text-zinc-400 hover:text-white'}`}
        >
          Core Pavilions
        </button>
      </div>

      <svg
        width={mapSize}
        height={mapSize}
        viewBox={`0 0 ${mapSize} ${mapSize}`}
        aria-hidden="true"
        className="mx-auto block rounded-2xl border border-white/10 bg-[#0B100E]"
      >
        <rect x={toX(-3)} y={toZ(-92)} width={scaleLen(6)} height={scaleLen(280)} fill="#393933" />
        {[-15,23].map(z=><rect key={z} x={toX(-52)} y={toZ(z-3)} width={scaleLen(104)} height={scaleLen(6)} fill="#393933" />)}
        {/* Central Historic Sanctuary District Outline */}
        <rect
          x={toX(-48)}
          y={toZ(-48)}
          width={scaleLen(96)}
          height={scaleLen(96)}
          rx={12}
          fill="rgba(48, 72, 42, 0.35)"
          stroke="rgba(225, 29, 46, 0.42)"
          strokeDasharray="3 3"
        />

        {/* Outer Bamboo Grove & Sakura Grove soft patches */}
        <rect
          x={toX(62)}
          y={toZ(-56)}
          width={scaleLen(58)}
          height={scaleLen(42)}
          rx={8}
          fill="rgba(44, 96, 48, 0.38)"
        />
        <circle
          cx={toX(-92)}
          cy={toZ(24)}
          r={scaleLen(22)}
          fill="rgba(196, 84, 118, 0.22)"
        />
        {/* East Zen Raked Gravel Courtyard */}
        <rect
          x={toX(81)}
          y={toZ(3)}
          width={scaleLen(26)}
          height={scaleLen(22)}
          rx={3}
          fill="rgba(206, 198, 184, 0.32)"
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="0.8"
        />
        {/* North Pagoda Sanctuary Footprint */}
        <rect
          x={toX(-8)}
          y={toZ(-106)}
          width={scaleLen(16)}
          height={scaleLen(16)}
          rx={2}
          fill="#2A1E1B"
          stroke="#E11D2E"
          strokeWidth="1"
        />

        {/* Central Pond & Outer West Sakura Reflecting Pond */}
        <ellipse
          cx={toX(-15)}
          cy={toZ(10)}
          rx={scaleLen(10)}
          ry={scaleLen(10)}
          fill="rgba(30, 96, 138, 0.55)"
          stroke="rgba(120, 190, 230, 0.4)"
        />
        <circle
          cx={toX(-86)}
          cy={toZ(-22)}
          r={scaleLen(14)}
          fill="rgba(30, 96, 138, 0.5)"
          stroke="rgba(120, 190, 230, 0.38)"
        />

        {/* Sanctuary Showcase Hoarding Icons (Amber markers) */}
        {SANCTUARY_HOARDINGS.map((h) => (
          <rect
            key={h.id}
            x={toX(h.x) - 3}
            y={toZ(h.z) - 2}
            width={6}
            height={4}
            rx={1}
            fill="#F59E0B"
            stroke="#09090D"
            strokeWidth="0.8"
          />
        ))}

        {/* Uncollected Film Frames */}
        {COLLECTIBLE_FRAMES.map((frame) => {
          if (collectedIds.includes(frame.id)) return null;
          return (
            <circle
              key={frame.id}
              cx={toX(frame.position[0])}
              cy={toZ(frame.position[2])}
              r={mapScope === 'core' ? 2.6 : 1.7}
              fill={frame.color}
              opacity={0.9}
            />
          );
        })}

        {/* Clickable District & Pavilion Pins */}
        {ZONE_TELEPORTS.map((z, idx) => {
          if (mapScope === 'core' && Math.max(Math.abs(z.lookAt[0]), Math.abs(z.lookAt[1])) > 64) return null;
          const pad = INTERACTIVE_PADS[idx - 1];
          const isActive = pad && pad.id === activePadId;
          const isVisited = pad && visitedZones.includes(pad.id);
          return (
            <g key={z.id} className="cursor-pointer" onClick={() => jumpTo(idx)}>
              <circle
                cx={toX(z.position[0])}
                cy={toZ(z.position[1])}
                r={isActive ? 7.5 : 5.2}
                fill={isVisited || idx >= 6 ? '#E11D2E' : idx === 0 ? '#FFFFFF' : '#23232B'}
                stroke="#FFFFFF"
                strokeWidth="1.2"
              />
              <text
                x={toX(z.position[0])}
                y={toZ(z.position[1]) + 13}
                textAnchor="middle"
                fill="#F4F4F5"
                fontSize={mapScope === 'core' ? '8' : '7'}
                fontFamily="monospace"
              >
                {z.label}
              </text>
            </g>
          );
        })}

        {/* Live Player Heading Marker */}
        <g transform={`translate(${px}, ${pz}) rotate(${deg})`}>
          <polygon points="0,-7.5 5,5 0,2 -5,5" fill="#FFFFFF" stroke="#E11D2E" strokeWidth="1.4" />
        </g>
      </svg>

      {/* Legend */}
      <div className="mt-2 flex items-center justify-between px-1 font-mono text-[8.5px] uppercase tracking-[0.12em] text-zinc-400">
        <span className="flex items-center gap-1">
          <span className="inline-block h-2 w-2.5 rounded-[2px] bg-amber-500" /> Hoardings
        </span>
        <span className="flex items-center gap-1">
          <span className="inline-block h-2 w-2 rounded-full bg-crimson" /> Districts
        </span>
        <span className="flex items-center gap-1">
          <span className="inline-block h-2 w-2 rounded-full bg-white" /> Frames
        </span>
      </div>

      {/* Instant Zone Teleport Grid (all 10 districts!) */}
      <div className="mt-2.5 grid grid-cols-2 gap-1.5">
        {ZONE_TELEPORTS.map((z, idx) => (
          <button
            key={z.id}
            type="button"
            onClick={() => jumpTo(idx)}
            className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-left font-mono text-[9.5px] text-zinc-200 transition hover:border-crimson/60 hover:bg-crimson/20 hover:text-white"
          >
            <span className="text-crimson-text">{z.code}</span>
            <span className="truncate">{z.label}</span>
          </button>
        ))}
      </div>
    </motion.div>
  );
}

function MenuDrawer() {
  const timeOfDay = useSceneStore((s) => s.timeOfDay);
  const setTimeOfDay = useSceneStore((s) => s.setTimeOfDay);
  const cameraMode = useSceneStore((s) => s.cameraMode);
  const toggleCameraMode = useSceneStore((s) => s.toggleCameraMode);
  const gyroEnabled = useSceneStore((s) => s.gyroEnabled);
  const setGyroEnabled = useSceneStore((s) => s.setGyroEnabled);
  const soundEnabled = useSceneStore((s) => s.soundEnabled);
  const toggleSound = useSceneStore((s) => s.toggleSound);
  const achievements = useSceneStore((s) => s.achievements);
  const triggerReset = useSceneStore((s) => s.triggerReset);
  const setMenuOpen = useSceneStore((s) => s.setMenuOpen);
  const showToast = useSceneStore((s) => s.showToast);

  const handleToggleGyro = async () => {
    sound.unlock();
    if (gyroEnabled) {
      setGyroEnabled(false);
      return;
    }
    if (typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) {
      showToast('Gyroscope is not supported on this device/browser.');
      return;
    }
    const DOE = window.DeviceOrientationEvent as unknown as IOSDeviceOrientationEvent;
    if (typeof DOE.requestPermission === 'function') {
      try {
        const res = await DOE.requestPermission();
        if (res === 'granted') setGyroEnabled(true);
        else showToast('Motion permission denied in Safari settings.');
      } catch {
        showToast('Could not activate gyroscope permission.');
      }
      return;
    }
    setGyroEnabled(true);
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 24, scale: 0.96 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 24, scale: 0.96 }}
      transition={{ duration: 0.22 }}
      className="rx-glass pointer-events-auto fixed right-4 top-20 z-50 max-h-[82dvh] w-[300px] overflow-y-auto rounded-3xl p-4 md:right-7"
    >
      <div className="mb-3 flex items-center justify-between">
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-200">
          Sanctuary Menu
        </span>
        <button
          type="button"
          onClick={() => setMenuOpen(false)}
          aria-label="Close sanctuary menu"
          className="rounded-full p-1 text-zinc-400 transition hover:bg-white/10 hover:text-white"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* Time of Day */}
      <div className="mb-3">
        <div className="mb-1.5 font-mono text-[9px] uppercase tracking-[0.16em] text-zinc-500">
          Atmosphere
        </div>
        <div className="grid grid-cols-3 gap-1 rounded-2xl border border-white/10 bg-black/40 p-1">
          {(
            [
              { id: 'day', label: 'Day', Icon: Sun },
              { id: 'golden', label: 'Golden', Icon: Sunset },
              { id: 'night', label: 'Night', Icon: Moon },
            ] as Array<{ id: TimeOfDay; label: string; Icon: typeof Sun }>
          ).map(({ id, label, Icon }) => {
            const active = timeOfDay === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setTimeOfDay(id)}
                className={`flex items-center justify-center gap-1 rounded-xl py-1.5 font-mono text-[10px] transition ${
                  active ? 'bg-crimson text-white' : 'text-zinc-400 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="h-3 w-3" />
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Quick Settings Grid */}
      <div className="mb-3 grid grid-cols-2 gap-1.5">
        <button
          type="button"
          onClick={toggleCameraMode}
          className={`flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 font-mono text-[10px] transition ${
            cameraMode === 'free'
              ? 'border-crimson/70 bg-crimson/25 text-white'
              : 'border-white/10 bg-white/[0.04] text-zinc-300 hover:text-white'
          }`}
        >
          <Video className="h-3.5 w-3.5" />
          {cameraMode === 'free' ? 'Free POV' : 'Follow'}
        </button>
        <button
          type="button"
          onClick={handleToggleGyro}
          className={`flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 font-mono text-[10px] transition ${
            gyroEnabled
              ? 'border-crimson/70 bg-crimson/25 text-white'
              : 'border-white/10 bg-white/[0.04] text-zinc-300 hover:text-white'
          }`}
        >
          <Compass className="h-3.5 w-3.5" />
          Gyro {gyroEnabled ? 'On' : 'Off'}
        </button>
        <button
          type="button"
          onClick={toggleSound}
          className="flex items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-2.5 py-2 font-mono text-[10px] text-zinc-300 transition hover:text-white"
        >
          {soundEnabled ? <Volume2 className="h-3.5 w-3.5 text-white" /> : <VolumeX className="h-3.5 w-3.5 text-zinc-500" />}
          Audio {soundEnabled ? 'On' : 'Muted'}
        </button>
        <button
          type="button"
          onClick={() => {
            sound.unlock();
            triggerRespawn();
            setMenuOpen(false);
            showToast('Respawned at Central Plaza');
          }}
          className="flex items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-2.5 py-2 font-mono text-[10px] text-zinc-300 transition hover:border-crimson/50 hover:text-white"
        >
          <Crosshair className="h-3.5 w-3.5 text-crimson" />
          Respawn
        </button>
      </div>

      <button
        type="button"
        onClick={() => {
          triggerReset();
          setMenuOpen(false);
        }}
        className="mb-4 flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.05] py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-zinc-200 transition hover:border-crimson/60 hover:bg-crimson/20 hover:text-white"
      >
        <RotateCcw className="h-3.5 w-3.5 text-crimson" />
        Reset Props & World
      </button>

      {/* Achievements Tracker */}
      <div>
        <div className="mb-2 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.16em] text-zinc-400">
          <span className="flex items-center gap-1.5">
            <Trophy className="h-3 w-3 text-crimson" />
            Achievements
          </span>
          <span className="text-white">
            {achievements.length} / {ACHIEVEMENTS.length}
          </span>
        </div>
        <div className="space-y-1.5">
          {ACHIEVEMENTS.map((a) => {
            const done = achievements.includes(a.id);
            return (
              <div
                key={a.id}
                className={`flex items-start gap-2 rounded-xl border px-2.5 py-1.5 ${
                  done
                    ? 'border-crimson/45 bg-crimson/15 text-white'
                    : 'border-white/5 bg-white/[0.02] text-zinc-500'
                }`}
              >
                <div
                  className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${
                    done ? 'bg-crimson text-white' : 'border border-zinc-700'
                  }`}
                >
                  {done && <Check className="h-2.5 w-2.5" />}
                </div>
                <div className="min-w-0">
                  <div className="truncate text-[10px] font-semibold">{a.title}</div>
                  <div className="truncate text-[9px] text-zinc-400">{a.desc}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}

export default function GameHud() {
  const driving=useSceneStore(s=>s.droneTelemetry && car.driving);
  const hasEntered = useSceneStore((s) => s.hasEntered);
  const setHasEntered = useSceneStore((s) => s.setHasEntered);
  const viewMode = useSceneStore((s) => s.viewMode);
  const setViewMode = useSceneStore((s) => s.setViewMode);
  const timeOfDay = useSceneStore((s) => s.timeOfDay);
  const setTimeOfDay = useSceneStore((s) => s.setTimeOfDay);
  const collectedIds = useSceneStore((s) => s.collectedIds);
  const achievements = useSceneStore((s) => s.achievements);
  const activePad = useSceneStore((s) => s.activePad);
  const openPad = useSceneStore((s) => s.openPad);
  const menuOpen = useSceneStore((s) => s.menuOpen);
  const mapOpen = useSceneStore((s) => s.mapOpen);
  const setMenuOpen = useSceneStore((s) => s.setMenuOpen);
  const toastMessage = useSceneStore((s) => s.toastMessage);
  const showToast = useSceneStore((s) => s.showToast);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => showToast(null), 4000);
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
      {/* Collapsible Sanctuary Map & Menu Drawers */}
      <AnimatePresence>
        {mapOpen && <InteractiveMapDrawer />}
        {menuOpen && <MenuDrawer />}
      </AnimatePresence>

      {/* Welcome Hero Overlay — leaves live 3D Sanctuary, Character & Billboard visible */}
      <AnimatePresence>
        {!hasEntered && (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 14, scale: 0.96 }}
            transition={{ duration: 0.35 }}
            className="absolute inset-x-0 bottom-6 flex justify-center px-4"
          >
            <div className="rx-glass pointer-events-auto relative w-full max-w-sm overflow-hidden rounded-3xl px-3 py-4 text-center">
              <p className="mb-3 text-xs tracking-wide text-zinc-200">
                Explore on foot or press F to drive the car
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2">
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
                  Enter Sanctuary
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
            className="fixed inset-x-0 mx-auto w-fit max-w-[92vw] text-center top-20 z-50 rounded-full border border-crimson/50 bg-void/95 px-4 py-2 font-mono text-[11px] font-medium text-white backdrop-blur-xl shadow-2xl shadow-burgundy/40"
          >
            <span className="mr-2 inline-block h-2 w-2 rounded-full bg-crimson animate-pulse" />
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Contextual Action Pill when standing on a Pavilion Pad */}
      <AnimatePresence>
        {hasEntered && activePad && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="pointer-events-auto fixed bottom-24 inset-x-0 w-fit mx-auto md:bottom-7"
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

      {hasEntered && <DriverHud/>}
      {/* Whisper-Quiet Corner Telemetry (Bruno-style: minimal HUD, maximum 3D space!) */}
      {hasEntered && !driving && (
        <>
          <div className="pointer-events-auto fixed bottom-5 left-4 hidden items-center gap-2 sm:flex md:bottom-6 md:left-7">
            <div className="rx-glass flex items-center gap-2 rounded-full px-3.5 py-1.5 font-mono text-[10px] tracking-[0.12em] text-zinc-200">
              <Film className="h-3 w-3 text-crimson" />
              <span>
                {String(collectedIds.length).padStart(2, '0')}/{COLLECTIBLE_FRAMES.length}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label={`Open achievements (${achievements.length} of ${ACHIEVEMENTS.length} unlocked)`}
              className="rx-glass flex items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-[10px] tracking-[0.1em] text-zinc-200 transition hover:border-crimson/50 hover:text-white"
            >
              <Trophy className="h-3 w-3 text-crimson" aria-hidden="true" />
              <span>
                {achievements.length}/{ACHIEVEMENTS.length}
              </span>
            </button>
          </div>

          {/* Bottom-Right Quick Time-of-Day + Pulse Pill */}
          <div className="pointer-events-auto fixed bottom-5 right-4 flex items-center gap-1.5 md:bottom-6 md:right-7">
            <div className="rx-glass flex items-center gap-0.5 rounded-full p-1">
              {(
                [
                  { id: 'day', Icon: Sun, title: 'Daylight' },
                  { id: 'golden', Icon: Sunset, title: 'Golden Hour' },
                  { id: 'night', Icon: Moon, title: 'Night' },
                ] as Array<{ id: TimeOfDay; Icon: typeof Sun; title: string }>
              ).map(({ id, Icon, title }) => {
                const active = timeOfDay === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      sound.unlock();
                      setTimeOfDay(id);
                    }}
                    title={title}
                    aria-label={`Switch atmosphere to ${title}`}
                    aria-pressed={active}
                    className={`flex h-7 w-7 items-center justify-center rounded-full transition ${
                      active
                        ? id === 'day'
                          ? 'bg-amber-300 text-obsidian'
                          : id === 'night'
                          ? 'bg-indigo-400 text-obsidian'
                          : 'bg-crimson text-white'
                        : 'text-zinc-400 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => {
                sound.unlock();
                triggerWorldPulse();
              }}
              title="Pulse Wave (Space)"
              aria-label="Trigger pulse wave"
              className="rx-glass flex h-9 w-9 items-center justify-center rounded-full text-white transition hover:border-crimson/60 hover:bg-crimson/25"
            >
              <Zap className="h-3.5 w-3.5 text-crimson" aria-hidden="true" />
            </button>
          </div>

          {/* Touch D-Pad for Mobile Phones */}
          <div className="fixed bottom-4 left-4 grid grid-cols-3 gap-1 sm:hidden pointer-events-auto">
            <div />
            <button
              type="button"
              aria-label="Move forward"
              onTouchStart={() => setTouchDir(0, 1)}
              onTouchEnd={() => setTouchDir(0, 0)}
              onMouseDown={() => setTouchDir(0, 1)}
              onMouseUp={() => setTouchDir(0, 0)}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-obsidian/75 font-mono text-xs text-white backdrop-blur-md active:bg-crimson/60"
            >
              ▲
            </button>
            <div />
            <button
              type="button"
              aria-label="Move left"
              onTouchStart={() => setTouchDir(-1, 0)}
              onTouchEnd={() => setTouchDir(0, 0)}
              onMouseDown={() => setTouchDir(-1, 0)}
              onMouseUp={() => setTouchDir(0, 0)}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-obsidian/75 font-mono text-xs text-white backdrop-blur-md active:bg-crimson/60"
            >
              ◄
            </button>
            <button
              type="button"
              aria-label="Move backward"
              onTouchStart={() => setTouchDir(0, -1)}
              onTouchEnd={() => setTouchDir(0, 0)}
              onMouseDown={() => setTouchDir(0, -1)}
              onMouseUp={() => setTouchDir(0, 0)}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-obsidian/75 font-mono text-xs text-white backdrop-blur-md active:bg-crimson/60"
            >
              ▼
            </button>
            <button
              type="button"
              aria-label="Move right"
              onTouchStart={() => setTouchDir(1, 0)}
              onTouchEnd={() => setTouchDir(0, 0)}
              onMouseDown={() => setTouchDir(1, 0)}
              onMouseUp={() => setTouchDir(0, 0)}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-obsidian/75 font-mono text-xs text-white backdrop-blur-md active:bg-crimson/60"
            >
              ►
            </button>
          </div>
        </>
      )}
    </div>
  );
}
