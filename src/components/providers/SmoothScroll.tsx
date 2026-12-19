'use client';

import { useEffect } from 'react';
import Lenis from 'lenis';
import { useSceneStore } from '@/store/useSceneStore';
import { SECTIONS } from '@/data/renderx';

export default function SmoothScroll({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.25,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    const updateScroll = () => {
      const maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1
      );
      const progress = Math.min(Math.max(window.scrollY / maxScroll, 0), 1);
      const sectionIdx = Math.min(
        Math.floor(progress * SECTIONS.length),
        SECTIONS.length - 1
      );

      const store = useSceneStore.getState();
      store.setScrollProgress(progress);
      if (store.activeSection !== sectionIdx) {
        store.setActiveSection(sectionIdx);
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      useSceneStore.getState().setMouse(nx, ny);
    };

    lenis.on('scroll', updateScroll);
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    updateScroll();

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('mousemove', handleMouseMove);
      lenis.destroy();
    };
  }, []);

  return <>{children}</>;
}
