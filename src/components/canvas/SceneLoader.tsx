'use client';

export default function SceneLoader() {
  return (
    <div className="fixed inset-0 z-0 flex flex-col items-center justify-center bg-obsidian text-white">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/brand/renderx-logo.png"
        alt="RenderX Visuals"
        className="h-16 w-auto object-contain mix-blend-screen md:h-20"
      />
      <div className="mt-5 h-0.5 w-44 overflow-hidden rounded-full bg-zinc-800">
        <div className="h-full w-1/2 animate-pulse rounded-full bg-gradient-to-r from-burgundy to-crimson" />
      </div>
      <div className="mt-3 font-mono text-[10px] uppercase tracking-[0.24em] text-zinc-400">
        Loading RenderX Soundstage
      </div>
    </div>
  );
}
