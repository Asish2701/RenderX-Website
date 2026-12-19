export interface ServiceItem {
  id: string;
  index: string;
  title: string;
  tagline: string;
  description: string;
  deliverables: string[];
  accent: string;
}

export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  category: string;
  year: string;
  client: string;
  summary: string;
  tools: string[];
  accent: string;
  secondaryAccent: string;
  deliverableType: string;
  reelUrl: string;
  driveFileId?: string;
  driveFolderUrl?: string;
}

export const PORTFOLIO_DRIVE_URL =
  'https://drive.google.com/drive/folders/1qSC-NY4op0OhfC22b7Zbyr9I2yX3LH_X';

export interface DriveVaultCategory {
  title: string;
  countLabel: string;
  highlights: string[];
  folderUrl: string;
  accent: string;
}

export const DRIVE_VAULT_CATEGORIES: DriveVaultCategory[] = [
  {
    title: 'Motion Graphics',
    countLabel: '5 reels',
    highlights: ['Final - SaaSWAVE', '3D style', 'Story telling', 'Reel for IIC TMSL'],
    folderUrl: 'https://drive.google.com/drive/folders/19rkWONPKISUWuRI-nAjIuYQJ1vKwSlVn',
    accent: '#E11D2E',
  },
  {
    title: '3D Renders & Reveals',
    countLabel: '3 reels',
    highlights: ['Can animation 3d', 'MerchReveal_1', 'MerchReveal_2'],
    folderUrl: 'https://drive.google.com/drive/folders/1qSP43Mxf-mQ2GYklv9DMYJP62DRP_iPB',
    accent: '#FFFFFF',
  },
  {
    title: 'Logo Reveal Animation',
    countLabel: '2 reels',
    highlights: ['Custom intro for rana10076', 'Enigma Dance Crew'],
    folderUrl: 'https://drive.google.com/drive/folders/1xlOClxQC3pgCjiuA0ognFHyddk3Y9ovc',
    accent: '#E11D2E',
  },
  {
    title: 'Flow & Commercial Edits',
    countLabel: '2 reels',
    highlights: ['ResetWithCoke spot', 'Culinary Dosa (Vivo v29)'],
    folderUrl: 'https://drive.google.com/drive/folders/1vGiBqTzu-Av-q9yrghr8h4oi6xa1ko1b',
    accent: '#A1A1AA',
  },
  {
    title: 'Stream Pack',
    countLabel: '1 reel',
    highlights: ['Anime-like stream opening'],
    folderUrl: 'https://drive.google.com/drive/folders/1LtYLF7jwlsZsjComaMolBURKzu6Qv6Iv',
    accent: '#7F1D1D',
  },
];

export const STUDIO_INFO = {
  name: 'RenderX',
  fullName: 'RenderX Visuals',
  founded: 'January 2026',
  location: 'Kolkata, India',
  tagline: 'Visual Storytelling, Branding & Motion Craft in Full Dimension.',
  subtagline:
    'We design kinetic brand worlds, high-retention edits, and scroll-stopping visual systems built for modern digital audiences.',
  email: 'asish.off@gmail.com',
  phone: '+91 8535924784',
  socials: [
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/asishsharma27' },
    { label: 'GitHub', href: 'https://github.com/Asish2701' },
    { label: 'Portfolio', href: 'https://asish-sharma-portfolio.vercel.app/' },
  ],
  creativeStack: [
    'After Effects',
    'Premiere Pro',
    'Photoshop',
    'Illustrator',
    'FFmpeg',
    'Three.js / WebGL',
  ],
};

export const SECTIONS = [
  { id: 'hero', code: '01', label: 'Core' },
  { id: 'studio', code: '02', label: 'Studio DNA' },
  { id: 'services', code: '03', label: 'Capabilities' },
  { id: 'work', code: '04', label: 'Selected Works' },
  { id: 'contact', code: '05', label: 'Launchpad' },
];

