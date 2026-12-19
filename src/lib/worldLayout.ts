import { PROJECTS, SERVICES } from '@/data/renderx';

// Sleek, sunlit curved-bulkhead Sci-Fi Gallery Corridor (width 18, length 96!)
export const CORRIDOR_HALF_W = 8.4;
export const CORRIDOR_HALF_L = 48;
export const WORLD_HALF_SIZE = 48; // Used by mini-map & click clamp
export const DRONE_BASE_Y = 1.25;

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
  { id: 'hero', code: '01', label: 'Gallery', position: [0, 34], lookAt: [0, 0], color: '#E11D2E' },
  { id: 'studio', code: '02', label: 'Studio DNA', position: [0, 14], lookAt: [-7, 10], color: '#FFFFFF' },
  { id: 'work', code: '03', label: 'Works', position: [0, -6], lookAt: [0, -14], color: '#E11D2E' },
  { id: 'services', code: '04', label: 'Capabilities', position: [0, -24], lookAt: [0, -30], color: '#E11D2E' },
  { id: 'contact', code: '05', label: 'Launchpad', position: [0, -36], lookAt: [0, -45], color: '#E11D2E' },
];

// Embedded wall-mounted Project Displays inside the Left & Right Gallery Bays!
export const PROJECT_SCREENS: Array<{
  project: (typeof PROJECTS)[number];
  position: [number, number, number];
  rotationY: number;
  padPos: [number, number];
}> = [
  {
    project: PROJECTS[0],
    position: [-8.18, 2.95, 10],
    rotationY: Math.PI / 2,
    padPos: [-4.6, 10],
  },
  {
    project: PROJECTS[1],
    position: [8.18, 2.95, 10],
    rotationY: -Math.PI / 2,
    padPos: [4.6, 10],
  },
  {
    project: PROJECTS[2],
    position: [-8.18, 2.95, -10],
    rotationY: Math.PI / 2,
    padPos: [-4.6, -10],
  },
  {
    project: PROJECTS[3],
    position: [8.18, 2.95, -10],
    rotationY: -Math.PI / 2,
    padPos: [4.6, -10],
  },
];

// 4 Capability Pedestal Stations arranged cleanly inside Bay 4 (z: -22 .. -34)
export const SERVICE_STATIONS: Array<{
  service: (typeof SERVICES)[number];
  serviceIndex: number;
  position: [number, number]; // [x, z]
}> = [
  { service: SERVICES[0], serviceIndex: 0, position: [-4.8, -23.5] },
  { service: SERVICES[1], serviceIndex: 1, position: [4.8, -23.5] },
  { service: SERVICES[2], serviceIndex: 2, position: [-4.8, -32.5] },
  { service: SERVICES[3], serviceIndex: 3, position: [4.8, -32.5] },
];

export const INTERACTIVE_PADS: InteractivePad[] = [
  {
    id: 'pad-studio',
    type: 'studio',
    label: 'Studio DNA',
    actionLabel: 'Inspect Studio DNA',
    position: [0, 21.5],
    radius: 2.35,
    color: '#FFFFFF',
  },
  {
    id: 'pad-contact',
    type: 'contact',
    label: 'Launchpad Portal',
    actionLabel: 'Book a Creative Sprint',
    position: [0, -42.5],
    radius: 3.0,
    color: '#E11D2E',
  },
  ...SERVICE_STATIONS.map(({ service, serviceIndex, position }) => ({
    id: `pad-service-${service.id}`,
    type: 'service' as const,
    label: service.title,
    actionLabel: `View ${service.title}`,
    position,
    radius: 2.05,
    color: service.accent,
    serviceIndex,
  })),
  ...PROJECT_SCREENS.map(({ project, padPos }) => ({
    id: `pad-project-${project.id}`,
    type: 'project' as const,
    label: project.title,
    actionLabel: `Watch ${project.title}`,
    position: padPos,
    radius: 2.15,
    color: '#E11D2E',
    projectId: project.id,
  })),
];

export interface BoostStrip {
  id: string;
  position: [number, number];
  direction: [number, number];
  rotationY: number;
  color: string;
}

export const BOOST_STRIPS: BoostStrip[] = [
  { id: 'boost-1', position: [0, 15.5], direction: [0, -1], rotationY: 0, color: '#E11D2E' },
  { id: 'boost-2', position: [0, -1.5], direction: [0, -1], rotationY: 0, color: '#FFFFFF' },
  { id: 'boost-3', position: [0, -18.5], direction: [0, -1], rotationY: 0, color: '#E11D2E' },
];

