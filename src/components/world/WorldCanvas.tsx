'use client';

import React, { Component, useEffect, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Bloom, DepthOfField, EffectComposer, ToneMapping, Vignette } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import { LayoutGrid, RefreshCw } from 'lucide-react';
import { HERO_CAMERA } from '@/components/world/worldConfig';
import { useWorldStore, type DeviceTier } from '@/store/useWorldStore';

export interface WorldCanvasProps {
  children?: ReactNode;
  className?: string;
}

interface DetectedCapabilities {
  webglSupported: boolean;
  tier: DeviceTier;
  isMobile: boolean;
  reducedMotion: boolean;
}

function detectCapabilities(): DetectedCapabilities {
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const coarsePointer = window.matchMedia?.('(pointer: coarse)').matches ?? false;
  const isMobile = coarsePointer || window.innerWidth < 768;

  // Test WebGL support safely
  let webglSupported = false;
  let rendererHint = '';
  try {
    const testCanvas = document.createElement('canvas');
    const gl =
      testCanvas.getContext('webgl2', { powerPreference: 'high-performance' }) ||
      testCanvas.getContext('webgl');
    if (gl) {
      webglSupported = true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      if (ext) {
        rendererHint = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '').toLowerCase();
      }
      const loseExt = gl.getExtension('WEBGL_lose_context');
      loseExt?.loseContext();
    }
  } catch {
    webglSupported = false;
  }

  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };
  const cores = navigator.hardwareConcurrency ?? 4;
  const memory = nav.deviceMemory ?? 8;
  const saveData = Boolean(nav.connection?.saveData);

  const isWeakGpu =
    /swiftshader|llvmpipe|software|mali-4|adreno\s*3|intel.*hd.*(2|3|4)\d\d\d/.test(rendererHint);

  let tier: DeviceTier = 'high';
  if (reducedMotion || saveData || isWeakGpu || cores <= 2 || memory <= 2) {
    tier = 'low';
  } else if (isMobile || cores <= 4 || memory <= 4) {
    tier = 'medium';
  }

  return { webglSupported, tier, isMobile, reducedMotion };
}

function WorldFallbackCard({ reason, onRetry }: { reason?: string; onRetry?: () => void }) {
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#050505] px-6">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#0d0d10]/90 p-7 text-center shadow-2xl backdrop-blur-xl">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/brand/xr-monogram-light.png"
          alt="RenderX Visuals"
          className="mx-auto h-10 w-auto object-contain"
        />
        <div className="mt-4 font-mono text-[10px] uppercase tracking-[0.24em] text-[#E11D2E]">
          3D Viewport Unavailable
        </div>
        <p className="mt-2.5 text-xs leading-relaxed text-zinc-300">
          {reason ??
            'Your browser or GPU paused WebGL rendering. Explore all verified RenderX Visuals projects, apparel concepts, and reels in the fast 2D archive.'}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          <Link
            href="/portfolio"
            className="inline-flex items-center gap-2 rounded-full bg-[#E11D2E] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#F8E3C7] hover:text-[#050505]"
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            Open Portfolio
          </Link>
          <button
            type="button"
            onClick={() => {
              if (onRetry) onRetry();
              else window.location.reload();
            }}
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2.5 text-xs text-zinc-200 transition hover:bg-white/10 hover:text-white"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry 3D
          </button>
        </div>
      </div>
    </div>
  );
}

interface BoundaryProps {
  children: ReactNode;
  onRetry: () => void;
}

interface BoundaryState {
  hasError: boolean;
}

class WorldErrorBoundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = { hasError: false };

  static getDerivedStateFromError(): BoundaryState {
    return { hasError: true };
  }

  componentDidCatch() {
    // Gracefully fall back without throwing unhandled overlay noise
  }

  render() {
    if (this.state.hasError) {
      return (
        <WorldFallbackCard
          onRetry={() => {
            this.setState({ hasError: false });
            this.props.onRetry();
          }}
        />
      );
    }
    return this.props.children;
  }
}

