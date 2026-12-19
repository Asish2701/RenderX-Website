'use client';

import { Volume2, VolumeX, LayoutGrid, Gamepad2, Video, Compass } from 'lucide-react';
import { ZONE_TELEPORTS } from '@/lib/worldLayout';
import { useSceneStore } from '@/store/useSceneStore';
import { teleportDroneTo } from '@/components/canvas/WorldState';
import { sound } from '@/lib/sound';

interface IOSDeviceOrientationEvent extends DeviceOrientationEvent {
  requestPermission?: () => Promise<'granted' | 'denied'>;
}

export default function Navbar() {
  const viewMode = useSceneStore((s) => s.viewMode);
  const setViewMode = useSceneStore((s) => s.setViewMode);
  const cameraMode = useSceneStore((s) => s.cameraMode);
  const toggleCameraMode = useSceneStore((s) => s.toggleCameraMode);
  const gyroEnabled = useSceneStore((s) => s.gyroEnabled);
  const setGyroEnabled = useSceneStore((s) => s.setGyroEnabled);
  const showToast = useSceneStore((s) => s.showToast);
  const soundEnabled = useSceneStore((s) => s.soundEnabled);
  const toggleSound = useSceneStore((s) => s.toggleSound);
  const setHasEntered = useSceneStore((s) => s.setHasEntered);
  const closeAllOverlays = useSceneStore((s) => s.closeAllOverlays);

  const handleToggleGyro = async () => {
    sound.unlock();
    setHasEntered(true);

    if (gyroEnabled) {
      setGyroEnabled(false);
      return;
    }

    if (typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) {
      showToast('Gyroscope is not supported on this device/browser.');
      return;
    }

    // iOS 13+ Safari requires explicit user-gesture permission prompt
    const DOE = window.DeviceOrientationEvent as unknown as IOSDeviceOrientationEvent;
    if (typeof DOE.requestPermission === 'function') {
      try {
        const res = await DOE.requestPermission();
        if (res === 'granted') {
          setGyroEnabled(true);
        } else {
          showToast('Motion permission denied — enable Motion & Orientation in Safari settings.');
        }
      } catch {
        showToast('Could not activate gyroscope permission.');
      }
      return;
    }

    // Android & browsers without explicit permission API
    setGyroEnabled(true);
  };

  const handleTeleport = (idx: number) => {
    const z = ZONE_TELEPORTS[idx];
    if (!z) return;
    sound.unlock();
    sound.playUiClick();
    setHasEntered(true);
    closeAllOverlays();
    if (viewMode === 'portfolio') setViewMode('play');
    teleportDroneTo(z.position[0], z.position[1], z.lookAt[0], z.lookAt[1]);
  };

  return (
    <header className="fixed inset-x-0 top-0 z-40 px-4 pt-4 md:px-7 md:pt-5 pointer-events-none">
      <div className="rx-glass relative mx-auto flex max-w-6xl items-center justify-between gap-3 rounded-full px-4 py-2 pointer-events-auto md:px-5">
        {/* Subtle top crimson center shimmer */}
        <span className="pointer-events-none absolute inset-x-16 top-0 h-px bg-gradient-to-r from-transparent via-crimson/55 to-transparent" />

        {/* Brand — Official RenderX Visuals Logo */}
        <button
          type="button"
          onClick={() => handleTeleport(0)}
          className="flex items-center pl-1 text-left transition duration-200 hover:opacity-80"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/renderx-logo.png"
            alt="RenderX Visuals"
            className="h-8 w-auto object-contain mix-blend-screen md:h-9"
          />
        </button>

        {/* Editorial Whisper-Quiet Zone Navigation */}
        <nav className="hidden items-center gap-1 lg:flex">
          {ZONE_TELEPORTS.map((zone, idx) => (
            <button
              key={zone.id}
              type="button"
              onClick={() => handleTeleport(idx)}
              className="group relative rounded-full px-3.5 py-1.5 text-[11px] font-medium tracking-[0.06em] text-zinc-400 transition duration-200 hover:text-white"
            >
              <span className="mr-1.5 font-mono text-[9px] text-crimson/85 transition group-hover:text-crimson">
                {zone.code}
              </span>
              {zone.label}
              <span className="absolute inset-x-4 bottom-0.5 h-px origin-center scale-x-0 bg-gradient-to-r from-transparent via-crimson to-transparent transition-transform duration-200 group-hover:scale-x-100" />
            </button>
          ))}
        </nav>

        {/* Refined Utility Controls */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              sound.unlock();
              setHasEntered(true);
              closeAllOverlays();
              setViewMode(viewMode === 'play' ? 'portfolio' : 'play');
            }}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[11px] font-medium tracking-[0.05em] transition duration-200 ${
              viewMode === 'portfolio'
                ? 'border-white/30 bg-white text-obsidian'
                : 'border-white/10 bg-white/[0.04] text-zinc-200 hover:border-white/25 hover:bg-white/[0.1] hover:text-white'
            }`}
          >
            {viewMode === 'play' ? (
              <>
                <LayoutGrid className="h-3.5 w-3.5 text-crimson" />
                <span>Portfolio</span>
              </>
            ) : (
              <>
                <Gamepad2 className="h-3.5 w-3.5 text-crimson" />
                <span>3D Hall</span>
              </>
            )}
          </button>

          {/* Mobile / Device Gyroscope POV Toggle */}
          {viewMode === 'play' && (
            <button
              type="button"
              onClick={handleToggleGyro}
              title="Toggle Gyroscope Camera Movement"
              aria-label={gyroEnabled ? 'Disable gyroscope camera' : 'Enable gyroscope camera'}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-medium tracking-[0.05em] transition duration-200 ${
                gyroEnabled
                  ? 'border-crimson/70 bg-crimson/90 text-white shadow-[0_0_20px_rgba(225,29,46,0.4)]'
                  : 'border-white/10 bg-white/[0.04] text-zinc-300 hover:border-white/25 hover:bg-white/[0.1] hover:text-white'
              }`}
            >
              <Compass className={`h-3.5 w-3.5 ${gyroEnabled ? 'animate-spin' : ''}`} style={{ animationDuration: '6s' }} />
              <span className="hidden sm:inline">Gyro</span>
            </button>
          )}

          {viewMode === 'play' && (
            <button
              type="button"
              onClick={() => {
                sound.unlock();
                setHasEntered(true);
                toggleCameraMode();
              }}
              title="Toggle Free POV (C)"
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-medium tracking-[0.05em] transition duration-200 ${
                cameraMode === 'free'
                  ? 'border-crimson/70 bg-crimson/90 text-white shadow-[0_0_20px_rgba(225,29,46,0.4)]'
                  : 'border-white/10 bg-white/[0.04] text-zinc-300 hover:border-white/25 hover:bg-white/[0.1] hover:text-white'
              }`}
            >
              <Video className="h-3.5 w-3.5" />
              <span className="hidden md:inline">
                {cameraMode === 'free' ? 'Free POV' : 'Follow'}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={toggleSound}
            aria-label={soundEnabled ? 'Mute sound' : 'Unmute sound'}
            title={soundEnabled ? 'Mute SFX (M)' : 'Unmute SFX (M)'}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-zinc-300 transition duration-200 hover:border-white/25 hover:bg-white/[0.1] hover:text-white"
          >
            {soundEnabled ? (
              <Volume2 className="h-3.5 w-3.5 text-white" />
            ) : (
              <VolumeX className="h-3.5 w-3.5 text-zinc-500" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
