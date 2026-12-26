'use client';

import { create } from 'zustand';

export type ZoneId =
  | 'apparel'
  | 'product'
  | 'video'
  | 'podcast'
  | 'brand'
  | 'web'
  | 'contact';

export type DeviceTier = 'high' | 'medium' | 'low';

export type GarmentId = 'loving-wisdom' | 'flower-tee' | 'cinematic-archive';
export type ArchiveColor = 'black' | 'white';
export type ProductId = 'brewva' | 'french-essence' | 'lavie-luxe';
export type ProductViewMode = 'assembled' | 'exploded' | 'label';

interface WorldState {
  // Navigation
  activeZone: ZoneId | null;
  hoveredZone: ZoneId | null;
  hoverLabel: string | null;
  scrollProgress: number;
  lastOrbitScroll: number;
  transitioning: boolean;

  // Apparel Wardrobe state
  wardrobeOpen: boolean;
  selectedGarment: GarmentId | null;
  garmentFacing: 'front' | 'back';
  archiveColor: ArchiveColor;

  // Product Showroom state
  selectedProduct: ProductId | null;
  productViewMode: ProductViewMode;

  // Video / Podcast / Contact modals & drawers
  activeReelIndex: number | null;
  insightsOpen: boolean;
  inquiryOpen: boolean;
  inquiryService: string;

  // UI & Capabilities
  quickMenuOpen: boolean;
  loaderDone: boolean;
  audioEnabled: boolean; // strictly OFF by default
  deviceTier: DeviceTier;
  reducedMotion: boolean;
  controlsHintVisible: boolean;

  // Actions
  setActiveZone: (zone: ZoneId | null) => void;
  flyToZone: (zone: ZoneId) => void;
  exitZone: () => void;
  setHoveredZone: (zone: ZoneId | null, label?: string | null) => void;
  setHoverLabel: (label: string | null) => void;
  setScrollProgress: (p: number) => void;
  setTransitioning: (v: boolean) => void;

  setWardrobeOpen: (open: boolean) => void;
  selectGarment: (id: GarmentId | null) => void;
  setGarmentFacing: (facing: 'front' | 'back') => void;
  toggleGarmentFacing: () => void;
  setArchiveColor: (color: ArchiveColor) => void;

  selectProduct: (id: ProductId | null) => void;
  setProductViewMode: (mode: ProductViewMode) => void;

  setActiveReelIndex: (idx: number | null) => void;
  setInsightsOpen: (open: boolean) => void;
  openInquiry: (service?: string) => void;
  closeInquiry: () => void;

  setQuickMenuOpen: (open: boolean) => void;
  setLoaderDone: (done: boolean) => void;
  toggleAudio: () => void;
  setDeviceTier: (tier: DeviceTier) => void;
  setReducedMotion: (rm: boolean) => void;
  dismissControlsHint: () => void;
}

export const useWorldStore = create<WorldState>((set, get) => ({
  activeZone: null,
  hoveredZone: null,
  hoverLabel: null,
  scrollProgress: 0,
  lastOrbitScroll: 0,
  transitioning: false,

  wardrobeOpen: false,
  selectedGarment: null,
  garmentFacing: 'front',
  archiveColor: 'black',

  selectedProduct: null,
  productViewMode: 'assembled',

  activeReelIndex: null,
  insightsOpen: false,
  inquiryOpen: false,
  inquiryService: 'video-editing',

  quickMenuOpen: false,
  loaderDone: false,
  audioEnabled: false,
  deviceTier: 'high',
  reducedMotion: false,
  controlsHintVisible: true,

  setActiveZone: (zone) => set({ activeZone: zone }),

  flyToZone: (zone) => {
    const cur = get();
    set({
      lastOrbitScroll: cur.activeZone === null ? cur.scrollProgress : cur.lastOrbitScroll,
      activeZone: zone,
      quickMenuOpen: false,
      insightsOpen: false,
      activeReelIndex: null,
      selectedGarment: null,
      selectedProduct: null,
      productViewMode: 'assembled',
      wardrobeOpen: zone === 'apparel',
      hoverLabel: null,
      controlsHintVisible: false,
    });
  },

  exitZone: () => {
    set({
      activeZone: null,
      selectedGarment: null,
      selectedProduct: null,
      productViewMode: 'assembled',
      activeReelIndex: null,
      insightsOpen: false,
      inquiryOpen: false,
      wardrobeOpen: false,
      hoverLabel: null,
    });
  },

  setHoveredZone: (zone, label = null) => set({ hoveredZone: zone, hoverLabel: label }),
  setHoverLabel: (label) => {
    const s = get();
    // Never let stale zone hover tooltips leak into Contact or when scrolling past orbital zones
    if (label && (s.activeZone === 'contact' || (s.activeZone === null && s.scrollProgress >= 0.87))) {
      set({ hoverLabel: null });
      return;
    }
    set({ hoverLabel: label });
  },
  setScrollProgress: (p) => {
    const clamped = Math.max(0, Math.min(1, p));
    set((s) => ({
      scrollProgress: clamped,
      hoverLabel: clamped >= 0.87 && s.activeZone === null ? null : s.hoverLabel,
      hoveredZone: clamped >= 0.87 && s.activeZone === null ? null : s.hoveredZone,
    }));
  },
  setTransitioning: (v) => set({ transitioning: v }),

  setWardrobeOpen: (open) => set({ wardrobeOpen: open }),
  selectGarment: (id) =>
    set({
      selectedGarment: id,
      garmentFacing: id === 'flower-tee' ? 'back' : 'front',
    }),
  setGarmentFacing: (facing) => set({ garmentFacing: facing }),
  toggleGarmentFacing: () =>
    set((s) => ({ garmentFacing: s.garmentFacing === 'front' ? 'back' : 'front' })),
  setArchiveColor: (color) => set({ archiveColor: color }),

  selectProduct: (id) => set({ selectedProduct: id, productViewMode: 'assembled' }),
  setProductViewMode: (mode) => set({ productViewMode: mode }),

  setActiveReelIndex: (idx) => set({ activeReelIndex: idx }),
  setInsightsOpen: (open) => set({ insightsOpen: open }),
  openInquiry: (service) =>
    set((s) => ({
      inquiryOpen: true,
      quickMenuOpen: false,
      inquiryService: service ?? s.inquiryService,
    })),
  closeInquiry: () => set({ inquiryOpen: false }),

  setQuickMenuOpen: (open) => set({ quickMenuOpen: open }),
  setLoaderDone: (done) => set({ loaderDone: done }),
  toggleAudio: () => set((s) => ({ audioEnabled: !s.audioEnabled })),
  setDeviceTier: (tier) => set({ deviceTier: tier }),
  setReducedMotion: (rm) => set({ reducedMotion: rm }),
  dismissControlsHint: () => set({ controlsHintVisible: false }),
}));