function PerfTelemetry() {
  const { gl } = useThree();
  const accumRef = useRef(0);
  const framesRef = useRef(0);
  const lastReportRef = useRef(0);

  useFrame((_, rawDelta) => {
    if (rawDelta > 0.25) return;
    accumRef.current += rawDelta;
    framesRef.current += 1;
    const now = performance.now();
    if (now - lastReportRef.current < 300) return;

    const fps = framesRef.current / Math.max(0.001, accumRef.current);
    accumRef.current = 0;
    framesRef.current = 0;
    lastReportRef.current = now;

    const store = useWorldStore.getState();
    const perfMem = (performance as Performance & { memory?: { usedJSHeapSize: number } }).memory;
    const jsHeapMB = perfMem ? +(perfMem.usedJSHeapSize / 1048576).toFixed(1) : null;

    const perfData = {
      fps: +fps.toFixed(1),
      drawCalls: gl.info.render.calls,
      triangles: gl.info.render.triangles,
      geometries: gl.info.memory.geometries,
      textures: gl.info.memory.textures,
      jsHeapMB,
      deviceTier: store.deviceTier,
      activeZone: store.activeZone,
      scrollProgress: +store.scrollProgress.toFixed(3),
      hoverLabel: store.hoverLabel,
      dpr: gl.getPixelRatio(),
    };
    (window as unknown as Record<string, unknown>).__RX_PERF__ = perfData;
    document.documentElement.dataset.rxPerf = JSON.stringify(perfData);
  });

  return null;
}

const FRAME_WINDOW = 45;
const FRAME_DOWNGRADE_MS = 32;

function FrameBudgetWatcher() {
  const accumMsRef = useRef(0);
  const frameCountRef = useRef(0);
  const warmupRef = useRef(25);
  const lastTierRef = useRef<DeviceTier | null>(null);

  useFrame((_, rawDelta) => {
    // Ignore tab-switch spikes
    if (rawDelta > 0.25) return;

    const store = useWorldStore.getState();
    const tier = store.deviceTier;
    if (tier === 'low') return;

    if (lastTierRef.current !== tier) {
      lastTierRef.current = tier;
      accumMsRef.current = 0;
      frameCountRef.current = 0;
      warmupRef.current = 30;
      return;
    }

    if (warmupRef.current > 0) {
      warmupRef.current -= 1;
      return;
    }

    accumMsRef.current += rawDelta * 1000;
    frameCountRef.current += 1;

    if (frameCountRef.current >= FRAME_WINDOW) {
      const avgMs = accumMsRef.current / frameCountRef.current;
      accumMsRef.current = 0;
      frameCountRef.current = 0;

      if (avgMs > FRAME_DOWNGRADE_MS) {
        const nextTier: DeviceTier = tier === 'high' ? 'medium' : 'low';
        store.setDeviceTier(nextTier);
      }
    }
  });

  return null;
}

