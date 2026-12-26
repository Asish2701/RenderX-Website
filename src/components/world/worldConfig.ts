import type { ZoneId, GarmentId, ProductId } from '@/store/useWorldStore';

export type Vec3 = [number, number, number];

export interface ZoneMeta {
  id: ZoneId;
  index: string;
  label: string;
  shortLabel: string;
  eyebrow: string;
  summary: string;
  position: Vec3;
  rotY: number;
  cameraPos: Vec3;
  cameraTarget: Vec3;
  portalRadius: number;
  serviceSlug: string;
}

export const HERO_CAMERA: { pos: Vec3; target: Vec3 } = {
  pos: [0.0, 2.55, 9.4],
  target: [0.0, 2.2, 0.0],
};

export const WORLD_ZONES: ZoneMeta[] = [
  {
    id: 'apparel',
    index: '01',
    label: 'Apparel Wardrobe',
    shortLabel: 'Apparel',
    eyebrow: 'RenderX Originals & Concepts',
    summary: 'Open the studio wardrobe to inspect garments in 360° with real front and back print artwork.',
    position: [-12.22, 0.0, -4.45],
    rotY: 1.222,
    cameraPos: [-7.54, 1.86, -2.24],
    cameraTarget: [-12.22, 1.66, -4.45],
    portalRadius: 2.5,
    serviceSlug: 'apparel-web-3d',
  },
  {
    id: 'product',
    index: '02',
    label: 'Product Showroom',
    shortLabel: 'Products',
    eyebrow: 'Packaging & Fragrance Concepts',
    summary: 'Rotating plinth showcase featuring the Brewva coffee bag & cup alongside French Essence and Lavie Luxe flacons.',
    position: [-10.94, 0.0, 7.38],
    rotY: 2.164,
    cameraPos: [-6.9, 1.92, 4.1],
    cameraTarget: [-10.94, 1.32, 7.38],
    portalRadius: 2.4,
    serviceSlug: 'brand-identity',
  },
  {
    id: 'video',
    index: '03',
    label: 'Video & Motion',
    shortLabel: 'Video',
    eyebrow: 'Cinema & Motion Cuts',
    summary: 'Cinema camera rig and curved screening array opening real Google Drive reel previews on click.',
    position: [-5.32, 0.0, -13.17],
    rotY: 0.384,
    cameraPos: [-2.75, 2.08, -6.55],
    cameraTarget: [-5.32, 1.72, -13.17],
    portalRadius: 2.7,
    serviceSlug: 'video-editing',
  },
  {
    id: 'podcast',
    index: '04',
    label: 'Podcast Studio',
    shortLabel: 'Podcasts',
    eyebrow: 'Immersive Media Production',
    summary: 'Acoustic stage with SAMARTH / SAFALYA 2026 backdrop, dual boom mics, softbox key light, and episode links.',
    position: [5.39, 0.0, -13.35],
    rotY: -0.384,
    cameraPos: [3.0, 2.38, -5.2],
    cameraTarget: [5.39, 1.72, -13.35],
    portalRadius: 2.7,
    serviceSlug: 'podcast-production',
  },
  {
    id: 'brand',
    index: '05',
    label: 'Brand Identity',
    shortLabel: 'Branding',
    eyebrow: 'Brewva Case Study & Systems',
    summary: 'Stationery, kraft bag, clipboard menu, tri-fold brochure, and rigid gift box that assemble on entry.',
    position: [12.22, 0.0, -4.45],
    rotY: -1.222,
    cameraPos: [7.94, 2.48, -2.89],
    cameraTarget: [12.22, 1.05, -4.45],
    portalRadius: 2.5,
    serviceSlug: 'brand-identity',
  },
  {
    id: 'web',
    index: '06',
    label: 'Websites & Apps',
    shortLabel: 'Web & Apps',
    eyebrow: 'Digital Product Showcase',
    summary: 'Sculpted floating devices displaying real RenderX screens and verified QBLOCKS showcase highlights.',
    position: [11.11, 0.0, 7.49],
    rotY: -2.164,
    cameraPos: [5.2, 2.05, 3.65],
    cameraTarget: [11.11, 1.72, 7.49],
    portalRadius: 2.5,
    serviceSlug: 'apparel-web-3d',
  },
  {
    id: 'contact',
    index: '07',
    label: 'Start a Project',
    shortLabel: 'Contact',
    eyebrow: 'About & Connect Now',
    summary: 'The RenderX monogram dissolves into light around our direct contact hub and project brief drawer.',
    position: [0.0, 2.15, 0.0],
    rotY: 0.0,
    cameraPos: [0.0, 2.05, 8.2],
    cameraTarget: [0.0, 2.15, 0.0],
    portalRadius: 2.4,
    serviceSlug: 'video-editing',
  },
];

export const ZONE_MAP: Record<ZoneId, ZoneMeta> = Object.fromEntries(
  WORLD_ZONES.map((z) => [z.id, z]),
) as Record<ZoneId, ZoneMeta>;

export interface ScrollKeyframe {
  t: number;
  pos: Vec3;
  target: Vec3;
}

