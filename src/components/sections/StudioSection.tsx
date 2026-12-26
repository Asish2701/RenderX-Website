'use client';

import { motion } from 'framer-motion';
import { STUDIO_INFO } from '@/data/renderx';

export default function StudioSection() {
  return (
    <section
      id="studio"
      className="relative flex min-h-screen items-center px-6 py-28 md:px-12"
    >
      <div className="mx-auto grid w-full max-w-7xl gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5" />

        <motion.div
          initial={{ opacity: 0, y: 36 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.75 }}
          className="rounded-3xl border border-white/10 bg-obsidian/65 p-8 backdrop-blur-xl md:p-11 lg:col-span-7"
        >
          <span className="font-mono text-xs uppercase tracking-[0.25em] text-cyber">
            02 / Studio DNA
          </span>
          <h2 className="mt-3 font-display text-3xl font-bold leading-tight text-white sm:text-5xl">
            Built for brands that refuse to blend into the feed.
          </h2>
          <p className="mt-5 text-base leading-relaxed text-slate-300">
            Launched in {STUDIO_INFO.founded} in {STUDIO_INFO.location}, {STUDIO_INFO.fullName}{' '}
            fuses motion craft, editorial branding, and interactive web engineering. As you scroll,
            notice how the RenderX Core deconstructs into 28 kinetic shards — mirroring how we break
            complex brand stories into crisp, frame-perfect visual moments.
          </p>

          <div className="mt-8 border-t border-white/10 pt-6">
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-slate-400">
              Production &amp; Interactive Pipeline
            </span>
            <div className="mt-3.5 flex flex-wrap gap-2">
              {STUDIO_INFO.creativeStack.verifiedProductionTools.map((tool) => (
                <span
                  key={tool}
                  className="rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 font-mono text-xs text-slate-200"
                >
                  {tool}
                </span>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
