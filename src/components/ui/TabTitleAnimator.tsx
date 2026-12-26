'use client';

import { useEffect } from 'react';
import { useSceneStore } from '@/store/useSceneStore';
import { usePrefersReducedMotion } from '@/lib/useIsMobile';

const FRAMES = [
  'RenderX Visuals · 🌸 🚶     🎬',
  'RenderX Visuals · 🌸  🚶    🎬',
  'RenderX Visuals · 🌸   🚶   🎬',
  'RenderX Visuals · 🌸    🚶  🎬',
  'RenderX Visuals · 🌸     🚶 🎬',
  'RenderX Visuals · 🌸    🚶  ✨',
  'RenderX Visuals · 🌸   🚶   ✨',
  'RenderX Visuals · 🌸  🚶    ✨',
];

export default function TabTitleAnimator() {
  const hasEntered = useSceneStore((s) => s.hasEntered);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (!hasEntered || reducedMotion || typeof document === 'undefined') return;
    let idx = 0;
    const id = window.setInterval(() => {
      if (document.hidden) return;
      document.title = FRAMES[idx % FRAMES.length];
      idx++;
    }, 1000);
    return () => {
      window.clearInterval(id);
    };
  }, [hasEntered, reducedMotion]);

  return null;
}
