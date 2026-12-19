'use client';

import { motion } from 'framer-motion';
import { ArrowDownRight, Play } from 'lucide-react';
import { STUDIO_INFO } from '@/data/renderx';

export default function HeroSection() {
  return (
    <section
      id="hero"
      className="relative flex min-h-screen flex-col justify-center px-6 pt-24 md:px-12"
    >
      <div className="mx-auto w-full max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-3xl"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 backdrop-blur-md">
            <span className="h-2 w-2 rounded-full bg-cyber" />
            <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-slate-200">
              {STUDIO_INFO.fullName} · {STUDIO_INFO.location}
            </span>
          </div>

          <h1 className="mt-6 font-display text-5xl font-bold leading-[1.03] tracking-tight text-white sm:text-7xl lg:text-8xl">
            We Craft{' '}
            <span className="bg-gradient-to-r from-violet-400 via-cyan-300 to-amber-200 bg-clip-text text-transparent">
              3D-Grade
            </span>{' '}
            Visual Worlds.
          </h1>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
            {STUDIO_INFO.subtagline}
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <a
              href="#work"
              className="group inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-electric to-cyber px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-electric/30 transition hover:scale-[1.03]"
            >
              Explore Selected Works
              <ArrowDownRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
            </a>

            <a
              href="#contact"
              className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/5 px-6 py-3.5 text-sm font-medium text-white backdrop-blur-md transition hover:border-cyber/60 hover:bg-white/10"
            >
              <Play className="h-3.5 w-3.5 fill-current text-cyber" />
              Book a Creative Sprint
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
