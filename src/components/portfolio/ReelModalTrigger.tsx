'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, FolderOpen, Play, X } from 'lucide-react';
import { PORTFOLIO_DRIVE_URL, type ProjectItem } from '@/data/renderx';
import { PORTFOLIO_COPY } from '@/data/copy';

export default function ReelModalTrigger({
  project,
}: {
  project: ProjectItem;
}) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const headingId = `reel-modal-title-${project.id}`;

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    const triggerEl = triggerRef.current;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setOpen(false);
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
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      triggerEl?.focus();
    };
  }, [open]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        className="group flex h-full w-full flex-col rounded-3xl border border-hairline bg-void p-6 text-left transition hover:-translate-y-0.5 hover:border-ivory/40"
      >
        <div className="flex w-full items-start justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ivory">
              Reel {project.index} · {project.category}
            </p>
            <h3 className="mt-2 font-display text-xl font-bold text-white transition group-hover:text-ivory sm:text-2xl">
              {project.title}
            </h3>
          </div>
          <span
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/15 bg-crimson text-white transition group-hover:scale-105 group-hover:bg-ivory group-hover:text-obsidian"
            aria-hidden="true"
          >
            <Play className="h-4 w-4 fill-current" />
          </span>
        </div>

        <p className="mt-3 text-xs font-medium text-silver">
          {project.deliverableType}
        </p>
        <p className="mt-3 flex-1 text-sm leading-relaxed text-zinc-300">
          {project.summary}
        </p>

        <div className="mt-5 flex w-full flex-wrap items-center justify-between gap-3 border-t border-hairline pt-4">
          <div className="flex flex-wrap gap-1.5">
            {project.tools.map((tool) => (
              <span
                key={tool}
                className="rounded-full border border-hairline bg-obsidian px-2.5 py-1 font-mono text-[10px] text-zinc-300"
              >
                {tool}
              </span>
            ))}
          </div>
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-crimson-text transition group-hover:text-ivory">
            {PORTFOLIO_COPY.sections.reels.playLabel}
          </span>
        </div>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
          onClick={() => setOpen(false)}
        >
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={headingId}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-hairline bg-void p-6 shadow-2xl md:p-8"
          >
            <button
              ref={closeBtnRef}
              type="button"
              onClick={() => setOpen(false)}
              aria-label={PORTFOLIO_COPY.modal.closeLabel}
              className="absolute right-5 top-5 rounded-full border border-hairline bg-obsidian p-2 text-zinc-300 transition hover:border-ivory/50 hover:text-white"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            <p className="font-mono text-xs uppercase tracking-[0.18em] text-crimson-text">
              Reel {project.index}
              {project.year ? ` · ${project.year}` : ''}
            </p>
            <h3
              id={headingId}
              className="mt-2 pr-10 font-display text-2xl font-bold text-white md:text-3xl"
            >
              {project.title}
            </h3>
            <p className="mt-1 text-sm text-silver">
              {project.category} · <span className="text-zinc-200">{project.deliverableType}</span>
            </p>

            {project.driveFileId && (
              <div className="mt-5 overflow-hidden rounded-2xl border border-hairline bg-black">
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
            )}

            <p className="mt-3 text-xs leading-relaxed text-silver">
              {PORTFOLIO_COPY.modal.fallbackNote}
            </p>

            <p className="mt-4 text-sm leading-relaxed text-zinc-200">
              {project.summary}
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-5">
              <a
                href={project.driveFolderUrl ?? PORTFOLIO_DRIVE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-hairline bg-obsidian px-4 py-2 text-xs font-medium text-zinc-200 transition hover:border-ivory/50 hover:text-white"
              >
                <FolderOpen className="h-3.5 w-3.5 text-ivory" aria-hidden="true" />
                <span>{PORTFOLIO_COPY.modal.browseVaultLabel}</span>
              </a>
              <a
                href={project.reelUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-crimson px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-ivory hover:text-obsidian"
              >
                <span>{PORTFOLIO_COPY.modal.openReelLabel}</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
