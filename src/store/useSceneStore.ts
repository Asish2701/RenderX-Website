import { create } from 'zustand';
import type { InteractivePad } from '@/lib/worldLayout';
import { sound } from '@/lib/sound';

export type VisualMode = 'cinema' | 'wireframe' | 'neon';
export type ViewMode = 'play' | 'portfolio';
export type CameraMode = 'follow' | 'free';

interface DroneTelemetry {
  x: number;
  z: number;
  yaw: number;
  speed: number;
}

interface SceneState {
  // Core mode & UX
  hasEntered: boolean;
  viewMode: ViewMode;
  visualMode: VisualMode;
  cameraMode: CameraMode;
  gyroEnabled: boolean;
  soundEnabled: boolean;
  accentColor: string;

  // Gameplay counters
  collectedIds: number[];
  pinsDown: number;
  celebrationCount: number;
  toastMessage: string | null;

  // Active pad / drawers / modals
  activePad: InteractivePad | null;
  selectedProjectId: string | null;
  selectedServiceIndex: number | null;
  studioOpen: boolean;
  contactOpen: boolean;
  activeSection: number;

  // Signals for 3D loop
  resetCounter: number;
  pulseCounter: number;
  droneTelemetry: DroneTelemetry;

  // Kept for compatibility with reused section components
  scrollProgress: number;
  hoveredService: number | null;
  activeProjectId: string | null;
  mouse: { x: number; y: number };

  // Actions
  setHasEntered: (entered: boolean) => void;
  setViewMode: (mode: ViewMode) => void;
  setVisualMode: (mode: VisualMode) => void;
  setCameraMode: (mode: CameraMode) => void;
  toggleCameraMode: () => void;
  setGyroEnabled: (enabled: boolean) => void;
  toggleSound: () => void;
  setAccentColor: (color: string) => void;
  collectFrame: (id: number) => void;
  setPinsDown: (count: number) => void;
  showToast: (msg: string | null) => void;
  setActivePad: (pad: InteractivePad | null) => void;
  setSelectedProjectId: (id: string | null) => void;
  setSelectedServiceIndex: (idx: number | null) => void;
  setStudioOpen: (open: boolean) => void;
  setContactOpen: (open: boolean) => void;
  setActiveSection: (index: number) => void;
  triggerReset: () => void;
  triggerPulse: () => void;
  setDroneTelemetry: (t: DroneTelemetry) => void;
  openPad: (pad: InteractivePad) => void;
  closeAllOverlays: () => void;

  // Legacy setters for reused sections
  setScrollProgress: (progress: number) => void;
  setHoveredService: (index: number | null) => void;
  setActiveProjectId: (id: string | null, color?: string) => void;
  setMouse: (x: number, y: number) => void;
}

