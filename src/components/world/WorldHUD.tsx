'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUpRight,
  ChevronRight,
  Mail,
  Menu,
  Phone,
  RotateCw,
  Undo2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useWorldStore, type ZoneId } from '@/store/useWorldStore';
import {
  GARMENT_SPECS,
  WORLD_ZONES,
  ZONE_MAP,
} from '@/components/world/worldConfig';
import { STUDIO_INFO } from '@/data/renderx';
import { sound } from '@/lib/sound';

/** Approximate scroll progress stop for each of the 7 zones (matches SCROLL_KEYFRAMES). */
const ZONE_SCROLL_STOPS: Record<ZoneId, number> = {
  product: 0.24,
  apparel: 0.37,
  video: 0.5,
  podcast: 0.63,
  brand: 0.76,
  web: 0.88,
  contact: 1.0,
};

const ARCHIVE_PAGES = [
  { label: 'Portfolio Archive', href: '/portfolio', tag: '2D' },
  { label: 'Services & Workflow', href: '/services', tag: '2D' },
  { label: 'About RenderX', href: '/about', tag: '2D' },
  { label: 'Contact & Brief', href: '/contact', tag: '2D' },
  { label: 'Kyoto Sanctuary', href: '/sanctuary', tag: '3D' },
] as const;

interface WorldHUDProps {
  onScrollToProgress: (progress: number) => void;
  onExitZone?: () => void;
  extraZoneOverlay?: React.ReactNode;
}

