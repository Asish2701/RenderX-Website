import { half } from './garden';
import { PROJECTS, SERVICES } from '@/data/renderx';

export const CORRIDOR_HALF_W = half;
export const CORRIDOR_HALF_L = half;
export const WORLD_HALF_SIZE = half;
export const DRONE_BASE_Y = 1.65;

export type PadType = 'studio' | 'service' | 'project' | 'contact';

export interface InteractivePad {
  id: string;
  type: PadType;
  label: string;
  actionLabel: string;
  position: [number, number]; // [x, z]
  radius: number;
  color: string;
  serviceIndex?: number;
  projectId?: string;
}

export interface ZoneTeleport {
  id: string;
  code: string;
  label: string;
  position: [number, number]; // [x, z]
  lookAt: [number, number]; // [x, z]
  color: string;
}

export const ZONE_TELEPORTS: ZoneTeleport[] = [
  { id: 'hero', code: '01', label: 'Plaza', position: [0, 18], lookAt: [0, -8], color: '#E11D2E' },
  { id: 'gallery', code: '02', label: 'Gallery', position: [-38, -21], lookAt: [-38, -28], color: '#E11D2E' },
  {
    id: 'studio',
    code: '03',
    label: 'Studio DNA',
    position: [-13, -52],
    lookAt: [-13, -59],
    color: '#FFFFFF',
  },
  { id: 'works', code: '04', label: 'Works', position: [14, -40], lookAt: [14, -47], color: '#E11D2E' },
  {
    id: 'capabilities',
    code: '05',
    label: 'Capabilities',
    position: [40, -21],
    lookAt: [40, -28],
    color: '#FFFFFF',
  },
  { id: 'launchpad', code: '06', label: 'Launchpad', position: [38, 17], lookAt: [38, 10], color: '#E11D2E' },
  { id: 'south-gate', code: '07', label: 'South Gate', position: [0, 82], lookAt: [0, 62], color: '#E11D2E' },
  {
    id: 'sakura-pond',
    code: '08',
    label: 'Sakura Pond',
    position: [-86, -5],
    lookAt: [-86, -22],
    color: '#FFFFFF',
  },
  {
    id: 'north-pagoda',
    code: '09',
    label: 'North Pagoda',
    position: [0, -70],
    lookAt: [0, -99],
    color: '#E11D2E',
  },
  {
    id: 'zen-garden',
    code: '10',
    label: 'Zen Garden',
    position: [76, 4],
    lookAt: [94, 14],
    color: '#FFFFFF',
  },
];

export const PROJECT_SCREENS: Array<{
  project: (typeof PROJECTS)[number];
  position: [number, number, number];
  rotationY: number;
  padPos: [number, number];
}> = [];

export const SERVICE_STATIONS: Array<{
  service: (typeof SERVICES)[number];
  serviceIndex: number;
  position: [number, number];
}> = [];

export const INTERACTIVE_PADS: InteractivePad[] = [
  {
    id: 'pad-gallery-cinema',
    type: 'project',
    label: PROJECTS[0].title,
    actionLabel: `Watch ${PROJECTS[0].title}`,
    position: [-38, -21],
    radius: 4.4,
    color: '#E11D2E',
    projectId: PROJECTS[0].id,
  },
  {
    id: 'pad-studio',
    type: 'studio',
    label: 'Studio DNA',
    actionLabel: 'Inspect Studio DNA',
    position: [-13, -52],
    radius: 4.4,
    color: '#FFFFFF',
  },
  {
    id: 'pad-works-compx',
    type: 'project',
    label: PROJECTS[1].title,
    actionLabel: `Watch ${PROJECTS[1].title}`,
    position: [14, -40],
    radius: 4.4,
    color: '#E11D2E',
    projectId: PROJECTS[1].id,
  },
  {
    id: 'pad-capabilities',
    type: 'service',
    label: 'Capabilities',
    actionLabel: 'Explore Studio Capabilities',
    position: [40, -21],
    radius: 4.4,
    color: '#FFFFFF',
    serviceIndex: 0,
  },
  {
    id: 'pad-launchpad',
    type: 'contact',
    label: 'Launchpad',
    actionLabel: 'Open Contact Launchpad',
    position: [38, 17],
    radius: 4.4,
    color: '#E11D2E',
  },
];

export interface BoostStrip {
  id: string;
  position: [number, number];
  direction: [number, number];
  rotationY: number;
  color: string;
}

export const BOOST_STRIPS: BoostStrip[] = [];

export const COLLECTIBLE_FRAMES: Array<{ id: number; position: [number, number, number]; color: string }> = [
  { id: 0, position: [2, 1.15, 10.5], color: '#E11D2E' },
  { id: 1, position: [-2, 1.15, -5], color: '#FFFFFF' },
  { id: 2, position: [-12, 1.15, -15], color: '#E11D2E' },
  { id: 3, position: [-28, 1.15, -15], color: '#FFFFFF' },
  { id: 4, position: [-8, 1.15, -24], color: '#E11D2E' },
  { id: 5, position: [-3, 1.15, -33], color: '#FFFFFF' },
  { id: 6, position: [8, 1.15, -26], color: '#E11D2E' },
  { id: 7, position: [15, 1.15, -29], color: '#FFFFFF' },
  { id: 8, position: [21, 1.15, -16], color: '#E11D2E' },
  { id: 9, position: [28, 1.15, -12], color: '#FFFFFF' },
  { id: 10, position: [16, 1.15, 2], color: '#E11D2E' },
  { id: 11, position: [24, 1.15, 3], color: '#FFFFFF' },
];

export type PropKind = 'letter' | 'pin' | 'crate' | 'reel';

export interface DynamicPropDef {
  id: string;
  kind: PropKind;
  position: [number, number, number];
  size: [number, number, number];
  radius: number;
  halfHeight: number;
  mass: number;
  color: string;
  accent?: string;
  letter?: string;
}

export function buildInitialProps(): DynamicPropDef[] {
  return [];
}