export const useSceneStore = create<SceneState>((set, get) => ({
  hasEntered: false,
  viewMode: 'play',
  visualMode: 'cinema',
  cameraMode: 'follow',
  gyroEnabled: false,
  soundEnabled: true,
  accentColor: '#E11D2E',

  collectedIds: [],
  pinsDown: 0,
  celebrationCount: 0,
  toastMessage: null,

  activePad: null,
  selectedProjectId: null,
  selectedServiceIndex: null,
  studioOpen: false,
  contactOpen: false,
  activeSection: 0,

  resetCounter: 0,
  pulseCounter: 0,
  droneTelemetry: { x: 0, z: 7.5, yaw: 0, speed: 0 },

  scrollProgress: 0,
  hoveredService: null,
  activeProjectId: null,
  mouse: { x: 0, y: 0 },

  setHasEntered: (hasEntered) => {
    if (hasEntered) sound.unlock();
    set({ hasEntered });
  },
  setViewMode: (viewMode) => {
    sound.playUiClick();
    set({ viewMode });
  },
  setVisualMode: (visualMode) => {
    sound.playUiClick();
    set({ visualMode });
  },
  setCameraMode: (cameraMode) => {
    sound.playUiClick();
    set({ cameraMode });
  },
  setGyroEnabled: (gyroEnabled) => {
    sound.playUiClick();
    set({
      gyroEnabled,
      toastMessage: gyroEnabled
        ? 'Gyro active — tilt forward/back to fly • roll to strafe • turn to look!'
        : 'Gyro controls turned off',
    });
  },
  toggleCameraMode: () => {
    const next = get().cameraMode === 'follow' ? 'free' : 'follow';
    sound.playUiClick();
    set({
      cameraMode: next,
      toastMessage:
        next === 'free'
          ? 'Free POV active: Move cursor to look • WASD + Q/E to fly • Double-click for FPS lock • [C] Follow'
          : 'Follow POV active: Move cursor to rotate around drone • Scroll to zoom • [C] Free POV',
    });
  },
  toggleSound: () => {
    const next = !get().soundEnabled;
    sound.setEnabled(next);
    if (next) sound.playUiClick();
    set({ soundEnabled: next });
  },
  setAccentColor: (accentColor) => set({ accentColor }),

  collectFrame: (id) => {
    const prev = get().collectedIds;
    if (prev.includes(id)) return;
    const next = [...prev, id];
    sound.playCollect(next.length);
    if (next.length === 12) {
      sound.playWinFanfare();
      set({
        collectedIds: next,
        celebrationCount: get().celebrationCount + 1,
        toastMessage: "DIRECTOR'S CUT UNLOCKED! All 12/12 Film Frames Collected!",
      });
    } else {
      set({
        collectedIds: next,
        toastMessage:
          next.length === 1
            ? 'First Film Frame collected! Find all 12 around the Soundstage.'
            : null,
      });
    }
  },

  setPinsDown: (pinsDown) => {
    if (pinsDown === get().pinsDown) return;
    if (pinsDown === 10 && get().pinsDown < 10) {
      sound.playWinFanfare();
      set({
        pinsDown,
        celebrationCount: get().celebrationCount + 1,
        toastMessage: 'STRIKE! All 10 Studio Light Pins knocked down!',
      });
      return;
    }
    set({ pinsDown });
  },

  showToast: (toastMessage) => set({ toastMessage }),
  setActivePad: (activePad) => {
    const prev = get().activePad;
    if (prev?.id !== activePad?.id) {
      if (activePad) {
        sound.playPadEnter();
        set({ activePad, accentColor: activePad.color });
      } else {
        set({ activePad: null });
      }
    }
  },
  setSelectedProjectId: (selectedProjectId) => set({ selectedProjectId }),
  setSelectedServiceIndex: (selectedServiceIndex) => set({ selectedServiceIndex }),
  setStudioOpen: (studioOpen) => set({ studioOpen }),
  setContactOpen: (contactOpen) => set({ contactOpen }),
  setActiveSection: (activeSection) => set({ activeSection }),

  triggerReset: () => {
    sound.playReset();
    set((s) => ({
      resetCounter: s.resetCounter + 1,
      pinsDown: 0,
      toastMessage: 'Soundstage reset! All props re-staged.',
    }));
  },

  triggerPulse: () => {
    set((s) => ({ pulseCounter: s.pulseCounter + 1 }));
  },

  setDroneTelemetry: (droneTelemetry) => set({ droneTelemetry }),

  openPad: (pad) => {
    sound.playUiClick();
    if (pad.type === 'project' && pad.projectId) {
      set({
        selectedProjectId: pad.projectId,
        selectedServiceIndex: null,
        studioOpen: false,
        contactOpen: false,
        accentColor: pad.color,
      });
    } else if (pad.type === 'service' && pad.serviceIndex !== undefined) {
      set({
        selectedServiceIndex: pad.serviceIndex,
        selectedProjectId: null,
        studioOpen: false,
        contactOpen: false,
        accentColor: pad.color,
      });
    } else if (pad.type === 'studio') {
      set({
        studioOpen: true,
        selectedProjectId: null,
        selectedServiceIndex: null,
        contactOpen: false,
        accentColor: pad.color,
      });
    } else if (pad.type === 'contact') {
      set({
        contactOpen: true,
        selectedProjectId: null,
        selectedServiceIndex: null,
        studioOpen: false,
        accentColor: pad.color,
      });
    }
  },

  closeAllOverlays: () =>
    set({
      selectedProjectId: null,
      selectedServiceIndex: null,
      studioOpen: false,
      contactOpen: false,
    }),

  setScrollProgress: (scrollProgress) => set({ scrollProgress }),
  setHoveredService: (hoveredService) => set({ hoveredService }),
  setActiveProjectId: (activeProjectId, color) =>
    set((state) => ({
      activeProjectId,
      accentColor: color ?? state.accentColor,
    })),
  setMouse: (x, y) => set({ mouse: { x, y } }),
}));
