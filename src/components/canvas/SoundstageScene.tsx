'use client';

import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import SoundstageExperience from './SoundstageExperience';

export default function SoundstageScene() {
  return (
    <div className="fixed inset-0 z-0">
      <Canvas
        shadows="soft"
        dpr={[1, 1.75]}
        camera={{ position: [0, 3.3, 44.5], fov: 58, near: 0.1, far: 180 }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          alpha: false,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.14,
        }}
      >
        <Suspense fallback={null}>
          <SoundstageExperience />
        </Suspense>
      </Canvas>
    </div>
  );
}
