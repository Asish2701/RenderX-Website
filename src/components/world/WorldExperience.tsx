'use client';

import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useThree } from '@react-three/fiber';
import WorldCanvas from './WorldCanvas';
import StudioStage from './StudioStage';
import WorldCameraRig from './WorldCameraRig';
import XRMonogram from './XRMonogram';
import ApparelZone from './zones/ApparelZone';
import LogoLoader from './LogoLoader';
import WorldHUD from './WorldHUD';
import ZoneOverlays from './ZoneOverlays';
import { preloadWorldAssets } from './assetCache';
import { useWorldStore, type ZoneId } from '@/store/useWorldStore';
import { sound } from '@/lib/sound';

// Lazy-load Zones 2–7 in separate JS chunks so initial Hero + Wardrobe load stays lean (< 4 MB)
const ProductZone = lazy(() => import('./zones/ProductZone'));
const VideoZone = lazy(() =>
  import('./zones/VideoZone').then((m) => ({ default: m.VideoZone })),
);
const PodcastZone = lazy(() =>
  import('./zones/PodcastZone').then((m) => ({ default: m.PodcastZone })),
);
const BrandZone = lazy(() => import('./zones/BrandZone'));
const WebZone = lazy(() => import('./zones/WebZone'));
const ContactParticles = lazy(() => import('./ContactParticles'));

const ORBIT_ZONE_ORDER: Exclude<ZoneId, 'contact'>[] = [
  'product',
  'apparel',
  'video',
  'podcast',
  'brand',
  'web',
];

const ZONE_SCROLL_STOPS: Record<Exclude<ZoneId, 'contact'>, number> = {
  product: 0.24,
  apparel: 0.37,
  video: 0.5,
  podcast: 0.63,
  brand: 0.76,
  web: 0.88,
};

function getNearestOrbitIndex(scrollProgress: number): number {
  let bestIdx = 0;
  let bestDist = Infinity;
  for (let i = 0; i < ORBIT_ZONE_ORDER.length; i++) {
    const id = ORBIT_ZONE_ORDER[i];
    const dist = Math.abs(scrollProgress - ZONE_SCROLL_STOPS[id]);
    if (dist < bestDist) {
      bestDist = dist;
      bestIdx = i;
    }
  }
  return bestIdx;
}

export interface WorldExperienceProps {
  /** Optional override zone slots. */
  zoneSlots?: Partial<Record<ZoneId, ReactNode>>;
  /** Optional contextual HUD overlay slot. */
  extraZoneOverlay?: ReactNode;
}

function ShaderPrewarmer({ trigger }: { trigger: boolean }) {
  const { gl, scene, camera } = useThree();
  const warmedRef = useRef(false);

  useEffect(() => {
    if (!trigger || warmedRef.current) return;
    warmedRef.current = true;
    const raf = requestAnimationFrame(() => {
      try {
        gl.compile(scene, camera);
      } catch {
        // Ignore if context was lost mid-compile
      }
    });
    return () => cancelAnimationFrame(raf);
  }, [trigger, gl, scene, camera]);

  return null;
}

