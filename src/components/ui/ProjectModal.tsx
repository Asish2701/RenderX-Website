'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { X, ArrowUpRight, FolderOpen, Layers } from 'lucide-react';
import { PORTFOLIO_DRIVE_URL, PROJECTS } from '@/data/renderx';
import { useSceneStore } from '@/store/useSceneStore';

export default function ProjectModal() {
  const selectedProjectId = useSceneStore((s) => s.selectedProjectId);
  const setSelectedProjectId = useSceneStore((s) => s.setSelectedProjectId);

  const project = PROJECTS.find((p) => p.id === selectedProjectId) ?? null;

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setSelectedProjectId(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 16 }}
            transition={{ type: 'spring', stiffness: 260, damping: 24 }}
            onClick={(e) => e.stopPropagation()}
            className="rx-glass relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl p-6 md:p-8"
          >
            {/* Accent Top Bar */}
            <div
              className="absolute inset-x-0 top-0 h-1"
              style={{
                background: `linear-gradient(90deg, ${project.accent}, ${project.secondaryAccent})`,
              }}
            />

            <button
              type="button"
              onClick={() => setSelectedProjectId(null)}
              aria-label="Close modal"
              className="absolute right-5 top-5 rounded-full border border-white/10 bg-white/5 p-2 text-slate-300 transition hover:bg-white/15 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="font-mono text-xs uppercase tracking-[0.22em] text-crimson">
              Reel {project.index} · {project.year}
            </div>
            <h3 className="mt-2 font-display text-2xl font-bold text-white md:text-3xl">
              {project.title}
            </h3>
            <p className="mt-1 text-sm text-zinc-400">
              {project.category} · <span className="text-white">{project.deliverableType}</span>
            </p>

            {/* Real Embedded Google Drive Video Player */}
            {project.driveFileId ? (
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
            ) : (
              <div
                className="mt-5 flex h-44 flex-col items-center justify-center rounded-2xl border border-white/10 p-6 text-center"
                style={{
                  background: `radial-gradient(circle at 30% 20%, ${project.accent}44, transparent 60%), radial-gradient(circle at 80% 80%, ${project.secondaryAccent}33, transparent 55%), #070812`,
                }}
              >
                <Layers className="h-8 w-8 text-white/80" />
                <span className="mt-2 font-display text-sm font-medium text-white">
                  {project.deliverableType}
                </span>
              </div>
            )}

            <p className="mt-5 text-sm leading-relaxed text-slate-300">{project.summary}</p>

            <div className="mt-4 flex flex-wrap gap-2">
              {project.tools.map((tool) => (
                <span
                  key={tool}
                  className="rounded-full border border-white/10 bg-white/5 px-3 py-1 font-mono text-xs text-slate-200"
                >
                  {tool}
                </span>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
              <a
                href={project.driveFolderUrl ?? PORTFOLIO_DRIVE_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-slate-200 transition hover:bg-white/15 hover:text-white"
              >
                <FolderOpen className="h-3.5 w-3.5 text-cyber" />
                Browse Full Drive Vault
              </a>
              <a
                href={project.reelUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-crimson px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-white hover:text-obsidian"
              >
                Open Reel in Drive
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
