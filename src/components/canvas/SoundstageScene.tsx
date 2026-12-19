'use client';

import { Suspense, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { detectMobileDevice } from '@/lib/useIsMobile';
import SoundstageExperience from './SoundstageExperience';

export default function SoundstageScene() {
  const isMobile = useMemo(() => detectMobileDevice(), []);

  return (
    <div className="fixed inset-0 z-0 touch-none">
      <Canvas
        shadows={isMobile ? false : 'soft'}
        dpr={isMobile ? [1, 1.25] : [1, 1.75]}
        // Higher near plane (0.5) & tighter far plane (140) dramatically boost mobile depth buffer precision
        camera={{ position: [0, 3.3, 44.5], fov: isMobile ? 62 : 58, near: 0.5, far: 140 }}
        gl={{
          antialias: true,
          powerPreference: isMobile ? 'default' : 'high-performance',
          alpha: false,
          stencil: false,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.12,
          preserveDrawingBuffer: false,
        }}
      >
        <Suspense fallback={null}>
          <SoundstageExperience isMobile={isMobile} />
        </Suspense>
      </Canvas>
    </div>
  );
}
