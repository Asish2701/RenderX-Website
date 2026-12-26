'use client';

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import gsap from 'gsap';
import {
  HERO_CAMERA,
  SCROLL_KEYFRAMES,
  ZONE_MAP,
} from '@/components/world/worldConfig';
import { useWorldStore, type ZoneId } from '@/store/useWorldStore';

export function WorldCameraRig() {
  const { camera, size } = useThree();

  const activeZone = useWorldStore((s) => s.activeZone);
  const reducedMotion = useWorldStore((s) => s.reducedMotion);

  const { posCurve, targetCurve } = useMemo(() => {
    const posPts = SCROLL_KEYFRAMES.map((k) => new THREE.Vector3(...k.pos));
    const targetPts = SCROLL_KEYFRAMES.map((k) => new THREE.Vector3(...k.target));
    return {
      posCurve: new THREE.CatmullRomCurve3(posPts, false, 'catmullrom', 0.45),
      targetCurve: new THREE.CatmullRomCurve3(targetPts, false, 'catmullrom', 0.45),
    };
  }, []);

  const lookTargetRef = useRef(new THREE.Vector3(...HERO_CAMERA.target));
  const scratchPosRef = useRef(new THREE.Vector3());
  const scratchTargetRef = useRef(new THREE.Vector3());

  const targetScrollRef = useRef(0);
  const dampedScrollRef = useRef(0);
  const virtualScrollRef = useRef(0);

  const pointerTargetRef = useRef({ x: 0, y: 0 });
  const pointerDampedRef = useRef({ x: 0, y: 0 });

  const tweenRef = useRef<gsap.core.Timeline | null>(null);
  const prevZoneRef = useRef<ZoneId | null>(null);
  const isMountedRef = useRef(false);
  const ignoreScrollUntilRef = useRef(0);
  const returningFromZoneRef = useRef(false);

  // Responsive portrait FOV so Hero XR monogram & all zones frame cleanly on mobile (360–430px)
  useEffect(() => {
    if (!(camera instanceof THREE.PerspectiveCamera)) return;
    const aspect = size.width / Math.max(1, size.height);
    const targetFov =
      aspect < 1.0 ? THREE.MathUtils.clamp(38 / Math.pow(aspect, 0.44), 38, 60) : 38;
    if (Math.abs(camera.fov - targetFov) > 0.25) {
      camera.fov = targetFov;
      camera.updateProjectionMatrix();
    }
  }, [camera, size.width, size.height]);

  // Sync camera to HERO_CAMERA once on mount
  useEffect(() => {
    camera.position.set(...HERO_CAMERA.pos);
    lookTargetRef.current.set(...HERO_CAMERA.target);
    camera.position.y = Math.max(0.85, camera.position.y);
    camera.lookAt(lookTargetRef.current);
    isMountedRef.current = true;

    return () => {
      tweenRef.current?.kill();
      tweenRef.current = null;
    };
  }, [camera]);

  // Pointer parallax tracking (subtle, only applied in free orbit)
  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      if (window.innerWidth === 0 || window.innerHeight === 0) return;
      pointerTargetRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerTargetRef.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    const onPointerLeave = () => {
      pointerTargetRef.current.x = 0;
      pointerTargetRef.current.y = 0;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  // Native window scroll synchronization + wheel/touch fallback when page has no spacer height
  useEffect(() => {
    const isScrollAllowed = () => {
      const s = useWorldStore.getState();
      return (
        s.activeZone === null &&
        !s.quickMenuOpen &&
        !s.inquiryOpen &&
        !s.insightsOpen &&
        s.activeReelIndex === null
      );
    };

    const getMaxScroll = () =>
      Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

    const applyProgress = (next: number) => {
      const clamped = Math.max(0, Math.min(1, next));
      targetScrollRef.current = clamped;
      const store = useWorldStore.getState();
      if (Math.abs(store.scrollProgress - clamped) > 0.001) {
        store.setScrollProgress(clamped);
      }
      if (clamped > 0.02 && store.controlsHintVisible) {
        store.dismissControlsHint();
      }
    };

    const onScroll = () => {
      if (!isScrollAllowed()) return;
      if (performance.now() < ignoreScrollUntilRef.current) return;
      const maxScroll = getMaxScroll();
      if (maxScroll <= 12) return;
      const p = window.scrollY / maxScroll;
      virtualScrollRef.current = Math.max(0, Math.min(1, p));
      applyProgress(p);
    };

    const onWheel = (e: WheelEvent) => {
      if (!isScrollAllowed()) return;
      const maxScroll = getMaxScroll();
      // If the page is natively scrollable, let native scroll event drive progress smoothly
      if (maxScroll > 12) return;
      virtualScrollRef.current = Math.max(
        0,
        Math.min(1, virtualScrollRef.current + e.deltaY * 0.00048),
      );
      applyProgress(virtualScrollRef.current);
    };

    let touchStartY = 0;
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        touchStartY = e.touches[0].clientY;
      }
    };
    const onTouchMove = (e: TouchEvent) => {
      if (!isScrollAllowed() || e.touches.length !== 1) return;
      const maxScroll = getMaxScroll();
      if (maxScroll > 12) return;
      const dy = touchStartY - e.touches[0].clientY;
      touchStartY = e.touches[0].clientY;
      virtualScrollRef.current = Math.max(
        0,
        Math.min(1, virtualScrollRef.current + dy * 0.0012),
      );
      applyProgress(virtualScrollRef.current);
    };

    // Reset scroll restoration on fresh load / refresh so camera, HUD & visible zones always sync cleanly at Hero (0)
    if (typeof window !== 'undefined') {
      try {
        if ('scrollRestoration' in window.history) {
          window.history.scrollRestoration = 'manual';
        }
        window.scrollTo({ top: 0, behavior: 'auto' });
      } catch {
        // Ignore restricted history APIs
      }
      ignoreScrollUntilRef.current = performance.now() + 300;
      targetScrollRef.current = 0;
      dampedScrollRef.current = 0;
      virtualScrollRef.current = 0;
      useWorldStore.getState().setScrollProgress(0);
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
    };
  }, []);

  // Priority Escape key handling
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      const s = useWorldStore.getState();
      if (s.selectedGarment !== null) {
        s.selectGarment(null);
      } else if (s.selectedProduct !== null) {
        s.selectProduct(null);
      } else if (s.activeReelIndex !== null) {
        s.setActiveReelIndex(null);
      } else if (s.insightsOpen) {
        s.setInsightsOpen(false);
      } else if (s.inquiryOpen) {
        s.closeInquiry();
      } else if (s.quickMenuOpen) {
        s.setQuickMenuOpen(false);
      } else if (s.activeZone !== null) {
        s.exitZone();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // GSAP flyTo(zoneId) and exitZone() transitions
  useEffect(() => {
    if (!isMountedRef.current) return;

    const prevZone = prevZoneRef.current;
    prevZoneRef.current = activeZone;

    // Skip initial null state on mount
    if (prevZone === null && activeZone === null) return;

    tweenRef.current?.kill();
    tweenRef.current = null;

    const store = useWorldStore.getState();

    if (activeZone !== null) {
      const zone = ZONE_MAP[activeZone];
      if (!zone) return;

      const [tx, ty, tz] = zone.cameraPos;
      const [lx, ly, lz] = zone.cameraTarget;

      if (reducedMotion) {
        camera.position.set(tx, ty, tz);
        lookTargetRef.current.set(lx, ly, lz);
        camera.position.y = Math.max(0.85, camera.position.y);
    camera.lookAt(lookTargetRef.current);
        store.setTransitioning(false);
        return;
      }

      store.setTransitioning(true);
      const tl = gsap.timeline({
        onUpdate: () => {
          camera.position.y = Math.max(0.85, camera.position.y);
    camera.lookAt(lookTargetRef.current);
        },
        onComplete: () => {
          useWorldStore.getState().setTransitioning(false);
        },
      });
      tl.to(
        camera.position,
        { x: tx, y: ty, z: tz, duration: 1.1, ease: 'power3.inOut' },
        0,
      );
      tl.to(
        lookTargetRef.current,
        { x: lx, y: ly, z: lz, duration: 1.1, ease: 'power3.inOut' },
        0,
      );
      tweenRef.current = tl;
    } else {
      const returnScroll = store.lastOrbitScroll;
      targetScrollRef.current = returnScroll;
      virtualScrollRef.current = returnScroll;
      // Do NOT hard-snap dampedScrollRef — let it glide smoothly along the unified CatmullRomCurve3
      store.setScrollProgress(returnScroll);

      // Smoothly sync native window scroll without abrupt jumps
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      if (maxScroll > 12) {
        const targetY = returnScroll * maxScroll;
        if (Math.abs(window.scrollY - targetY) > 6) {
          ignoreScrollUntilRef.current = performance.now() + 1300;
          window.scrollTo({
            top: targetY,
            behavior: reducedMotion ? 'auto' : 'smooth',
          });
        }
      }

      if (reducedMotion) {
        dampedScrollRef.current = returnScroll;
        const returnPos = posCurve.getPoint(returnScroll, scratchPosRef.current);
        const returnTarget = targetCurve.getPoint(returnScroll, scratchTargetRef.current);
        camera.position.copy(returnPos);
        lookTargetRef.current.copy(returnTarget);
        camera.position.y = Math.max(0.85, camera.position.y);
    camera.lookAt(lookTargetRef.current);
        returningFromZoneRef.current = false;
        store.setTransitioning(false);
        return;
      }

      returningFromZoneRef.current = false;
      dampedScrollRef.current = returnScroll;
      const returnPos = posCurve.getPoint(returnScroll, scratchPosRef.current);
      const returnTarget = targetCurve.getPoint(returnScroll, scratchTargetRef.current);
      store.setTransitioning(true);
      const tl = gsap.timeline({
        onUpdate: () => {
          camera.position.y = Math.max(0.85, camera.position.y);
    camera.lookAt(lookTargetRef.current);
        },
        onComplete: () => {
          useWorldStore.getState().setTransitioning(false);
        },
      });
      tl.to(
        camera.position,
        {
          x: returnPos.x,
          y: returnPos.y,
          z: returnPos.z,
          duration: 1.15,
          ease: 'power3.inOut',
        },
        0,
      );
      tl.to(
        lookTargetRef.current,
        {
          x: returnTarget.x,
          y: returnTarget.y,
          z: returnTarget.z,
          duration: 1.15,
          ease: 'power3.inOut',
        },
        0,
      );
      tweenRef.current = tl;
    }
  }, [activeZone, camera, posCurve, targetCurve, reducedMotion]);

  // Continuous orbit scrubbing + gentle cursor parallax along one unified damped curve
  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const s = useWorldStore.getState();

    // Let GSAP own the camera during zone fly-in transitions
    if (s.transitioning) return;

    // When inspecting an individual garment or product, yield camera to zone inspect controls
    if (s.activeZone !== null) {
      returningFromZoneRef.current = false;
      if (s.selectedGarment === null && s.selectedProduct === null) {
        camera.position.y = Math.max(0.85, camera.position.y);
    camera.lookAt(lookTargetRef.current);
      }
      return;
    }

    // Smoothly damp scroll position along the unified CatmullRom curves (lambda = 4.8)
    dampedScrollRef.current = s.reducedMotion
      ? targetScrollRef.current
      : THREE.MathUtils.damp(dampedScrollRef.current, targetScrollRef.current, 4.8, dt);

    const pos = posCurve.getPoint(dampedScrollRef.current, scratchPosRef.current);
    const target = targetCurve.getPoint(dampedScrollRef.current, scratchTargetRef.current);

    if (s.reducedMotion) {
      pointerDampedRef.current.x = 0;
      pointerDampedRef.current.y = 0;
    } else {
      pointerDampedRef.current.x = THREE.MathUtils.damp(
        pointerDampedRef.current.x,
        pointerTargetRef.current.x,
        2.8,
        dt,
      );
      pointerDampedRef.current.y = THREE.MathUtils.damp(
        pointerDampedRef.current.y,
        pointerTargetRef.current.y,
        2.8,
        dt,
      );
    }

    const px = pointerDampedRef.current.x;
    const py = pointerDampedRef.current.y;

    const desiredX = pos.x + px * 0.36;
    const desiredY = pos.y + py * 0.16;
    const desiredZ = pos.z;
    const desiredTX = target.x + px * 0.14;
    const desiredTY = target.y + py * 0.08;
    const desiredTZ = target.z;

    if (s.reducedMotion) {
      camera.position.set(desiredX, desiredY, desiredZ);
      lookTargetRef.current.set(desiredTX, desiredTY, desiredTZ);
      returningFromZoneRef.current = false;
    } else if (returningFromZoneRef.current) {
      camera.position.x = THREE.MathUtils.damp(camera.position.x, desiredX, 4.8, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, desiredY, 4.8, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, desiredZ, 4.8, dt);
      lookTargetRef.current.x = THREE.MathUtils.damp(lookTargetRef.current.x, desiredTX, 4.8, dt);
      lookTargetRef.current.y = THREE.MathUtils.damp(lookTargetRef.current.y, desiredTY, 4.8, dt);
      lookTargetRef.current.z = THREE.MathUtils.damp(lookTargetRef.current.z, desiredTZ, 4.8, dt);

      const dx = camera.position.x - desiredX;
      const dy = camera.position.y - desiredY;
      const dz = camera.position.z - desiredZ;
      if (dx * dx + dy * dy + dz * dz < 0.0025 && Math.abs(dampedScrollRef.current - targetScrollRef.current) < 0.004) {
        returningFromZoneRef.current = false;
      }
    } else {
      camera.position.set(desiredX, desiredY, desiredZ);
      lookTargetRef.current.set(desiredTX, desiredTY, desiredTZ);
    }

    camera.position.y = Math.max(0.85, camera.position.y);
    camera.lookAt(lookTargetRef.current);
  });

  return null;
}

export default WorldCameraRig;
