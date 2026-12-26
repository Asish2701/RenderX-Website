import { create } from 'zustand';
import type { InteractivePad } from '@/lib/worldLayout';
import { sound } from '@/lib/sound';

export type VisualMode = 'cinema' | 'wireframe' | 'neon';
export type ViewMode = 'play' | 'portfolio';
export type CameraMode = 'follow' | 'free';
export type TimeOfDay = 'day' | 'golden' | 'night';

interface DroneTelemetry {
  x: number;
  z: number;
  yaw: number;
  speed: number;
}

export interface AchievementDef {
  id: string;
  title: string;
  desc: string;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'first_step', title: 'Sanctuary Visitor', desc: 'Entered the RenderX 3D world' },
  { id: 'prop_kicker', title: 'Set Wrecker', desc: 'Kicked 3 studio props around the Sanctuary' },
  { id: 'reel_browser', title: 'Screening Room', desc: 'Switched reels on the 3D billboard' },
  { id: 'time_traveler', title: 'Director of Photography', desc: 'Explored Day, Golden & Night modes' },
  { id: 'zone_gallery', title: 'Gallery Guest', desc: 'Visited 02 Gallery' },
  { id: 'zone_studio', title: 'DNA Decoded', desc: 'Visited 03 Studio DNA' },
  { id: 'zone_works', title: 'Suite Access', desc: 'Visited 04 Works' },
  { id: 'zone_capabilities', title: 'Full Stack', desc: 'Visited 05 Capabilities' },
  { id: 'zone_launchpad', title: 'Ready for Launch', desc: 'Visited 06 Launchpad' },
  { id: 'all_zones', title: 'Studio Explorer', desc: 'Discovered all 5 pavilions' },
  { id: 'collector_half', title: 'Frame Hunter', desc: 'Collected 6 Film Frames' },
  { id: 'collector_all', title: 'Master Archivist', desc: 'Collected all 12 Film Frames' },
];

interface SceneState {
  // Core mode & UX
  hasEntered: boolean;
  viewMode: ViewMode;
  visualMode: VisualMode;
  cameraMode: CameraMode;
  timeOfDay: TimeOfDay;
  gyroEnabled: boolean;
  soundEnabled: boolean;
  accentColor: string;
  menuOpen: boolean;
  mapOpen: boolean;
  reelIndex: number;

  // Gameplay counters & achievements
  collectedIds: number[];
  pinsDown: number;
  celebrationCount: number;
  toastMessage: string | null;
  achievements: string[];
  visitedZones: string[];
  timeModesVisited: TimeOfDay[];
  kickedCount: number;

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
  setTimeOfDay: (mode: TimeOfDay) => void;
  setGyroEnabled: (enabled: boolean) => void;
  toggleSound: () => void;
  setAccentColor: (color: string) => void;
  setMenuOpen: (open: boolean) => void;
  setMapOpen: (open: boolean) => void;
  setReelIndex: (index: number) => void;
  unlockAchievement: (id: string) => void;
  markZoneVisited: (zoneId: string) => void;
  incrementKicked: () => void;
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
  timeOfDay: 'golden',
  gyroEnabled: false,
  soundEnabled: true,
  accentColor: '#E11D2E',
  menuOpen: false,
  mapOpen: false,
  reelIndex: 0,

  collectedIds: [],
  pinsDown: 0,
  celebrationCount: 0,
  toastMessage: null,
  achievements: [],
  visitedZones: [],
  timeModesVisited: ['golden'],
  kickedCount: 0,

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
    if (hasEntered) {
      sound.unlock();
      get().unlockAchievement('first_step');
    }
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
  setTimeOfDay: (timeOfDay) => {
    sound.playUiClick();
    const label =
      timeOfDay === 'day'
        ? 'Daylight active'
        : timeOfDay === 'night'
        ? 'Night mode active'
        : 'Golden Hour active';
    const seen = get().timeModesVisited;
    const nextSeen = seen.includes(timeOfDay) ? seen : [...seen, timeOfDay];
    set({ timeOfDay, timeModesVisited: nextSeen, toastMessage: label });
    if (nextSeen.length >= 3) {
      get().unlockAchievement('time_traveler');
    }
  },
  setMenuOpen: (menuOpen) => {
    sound.playUiClick();
    set((s) => ({ menuOpen, mapOpen: menuOpen ? false : s.mapOpen }));
  },
  setMapOpen: (mapOpen) => {
    sound.playUiClick();
    set((s) => ({ mapOpen, menuOpen: mapOpen ? false : s.menuOpen }));
  },
  setReelIndex: (reelIndex) => {
    sound.playUiClick();
    set({ reelIndex: ((reelIndex % 4) + 4) % 4 });
    get().unlockAchievement('reel_browser');
  },
  unlockAchievement: (id) => {
    const prev = get().achievements;
    if (prev.includes(id)) return;
    const def = ACHIEVEMENTS.find((a) => a.id === id);
    if (!def) return;
    sound.playCollect(Math.min(12, prev.length + 1));
    set({
      achievements: [...prev, id],
      toastMessage: `Achievement: ${def.title} — ${def.desc}`,
    });
  },
  markZoneVisited: (zoneId) => {
    const prev = get().visitedZones;
    if (prev.includes(zoneId)) return;
    const next = [...prev, zoneId];
    set({ visitedZones: next });
    const map: Record<string, string> = {
      'pad-gallery-cinema': 'zone_gallery',
      'pad-studio': 'zone_studio',
      'pad-works-compx': 'zone_works',
      'pad-capabilities': 'zone_capabilities',
      'pad-launchpad': 'zone_launchpad',
    };
    const achId = map[zoneId];
    if (achId) get().unlockAchievement(achId);
    const allMain = ['pad-gallery-cinema', 'pad-studio', 'pad-works-compx', 'pad-capabilities', 'pad-launchpad'];
    if (allMain.every((k) => next.includes(k))) {
      get().unlockAchievement('all_zones');
    }
  },
  incrementKicked: () => {
    const next = get().kickedCount + 1;
    set({ kickedCount: next });
    if (next >= 3) get().unlockAchievement('prop_kicker');
  },
  setGyroEnabled: (gyroEnabled) => {
    sound.playUiClick();
    set({
      gyroEnabled,
      toastMessage: gyroEnabled
        ? 'Gyro active — tilt forward/back to walk • roll to strafe • turn to look!'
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
          : 'Follow POV active: Move cursor to rotate around character • Scroll to zoom • [C] Free POV',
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
      set({ collectedIds: next, celebrationCount: get().celebrationCount + 1 });
      get().unlockAchievement('collector_all');
      set({ toastMessage: "DIRECTOR'S CUT UNLOCKED! All 12/12 Film Frames Collected!" });
    } else if (next.length === 6) {
      set({ collectedIds: next });
      get().unlockAchievement('collector_half');
    } else {
      set({
        collectedIds: next,
        toastMessage:
          next.length === 1
            ? 'First Film Frame collected! Find all 12 around the Sanctuary.'
            : null,
      });
    }
  },

  setPinsDown: (pinsDown) => {
    if (pinsDown === get().pinsDown) return;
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
      toastMessage: 'Sanctuary reset! All studio props restaged.',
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