export const SERVICES: ServiceItem[] = [
  {
    id: 'visual-storytelling',
    index: '01',
    title: 'Visual Storytelling & Video',
    tagline: 'Frame-accurate pacing that holds attention.',
    description:
      'Commercial reels, brand films, and short-form vertical narratives engineered with cinematic sound design, crisp motion typography, and rhythmic editing.',
    deliverables: ['Brand Films', 'Reels & Shorts', 'Color Grading', 'Sound Design'],
    accent: '#E11D2E',
  },
  {
    id: 'brand-identity',
    index: '02',
    title: 'Brand Identity & Systems',
    tagline: 'Unmistakable visual languages across every touchpoint.',
    description:
      'From signature typography and color architecture to full social kits and packaging systems that make emerging brands look iconic from day one.',
    deliverables: ['Logo & Marks', 'Brand Guidelines', 'Art Direction', 'Packaging'],
    accent: '#FFFFFF',
  },
  {
    id: 'social-marketing',
    index: '03',
    title: 'Social Media Marketing',
    tagline: 'Creative strategy built for organic velocity.',
    description:
      'End-to-end content pipelines, hook frameworks, carousel systems, and campaign rollouts designed to turn viewers into loyal communities.',
    deliverables: ['Content Strategy', 'Campaign Rollouts', 'Carousel Kits', 'Launch Assets'],
    accent: '#A1A1AA',
  },
  {
    id: 'motion-vfx',
    index: '04',
    title: 'Motion Design & 3D Web',
    tagline: 'Interactive visuals that move with intent.',
    description:
      'Kinetic title sequences, After Effects compositing, product reveals, and interactive WebGL/Three.js web experiences that elevate digital launches.',
    deliverables: ['2D/3D Motion', 'Title Sequences', 'Interactive WebGL', 'Launch Microsites'],
    accent: '#7F1D1D',
  },
];

// Featured reels pulled directly from the RenderX Visuals Google Drive portfolio.
export const PROJECTS: ProjectItem[] = [
  {
    id: 'project-cinema',
    index: '01',
    title: 'Cinema Showcase',
    category: 'Visual Storytelling & Grading',
    year: '2026',
    client: 'RenderX Visuals',
    summary:
      'Flagship cinematic reel combining atmospheric pacing, precision sound design, and moody color craft from our Cinema showcase cut.',
    tools: ['Premiere Pro', 'After Effects', 'FFmpeg'],
    accent: '#E11D2E',
    secondaryAccent: '#7F1D1D',
    deliverableType: 'Cinema.mp4 · Hero Cut',
    reelUrl: 'https://drive.google.com/file/d/1mZaLjoA-CzYpkLawEtMh-6ovjfErn6qQ/view',
    driveFileId: '1mZaLjoA-CzYpkLawEtMh-6ovjfErn6qQ',
    driveFolderUrl: PORTFOLIO_DRIVE_URL,
  },
  {
    id: 'project-compx',
    index: '02',
    title: 'CompX Motion Edit',
    category: 'Compositing & VFX',
    year: '2026',
    client: 'RenderX Visuals',
    summary:
      'High-impact compositing reel showcasing layered visual effects, crisp speed-ramps, and energetic motion graphics synced tightly to audio.',
    tools: ['After Effects', 'Premiere Pro', 'Photoshop'],
    accent: '#FFFFFF',
    secondaryAccent: '#E11D2E',
    deliverableType: 'CompX.mp4 · VFX & Motion',
    reelUrl: 'https://drive.google.com/file/d/1GCAyMLLsMlAFV-L8K09y7hu22wFG67ge/view',
    driveFileId: '1GCAyMLLsMlAFV-L8K09y7hu22wFG67ge',
    driveFolderUrl: PORTFOLIO_DRIVE_URL,
  },
  {
    id: 'project-merch-3d',
    index: '03',
    title: '3D Product & Merch Reveal',
    category: '3D Renders & Product Reveal',
    year: '2025',
    client: 'RenderX 3D Lab',
    summary:
      'Sleek 3D merchandise reveal crafted for high-retention social drops—paired with our Can Animation 3D and MerchReveal series inside the Drive vault.',
    tools: ['3D Render', 'After Effects', 'Color Grade'],
    accent: '#E11D2E',
    secondaryAccent: '#A1A1AA',
    deliverableType: 'MerchReveal_2.mp4 · 3D Drop',
    reelUrl: 'https://drive.google.com/file/d/1-Fs_SUI5gIQ3oaV3TwnDYxK_SNjz1RQJ/view',
    driveFileId: '1-Fs_SUI5gIQ3oaV3TwnDYxK_SNjz1RQJ',
    driveFolderUrl: 'https://drive.google.com/drive/folders/1qSP43Mxf-mQ2GYklv9DMYJP62DRP_iPB',
  },
  {
    id: 'project-mist-flow',
    index: '04',
    title: 'Mist & Flow Reel',
    category: 'Rhythmic Editing & Flow',
    year: '2026',
    client: 'RenderX Visuals',
    summary:
      'Atmosphere-first edit blending smooth transitions, flow-driven cuts, and kinetic rhythm—part of our Mist, Doom v6, and commercial Flow collection.',
    tools: ['Premiere Pro', 'After Effects', 'Sound Design'],
    accent: '#7F1D1D',
    secondaryAccent: '#E11D2E',
    deliverableType: 'Mist.mp4 · Showcase Cut',
    reelUrl: 'https://drive.google.com/file/d/1_FBgTVvdkfrMGb_ksMOtzl9TlepIM7GE/view',
    driveFileId: '1_FBgTVvdkfrMGb_ksMOtzl9TlepIM7GE',
    driveFolderUrl: PORTFOLIO_DRIVE_URL,
  },
];
