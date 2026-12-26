'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowUpRight,
  BarChart3,
  Check,
  Copy,
  ExternalLink,
  Layers,
  Mail,
  Maximize2,
  Phone,
  Play,
  RotateCcw,
  Send,
  Undo2,
  X,
} from 'lucide-react';
import {
  BREWVA_SWATCHES,
  EXTRA_DRIVE_FOLDERS,
  PRODUCT_SPECS,
} from './worldConfig';
import {
  PODCAST_DATA,
  PROJECTS,
  STUDIO_INFO,
  VERIFIED_COLLABORATIONS,
} from '@/data/renderx';
import { useWorldStore, type ProductViewMode } from '@/store/useWorldStore';
import { sound } from '@/lib/sound';
import ContactForm from '@/components/contact/ContactForm';

export default function ZoneOverlays() {
  const activeZone = useWorldStore((s) => s.activeZone);
  const scrollProgress = useWorldStore((s) => s.scrollProgress);
  const selectedProduct = useWorldStore((s) => s.selectedProduct);
  const productViewMode = useWorldStore((s) => s.productViewMode);
  const selectProduct = useWorldStore((s) => s.selectProduct);
  const setProductViewMode = useWorldStore((s) => s.setProductViewMode);

  const activeReelIndex = useWorldStore((s) => s.activeReelIndex);
  const setActiveReelIndex = useWorldStore((s) => s.setActiveReelIndex);

  const insightsOpen = useWorldStore((s) => s.insightsOpen);
  const setInsightsOpen = useWorldStore((s) => s.setInsightsOpen);

  const inquiryOpen = useWorldStore((s) => s.inquiryOpen);
  const openInquiry = useWorldStore((s) => s.openInquiry);
  const closeInquiry = useWorldStore((s) => s.closeInquiry);

  const audioEnabled = useWorldStore((s) => s.audioEnabled);

  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [driveFoldersOpen, setDriveFoldersOpen] = useState(false);

  const copyText = (value: string, key: string) => {
    if (audioEnabled) sound.playUiClick();
    navigator.clipboard?.writeText(value).catch(() => {});
    setCopiedKey(key);
    setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? null : prev));
    }, 1800);
  };

  // Close local Drive folders drawer on Escape or zone change
  useEffect(() => {
    if (activeZone !== 'video') setDriveFoldersOpen(false);
  }, [activeZone]);

  useEffect(() => {
    if (!driveFoldersOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setDriveFoldersOpen(false);
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [driveFoldersOpen]);

  const activeReel = activeReelIndex !== null ? PROJECTS[activeReelIndex] ?? null : null;
  const qblocks = VERIFIED_COLLABORATIONS[0];
  const selectedProductSpec = selectedProduct
    ? PRODUCT_SPECS.find((p) => p.id === selectedProduct) ?? null
    : null;

  return (
    <>
      {/* ---------------- ZONE 2: PRODUCT SHOWROOM CONTROLS ---------------- */}
      {activeZone === 'product' && (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex justify-end px-4 pb-4 sm:px-6 sm:pb-6">
        <div className="pointer-events-auto flex w-full flex-col gap-2.5 rounded-2xl border border-white/15 bg-[#08080b]/92 p-3 shadow-[0_18px_40px_rgba(0,0,0,0.65)] backdrop-blur-xl sm:p-3.5 lg:max-w-[560px]">
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {PRODUCT_SPECS.map((prod) => {
              const active = selectedProduct === prod.id;
              return (
                <button
                  key={prod.id}
                  type="button"
                  onClick={() => {
                    if (audioEnabled) sound.playUiClick();
                    selectProduct(active ? null : prod.id);
                  }}
                  aria-pressed={active}
                  className={`shrink-0 rounded-full border px-3 py-1.5 text-[11px] font-medium transition ${
                    active
                      ? 'border-ivory bg-ivory text-obsidian'
                      : 'border-white/15 bg-void/80 text-zinc-200 hover:border-ivory/45 hover:text-ivory'
                  }`}
                >
                  {prod.title}
                </button>
              );
            })}
          </div>

          {selectedProductSpec ? (
            <div className="flex flex-col gap-2 border-t border-white/10 pt-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Product inspection mode">
                  {(
                    [
                      { id: 'assembled', label: 'Assembled', icon: RotateCcw },
                      { id: 'exploded', label: 'Exploded', icon: Layers },
                      { id: 'label', label: 'Label Close-Up', icon: Maximize2 },
                    ] as const
                  ).map((mode) => {
                    const active = productViewMode === (mode.id as ProductViewMode);
                    const Icon = mode.icon;
                    return (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() => {
                          if (audioEnabled) sound.playUiClick();
                          setProductViewMode(mode.id);
                        }}
                        aria-pressed={active}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold transition ${
                          active
                            ? 'border-ivory bg-ivory text-obsidian'
                            : 'border-white/15 bg-void text-zinc-200 hover:border-crimson/70 hover:text-ivory'
                        }`}
                      >
                        <Icon className="h-3 w-3" aria-hidden="true" />
                        <span>{mode.label}</span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (audioEnabled) sound.playUiClick();
                    selectProduct(null);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-crimson/45 bg-crimson/15 px-3 py-1.5 text-[11px] font-medium text-ivory transition hover:bg-crimson hover:text-white"
                >
                  <Undo2 className="h-3 w-3" aria-hidden="true" />
                  <span>Showroom</span>
                </button>
              </div>
              <p className="text-[11px] leading-snug text-zinc-300">
                <span className="font-mono uppercase tracking-[0.12em] text-crimson-text">
                  {selectedProductSpec.category}:
                </span>{' '}
                {selectedProductSpec.summary}
              </p>
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-200">
                Drag to rotate 360° · Scroll to zoom
              </p>
            </div>
          ) : (
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-200">
              Select a product on the turntable or above for 360°, exploded &amp; label views
            </p>
          )}
        </div>
        </div>
      )}

      {/* ---------------- ZONE 3: VIDEO & MOTION CONTROLS ---------------- */}
      {activeZone === 'video' && (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex justify-end px-4 pb-4 sm:px-6 sm:pb-6">
        <div className="pointer-events-auto flex w-full flex-col gap-2.5 rounded-2xl border border-white/15 bg-[#08080b]/92 p-3 shadow-[0_18px_40px_rgba(0,0,0,0.65)] backdrop-blur-xl sm:p-3.5 lg:max-w-[560px]">
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {PROJECTS.map((proj, idx) => (
              <button
                key={proj.id}
                type="button"
                onClick={() => {
                  if (audioEnabled) sound.playUiClick();
                  setActiveReelIndex(idx);
                }}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/15 bg-void px-3 py-1.5 text-[11px] font-medium text-zinc-100 transition hover:border-crimson/70 hover:text-ivory"
              >
                <Play className="h-3 w-3 text-crimson-text" aria-hidden="true" />
                <span>{proj.title}</span>
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2">
            <button
              type="button"
              onClick={() => {
                if (audioEnabled) sound.playUiClick();
                setDriveFoldersOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-ivory/35 bg-ivory/10 px-3 py-1.5 text-[11px] font-semibold text-ivory transition hover:bg-ivory hover:text-obsidian"
            >
              <span>All 8 Drive Folders</span>
              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            </button>
            <Link
              href="/portfolio#reels"
              className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-200 underline underline-offset-4 hover:text-ivory"
            >
              Open 2D Reels Archive
            </Link>
          </div>
        </div>
        </div>
      )}

      {/* ---------------- ZONE 4: PODCAST STUDIO CONTROLS ---------------- */}
      {activeZone === 'podcast' && (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex justify-end px-4 pb-4 sm:px-6 sm:pb-6">
        <div className="pointer-events-auto flex w-full flex-col gap-2.5 rounded-2xl border border-white/15 bg-[#08080b]/92 p-3 shadow-[0_18px_40px_rgba(0,0,0,0.65)] backdrop-blur-xl sm:p-3.5 lg:max-w-[560px]">
          <div className="flex flex-wrap items-center gap-2">
            {PODCAST_DATA.episodes.map((ep) => (
              <a
                key={ep.id}
                href={ep.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-void px-3 py-1.5 text-[11px] font-semibold text-white transition hover:border-crimson/70 hover:text-ivory"
              >
                <Play className="h-3 w-3 text-crimson-text" aria-hidden="true" />
                <span>
                  {ep.channel} · {ep.duration}
                </span>
                <ExternalLink className="h-3 w-3 text-zinc-200" aria-hidden="true" />
              </a>
            ))}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2">
            <button
              type="button"
              onClick={() => {
                if (audioEnabled) sound.playUiClick();
                setInsightsOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-ivory/35 bg-ivory/10 px-3 py-1.5 text-[11px] font-semibold text-ivory transition hover:bg-ivory hover:text-obsidian"
            >
              <BarChart3 className="h-3 w-3" aria-hidden="true" />
              <span>View Reported Insights</span>
            </button>
            <Link
              href="/portfolio#podcasts"
              className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-200 underline underline-offset-4 hover:text-ivory"
            >
              Full Podcast Deck
            </Link>
          </div>
        </div>
        </div>
      )}

      {/* ---------------- ZONE 5: BRAND IDENTITY CONTROLS ---------------- */}
      {activeZone === 'brand' && (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex justify-end px-4 pb-4 sm:px-6 sm:pb-6">
        <div className="pointer-events-auto flex w-full flex-col gap-2.5 rounded-2xl border border-white/15 bg-[#08080b]/92 p-3 shadow-[0_18px_40px_rgba(0,0,0,0.65)] backdrop-blur-xl sm:p-3.5 lg:max-w-[540px]">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-200">
            Brewva Sampled Palette · Click to copy hex
          </p>
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
            {BREWVA_SWATCHES.map((sw) => {
              const copied = copiedKey === sw.hex;
              return (
                <button
                  key={sw.hex}
                  type="button"
                  onClick={() => copyText(sw.hex, sw.hex)}
                  style={{ backgroundColor: sw.hex }}
                  className={`flex items-center justify-between rounded-xl border border-white/15 px-2.5 py-2 text-left text-[10px] font-semibold transition hover:scale-[1.02] ${
                    sw.textDark ? 'text-[#050505]' : 'text-white'
                  }`}
                >
                  <span className="font-mono">{copied ? 'Copied' : sw.hex}</span>
                  {copied ? (
                    <Check className="h-3 w-3 shrink-0" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3 w-3 shrink-0 opacity-70" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2">
            <a
              href={qblocks.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-ivory underline decoration-crimson/60 underline-offset-4 hover:text-white"
            >
              <span>QBLOCKS &amp; Tenstorrent Post</span>
              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            </a>
            <Link
              href="/portfolio#branding"
              className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-200 underline underline-offset-4 hover:text-ivory"
            >
              2D Case Study
            </Link>
          </div>
        </div>
        </div>
      )}

      {/* ---------------- ZONE 6: WEBSITES & APPS CONTROLS ---------------- */}
      {activeZone === 'web' && (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex justify-end px-4 pb-4 sm:px-6 sm:pb-6">
        <div className="pointer-events-auto flex w-full flex-col gap-2.5 rounded-2xl border border-white/15 bg-[#08080b]/92 p-3 shadow-[0_18px_40px_rgba(0,0,0,0.65)] backdrop-blur-xl sm:p-3.5 lg:max-w-[500px]">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/portfolio"
              className="inline-flex items-center gap-1.5 rounded-full bg-ivory px-3.5 py-1.5 text-[11px] font-semibold text-obsidian transition hover:bg-white"
            >
              <span>Open Portfolio Archive</span>
              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            </Link>
            <Link
              href="/services"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-void px-3.5 py-1.5 text-[11px] font-semibold text-zinc-100 transition hover:border-ivory/45 hover:text-ivory"
            >
              <span>Capabilities &amp; Workflow</span>
            </Link>
            <a
              href={qblocks.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-full border border-crimson/45 bg-crimson/15 px-3 py-1.5 text-[11px] font-medium text-ivory transition hover:bg-crimson hover:text-white"
            >
              <span>QBLOCKS Showcase</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          </div>
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-200">
            Click any floating device screen to explore
          </p>
        </div>
        </div>
      )}

      {/* ---------------- ZONE 7: PARTICLE-FRAMED CONTACT CENTERPIECE (shows on click OR scroll end!) ---------------- */}
      {(activeZone === 'contact' || (activeZone === null && scrollProgress >= 0.89)) && !inquiryOpen && (
        <div className="pointer-events-none fixed inset-0 z-30 flex flex-col items-center justify-center px-4 pb-16 pt-16">
          <div className="pointer-events-auto flex w-full max-w-lg flex-col items-center rounded-3xl border border-white/15 bg-[#07070a]/88 p-6 text-center shadow-[0_24px_80px_rgba(0,0,0,0.78)] backdrop-blur-xl sm:p-8">
            <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-crimson-text">
              About &amp; Connect Now
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-[-0.03em] text-white sm:text-4xl">
              Start a project.
            </h2>
            <p className="mt-2.5 max-w-md text-xs leading-relaxed text-zinc-300 sm:text-sm">
              Start your next big move with US. Videos, podcasts, motion graphics, branding, apparel, websites &amp; 3D experiences.
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  if (audioEnabled) sound.playUiClick();
                  openInquiry('video-editing');
                }}
                className="inline-flex items-center gap-2 rounded-full bg-crimson px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-ivory hover:text-obsidian"
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Open Project Brief</span>
              </button>
              <a
                href={`mailto:${STUDIO_INFO.email}`}
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-void px-5 py-2.5 text-xs font-semibold text-ivory transition hover:border-ivory/50"
              >
                <Mail className="h-3.5 w-3.5 text-crimson-text" aria-hidden="true" />
                <span>{STUDIO_INFO.email}</span>
              </a>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-[11px]">
              {STUDIO_INFO.phoneLinks.map((p) => (
                <a
                  key={p.tel}
                  href={`tel:${p.tel}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-obsidian/70 px-3 py-1.5 tabular-nums text-zinc-200 transition hover:border-ivory/40 hover:text-ivory"
                >
                  <Phone className="h-3 w-3 text-crimson-text" aria-hidden="true" />
                  <span>{p.display}</span>
                </a>
              ))}
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-[10px]">
              {STUDIO_INFO.socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-full border border-hairline bg-obsidian px-2.5 py-1 font-mono text-zinc-300 transition hover:border-ivory/40 hover:text-ivory"
                >
                  <span>{s.label}</span>
                  <ArrowUpRight className="h-2.5 w-2.5" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>

          {/* Grounded Contact Ending Footer */}
          <footer className="pointer-events-auto fixed inset-x-0 bottom-0 z-30 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-[#050505]/80 px-4 py-2.5 text-[10px] text-zinc-300 backdrop-blur-md sm:px-8 sm:text-[11px]">
            <span className="font-mono uppercase tracking-[0.16em] text-ivory/85">
              © {new Date().getFullYear()} RenderX Visuals
            </span>
            <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-3 sm:gap-5">
              <Link href="/portfolio" className="transition hover:text-ivory">Portfolio</Link>
              <Link href="/services" className="transition hover:text-ivory">Services</Link>
              <Link href="/about" className="transition hover:text-ivory">About</Link>
              <Link href="/contact" className="transition hover:text-ivory">Contact</Link>
              <Link href="/sanctuary" className="transition hover:text-ivory">Sanctuary</Link>
            </nav>
          </footer>
        </div>
      )}

      {/* ---------------- MODAL: GOOGLE DRIVE REEL PREVIEW ---------------- */}
      {activeReel && (
        <div
          className="pointer-events-auto fixed inset-0 z-[70] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="world-reel-title"
          onClick={() => setActiveReelIndex(null)}
        >
          <div
            className="flex w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-white/15 bg-[#0b0b0f] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-hairline px-5 py-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-crimson-text">
                  Reel {activeReel.index} · {activeReel.deliverableType}
                </p>
                <h3 id="world-reel-title" className="mt-1 font-display text-xl font-bold text-white">
                  {activeReel.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveReelIndex(null)}
                aria-label="Close reel preview"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-hairline bg-void text-silver transition hover:border-ivory/50 hover:text-ivory"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="relative aspect-video w-full bg-black">
              {activeReel.driveFileId ? (
                <iframe
                  src={`https://drive.google.com/file/d/${activeReel.driveFileId}/preview`}
                  title={activeReel.title}
                  className="h-full w-full"
                  allow="autoplay; fullscreen"
                  loading="lazy"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center p-6 text-center text-sm text-silver">
                  Preview unavailable inline — open this cut directly in Google Drive below.
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-hairline px-5 py-3.5 text-xs">
              <p className="max-w-xl text-zinc-300">{activeReel.summary}</p>
              <a
                href={activeReel.reelUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-ivory px-4 py-2 font-semibold text-obsidian transition hover:bg-white"
              >
                <span>Open in Drive</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      )}

      {/* ---------------- DRAWER: ALL 8 GOOGLE DRIVE FOLDERS ---------------- */}
      {driveFoldersOpen && (
        <div
          className="pointer-events-auto fixed inset-0 z-[70] flex justify-end bg-black/70 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="All 8 Google Drive folders"
          onClick={() => setDriveFoldersOpen(false)}
        >
          <aside
            className="flex h-full w-full max-w-md flex-col overflow-y-auto border-l border-white/15 bg-[#08080b] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-hairline pb-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-crimson-text">
                  Source Archive
                </p>
                <h3 className="mt-1 font-display text-lg font-bold text-white">
                  Google Drive Collections
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDriveFoldersOpen(false)}
                aria-label="Close Drive folders drawer"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-hairline bg-void text-silver hover:border-ivory/50 hover:text-ivory"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <ul className="mt-4 space-y-2">
              {EXTRA_DRIVE_FOLDERS.map((folder, i) => (
                <li key={folder.url}>
                  <a
                    href={folder.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between rounded-xl border border-hairline bg-void px-4 py-3 text-sm text-zinc-100 transition hover:border-ivory/45 hover:text-ivory"
                  >
                    <span className="flex items-center gap-3">
                      <span className="font-mono text-[11px] text-crimson-text">
                        0{i + 1}
                      </span>
                      <span>{folder.label}</span>
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-silver" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-5 rounded-xl border border-white/10 bg-obsidian p-3 text-[11px] leading-relaxed text-zinc-200">
              Some Drive folders could not be pre-crawled automatically because of Google Drive&apos;s shared API rate limit. All 8 links open directly in Drive.
            </p>
          </aside>
        </div>
      )}

      {/* ---------------- DRAWER: PODCAST INSTAGRAM INSIGHTS ---------------- */}
      {insightsOpen && (
        <div
          className="pointer-events-auto fixed inset-0 z-[70] flex justify-end bg-black/75 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Reported Instagram Insights"
          onClick={() => setInsightsOpen(false)}
        >
          <aside
            className="flex h-full w-full max-w-lg flex-col overflow-y-auto border-l border-white/15 bg-[#08080b] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-hairline pb-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-crimson-text">
                  Reach &amp; Engagements
                </p>
                <h3 className="mt-1 font-display text-lg font-bold text-white">
                  Reported Instagram Insights
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setInsightsOpen(false)}
                aria-label="Close insights drawer"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-hairline bg-void text-silver hover:border-ivory/50 hover:text-ivory"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <p className="mt-4 rounded-xl border border-crimson/35 bg-crimson/10 px-3.5 py-2.5 text-[11px] leading-relaxed text-ivory">
              {PODCAST_DATA.insightsDisclosure}
            </p>

            <div className="mt-5 space-y-5">
              {PODCAST_DATA.insights.map((ins) => (
                <div key={ins.id} className="overflow-hidden rounded-2xl border border-hairline bg-void p-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <h4 className="font-display text-base font-bold text-white">{ins.label}</h4>
                    <span className="font-mono text-[10px] text-zinc-200">{ins.dateWindow}</span>
                  </div>
                  <p className="mt-1 font-display text-2xl font-bold text-ivory">
                    {ins.primaryValue}
                    {ins.delta && (
                      <span className="ml-2 font-mono text-xs text-emerald-400">
                        {ins.delta}
                      </span>
                    )}
                  </p>
                  <div className="mt-3 overflow-hidden rounded-xl border border-white/10 bg-obsidian">
                    <Image
                      src={ins.image}
                      alt={ins.alt}
                      width={ins.imageWidth}
                      height={ins.imageHeight}
                      loading="eager"
                      decoding="sync"
                      className="h-auto w-full object-contain"
                    />
                  </div>
                </div>
              ))}
            </div>
          </aside>
        </div>
      )}

      {/* ---------------- DRAWER: PROJECT INQUIRY FORM ---------------- */}
      {inquiryOpen && (
        <div
          className="pointer-events-auto fixed inset-0 z-[70] flex justify-end bg-black/75 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Start a project brief"
          onClick={closeInquiry}
        >
          <aside
            className="flex h-full w-full max-w-xl flex-col overflow-y-auto border-l border-white/15 bg-[#08080b] p-5 shadow-2xl sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between border-b border-hairline pb-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-crimson-text">
                  Start a Project
                </p>
                <h3 className="mt-1 font-display text-xl font-bold text-white">
                  Project Inquiry Brief
                </h3>
              </div>
              <button
                type="button"
                onClick={closeInquiry}
                aria-label="Close inquiry drawer"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-hairline bg-void text-silver hover:border-ivory/50 hover:text-ivory"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <ContactForm />
          </aside>
        </div>
      )}
    </>
  );
}