export const SCROLL_KEYFRAMES: ScrollKeyframe[] = [
  { t: 0.0, pos: [0.0, 2.55, 9.4], target: [0.0, 2.2, 0.0] },
  { t: 0.12, pos: [-3.8, 2.75, 8.1], target: [-1.2, 1.95, 0.6] },
  { t: 0.24, pos: [-6.9, 1.92, 4.1], target: [-10.94, 1.32, 7.38] },
  { t: 0.37, pos: [-7.54, 1.86, -2.24], target: [-12.22, 1.66, -4.45] },
  { t: 0.5, pos: [-2.75, 2.08, -6.55], target: [-5.32, 1.72, -13.17] },
  { t: 0.63, pos: [3.0, 2.38, -5.2], target: [5.39, 1.72, -13.35] },
  { t: 0.76, pos: [7.94, 2.48, -2.89], target: [12.22, 1.05, -4.45] },
  { t: 0.88, pos: [5.2, 2.05, 3.65], target: [11.11, 1.72, 7.49] },
  { t: 1.0, pos: [0.0, 2.05, 8.2], target: [0.0, 2.15, 0.0] },
];

export interface GarmentSpec {
  id: GarmentId;
  title: string;
  collection: string;
  style: 'polo' | 'tee';
  rackX: number;
  baseColor: string;
  hasColorToggle: boolean;
  description: string;
  note?: string;
}

export const GARMENT_SPECS: GarmentSpec[] = [
  {
    id: 'loving-wisdom',
    title: 'Loving Wisdom Polo',
    collection: 'RenderX Originals',
    style: 'polo',
    rackX: -0.82,
    baseColor: '#141417',
    hasColorToggle: false,
    description:
      'Black polo pairing the cream XR monogram crest on the chest with the anatomical heart and barcode graphic on the back.',
  },
  {
    id: 'flower-tee',
    title: 'Flower Tee',
    collection: 'RenderX Originals',
    style: 'tee',
    rackX: 0.0,
    baseColor: '#141417',
    hasColorToggle: false,
    description:
      'Black crewneck tee showcasing the sunflower editorial graphic on the back.',
    note:
      'Only a side-profile model photo exists in the source PDF — flat front/back print files are requested in MISSING_INFO.md.',
  },
  {
    id: 'cinematic-archive',
    title: 'The Cinematic Archive Tee',
    collection: 'Fan / Editorial Concept',
    style: 'tee',
    rackX: 0.82,
    baseColor: '#151518',
    hasColorToggle: true,
    description:
      'Editorial grid tribute tee with color-variant artwork in Black and White.',
    note:
      'Unofficial editorial tribute concept — not affiliated with or endorsed by Marvel Studios.',
  },
];

export interface ProductSpec {
  id: ProductId;
  title: string;
  category: string;
  summary: string;
  badge: string;
}

export const PRODUCT_SPECS: ProductSpec[] = [
  {
    id: 'brewva',
    title: 'Brewva — Calm Brew',
    category: 'Branding Case Study',
    badge: 'Coffee Packaging',
    summary:
      'Gusseted kraft coffee pouch and ceramic latte cup dressed in the verified Brewva slow-coffee identity.',
  },
  {
    id: 'french-essence',
    title: 'French Essence — Charm',
    category: 'Sample / Concept Study',
    badge: 'Amber Glass Flacon',
    summary:
      'Amber glass teardrop bottle with spherical gold cap, crimped atomizer collar, and clean label crop.',
  },
  {
    id: 'lavie-luxe',
    title: 'Lavie Luxe — Lily',
    category: 'Sample / Concept Study',
    badge: 'Rose Crystal Flacon',
    summary:
      'Faceted rose-tinted glass bottle with gold collar, rectangular crystal cap, and minimalist front mark.',
  },
];

export const BREWVA_SWATCHES = [
  { name: 'Sand Beige', hex: '#F0E1D0', textDark: true },
  { name: 'Coffee Brown', hex: '#492F2A', textDark: false },
  { name: 'Olive Green', hex: '#7F8864', textDark: true },
  { name: 'Off White', hex: '#FEFEFD', textDark: true },
] as const;

export const EXTRA_DRIVE_FOLDERS = [
  { label: 'Graphics Work', url: 'https://drive.google.com/drive/u/0/folders/12YnJvn-zZ6M5zanjYuguzYCCQtWQcdcz' },
  { label: 'SaaS Marketing Work', url: 'https://drive.google.com/drive/u/0/folders/1KENz9VKRA-jtaMZ1K4K3oM2f1v_ms4Nu' },
  { label: '3D Renders & Reveals', url: 'https://drive.google.com/drive/folders/1qSP43Mxf-mQ2GYklv9DMYJP62DRP_iPB' },
  { label: 'Logo Reveal Animation', url: 'https://drive.google.com/drive/folders/1xlOClxQC3pgCjiuA0ognFHyddk3Y9ovc' },
  { label: 'Motion Graphics', url: 'https://drive.google.com/drive/folders/19rkWONPKISUWuRI-nAjIuYQJ1vKwSlVn' },
  { label: 'Archive Folder 06', url: 'https://drive.google.com/drive/u/4/folders/1LDGdj-ddkoOUelE3vBFhWjiVUupAfGNS' },
  { label: 'Archive Folder 07', url: 'https://drive.google.com/drive/folders/1XHyqhX1YVgqqg54zPjuhfZePT4aQ7Mph' },
  { label: 'Archive Folder 08', url: 'https://drive.google.com/drive/folders/1ENk3kzO1U22gC4TBF7D18ljMD1geQqT3' },
] as const;
