'use client';

import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { supportsWebGL, useIsMobile, usePrefersReducedMotion } from '@/lib/useIsMobile';
import { FallbackCard, WebGLBoundary } from './WebGLBoundary';
import SoundstageExperience from './SoundstageExperience';

// Sample sustained load, ignoring tab switches and the initial shader warm-up.
function AdaptiveResolution({ mobile }: { mobile: boolean }) {
  const sample = useRef({ seconds: 0, frames: 0, fast: 0, cooldown: 2 });
  useFrame(({ gl, setDpr }, dt) => {
    const s = sample.current;
    if (document.hidden || dt > 1) return;
    if (s.cooldown > 0) {
      s.cooldown -= dt;
      return;
    }
    s.seconds += dt;
    s.frames++;
    if (s.seconds < 1.5) return;
    const fps = s.frames / s.seconds;
    s.seconds = s.frames = 0;
    s.fast = fps >= 57 ? s.fast + 1 : 0;
    const current = gl.getPixelRatio();
    const limit = Math.min(window.devicePixelRatio, mobile ? 1.25 : 1.5);
    const next = fps < 46 ? Math.max(0.7, current - 0.15)
      : s.fast >= 4 ? Math.min(limit, current + 0.1) : current;
    if (Math.abs(current - next) > 0.01) {
      setDpr(next);
      s.cooldown = 2;
      s.fast = 0;
    }
  });
  return null;
}

export default function SoundstageScene() {
  const isMobile = useIsMobile();
  const reducedMotion = usePrefersReducedMotion();
  const [webglOk, setWebglOk] = useState(true);
  const [contextLost, setContextLost] = useState(false);

  useEffect(() => {
    setWebglOk(supportsWebGL());
  }, []);

  const handleCreated = useCallback(({ gl }: { gl: THREE.WebGLRenderer }) => {
    const dom = gl.domElement;
    const onLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onRestored = () => {
      setContextLost(false);
    };
    dom.addEventListener('webglcontextlost', onLost, false);
    dom.addEventListener('webglcontextrestored', onRestored, false);
  }, []);

  if (!webglOk || contextLost) {
    return (
      <FallbackCard
        reason={
          contextLost
            ? 'WebGL graphics context was interrupted. Click Retry 3D or explore our Portfolio directly.'
            : undefined
        }
      />
    );
  }

  return (
    <div className="fixed inset-0 z-0 touch-none">
      <WebGLBoundary>
        <Canvas
          shadows={isMobile ? false : 'soft'}
          dpr={isMobile ? [1, 1.25] : [1, 1.5]}
          camera={{ position: [0, 2.31, 25.56], fov: isMobile ? 52 : 48, near: 0.08, far: 1420 }}
          onCreated={handleCreated}
          gl={{
            antialias: !isMobile && reducedMotion,
            powerPreference: isMobile ? 'default' : 'high-performance',
            alpha: false,
            stencil: false,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.08,
            preserveDrawingBuffer: false,
          }}
        >
          <Suspense fallback={null}>
            <AdaptiveResolution mobile={isMobile} />
            <SoundstageExperience isMobile={isMobile} reducedMotion={reducedMotion} />
          </Suspense>
        </Canvas>
      </WebGLBoundary>
    </div>
  );
}
