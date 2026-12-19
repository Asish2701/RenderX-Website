'use client';

import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { PROJECTS } from '@/data/renderx';
import { useSceneStore } from '@/store/useSceneStore';

export default function WorkSection() {
  const activeProjectId = useSceneStore((s) => s.activeProjectId);
  const setActiveProjectId = useSceneStore((s) => s.setActiveProjectId);
  const setSelectedProjectId = useSceneStore((s) => s.setSelectedProjectId);

  return (
    <section
      id="work"
      className="relative flex min-h-screen flex-col justify-center px-6 py-28 md:px-12"
    >
      <div className="mx-auto w-full max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.65 }}
          className="flex flex-col justify-between gap-4 md:flex-row md:items-end"
        >
          <div className="max-w-2xl">
            <span className="font-mono text-xs uppercase tracking-[0.25em] text-cyber">
              04 / Selected Works
            </span>
            <h2 className="mt-3 font-display text-3xl font-bold text-white sm:text-5xl">
              Spatial Showcase
            </h2>
          </div>
          <p className="max-w-sm text-sm text-slate-400">
            Hover any project to shift the 3D helix lighting palette, or click to inspect the
            production breakdown.
          </p>
        </motion.div>

        <div className="mt-12 grid gap-5 md:grid-cols-2">
          {PROJECTS.map((project, idx) => {
            const active = activeProjectId === project.id;
            return (
              <motion.button
                key={project.id}
                type="button"
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.55, delay: idx * 0.08 }}
                onMouseEnter={() => setActiveProjectId(project.id, project.accent)}
                onMouseLeave={() => setActiveProjectId(null)}
                onClick={() => setSelectedProjectId(project.id)}
                className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-white/10 bg-obsidian/70 p-7 text-left backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-white/30"
                style={{
                  boxShadow: active ? `0 0 48px -14px ${project.accent}99` : undefined,
                }}
              >
                <div
                  className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full opacity-25 blur-3xl transition-opacity duration-300 group-hover:opacity-60"
                  style={{ backgroundColor: project.accent }}
                />

                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-slate-400">
                      {project.index} · {project.year}
                    </span>
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white transition group-hover:bg-white group-hover:text-obsidian">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>

                  <h3 className="mt-5 font-display text-2xl font-bold text-white">
                    {project.title}
                  </h3>
                  <p className="mt-1 font-mono text-xs" style={{ color: project.accent }}>
                    {project.category}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-slate-300">
                    {project.summary}
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4">
                  <span className="font-mono text-[11px] text-slate-400">
                    {project.deliverableType}
                  </span>
                  <div className="flex gap-1.5">
                    {project.tools.map((t) => (
                      <span
                        key={t}
                        className="rounded-md bg-white/5 px-2 py-0.5 font-mono text-[10px] text-slate-300"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