export function WorldCanvas({ children, className }: WorldCanvasProps) {
  const deviceTier = useWorldStore((s) => s.deviceTier);
  const reducedMotion = useWorldStore((s) => s.reducedMotion);
  const selectedGarment = useWorldStore((s) => s.selectedGarment);
  const selectedProduct = useWorldStore((s) => s.selectedProduct);
  const activeZone = useWorldStore((s) => s.activeZone);
  const setDeviceTier = useWorldStore((s) => s.setDeviceTier);
  const setReducedMotion = useWorldStore((s) => s.setReducedMotion);

  const [mounted, setMounted] = useState(false);
  const [webglSupported, setWebglSupported] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [retryKey, setRetryKey] = useState(0);
  const [canvasEl, setCanvasEl] = useState<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const caps = detectCapabilities();
    setWebglSupported(caps.webglSupported);
    setIsMobile(caps.isMobile);
    setDeviceTier(caps.tier);
    setReducedMotion(caps.reducedMotion);
    setMounted(true);

    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mq) return;
    const onChange = (e: MediaQueryListEvent) => {
      setReducedMotion(e.matches);
      if (e.matches) {
        setDeviceTier('low');
      } else {
        setDeviceTier(detectCapabilities().tier);
      }
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [setDeviceTier, setReducedMotion]);

  useEffect(() => {
    if (!canvasEl) return;
    const onLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onRestored = () => {
      setContextLost(false);
    };

    canvasEl.addEventListener('webglcontextlost', onLost, false);
    canvasEl.addEventListener('webglcontextrestored', onRestored, false);
    return () => {
      canvasEl.removeEventListener('webglcontextlost', onLost, false);
      canvasEl.removeEventListener('webglcontextrestored', onRestored, false);
    };
  }, [canvasEl]);

  const handleRetry = () => {
    setContextLost(false);
    setRetryKey((k) => k + 1);
  };

  if (!mounted) {
    return (
      <div
        className={className ?? 'fixed inset-0 bg-[#050505]'}
        aria-hidden="true"
      />
    );
  }

  if (!webglSupported) {
    return (
      <WorldFallbackCard
        reason="WebGL is unavailable in this browser session. You can still explore every verified RenderX Visuals project in our 2D Portfolio archive."
        onRetry={handleRetry}
      />
    );
  }

  const dpr: [number, number] =
    deviceTier === 'low' ? [1, 1] : isMobile ? [1, 1.15] : [1, 1.25];
  const enableComposer = deviceTier === 'high' && !reducedMotion;
  // Subtle Depth of Field STRICTLY during 3D close-up garment/product inspection (NEVER over UI text!)
  const enableCloseUpDoF =
    enableComposer &&
    ((activeZone === 'apparel' && selectedGarment !== null) ||
      (activeZone === 'product' && selectedProduct !== null));

  return (
    <div className={className ?? 'fixed inset-0 bg-[#050505]'}>
      <WorldErrorBoundary onRetry={handleRetry}>
        <Canvas
          key={retryKey}
          shadows={deviceTier !== 'low'}
          dpr={dpr}
          camera={{
            fov: 44,
            near: 0.1,
            far: 120,
            position: HERO_CAMERA.pos,
          }}
          gl={{
            antialias: true,
            stencil: false,
            depth: true,
            preserveDrawingBuffer: false,
            toneMapping: enableComposer ? THREE.NoToneMapping : THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.24,
            powerPreference: 'high-performance',
          }}
          onCreated={({ gl }) => {
            setCanvasEl(gl.domElement);
          }}
        >
          <color attach="background" args={['#050505']} />
          <fogExp2 attach="fog" args={['#050505', 0.021]} />
          <FrameBudgetWatcher />
          <PerfTelemetry />

          {children}

          {enableComposer && enableCloseUpDoF && (
            <EffectComposer key="composer-dof" multisampling={0}>
              <Bloom mipmapBlur levels={4} luminanceThreshold={1.06} intensity={0.42} />
              <DepthOfField
                focusDistance={0.018}
                focalLength={0.025}
                bokehScale={1.6}
                height={240}
              />
              <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
              <Vignette offset={0.3} darkness={0.32} />
            </EffectComposer>
          )}
          {enableComposer && !enableCloseUpDoF && (
            <EffectComposer key="composer-base" multisampling={0}>
              <Bloom mipmapBlur levels={4} luminanceThreshold={1.06} intensity={0.42} />
              <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
              <Vignette offset={0.3} darkness={0.32} />
            </EffectComposer>
          )}
        </Canvas>
      </WorldErrorBoundary>

      {contextLost && (
        <WorldFallbackCard
          reason="The WebGL graphics context was interrupted. Retry to restore the 3D studio or continue in the 2D Portfolio archive."
          onRetry={handleRetry}
        />
      )}
    </div>
  );
}

export default WorldCanvas;
