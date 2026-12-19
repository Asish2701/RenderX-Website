'use client';

import { motion } from 'framer-motion';
import { SERVICES } from '@/data/renderx';
import { useSceneStore } from '@/store/useSceneStore';

export default function ServicesSection() {
  const hoveredService = useSceneStore((s) => s.hoveredService);
  const setHoveredService = useSceneStore((s) => s.setHoveredService);

  return (
    <section
      id="services"
      className="relative flex min-h-screen flex-col justify-center px-6 py-28 md:px-12"
    >
      <div className="mx-auto w-full max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.65 }}
          className="max-w-2xl"
        >
          <span className="font-mono text-xs uppercase tracking-[0.25em] text-cyber">
            03 / Capabilities
          </span>
          <h2 className="mt-3 font-display text-3xl font-bold text-white sm:text-5xl">
            Hover any discipline to energize its 3D sculpture.
          </h2>
        </motion.div>

        <div className="mt-12 grid gap-5 md:grid-cols-2">
          {SERVICES.map((service, idx) => {
            const isActive = hoveredService === idx;
            return (
              <motion.article
                key={service.id}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.55, delay: idx * 0.08 }}
                onMouseEnter={() => setHoveredService(idx)}
                onMouseLeave={() => setHoveredService(null)}
                className="group relative overflow-hidden rounded-3xl border border-white/10 bg-obsidian/65 p-7 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-white/25"
                style={{
                  boxShadow: isActive ? `0 0 40px -12px ${service.accent}88` : undefined,
                }}
              >
                <div className="flex items-center justify-between">
                  <span
                    className="font-mono text-xs font-semibold tracking-[0.2em]"
                    style={{ color: service.accent }}
                  >
                    /{service.index}
                  </span>
                  <span
                    className="h-2.5 w-2.5 rounded-full transition-transform duration-300 group-hover:scale-150"
                    style={{ backgroundColor: service.accent }}
                  />
                </div>

                <h3 className="mt-4 font-display text-2xl font-bold text-white">
                  {service.title}
                </h3>
                <p className="mt-1 text-xs font-medium uppercase tracking-wider text-slate-400">
                  {service.tagline}
                </p>
                <p className="mt-4 text-sm leading-relaxed text-slate-300">
                  {service.description}
                </p>

                <div className="mt-5 flex flex-wrap gap-2">
                  {service.deliverables.map((item) => (
                    <span
                      key={item}
                      className="rounded-full border border-white/10 bg-white/5 px-3 py-1 font-mono text-[11px] text-slate-300"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
