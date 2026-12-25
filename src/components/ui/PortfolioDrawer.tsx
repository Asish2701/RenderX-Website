'use client';

import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  FolderOpen,
  Gamepad2,
  Mail,
  Phone,
  Play,
} from 'lucide-react';
import {
  DRIVE_VAULT_CATEGORIES,
  PORTFOLIO_DRIVE_URL,
  PROJECTS,
  SERVICES,
  STUDIO_INFO,
} from '@/data/renderx';
import { useSceneStore } from '@/store/useSceneStore';

export default function PortfolioDrawer() {
  const viewMode = useSceneStore((s) => s.viewMode);
  const setViewMode = useSceneStore((s) => s.setViewMode);
  const setSelectedProjectId = useSceneStore((s) => s.setSelectedProjectId);

  return (
    <AnimatePresence>
      {viewMode === 'portfolio' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          transition={{ duration: 0.28 }}
          className="fixed inset-0 z-30 overflow-y-auto bg-[#060608]/96 pt-28 pb-20 backdrop-blur-2xl"
        >
          <div className="mx-auto max-w-6xl space-y-14 px-5 md:px-8">
            {/* Header Banner */}
            <div className="flex flex-col items-start justify-between gap-5 border-b border-white/10 pb-8 md:flex-row md:items-end">
              <div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/brand/renderx-logo.png"
                  alt="RenderX Visuals"
                  className="h-12 w-auto object-contain mix-blend-screen md:h-14"
                />
                <div className="mt-2 font-mono text-xs uppercase tracking-[0.22em] text-crimson-text">
                  Quick Sanctuary Reel Overview
                </div>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-400 md:text-base">
                  {STUDIO_INFO.subtagline}
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <Link
                  href="/portfolio"
                  className="inline-flex items-center gap-2 rounded-full border border-ivory/40 bg-ivory/10 px-5 py-2.5 text-xs font-semibold text-ivory transition hover:bg-ivory hover:text-obsidian"
                >
                  Full Archive Page
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <a
                  href={PORTFOLIO_DRIVE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-void px-5 py-2.5 text-xs font-semibold text-white transition hover:border-crimson/60 hover:bg-crimson/20"
                >
                  <FolderOpen className="h-4 w-4 text-crimson-text" aria-hidden="true" />
                  Open Full Drive
                </a>
                <button
                  type="button"
                  onClick={() => setViewMode('play')}
                  className="inline-flex items-center gap-2 rounded-full bg-crimson px-5 py-2.5 text-xs font-semibold text-white shadow-lg shadow-burgundy/50 transition hover:bg-ivory hover:text-obsidian"
                >
                  <Gamepad2 className="h-4 w-4" aria-hidden="true" />
                  Back to 3D Sanctuary
                </button>
              </div>
            </div>

            {/* Featured Reels (real embedded Drive video players!) */}
            <section>
              <div className="font-mono text-xs uppercase tracking-[0.22em] text-ivory">
                01 · Featured Reels
              </div>
              <h2 className="mt-2 font-display text-2xl font-bold text-white md:text-3xl">
                Watch Showcase Cuts
              </h2>
              <div className="mt-6 grid gap-5 md:grid-cols-2">
                {PROJECTS.map((project) => (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => setSelectedProjectId(project.id)}
                    className="group relative overflow-hidden rounded-3xl border border-white/10 bg-void/80 p-6 text-left transition hover:-translate-y-1 hover:border-white/25"
                  >
                    <div
                      className="absolute inset-x-0 top-0 h-1"
                      style={{
                        background: `linear-gradient(90deg, ${project.accent}, ${project.secondaryAccent})`,
                      }}
                    />
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="font-mono text-[11px] text-slate-400">
                          {project.index} · {project.category}
                        </div>
                        <h3 className="mt-1.5 font-display text-xl font-bold text-white">
                          {project.title}
                        </h3>
                      </div>
                      <span
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 transition group-hover:scale-110"
                        style={{ backgroundColor: project.accent }}
                      >
                        <Play
                          className={`h-4 w-4 fill-current ${
                            project.accent === '#FFFFFF' ? 'text-obsidian' : 'text-white'
                          }`}
                        />
                      </span>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-slate-300">
                      {project.summary}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {project.tools.map((tool) => (
                        <span
                          key={tool}
                          className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 font-mono text-[10px] text-slate-200"
                        >
                          {tool}
                        </span>
                      ))}
                    </div>
                  </button>
                ))}
              </div>
            </section>

            {/* Complete Google Drive Vault Categories */}
            <section>
              <div className="font-mono text-xs uppercase tracking-[0.22em] text-ivory">
                02 · Google Drive Vault
              </div>
              <h2 className="mt-2 font-display text-2xl font-bold text-white md:text-3xl">
                Browse All Reel Collections
              </h2>
              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {DRIVE_VAULT_CATEGORIES.map((cat) => (
                  <a
                    key={cat.title}
                    href={cat.folderUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group rounded-2xl border border-white/10 bg-void p-5 transition hover:-translate-y-0.5 hover:border-white/25 hover:bg-white/[0.06]"
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className="font-mono text-[11px] font-semibold"
                        style={{ color: cat.accent }}
                      >
                        {cat.countLabel}
                      </span>
                      <ArrowUpRight className="h-4 w-4 text-slate-400 transition group-hover:text-white" />
                    </div>
                    <h3 className="mt-2 font-display text-lg font-bold text-white">
                      {cat.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-slate-400">
                      {cat.highlights.join(' · ')}
                    </p>
                    {cat.note && (
                      <p className="mt-2.5 border-t border-white/10 pt-2 text-[11px] leading-relaxed text-zinc-400">
                        {cat.note}
                      </p>
                    )}
                  </a>
                ))}
              </div>
            </section>

            {/* Capabilities */}
            <section>
              <div className="font-mono text-xs uppercase tracking-[0.22em] text-ivory">
                03 · Capabilities
              </div>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {SERVICES.map((svc) => (
                  <div
                    key={svc.id}
                    className="rounded-2xl border border-white/10 bg-void/70 p-6"
                  >
                    <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-crimson-text">
                      {svc.index} · {svc.title}
                    </div>
                    <p className="mt-2 text-sm text-slate-300">{svc.description}</p>
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {svc.deliverables.map((d) => (
                        <span
                          key={d}
                          className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 font-mono text-[10px] text-slate-200"
                        >
                          {d}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Contact Strip */}
            <section className="rounded-3xl border border-zinc-800 bg-gradient-to-br from-burgundy/35 via-void to-obsidian p-7 md:p-9">
              <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
                <div>
                  <div className="font-mono text-xs uppercase tracking-[0.22em] text-ivory">
                    04 · Contact
                  </div>
                  <h2 className="mt-2 font-display text-2xl font-bold text-white md:text-3xl">
                    {STUDIO_INFO.closingCta}
                  </h2>
                  <div className="mt-3 flex flex-wrap gap-4 text-sm text-zinc-200">
                    <a
                      href={`mailto:${STUDIO_INFO.email}`}
                      className="inline-flex items-center gap-2 hover:text-ivory"
                    >
                      <Mail className="h-4 w-4 text-crimson-text" aria-hidden="true" />
                      {STUDIO_INFO.email}
                    </a>
                    {STUDIO_INFO.phoneLinks.map((phone) => (
                      <a
                        key={phone.tel}
                        href={`tel:${phone.tel}`}
                        className="inline-flex items-center gap-2 tabular-nums hover:text-ivory"
                      >
                        <Phone className="h-4 w-4 text-crimson-text" aria-hidden="true" />
                        {phone.display}
                      </a>
                    ))}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {STUDIO_INFO.socials.map((s) => (
                    <a
                      key={s.label}
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-obsidian transition hover:bg-ivory hover:text-obsidian"
                    >
                      {s.label}
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  ))}
                </div>
              </div>
            </section>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
