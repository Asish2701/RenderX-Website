'use client';

import React, { Component, type ReactNode } from 'react';
import { LayoutGrid, RefreshCw } from 'lucide-react';
import { useSceneStore } from '@/store/useSceneStore';

function FallbackCard({ reason }: { reason?: string }) {
  const setViewMode = useSceneStore((s) => s.setViewMode);
  const setHasEntered = useSceneStore((s) => s.setHasEntered);

  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center bg-obsidian px-6">
      <div className="rx-glass max-w-md rounded-3xl p-7 text-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/brand/renderx-logo.png"
          alt="RenderX Visuals"
          className="mx-auto h-11 w-auto object-contain mix-blend-screen"
        />
        <div className="mt-3 font-mono text-[10px] uppercase tracking-[0.22em] text-crimson">
          3D Viewport Unavailable
        </div>
        <p className="mt-2.5 text-xs leading-relaxed text-zinc-300">
          {reason ??
            'Your browser or GPU paused WebGL rendering. You can still browse all real RenderX Visuals reels and capabilities in Portfolio mode.'}
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setHasEntered(true);
              setViewMode('portfolio');
            }}
            className="inline-flex items-center gap-2 rounded-full bg-crimson px-5 py-2.5 text-[11px] font-semibold text-white transition hover:bg-white hover:text-obsidian"
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            Open Portfolio
          </button>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-4 py-2.5 text-[11px] text-zinc-200 transition hover:bg-white/10 hover:text-white"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry 3D
          </button>
        </div>
      </div>
    </div>
  );
}

interface State {
  hasError: boolean;
}

export class WebGLBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch() {
    // Gracefully fall back without spamming unhandled overlays
  }

  render() {
    if (this.state.hasError) {
      return <FallbackCard />;
    }
    return this.props.children;
  }
}

export { FallbackCard };
