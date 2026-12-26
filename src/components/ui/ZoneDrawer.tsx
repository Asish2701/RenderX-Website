'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Mail, Phone, Copy, Check, ArrowUpRight, FolderOpen } from 'lucide-react';
import { PORTFOLIO_DRIVE_URL, SERVICES, STUDIO_INFO } from '@/data/renderx';
import { useSceneStore } from '@/store/useSceneStore';

export default function ZoneDrawer() {
  const studioOpen = useSceneStore((s) => s.studioOpen);
  const contactOpen = useSceneStore((s) => s.contactOpen);
  const selectedServiceIndex = useSceneStore((s) => s.selectedServiceIndex);
  const closeAllOverlays = useSceneStore((s) => s.closeAllOverlays);
  const setContactOpen = useSceneStore((s) => s.setContactOpen);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const service =
    selectedServiceIndex !== null ? SERVICES[selectedServiceIndex] ?? null : null;
  const isOpen = studioOpen || contactOpen || Boolean(service);
  const headingId = studioOpen
    ? 'zone-drawer-studio-title'
    : service
    ? 'zone-drawer-service-title'
    : 'zone-drawer-contact-title';

  useEffect(() => {
    if (!isOpen) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const raf = requestAnimationFrame(() => {
      closeBtnRef.current?.focus();
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeAllOverlays();
        return;
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onKeyDown);
      previousFocusRef.current?.focus?.();
    };
  }, [isOpen, closeAllOverlays]);

  const copyValue = (val: string, key: string) => {
    navigator.clipboard?.writeText(val).catch(() => {});
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 1800);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeAllOverlays}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
        >
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={headingId}
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 14 }}
            transition={{ type: 'spring', stiffness: 280, damping: 25 }}
            onClick={(e) => e.stopPropagation()}
            className="rx-glass relative max-h-[90dvh] w-full max-w-xl overflow-y-auto rounded-3xl p-7 md:p-8"
          >
            <div
              className="absolute inset-x-0 top-0 h-1"
              style={{
                background: service
                  ? `linear-gradient(90deg, ${service.accent}, #E11D2E)`
                  : 'linear-gradient(90deg, #E11D2E, #F8E3C7)',
              }}
            />

            <button
              ref={closeBtnRef}
              type="button"
              onClick={closeAllOverlays}
              aria-label="Close dialog"
              className="absolute right-5 top-5 rounded-full border border-white/15 bg-obsidian/80 p-2 text-zinc-200 transition hover:border-ivory/50 hover:text-white"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            {studioOpen && (
              <>
                <div className="font-mono text-xs uppercase tracking-[0.22em] text-ivory">
                  03 · Studio DNA
                </div>
                <h3
                  id="zone-drawer-studio-title"
                  className="mt-2 font-display text-3xl font-bold text-white"
                >
                  {STUDIO_INFO.fullName}
                </h3>
                <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.16em] text-crimson-text">
                  {STUDIO_INFO.tagline}
                </p>
                <p className="mt-4 text-sm leading-relaxed text-zinc-200">
                  {STUDIO_INFO.description}
                </p>

                <div className="mt-5 space-y-4">
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-ivory">
                      Verified Production Tools
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {STUDIO_INFO.creativeStack.verifiedProductionTools.map((tool) => (
                        <span
                          key={tool}
                          className="rounded-full border border-ivory/35 bg-ivory/10 px-3 py-1 font-mono text-xs text-ivory"
                        >
                          {tool}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-silver">
                      Extended Digital Pipeline
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {STUDIO_INFO.creativeStack.extendedDigitalPipeline.map((tool) => (
                        <span
                          key={tool}
                          className="rounded-full border border-white/10 bg-white/5 px-3 py-1 font-mono text-xs text-zinc-200"
                        >
                          {tool}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
                  <a
                    href={PORTFOLIO_DRIVE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs text-zinc-200 transition hover:bg-white/15 hover:text-white"
                  >
                    <FolderOpen className="h-3.5 w-3.5 text-ivory" aria-hidden="true" />
                    Open Drive Vault
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      closeAllOverlays();
                      setContactOpen(true);
                    }}
                    className="inline-flex items-center gap-2 rounded-full bg-crimson px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-ivory hover:text-obsidian"
                  >
                    Work With Us
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </>
            )}

            {service && (
              <>
                <div className="font-mono text-xs uppercase tracking-[0.22em] text-crimson-text">
                  05 · Capability {service.index}
                </div>
                <h3
                  id="zone-drawer-service-title"
                  className="mt-2 font-display text-3xl font-bold text-white"
                >
                  {service.title}
                </h3>
                <p className="mt-1 text-sm font-medium text-ivory">
                  {service.tagline}
                </p>
                <p className="mt-5 text-sm leading-relaxed text-zinc-200">
                  {service.description}
                </p>
                <div className="mt-5">
                  <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-silver">
                    Key Deliverables
                  </div>
                  <div className="mt-2.5 grid grid-cols-2 gap-2">
                    {service.deliverables.map((d) => (
                      <div
                        key={d}
                        className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-zinc-100"
                      >
                        {d}
                      </div>
                    ))}
                  </div>
                </div>
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
                  <Link
                    href="/services"
                    className="text-xs font-medium text-ivory underline underline-offset-4 transition hover:text-white"
                  >
                    View All Services
                  </Link>
                  <Link
                    href={`/contact?service=${service.slug}`}
                    className="inline-flex items-center gap-2 rounded-full bg-crimson px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-ivory hover:text-obsidian"
                  >
                    Inquire About {service.shortName}
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </>
            )}

            {contactOpen && (
              <>
                <div className="font-mono text-xs uppercase tracking-[0.22em] text-crimson-text">
                  06 · Launchpad
                </div>
                <h3
                  id="zone-drawer-contact-title"
                  className="mt-2 font-display text-3xl font-bold text-white"
                >
                  {STUDIO_INFO.closingCta}
                </h3>
                <p className="mt-2 text-sm text-zinc-200">
                  Ready for podcasts, brand visuals, high-retention edits, or an interactive launch? Reach out directly.
                </p>

                <div className="mt-5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2 rounded-2xl border border-white/10 bg-obsidian/70 px-4 py-3">
                    <div className="flex min-w-0 items-center gap-3 text-sm text-zinc-100">
                      <Mail className="h-4 w-4 shrink-0 text-crimson-text" aria-hidden="true" />
                      <a
                        href={`mailto:${STUDIO_INFO.email}`}
                        className="truncate hover:text-ivory"
                      >
                        {STUDIO_INFO.email}
                      </a>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyValue(STUDIO_INFO.email, 'email')}
                      aria-label={`Copy email address ${STUDIO_INFO.email}`}
                      className="inline-flex shrink-0 items-center gap-1 rounded-full border border-white/15 bg-white/5 px-2.5 py-1 font-mono text-[10px] text-zinc-200 transition hover:bg-white/15 hover:text-white"
                    >
                      {copiedKey === 'email' ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-400" aria-hidden="true" />
                          <span aria-live="polite">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" aria-hidden="true" />
                          Copy
                        </>
                      )}
                    </button>
                  </div>

                  {STUDIO_INFO.phoneLinks.map((phone) => (
                    <div
                      key={phone.tel}
                      className="flex items-center justify-between gap-2 rounded-2xl border border-white/10 bg-obsidian/70 px-4 py-3"
                    >
                      <div className="flex items-center gap-3 text-sm text-zinc-100">
                        <Phone className="h-4 w-4 shrink-0 text-crimson-text" aria-hidden="true" />
                        <a href={`tel:${phone.tel}`} className="tabular-nums hover:text-ivory">
                          {phone.display}
                        </a>
                      </div>
                      <button
                        type="button"
                        onClick={() => copyValue(phone.display, phone.tel)}
                        aria-label={`Copy phone number ${phone.display}`}
                        className="inline-flex shrink-0 items-center gap-1 rounded-full border border-white/15 bg-white/5 px-2.5 py-1 font-mono text-[10px] text-zinc-200 transition hover:bg-white/15 hover:text-white"
                      >
                        {copiedKey === phone.tel ? (
                          <>
                            <Check className="h-3 w-3 text-emerald-400" aria-hidden="true" />
                            <span aria-live="polite">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" aria-hidden="true" />
                            Copy
                          </>
                        )}
                      </button>
                    </div>
                  ))}
                </div>

                <div className="mt-5 flex flex-wrap gap-2">
                  {STUDIO_INFO.socials.map((soc) => (
                    <a
                      key={soc.label}
                      href={soc.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-zinc-200 transition hover:bg-white/15 hover:text-white"
                    >
                      {soc.label}
                      <ArrowUpRight className="h-3.5 w-3.5 text-ivory" aria-hidden="true" />
                    </a>
                  ))}
                  <a
                    href={PORTFOLIO_DRIVE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-crimson/50 bg-crimson/20 px-4 py-2 text-xs font-medium text-white transition hover:bg-crimson"
                  >
                    <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    Drive Vault
                  </a>
                  <Link
                    href="/contact"
                    className="inline-flex items-center gap-1.5 rounded-full bg-ivory px-4 py-2 text-xs font-semibold text-obsidian transition hover:bg-white"
                  >
                    Project Brief Form
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
