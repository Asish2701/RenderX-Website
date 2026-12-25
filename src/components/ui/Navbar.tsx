'use client';

import Link from 'next/link';
import { ArrowLeft, LayoutGrid, Gamepad2, Menu, MapPin, X } from 'lucide-react';
import { useSceneStore } from '@/store/useSceneStore';
import { teleportDroneTo } from '@/components/canvas/WorldState';
import { ZONE_TELEPORTS } from '@/lib/worldLayout';
import { sound } from '@/lib/sound';
import { SANCTUARY_COPY } from '@/data/copy';

export default function Navbar() {
  const viewMode = useSceneStore((s) => s.viewMode);
  const setViewMode = useSceneStore((s) => s.setViewMode);
  const menuOpen = useSceneStore((s) => s.menuOpen);
  const setMenuOpen = useSceneStore((s) => s.setMenuOpen);
  const mapOpen = useSceneStore((s) => s.mapOpen);
  const setMapOpen = useSceneStore((s) => s.setMapOpen);
  const setHasEntered = useSceneStore((s) => s.setHasEntered);
  const closeAllOverlays = useSceneStore((s) => s.closeAllOverlays);

  const handleResetView = () => {
    const z = ZONE_TELEPORTS[0];
    sound.unlock();
    sound.playUiClick();
    setHasEntered(true);
    closeAllOverlays();
    setMenuOpen(false);
    setMapOpen(false);
    if (viewMode === 'portfolio') setViewMode('play');
    teleportDroneTo(z.position[0], z.position[1], z.lookAt[0], z.lookAt[1]);
  };

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40 flex items-center justify-between gap-2 px-4 pt-4 md:px-7 md:pt-5">
      {/* Left: Back to Main Site + RenderX Logo Reset */}
      <div className="pointer-events-auto flex items-center gap-2">
        <Link
          href="/"
          className="rx-glass inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-[11px] font-medium text-ivory transition hover:border-ivory/50 hover:text-white"
          aria-label="Back to main RenderX Visuals website"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-crimson-text" aria-hidden="true" />
          <span className="hidden sm:inline">{SANCTUARY_COPY.navHomeLabel}</span>
        </Link>

        <button
          type="button"
          onClick={handleResetView}
          aria-label="Return to Sanctuary Plaza"
          className="rx-glass flex items-center rounded-full px-3 py-1.5 transition duration-200 hover:border-crimson/50 hover:opacity-90"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/renderx-logo.png"
            alt="RenderX Visuals"
            className="h-6 w-auto object-contain mix-blend-screen md:h-7"
          />
        </button>
      </div>

      {/* Right: Portfolio Page Link, Quick Drawer Toggle, Map & Menu */}
      <div className="pointer-events-auto flex items-center gap-2">
        <Link
          href="/portfolio"
          className="rx-glass hidden items-center gap-1.5 rounded-full px-3.5 py-2 text-[11px] font-medium tracking-[0.04em] text-zinc-200 transition hover:border-ivory/40 hover:text-ivory md:inline-flex"
        >
          <span>{SANCTUARY_COPY.navPortfolioLabel}</span>
        </Link>

        <button
          type="button"
          onClick={() => {
            sound.unlock();
            setHasEntered(true);
            closeAllOverlays();
            setMenuOpen(false);
            setMapOpen(false);
            setViewMode(viewMode === 'play' ? 'portfolio' : 'play');
          }}
          aria-label={viewMode === 'play' ? 'Open quick portfolio drawer' : 'Return to 3D Sanctuary'}
          className={`rx-glass inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[11px] font-medium tracking-[0.05em] transition duration-200 ${
            viewMode === 'portfolio'
              ? 'border-white/40 bg-white text-obsidian'
              : 'text-zinc-200 hover:border-white/25 hover:text-white'
          }`}
        >
          {viewMode === 'play' ? (
            <>
              <LayoutGrid className="h-3.5 w-3.5 text-crimson-text" aria-hidden="true" />
              <span className="hidden sm:inline">Reels</span>
            </>
          ) : (
            <>
              <Gamepad2 className="h-3.5 w-3.5 text-crimson" aria-hidden="true" />
              <span className="hidden sm:inline">Sanctuary</span>
            </>
          )}
        </button>

        {viewMode === 'play' && (
          <>
            <button
              type="button"
              onClick={() => {
                sound.unlock();
                setHasEntered(true);
                setMapOpen(!mapOpen);
              }}
              aria-label={mapOpen ? 'Close sanctuary map' : 'Toggle sanctuary map'}
              aria-expanded={mapOpen}
              title="Sanctuary Map"
              className={`rx-glass flex h-9 w-9 items-center justify-center rounded-xl transition duration-200 ${
                mapOpen
                  ? 'border-crimson/70 bg-crimson text-white shadow-[0_0_20px_rgba(225,29,46,0.45)]'
                  : 'text-zinc-200 hover:border-crimson/50 hover:text-white'
              }`}
            >
              {mapOpen ? <X className="h-4 w-4" aria-hidden="true" /> : <MapPin className="h-4 w-4" aria-hidden="true" />}
            </button>

            <button
              type="button"
              onClick={() => {
                sound.unlock();
                setHasEntered(true);
                setMenuOpen(!menuOpen);
              }}
              aria-label={menuOpen ? 'Close sanctuary menu' : 'Toggle sanctuary menu'}
              aria-expanded={menuOpen}
              title="Menu & Achievements"
              className={`rx-glass flex h-9 w-9 items-center justify-center rounded-xl transition duration-200 ${
                menuOpen
                  ? 'border-crimson/70 bg-crimson text-white shadow-[0_0_20px_rgba(225,29,46,0.45)]'
                  : 'text-zinc-200 hover:border-crimson/50 hover:text-white'
              }`}
            >
              {menuOpen ? <X className="h-4 w-4" aria-hidden="true" /> : <Menu className="h-4 w-4" aria-hidden="true" />}
            </button>
          </>
        )}
      </div>
    </header>
  );
}