export default function WorldExperience({
  zoneSlots,
  extraZoneOverlay,
}: WorldExperienceProps) {
  const activeZone = useWorldStore((s) => s.activeZone);
  const hoveredZone = useWorldStore((s) => s.hoveredZone);
  const scrollProgress = useWorldStore((s) => s.scrollProgress);
  const audioEnabled = useWorldStore((s) => s.audioEnabled);
  const reducedMotion = useWorldStore((s) => s.reducedMotion);
  const exitZone = useWorldStore((s) => s.exitZone);

  const [sceneReady, setSceneReady] = useState(false);
  const [cacheProgress, setCacheProgress] = useState(0);

  // Pre-fetch & decode ALL textures + lazy JS chunks into browser cache during intro loader
  // WITHOUT mounting all 7 GPU zones simultaneously (keeps draw calls, triangles & GPU memory lean!)
  useEffect(() => {
    let cancelled = false;
    preloadWorldAssets((ratio) => {
      if (!cancelled) setCacheProgress(ratio);
    }).then(() => {
      if (!cancelled) setCacheProgress(1);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Clear stale hover tooltips immediately whenever activeZone changes
  useEffect(() => {
    useWorldStore.getState().setHoverLabel(null);
    useWorldStore.getState().setHoveredZone(null, null);
  }, [activeZone]);

  // Smooth dissolve factor driving XRMonogram fade-out & ContactParticles halo
  const dissolveProgress =
    activeZone === 'contact'
      ? 1
      : activeZone === null && scrollProgress > 0.88
      ? Math.min(1, (scrollProgress - 0.88) / 0.11)
      : 0;

  // Compute strictly ONLY visible + next zone (disposes far-off zones cleanly to free GPU memory!)
  const visibleZones = useMemo<Partial<Record<ZoneId, boolean>>>(() => {
    const map: Partial<Record<ZoneId, boolean>> = {
      apparel: false,
      product: false,
      video: false,
      podcast: false,
      brand: false,
      web: false,
      contact: false,
    };

    if (activeZone !== null) {
      map[activeZone] = true;
      return map;
    }

    // Keep hero view ultra-lean (pre-mount only nearest orbital zone once scrolling begins)
    if (scrollProgress < 0.08) {
      map.product = true;
      if (hoveredZone && hoveredZone !== 'contact') map[hoveredZone] = true;
      return map;
    }

    if (scrollProgress >= 0.89) {
      map.contact = true;
      map.web = true;
      return map;
    }

    const idx = getNearestOrbitIndex(scrollProgress);
    map[ORBIT_ZONE_ORDER[idx]] = true;
    if (idx < ORBIT_ZONE_ORDER.length - 1) map[ORBIT_ZONE_ORDER[idx + 1]] = true;
    if (hoveredZone && hoveredZone !== 'contact') map[hoveredZone] = true;
    if (scrollProgress > 0.82) map.contact = true;
    return map;
  }, [activeZone, hoveredZone, scrollProgress]);

  // Mark scene ready on first client paint frame so LogoLoader never stalls
  useEffect(() => {
    const raf = requestAnimationFrame(() => setSceneReady(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  // Keep Web Audio strictly OFF by default and synchronized with store
  useEffect(() => {
    sound.setEnabled(audioEnabled);
  }, [audioEnabled]);

  // Lock page scrolling smoothly when inspecting inside a zone so wheel zooms the 3D view
  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;

    if (activeZone !== null) {
      html.style.overflow = 'hidden';
      body.style.overflow = 'hidden';
      html.style.overscrollBehavior = 'none';
      body.style.overscrollBehavior = 'none';
    } else {
      html.style.overflow = '';
      body.style.overflow = '';
      html.style.overscrollBehavior = '';
      body.style.overscrollBehavior = '';
    }

    return () => {
      html.style.overflow = '';
      body.style.overflow = '';
      html.style.overscrollBehavior = '';
      body.style.overscrollBehavior = '';
    };
  }, [activeZone]);

  const scrollToProgress = useCallback(
    (progress: number) => {
      const clamped = Math.max(0, Math.min(1, progress));
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      window.scrollTo({
        top: clamped * maxScroll,
        behavior: reducedMotion ? 'auto' : 'smooth',
      });
    },
    [reducedMotion],
  );

  // WorldCameraRig handles restoring window scroll position smoothly when activeZone clears
  const handleExitZone = useCallback(() => {
    exitZone();
  }, [exitZone]);

  // Mount ONLY visible + next zone (chunks & decoded textures stay cached in browser so re-entry is instant!)
  const stageZoneSlots = useMemo<Partial<Record<ZoneId, ReactNode>>>(() => {
    return {
      apparel: visibleZones.apparel ? (
        <Suspense fallback={null}>{zoneSlots?.apparel ?? <ApparelZone />}</Suspense>
      ) : null,
      product: visibleZones.product ? (
        <Suspense fallback={null}>{zoneSlots?.product ?? <ProductZone />}</Suspense>
      ) : null,
      video: visibleZones.video ? (
        <Suspense fallback={null}>{zoneSlots?.video ?? <VideoZone />}</Suspense>
      ) : null,
      podcast: visibleZones.podcast ? (
        <Suspense fallback={null}>{zoneSlots?.podcast ?? <PodcastZone />}</Suspense>
      ) : null,
      brand: visibleZones.brand ? (
        <Suspense fallback={null}>{zoneSlots?.brand ?? <BrandZone />}</Suspense>
      ) : null,
      web: visibleZones.web ? (
        <Suspense fallback={null}>{zoneSlots?.web ?? <WebZone />}</Suspense>
      ) : null,
    };
  }, [zoneSlots, visibleZones]);

  return (
    <div className="relative w-full overflow-x-clip bg-[#050505]">
      {/* Fixed fullscreen 3D stage (WorldCanvas provides WebGL fallback + ErrorBoundary + capability tiering) */}
      <WorldCanvas className="fixed inset-0 z-0 h-[100dvh] w-full bg-[#050505]">
        <StudioStage zoneSlots={stageZoneSlots} visibleZones={visibleZones} />
        <WorldCameraRig />
        <XRMonogram dissolveProgress={dissolveProgress} />
        {visibleZones.contact && (
          <Suspense fallback={null}>
            {zoneSlots?.contact ?? <ContactParticles progress={dissolveProgress} />}
          </Suspense>
        )}
      </WorldCanvas>

      {/* Transparent vertical scroll driver (preserves exact scroll position during zone inspect) */}
      <div
        aria-hidden="true"
        className="pointer-events-none relative z-0 h-[500vh] w-full"
      />

      {/* Minimal architectural HUD & accessible Quick Menu */}
      <WorldHUD
        onScrollToProgress={scrollToProgress}
        onExitZone={handleExitZone}
        extraZoneOverlay={extraZoneOverlay}
      />

      {/* Zone overlays & slide-over modals rendered ABOVE navbar stacking context */}
      <div className="pointer-events-none fixed inset-0 z-[90]">
        <ZoneOverlays />
      </div>

      {/* Fast XR Monogram SVG stroke-draw loader synchronized with real cache warm-up */}
      <LogoLoader ready={sceneReady && cacheProgress >= 0.99} cacheProgress={cacheProgress} />
    </div>
  );
}
