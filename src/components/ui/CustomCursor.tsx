'use client';

import { useEffect, useState } from 'react';

export default function CustomCursor() {
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [hovering, setHovering] = useState(false);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      setPos({ x: e.clientX, y: e.clientY });
      const target = e.target as HTMLElement | null;
      const interactive = Boolean(target?.closest('a, button, input, textarea'));
      setHovering(interactive);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  return (
    <div
      className="pointer-events-none fixed left-0 top-0 z-50 hidden -translate-x-1/2 -translate-y-1/2 rounded-full border transition-transform duration-150 ease-out md:block"
      style={{
        transform: `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%) scale(${
          hovering ? 1.75 : 1
        })`,
        width: 28,
        height: 28,
        borderColor: hovering ? 'rgba(6, 182, 212, 0.9)' : 'rgba(255, 255, 255, 0.35)',
        backgroundColor: hovering ? 'rgba(124, 58, 237, 0.18)' : 'transparent',
      }}
    />
  );
}
