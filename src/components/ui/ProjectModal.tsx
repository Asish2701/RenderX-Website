'use client';

import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, ArrowUpRight, FolderOpen, Layers } from 'lucide-react';
import { PORTFOLIO_DRIVE_URL, PROJECTS } from '@/data/renderx';
import { PORTFOLIO_COPY } from '@/data/copy';
import { useSceneStore } from '@/store/useSceneStore';

export default function ProjectModal() {
  const selectedProjectId = useSceneStore((s) => s.selectedProjectId);
  const setSelectedProjectId = useSceneStore((s) => s.setSelectedProjectId);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const project = PROJECTS.find((p) => p.id === selectedProjectId) ?? null;

  useEffect(() => {
    if (!project) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const raf = requestAnimationFrame(() => {
      closeBtnRef.current?.focus();
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setSelectedProjectId(null);
        return;
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])',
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
  }, [project, setSelectedProjectId]);

  const headingId = project ? `sanctuary-project-title-${project.id}` : 'sanctuary-project-title';

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setSelectedProjectId(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
        >
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={headingId}
            initial={{ opacity: 0, scale: 0.92, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 16 }}
            transition={{ type: 'spring', stiffness: 260, damping: 24 }}
            onClick={(e) => e.stopPropagation()}
            className="rx-glass relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl p-6 md:p-8"
          >
            <div
              className="absolute inset-x-0 top-0 h-1"
              style={{
                background: `linear-gradient(90deg, ${project.accent}, ${project.secondaryAccent})`,
              }}
            />

            <button
              ref={closeBtnRef}
              type="button"
              onClick={() => setSelectedProjectId(null)}
              aria-label={PORTFOLIO_COPY.modal.closeLabel}
              className="absolute right-5 top-5 rounded-full border border-white/15 bg-obsidian/80 p-2 text-zinc-200 transition hover:border-ivory/50 hover:text-white"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="font-mono text-xs uppercase tracking-[0.22em] text-crimson-text">
              Reel {project.index}
              {project.year ? ` · ${project.year}` : ''}
            </div>
            <h3
              id={headingId}
              className="mt-2 pr-10 font-display text-2xl font-bold text-white md:text-3xl"
            >
              {project.title}
            </h3>
            <p className="mt-1 text-sm text-silver">
              {project.category} · <span className="text-white">{project.deliverableType}</span>
            </p>

            {project.driveFileId ? (
              <>
                <div className="mt-5 overflow-hidden rounded-2xl border border-white/15 bg-black shadow-xl">
                  <div className="relative aspect-video w-full">
                    <iframe
                      src={`https://drive.google.com/file/d/${project.driveFileId}/preview`}
                      title={project.title}
                      allow="autoplay; fullscreen"
                      allowFullScreen
                      className="h-full w-full border-0"
                    />
                  </div>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-silver">
                  {PORTFOLIO_COPY.modal.fallbackNote}
                </p>
              </>
            ) : (
              <div
                className="mt-5 flex h-44 flex-col items-center justify-center rounded-2xl border border-white/10 p-6 text-center"
                style={{
                  background: `radial-gradient(circle at 30% 20%, ${project.accent}44, transparent 60%), radial-gradient(circle at 80% 80%, ${project.secondaryAccent}33, transparent 55%), #070812`,
                }}
              >
                <Layers className="h-8 w-8 text-white/80" aria-hidden="true" />
                <span className="mt-2 font-display text-sm font-medium text-white">
                  {project.deliverableType}
                </span>
              </div>
            )}

            <p className="mt-4 text-sm leading-relaxed text-zinc-200">{project.summary}</p>

            <div className="mt-4 flex flex-wrap gap-2">
              {project.tools.map((tool) => (
                <span
                  key={tool}
                  className="rounded-full border border-white/10 bg-white/5 px-3 py-1 font-mono text-xs text-zinc-200"
                >
                  {tool}
                </span>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
              <a
                href={project.driveFolderUrl ?? PORTFOLIO_DRIVE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-zinc-200 transition hover:bg-white/15 hover:text-white"
              >
                <FolderOpen className="h-3.5 w-3.5 text-ivory" aria-hidden="true" />
                {PORTFOLIO_COPY.modal.browseVaultLabel}
              </a>
              <a
                href={project.reelUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-crimson px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-ivory hover:text-obsidian"
              >
                {PORTFOLIO_COPY.modal.openReelLabel}
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