// 12 Collectible Glowing Film Frames trailing cleanly down the sunlit gallery corridor!
export const COLLECTIBLE_FRAMES: Array<{ id: number; position: [number, number, number]; color: string }> = [
  { id: 0, position: [0, 1.45, 29.5], color: '#E11D2E' },
  { id: 1, position: [-4.6, 1.45, 19.5], color: '#FFFFFF' },
  { id: 2, position: [4.6, 1.45, 19.5], color: '#E11D2E' },
  { id: 3, position: [0, 1.45, 10], color: '#FFFFFF' },
  { id: 4, position: [-4.6, 1.45, 1.5], color: '#E11D2E' },
  { id: 5, position: [4.6, 1.45, 1.5], color: '#FFFFFF' },
  { id: 6, position: [0, 1.45, -10], color: '#E11D2E' },
  { id: 7, position: [-4.6, 1.45, -18], color: '#FFFFFF' },
  { id: 8, position: [4.6, 1.45, -18], color: '#E11D2E' },
  { id: 9, position: [0, 1.45, -28], color: '#FFFFFF' },
  { id: 10, position: [-3.8, 1.45, -38.5], color: '#E11D2E' },
  { id: 11, position: [3.8, 1.45, -38.5], color: '#FFFFFF' },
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
  const props: DynamicPropDef[] = [];

  // 1. Knockable RENDERX 3D block letters staged inside Entry Bay 1
  const letters = ['R', 'E', 'N', 'D', 'E', 'R', 'X'];
  const letterColors = ['#18181B', '#232328', '#18181B', '#232328', '#18181B', '#7F1D1D', '#E11D2E'];
  const spacing = 1.65;
  const startX = -((letters.length - 1) * spacing) / 2;
  letters.forEach((char, idx) => {
    props.push({
      id: `letter-${idx}`,
      kind: 'letter',
      letter: char,
      position: [startX + idx * spacing, 1.05, 25.5],
      size: [1.35, 2.1, 0.65],
      radius: 0.66,
      halfHeight: 1.05,
      mass: 1.25,
      color: letterColors[idx],
      accent: '#FFFFFF',
    });
  });

  // 2. 10 Studio Light Bowling Pins lined right down the sunlit mid-corridor!
  const pinStartZ = 6.2;
  const pinRowSpacing = 1.2;
  const pinColSpacing = 1.05;
  let pinIdx = 0;
  for (let row = 0; row < 4; row++) {
    const count = row + 1;
    const z = pinStartZ - row * pinRowSpacing;
    const xOffset = -((count - 1) * pinColSpacing) / 2;
    for (let col = 0; col < count; col++) {
      props.push({
        id: `pin-${pinIdx++}`,
        kind: 'pin',
        position: [xOffset + col * pinColSpacing, 0.85, z],
        size: [0.46, 1.7, 0.46],
        radius: 0.34,
        halfHeight: 0.85,
        mass: 0.7,
        color: '#FFFFFF',
        accent: row % 2 === 0 ? '#E11D2E' : '#7F1D1D',
      });
    }
  }

  // 3. 8 Stacked gallery crates tucked neatly beside the bulkhead columns
  const crateColors = ['#E11D2E', '#232328', '#7F1D1D', '#18181B'];
  const stacks: Array<[number, number]> = [
    [-5.8, 30.8],
    [5.8, 30.8],
  ];
  let crateIdx = 0;
  stacks.forEach(([sx, sz], stackNum) => {
    const s = 0.92;
    const layout: Array<[number, number, number]> = [
      [-s * 0.56, s * 0.5, 0],
      [s * 0.56, s * 0.5, 0],
      [0, s * 0.5, -s * 0.95],
      [0, s * 1.44, -s * 0.25],
    ];
    layout.forEach(([dx, dy, dz], i) => {
      props.push({
        id: `crate-${crateIdx++}`,
        kind: 'crate',
        position: [sx + dx, dy, sz + dz],
        size: [s, s, s],
        radius: 0.55,
        halfHeight: s * 0.5,
        mass: 0.95,
        color: crateColors[(stackNum + i) % crateColors.length],
        accent: '#050505',
      });
    });
  });

  // 4. 4 Tumbling film reels down the corridor wings
  const reelPositions: Array<[number, number, string]> = [
    [-5.4, -2.5, '#E11D2E'],
    [5.4, -2.5, '#7F1D1D'],
    [-4.8, -16.5, '#27272A'],
    [4.8, -16.5, '#E11D2E'],
  ];
  reelPositions.forEach(([rx, rz, color], idx) => {
    props.push({
      id: `reel-${idx}`,
      kind: 'reel',
      position: [rx, 0.52, rz],
      size: [1.35, 0.52, 1.35],
      radius: 0.72,
      halfHeight: 0.52,
      mass: 1.15,
      color,
      accent: '#FFFFFF',
    });
  });

  return props;
}