export default function WorldHUD({
  onScrollToProgress,
  onExitZone,
  extraZoneOverlay,
}: WorldHUDProps) {
  const activeZone = useWorldStore((s) => s.activeZone);
  const hoverLabel = useWorldStore((s) => s.hoverLabel);
  const scrollProgress = useWorldStore((s) => s.scrollProgress);
  const quickMenuOpen = useWorldStore((s) => s.quickMenuOpen);
  const audioEnabled = useWorldStore((s) => s.audioEnabled);
  const reducedMotion = useWorldStore((s) => s.reducedMotion);
  const deviceTier = useWorldStore((s) => s.deviceTier);
  const setDeviceTier = useWorldStore((s) => s.setDeviceTier);

  const selectedGarment = useWorldStore((s) => s.selectedGarment);
  const selectedProduct = useWorldStore((s) => s.selectedProduct);
  const garmentFacing = useWorldStore((s) => s.garmentFacing);
  const archiveColor = useWorldStore((s) => s.archiveColor);

  const flyToZone = useWorldStore((s) => s.flyToZone);
  const exitZone = useWorldStore((s) => s.exitZone);
  const setQuickMenuOpen = useWorldStore((s) => s.setQuickMenuOpen);
  const toggleAudio = useWorldStore((s) => s.toggleAudio);
  const selectGarment = useWorldStore((s) => s.selectGarment);
  const toggleGarmentFacing = useWorldStore((s) => s.toggleGarmentFacing);
  const setArchiveColor = useWorldStore((s) => s.setArchiveColor);

  const menuTriggerRef = useRef<HTMLButtonElement>(null);
  const drawerCloseRef = useRef<HTMLButtonElement>(null);
  const wasMenuOpenRef = useRef(false);

  const handleExitZone = () => {
    if (audioEnabled) sound.playUiClick();
    if (onExitZone) {
      onExitZone();
    } else {
      exitZone();
    }
  };

  const handleResetHero = () => {
    if (audioEnabled) sound.playReset();
    setQuickMenuOpen(false);
    if (activeZone !== null) {
      if (onExitZone) onExitZone();
      else exitZone();
    }
    onScrollToProgress(0);
  };

  const handleToggleAudio = () => {
    const next = !audioEnabled;
    sound.setEnabled(next);
    toggleAudio();
    if (next) sound.playUiClick();
  };

  const handleFlyToZone = (zoneId: ZoneId) => {
    if (audioEnabled) sound.playPadEnter();
    flyToZone(zoneId);
  };

  // Focus management for Quick Menu drawer
  useEffect(() => {
    if (quickMenuOpen) {
      wasMenuOpenRef.current = true;
      const t = setTimeout(() => drawerCloseRef.current?.focus(), 40);
      return () => clearTimeout(t);
    }
    if (wasMenuOpenRef.current) {
      wasMenuOpenRef.current = false;
      menuTriggerRef.current?.focus();
    }
  }, [quickMenuOpen]);

  const activeZoneMeta = activeZone ? ZONE_MAP[activeZone] : null;
  const showHeroOverlay = activeZone === null && scrollProgress < 0.08;
  const selectedGarmentSpec = selectedGarment
    ? GARMENT_SPECS.find((g) => g.id === selectedGarment) ?? null
    : null;

  // Determine nearest orbital nav dot while scrolling
  const nearestZoneId = WORLD_ZONES.reduce<ZoneId>((best, z) => {
    const bestDist = Math.abs(scrollProgress - ZONE_SCROLL_STOPS[best]);
    const curDist = Math.abs(scrollProgress - ZONE_SCROLL_STOPS[z.id]);
    return curDist < bestDist ? z.id : best;
  }, 'product');

  return (
    <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden">
      {/* Persistent Top Header Bar */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex items-center justify-between gap-3 px-4 py-3.5 sm:px-6 sm:py-5">
        <button
          type="button"
          onClick={handleResetHero}
          aria-label="RenderX Visuals — Return to hero view"
          className="pointer-events-auto group flex min-w-0 items-center gap-2.5 rounded-full border border-white/10 bg-[#050505]/70 px-3 py-2 backdrop-blur-md transition hover:border-ivory/40 hover:bg-[#111114]/85"
        >
          <Image
            src="/brand/xr-monogram.svg"
            alt=""
            width={24}
            height={18}
            className="h-[15px] w-auto shrink-0 transition group-hover:scale-105 sm:h-[17px]"
          />
          <span className="truncate font-display text-xs font-semibold tracking-[0.08em] text-ivory sm:text-sm">
            RenderX <span className="hidden text-silver sm:inline">Visuals</span>
          </span>
        </button>

        <div className="pointer-events-auto flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={handleToggleAudio}
            aria-label={audioEnabled ? 'Mute studio audio' : 'Enable studio audio'}
            aria-pressed={audioEnabled}
            className={`flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md transition sm:h-10 sm:w-auto sm:gap-2 sm:px-3.5 ${
              audioEnabled
                ? 'border-crimson/60 bg-crimson/20 text-ivory'
                : 'border-white/10 bg-[#050505]/70 text-silver hover:border-ivory/40 hover:text-ivory'
            }`}
          >
            {audioEnabled ? (
              <Volume2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <VolumeX className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span className="hidden font-mono text-[10px] uppercase tracking-[0.16em] sm:inline">
              {audioEnabled ? 'On' : 'Off'}
            </span>
          </button>

          <button
            ref={menuTriggerRef}
            type="button"
            onClick={() => {
              if (audioEnabled) sound.playUiClick();
              setQuickMenuOpen(!quickMenuOpen);
            }}
            aria-label={quickMenuOpen ? 'Close studio navigation menu' : 'Open studio navigation menu'}
            aria-expanded={quickMenuOpen}
            aria-controls="world-quick-menu"
            className={`flex h-9 items-center gap-2 rounded-full border px-3.5 backdrop-blur-md transition sm:h-10 sm:px-4 ${
              quickMenuOpen
                ? 'border-ivory/50 bg-ivory text-obsidian'
                : 'border-white/10 bg-[#050505]/70 text-ivory hover:border-ivory/40 hover:bg-[#111114]/85'
            }`}
          >
            {quickMenuOpen ? (
              <X className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span className="font-mono text-[10px] uppercase tracking-[0.18em]">
              Menu
            </span>
          </button>
        </div>
      </header>

      {/* Active Zone Back Pill (just under header left) */}
      {activeZoneMeta && (
        <div className="pointer-events-none fixed left-4 top-[60px] z-40 sm:left-6 sm:top-[76px]">
          <button
            type="button"
            onClick={handleExitZone}
            className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#050505]/80 px-3.5 py-2 text-xs font-medium text-ivory backdrop-blur-md transition hover:border-crimson/70 hover:bg-[#111114]/95"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-crimson-text" aria-hidden="true" />
            <span>Back to World</span>
            <kbd className="ml-1 hidden rounded border border-white/15 bg-white/5 px-1.5 py-0.5 font-mono text-[9px] uppercase text-silver sm:inline">
              Esc
            </kbd>
          </button>
        </div>
      )}

      {/* Hero Safe-Band Overlay (Bottom-left/bottom-center — keeps center 3D XR Monogram open!) */}
      {showHeroOverlay && (
        <section
          aria-label="RenderX Visuals introduction"
          className={`pointer-events-none fixed inset-x-0 bottom-0 z-30 flex flex-col gap-4 px-4 pb-5 pt-8 sm:flex-row sm:items-end sm:justify-between sm:px-6 sm:pb-6 lg:px-8 lg:pb-8 ${
            reducedMotion ? '' : 'transition-opacity duration-300'
          }`}
          style={{
            opacity: Math.max(0, 1 - scrollProgress / 0.075),
          }}
        >
          <div className="pointer-events-auto max-w-md lg:max-w-xl">
            <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-crimson-text sm:text-[11px]">
              Your Imagination · Our Creation
            </p>
            <h1 className="mt-1.5 font-display text-2xl font-bold leading-[1.06] tracking-[-0.03em] text-white sm:text-3xl lg:text-4xl">
              RenderX Visuals.
            </h1>
            <p className="mt-1.5 max-w-md text-xs leading-relaxed text-zinc-300 sm:text-sm">
              Videos, motion graphics, podcasts, branding, apparel &amp; 3D web.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  if (audioEnabled) sound.playUiClick();
                  onScrollToProgress(0.24);
                }}
                className="inline-flex items-center gap-2 rounded-full bg-crimson px-4 py-2 text-xs font-semibold text-white transition hover:bg-ivory hover:text-obsidian sm:px-5 sm:py-2.5"
              >
                <span>Explore Zones</span>
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => handleFlyToZone('contact')}
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#050505]/70 px-4 py-2 text-xs font-semibold text-ivory backdrop-blur-md transition hover:border-ivory/50 hover:bg-[#111114]/90 sm:px-5 sm:py-2.5"
              >
                <span>Start a Project</span>
              </button>
            </div>
          </div>

          <div className="hidden shrink-0 items-center gap-2.5 pb-1 font-mono text-[10px] uppercase tracking-[0.22em] text-silver sm:flex">
            <span>Scroll to orbit</span>
            <span className="flex h-7 w-7 items-center justify-center rounded-full border border-white/15 bg-[#050505]/60 backdrop-blur-sm">
              <ArrowDown
                className={`h-3.5 w-3.5 text-ivory ${reducedMotion ? '' : 'animate-bounce'}`}
                aria-hidden="true"
              />
            </span>
          </div>
        </section>
      )}

      {/* Hover Tooltip Pill */}
      {hoverLabel && !activeZone && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed bottom-16 left-1/2 z-40 max-w-[calc(100vw-2rem)] -translate-x-1/2 sm:bottom-8"
        >
          <div className="flex items-center gap-2 rounded-full border border-crimson/55 bg-[#050505]/85 px-4 py-2 text-xs font-medium text-ivory shadow-[0_12px_32px_rgba(0,0,0,0.65)] backdrop-blur-md">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-crimson" aria-hidden="true" />
            <span className="truncate">Click to enter · {hoverLabel}</span>
          </div>
        </div>
      )}

      {/* Orbital Nav Dots — Desktop Vertical Rail (hidden near Contact end so it never grazes card) */}
      {activeZone === null && scrollProgress < 0.89 && (
        <nav
          aria-label="3D Studio zone navigation"
          className="pointer-events-none fixed right-4 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-end gap-2 md:flex lg:right-6"
        >
          {WORLD_ZONES.map((zone) => {
            const isNear = scrollProgress >= 0.08 && nearestZoneId === zone.id;
            return (
              <button
                key={zone.id}
                type="button"
                onClick={() => {
                  if (audioEnabled) sound.playUiClick();
                  onScrollToProgress(ZONE_SCROLL_STOPS[zone.id]);
                }}
                aria-label={`Orbit to ${zone.index} ${zone.label}`}
                aria-current={isNear ? 'step' : undefined}
                className="pointer-events-auto group flex items-center gap-2.5 py-1 pl-3 pr-1"
              >
                <span
                  className={`font-mono text-[10px] uppercase tracking-[0.16em] transition ${
                    isNear
                      ? 'text-ivory opacity-100'
                      : 'text-silver opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100'
                  }`}
                >
                  {zone.index} · {zone.shortLabel}
                </span>
                <span
                  className={`block rounded-full transition-all ${
                    isNear
                      ? 'h-2.5 w-2.5 bg-crimson ring-4 ring-crimson/25'
                      : 'h-1.5 w-1.5 bg-white/30 group-hover:scale-125 group-hover:bg-ivory'
                  }`}
                />
              </button>
            );
          })}
        </nav>
      )}

      {/* Orbital Nav Dots — Mobile Slim Bottom Bar (hidden at hero 0 so hero stays uncluttered) */}
      {activeZone === null && scrollProgress >= 0.08 && (
        <nav
          aria-label="3D Studio zone navigation"
          className="pointer-events-none fixed inset-x-0 bottom-3 z-30 flex justify-center px-3 md:hidden"
        >
          <div className="pointer-events-auto flex items-center gap-1 rounded-full border border-white/10 bg-[#050505]/80 px-2 py-1.5 backdrop-blur-md">
            {WORLD_ZONES.map((zone) => {
              const isNear = nearestZoneId === zone.id;
              return (
                <button
                  key={zone.id}
                  type="button"
                  onClick={() => {
                    if (audioEnabled) sound.playUiClick();
                    onScrollToProgress(ZONE_SCROLL_STOPS[zone.id]);
                  }}
                  aria-label={`Orbit to ${zone.index} ${zone.label}`}
                  aria-current={isNear ? 'step' : undefined}
                  className={`flex h-7 items-center justify-center rounded-full font-mono text-[10px] transition ${
                    isNear
                      ? 'bg-crimson px-2.5 font-semibold text-white'
                      : 'w-7 text-silver hover:text-ivory'
                  }`}
                >
                  {zone.index}
                </button>
              );
            })}
          </div>
        </nav>
      )}

      {/* Active Zone Bottom Info Card + Zone-Specific Controls */}
      {activeZoneMeta && (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex flex-col gap-3 px-4 pb-4 sm:px-6 sm:pb-6 lg:flex-row lg:items-end lg:justify-between">
          {/* Bottom-left compact zone info card (hidden while inspecting a garment/product, on contact, or on compact mobile viewports where bottom dock fills width) */}
          {activeZone !== 'contact' &&
            !(activeZone === 'apparel' && selectedGarment !== null) &&
            !(activeZone === 'product' && selectedProduct !== null) && (
              <div className="pointer-events-auto hidden w-full rounded-2xl border border-white/10 bg-[#050505]/84 p-3.5 backdrop-blur-md sm:max-w-xs sm:p-4 lg:block lg:max-w-sm">
                <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em]">
                  <span className="text-crimson-text">{activeZoneMeta.index}</span>
                  <span className="text-hairline">/</span>
                  <span className="truncate text-ivory/80">{activeZoneMeta.eyebrow}</span>
                </div>
                <h2 className="mt-1 font-display text-lg font-bold tracking-[-0.02em] text-white sm:text-xl">
                  {activeZoneMeta.label}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-zinc-300">
                  {activeZoneMeta.summary}
                </p>
              </div>
            )}

          {/* Zone-Specific Contextual Controls: Apparel Wardrobe (compact dock so hem stays clear!) */}
          {activeZone === 'apparel' && (
            <div className={`pointer-events-auto flex w-full flex-col gap-1.5 rounded-2xl border border-white/15 bg-[#08080b]/92 p-2.5 shadow-[0_18px_40px_rgba(0,0,0,0.65)] backdrop-blur-xl sm:px-3.5 sm:py-2 lg:max-w-[540px] ${selectedGarment ? 'lg:mx-auto' : ''}`}>
              {/* Mandatory Note / Disclaimer Badge */}
              {selectedGarmentSpec?.note && (
                <p
                  role="note"
                  className="rounded-lg border border-crimson/35 bg-crimson/10 px-2.5 py-1 text-[10px] leading-tight text-ivory"
                >
                  {selectedGarmentSpec.note}
                </p>
              )}

              {/* Garment Quick-Selector Pills */}
              <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto">
                {GARMENT_SPECS.map((g) => {
                  const isSelected = selectedGarment === g.id;
                  return (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => {
                        if (audioEnabled) sound.playUiClick();
                        selectGarment(isSelected ? null : g.id);
                      }}
                      aria-pressed={isSelected}
                      className={`shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                        isSelected
                          ? 'border-ivory bg-ivory text-obsidian'
                          : 'border-white/15 bg-void/80 text-zinc-200 hover:border-ivory/45 hover:text-ivory'
                      }`}
                    >
                      {g.title}
                    </button>
                  );
                })}
              </div>

              {/* Active Garment Inspect Controls */}
              {selectedGarmentSpec ? (
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-1.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        if (audioEnabled) sound.playUiClick();
                        toggleGarmentFacing();
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-void px-3 py-1.5 text-[11px] font-semibold text-ivory transition hover:border-crimson/70"
                    >
                      <RotateCw className="h-3 w-3 text-crimson-text" aria-hidden="true" />
                      <span>{garmentFacing === 'front' ? 'Front → Back' : 'Back → Front'}</span>
                    </button>

                    {selectedGarmentSpec.hasColorToggle && (
                      <div
                        role="group"
                        aria-label="Garment color variant"
                        className="inline-flex items-center rounded-full border border-white/15 bg-void p-0.5"
                      >
                        {(['black', 'white'] as const).map((color) => {
                          const active = archiveColor === color;
                          return (
                            <button
                              key={color}
                              type="button"
                              onClick={() => {
                                if (audioEnabled) sound.playUiClick();
                                setArchiveColor(color);
                              }}
                              aria-pressed={active}
                              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium capitalize transition ${
                                active
                                  ? 'bg-ivory text-obsidian'
                                  : 'text-silver hover:text-ivory'
                              }`}
                            >
                              <span
                                aria-hidden="true"
                                className={`h-2.5 w-2.5 rounded-full border ${
                                  color === 'black'
                                    ? 'border-white/30 bg-[#141417]'
                                    : 'border-zinc-400 bg-[#F4F4F5]'
                                }`}
                              />
                              {color}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        if (audioEnabled) sound.playUiClick();
                        selectGarment(null);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full border border-crimson/45 bg-crimson/15 px-3 py-1.5 text-[11px] font-medium text-ivory transition hover:bg-crimson hover:text-white"
                    >
                      <Undo2 className="h-3 w-3" aria-hidden="true" />
                      <span>Return to Rack</span>
                    </button>
                  </div>

                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-silver">
                    Drag to rotate 360° · Scroll to zoom
                  </p>
                </div>
              ) : (
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-silver">
                  Select a garment on the rack or above to inspect in 360°
                </p>
              )}
            </div>
          )}

          {/* Extension slot for Stage 2 zone contextual controls */}
          {extraZoneOverlay}
        </div>
      )}

      {/* Accessible Slide-Over Quick Menu Drawer */}
      {quickMenuOpen && (
        <div className="pointer-events-auto fixed inset-0 z-[60] flex justify-end">
          {/* Dimmed backdrop */}
          <div
            aria-hidden="true"
            onClick={() => setQuickMenuOpen(false)}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          />

          <aside
            id="world-quick-menu"
            role="dialog"
            aria-modal="true"
            aria-label="RenderX 3D Studio navigation"
            className="relative z-10 flex h-full w-full max-w-[380px] flex-col overflow-y-auto border-l border-white/10 bg-[#08080a] p-5 text-white shadow-2xl sm:p-6"
          >
            <div className="flex items-center justify-between border-b border-hairline pb-4">
              <div className="flex items-center gap-2.5">
                <Image
                  src="/brand/xr-monogram.svg"
                  alt=""
                  width={26}
                  height={20}
                  className="h-[18px] w-auto"
                />
                <span className="font-display text-sm font-bold tracking-[0.06em] text-ivory">
                  Studio Directory
                </span>
              </div>
              <button
                ref={drawerCloseRef}
                type="button"
                onClick={() => setQuickMenuOpen(false)}
                aria-label="Close studio navigation menu"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-hairline bg-void text-silver transition hover:border-ivory/50 hover:text-ivory"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* 7 3D Zones */}
            <div className="mt-5">
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-crimson-text">
                3D Studio Zones
              </p>
              <ul className="mt-2.5 space-y-1.5">
                {WORLD_ZONES.map((zone) => {
                  const isActive = activeZone === zone.id;
                  return (
                    <li key={zone.id}>
                      <button
                        type="button"
                        onClick={() => handleFlyToZone(zone.id)}
                        aria-current={isActive ? 'location' : undefined}
                        className={`group flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition ${
                          isActive
                            ? 'border-crimson/70 bg-crimson/15 text-white'
                            : 'border-white/5 bg-void/70 text-zinc-200 hover:border-ivory/35 hover:bg-void hover:text-white'
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="font-mono text-[11px] text-crimson-text">
                            {zone.index}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate font-display text-sm font-semibold">
                              {zone.label}
                            </p>
                            <p className="truncate text-[11px] text-silver">
                              {zone.eyebrow}
                            </p>
                          </div>
                        </div>
                        <ChevronRight
                          className="h-4 w-4 shrink-0 text-silver transition group-hover:translate-x-0.5 group-hover:text-ivory"
                          aria-hidden="true"
                        />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Graphics Quality Tier Switcher (High / Medium / Low — auto-steps down if FPS drops) */}
            <div className="mt-6 border-t border-hairline pt-5">
              <p className="mb-2.5 font-mono text-[10px] uppercase tracking-[0.22em] text-ivory">
                Graphics Quality
              </p>
              <div className="grid grid-cols-3 gap-1.5" role="group" aria-label="3D graphics quality">
                {(['high', 'medium', 'low'] as const).map((tier) => {
                  const active = deviceTier === tier;
                  return (
                    <button
                      key={tier}
                      type="button"
                      onClick={() => {
                        if (audioEnabled) sound.playUiClick();
                        setDeviceTier(tier);
                      }}
                      aria-pressed={active}
                      className={`rounded-xl border px-2 py-2 font-mono text-[10px] uppercase tracking-[0.14em] transition ${
                        active
                          ? 'border-ivory bg-ivory font-semibold text-obsidian'
                          : 'border-hairline bg-void text-silver hover:border-ivory/45 hover:text-ivory'
                      }`}
                    >
                      {tier}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Classic 2D Archive & Pages */}
            <div className="mt-6 border-t border-hairline pt-5">
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-ivory">
                2D Archive &amp; Pages
              </p>
              <div className="mt-2.5 grid grid-cols-1 gap-1.5">
                {ARCHIVE_PAGES.map((page) => (
                  <Link
                    key={page.href}
                    href={page.href}
                    onClick={() => setQuickMenuOpen(false)}
                    className="flex items-center justify-between rounded-xl border border-white/5 bg-void/50 px-3.5 py-2 text-xs font-medium text-zinc-200 transition hover:border-ivory/35 hover:text-ivory"
                  >
                    <span>{page.label}</span>
                    <span className="flex items-center gap-1.5">
                      <span className="rounded border border-hairline px-1.5 py-0.5 font-mono text-[9px] uppercase text-silver">
                        {page.tag}
                      </span>
                      <ArrowUpRight className="h-3.5 w-3.5 text-silver" aria-hidden="true" />
                    </span>
                  </Link>
                ))}
              </div>
            </div>

            {/* Verified Direct Contacts */}
            <div className="mt-6 border-t border-hairline pt-5">
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-crimson-text">
                Direct Contact
              </p>
              <div className="mt-2.5 space-y-2 text-xs">
                <a
                  href={`mailto:${STUDIO_INFO.email}`}
                  className="flex items-center gap-2.5 rounded-xl border border-hairline bg-void px-3.5 py-2.5 text-zinc-100 transition hover:border-ivory/40 hover:text-ivory"
                >
                  <Mail className="h-3.5 w-3.5 shrink-0 text-crimson-text" aria-hidden="true" />
                  <span className="truncate">{STUDIO_INFO.email}</span>
                </a>

                <div className="grid grid-cols-2 gap-2">
                  {STUDIO_INFO.phoneLinks.map((phone) => (
                    <a
                      key={phone.tel}
                      href={`tel:${phone.tel}`}
                      className="flex items-center gap-2 rounded-xl border border-hairline bg-void px-3 py-2 text-[11px] font-medium tabular-nums text-zinc-100 transition hover:border-ivory/40 hover:text-ivory"
                    >
                      <Phone className="h-3 w-3 shrink-0 text-crimson-text" aria-hidden="true" />
                      <span className="truncate">{phone.display}</span>
                    </a>
                  ))}
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  {STUDIO_INFO.socials.map((social) => (
                    <a
                      key={social.label}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-full border border-hairline bg-obsidian px-3 py-1.5 font-mono text-[10px] text-zinc-300 transition hover:border-ivory/45 hover:text-ivory"
                    >
                      <span>
                        {social.label === 'Instagram'
                          ? `${social.label} ${social.handle}`
                          : social.label}
                      </span>
                      <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
