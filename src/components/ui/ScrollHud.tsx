'use client';

import { SECTIONS } from '@/data/renderx';
import { useSceneStore } from '@/store/useSceneStore';

export default function ScrollHud() {
  const scrollProgress = useSceneStore((s) => s.scrollProgress);
  const activeSection = useSceneStore((s) => s.activeSection);
  const visualMode = useSceneStore((s) => s.visualMode);

  const pct = Math.round(scrollProgress * 100);
  const current = SECTIONS[activeSection] ?? SECTIONS[0];

  return (
    <aside className="pointer-events-none fixed bottom-6 left-6 right-6 z-30 hidden items-end justify-between md:flex">
      {/* Left Telemetry */}
      <div className="rounded-xl border border-white/10 bg-obsidian/60 px-3.5 py-2 font-mono text-[11px] text-slate-300 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 animate-pulse rounded-full bg-cyber" />
          <span className="text-white">{current.code} / 0{SECTIONS.length}</span>
          <span className="text-slate-500">|</span>
          <span className="uppercase tracking-wider text-slate-300">{current.label}</span>
        </div>
        <div className="mt-1 text-[10px] text-slate-500">
          SHADER: <span className="uppercase text-cyber">{visualMode}</span> · SCROLL DEPTH: {pct}%
        </div>
      </div>

      {/* Right Vertical Progress Bar */}
      <div className="flex flex-col items-end gap-2">
        <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-slate-400">
          Scroll to Morph 3D
        </span>
        <div className="h-1.5 w-36 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-electric via-cyber to-ember transition-all duration-150"
            style={{ width: `${Math.max(pct, 4)}%` }}
          />
        </div>
      </div>
    </aside>
  );
}
