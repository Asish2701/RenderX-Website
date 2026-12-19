'use client';

import { useState, FormEvent } from 'react';
import { motion } from 'framer-motion';
import { Mail, MapPin, Send, CheckCircle2 } from 'lucide-react';
import { STUDIO_INFO } from '@/data/renderx';

export default function ContactSection() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [brief, setBrief] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent(`RenderX Project Inquiry from ${name || 'New Client'}`);
    const body = encodeURIComponent(
      `Name: ${name}\nEmail: ${email}\n\nProject Brief:\n${brief}`
    );
    window.location.href = `mailto:${STUDIO_INFO.email}?subject=${subject}&body=${body}`;
    setSent(true);
  };

  return (
    <section
      id="contact"
      className="relative flex min-h-screen flex-col justify-center px-6 py-28 md:px-12"
    >
      <div className="mx-auto grid w-full max-w-7xl gap-8 lg:grid-cols-12">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.65 }}
          className="flex flex-col justify-center lg:col-span-5"
        >
          <span className="font-mono text-xs uppercase tracking-[0.25em] text-cyber">
            05 / Launchpad
          </span>
          <h2 className="mt-3 font-display text-4xl font-bold leading-tight text-white sm:text-5xl">
            Let&apos;s build something unforgettable.
          </h2>
          <p className="mt-4 text-base text-slate-300">
            Have a launch reel, rebrand, social campaign, or 3D web experience in mind? Send over a
            quick brief and we&apos;ll reply with a clear production roadmap.
          </p>

          <div className="mt-8 space-y-3 text-sm text-slate-300">
            <a
              href={`mailto:${STUDIO_INFO.email}`}
              className="flex items-center gap-3 transition hover:text-cyber"
            >
              <Mail className="h-4 w-4 text-cyber" />
              {STUDIO_INFO.email}
            </a>
            <div className="flex items-center gap-3">
              <MapPin className="h-4 w-4 text-electric" />
              {STUDIO_INFO.location}
            </div>
          </div>

          <div className="mt-7 flex flex-wrap gap-3">
            {STUDIO_INFO.socials.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noreferrer"
                className="rounded-full border border-white/15 bg-white/5 px-4 py-1.5 font-mono text-xs text-slate-200 transition hover:border-cyber hover:text-white"
              >
                {s.label}
              </a>
            ))}
          </div>
        </motion.div>

        <motion.form
          onSubmit={handleSubmit}
          initial={{ opacity: 0, y: 32 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7 }}
          className="rounded-3xl border border-white/15 bg-obsidian/75 p-7 backdrop-blur-xl md:p-9 lg:col-span-7"
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-slate-400">
                Your Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Aarav Mehta"
                className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition focus:border-cyber"
              />
            </div>
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-slate-400">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@brand.com"
                className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition focus:border-cyber"
              />
            </div>
          </div>

          <div className="mt-5">
            <label className="block font-mono text-[11px] uppercase tracking-wider text-slate-400">
              Project Brief
            </label>
            <textarea
              rows={4}
              required
              value={brief}
              onChange={(e) => setBrief(e.target.value)}
              placeholder="Tell us about your brand, timeline, and visual goals..."
              className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition focus:border-cyber"
            />
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-electric to-cyber px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-electric/30 transition hover:scale-[1.02]"
            >
              Launch Inquiry
              <Send className="h-4 w-4" />
            </button>

            {sent && (
              <span className="inline-flex items-center gap-2 text-xs text-emerald-400">
                <CheckCircle2 className="h-4 w-4" />
                Mail client opened with your brief!
              </span>
            )}
          </div>
        </motion.form>
      </div>

      <footer className="mx-auto mt-20 flex w-full max-w-7xl flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-500 sm:flex-row">
        <span>© {new Date().getFullYear()} {STUDIO_INFO.fullName}. All rights reserved.</span>
        <span className="font-mono">Built with Next.js · React Three Fiber · GLSL</span>
      </footer>
    </section>
  );
}
