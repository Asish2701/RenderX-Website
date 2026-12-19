'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Mail, Phone, MapPin, Copy, Check, ArrowUpRight, FolderOpen } from 'lucide-react';
import { PORTFOLIO_DRIVE_URL, SERVICES, STUDIO_INFO } from '@/data/renderx';
import { useSceneStore } from '@/store/useSceneStore';

export default function ZoneDrawer() {
  const studioOpen = useSceneStore((s) => s.studioOpen);
  const contactOpen = useSceneStore((s) => s.contactOpen);
  const selectedServiceIndex = useSceneStore((s) => s.selectedServiceIndex);
  const closeAllOverlays = useSceneStore((s) => s.closeAllOverlays);
  const setContactOpen = useSceneStore((s) => s.setContactOpen);
  const [copied, setCopied] = useState<'email' | 'phone' | null>(null);

  const service =
    selectedServiceIndex !== null ? SERVICES[selectedServiceIndex] ?? null : null;
  const isOpen = studioOpen || contactOpen || !!service;

  const copyValue = (val: string, kind: 'email' | 'phone') => {
    navigator.clipboard?.writeText(val).catch(() => {});
    setCopied(kind);
    setTimeout(() => setCopied(null), 1800);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeAllOverlays}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 14 }}
            transition={{ type: 'spring', stiffness: 280, damping: 25 }}
            onClick={(e) => e.stopPropagation()}
            className="rx-glass relative w-full max-w-xl overflow-hidden rounded-3xl p-7 md:p-8"
          >
            <div
              className="absolute inset-x-0 top-0 h-1"
              style={{
                background: service
                  ? `linear-gradient(90deg, ${service.accent}, #E11D2E)`
                  : studioOpen
                  ? 'linear-gradient(90deg, #E11D2E, #7F1D1D)'
                  : 'linear-gradient(90deg, #E11D2E, #FFFFFF)',
              }}
            />

            <button
              type="button"
              onClick={closeAllOverlays}
              aria-label="Close drawer"
              className="absolute right-5 top-5 rounded-full border border-white/10 bg-white/5 p-2 text-slate-300 transition hover:bg-white/15 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            {studioOpen && (
              <>
                <div className="font-mono text-xs uppercase tracking-[0.22em] text-cyber">
                  02 · Studio DNA
                </div>
                <h3 className="mt-2 font-display text-3xl font-bold text-white">
                  {STUDIO_INFO.fullName}
                </h3>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
                  <MapPin className="h-3.5 w-3.5 text-cyber" />
                  {STUDIO_INFO.location} · Founded {STUDIO_INFO.founded}
                </p>
                <p className="mt-5 text-sm leading-relaxed text-slate-300">
                  {STUDIO_INFO.subtagline}
                </p>
                <div className="mt-5">
                  <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-slate-400">
                    Creative Stack
                  </div>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {STUDIO_INFO.creativeStack.map((tool) => (
                      <span
                        key={tool}
                        className="rounded-full border border-white/10 bg-white/5 px-3 py-1 font-mono text-xs text-slate-200"
                      >
                        {tool}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
                  <a
                    href={PORTFOLIO_DRIVE_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs text-slate-200 transition hover:bg-white/15 hover:text-white"
                  >
                    <FolderOpen className="h-3.5 w-3.5 text-cyber" />
                    Open Drive Vault
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      closeAllOverlays();
                      setContactOpen(true);
                    }}
                    className="inline-flex items-center gap-2 rounded-full bg-crimson px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-white hover:text-obsidian"
                  >
                    Work With Us
                    <ArrowUpRight className="h-4 w-4" />
                  </button>
                </div>
              </>
            )}

            {service && (
              <>
                <div
                  className="font-mono text-xs uppercase tracking-[0.22em]"
                  style={{ color: service.accent }}
                >
                  03 · Capability {service.index}
                </div>
                <h3 className="mt-2 font-display text-3xl font-bold text-white">
                  {service.title}
                </h3>
                <p className="mt-1 text-sm font-medium text-slate-300">
                  {service.tagline}
                </p>
                <p className="mt-5 text-sm leading-relaxed text-slate-300">
                  {service.description}
                </p>
                <div className="mt-5">
                  <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-slate-400">
                    Key Deliverables
                  </div>
                  <div className="mt-2.5 grid grid-cols-2 gap-2">
                    {service.deliverables.map((d) => (
                      <div
                        key={d}
                        className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-slate-100"
                      >
                        {d}
                      </div>
                    ))}
                  </div>
                </div>
                <div className="mt-6 flex justify-end border-t border-white/10 pt-5">
                  <button
                    type="button"
                    onClick={() => {
                      closeAllOverlays();
                      setContactOpen(true);
                    }}
                    className="inline-flex items-center gap-2 rounded-full bg-crimson px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-white hover:text-obsidian"
                  >
                    Book {service.title.split(' ')[0]} Sprint
                    <ArrowUpRight className="h-4 w-4" />
                  </button>
                </div>
              </>
            )}

            {contactOpen && (
              <>
                <div className="font-mono text-xs uppercase tracking-[0.22em] text-cyber">
                  05 · Launchpad
                </div>
                <h3 className="mt-2 font-display text-3xl font-bold text-white">
                  Let&apos;s Build Something Unforgettable
                </h3>
                <p className="mt-2 text-sm text-slate-300">
                  Ready for high-retention reels, 3D drops, or an interactive launch experience? Reach out directly.
                </p>

                <div className="mt-5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                    <div className="flex items-center gap-3 text-sm text-slate-100">
                      <Mail className="h-4 w-4 text-cyber" />
                      <a href={`mailto:${STUDIO_INFO.email}`} className="hover:text-cyber">
                        {STUDIO_INFO.email}
                      </a>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyValue(STUDIO_INFO.email, 'email')}
                      className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 font-mono text-[10px] text-slate-300 transition hover:bg-white/15 hover:text-white"
                    >
                      {copied === 'email' ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-400" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          Copy
                        </>
                      )}
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                    <div className="flex items-center gap-3 text-sm text-slate-100">
                      <Phone className="h-4 w-4 text-cyber" />
                      <a href={`tel:${STUDIO_INFO.phone}`} className="hover:text-cyber">
                        {STUDIO_INFO.phone}
                      </a>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyValue(STUDIO_INFO.phone, 'phone')}
                      className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 font-mono text-[10px] text-slate-300 transition hover:bg-white/15 hover:text-white"
                    >
                      {copied === 'phone' ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-400" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          Copy
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap gap-2">
                  {STUDIO_INFO.socials.map((soc) => (
                    <a
                      key={soc.label}
                      href={soc.href}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-slate-200 transition hover:bg-white/15 hover:text-white"
                    >
                      {soc.label}
                      <ArrowUpRight className="h-3.5 w-3.5 text-cyber" />
                    </a>
                  ))}
                  <a
                    href={PORTFOLIO_DRIVE_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-crimson/50 bg-burgundy/30 px-4 py-2 text-xs font-medium text-white transition hover:bg-crimson"
                  >
                    <FolderOpen className="h-3.5 w-3.5" />
                    Google Drive Reels
                  </a>
                </div>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
