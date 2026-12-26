export interface PhoneContact {
  display: string;
  tel: string;
}

export interface SocialLink {
  label: string;
  handle: string;
  href: string;
}

export interface CreativeStack {
  verifiedProductionTools: string[];
  extendedDigitalPipeline: string[];
}

export interface StudioInfo {
  name: string;
  fullName: string;
  tagline: string;
  subtagline: string;
  description: string;
  audienceStatement: string;
  closingCta: string;
  email: string;
  /** Primary phone string kept for legacy UI callers. */
  phone: string;
  phones: string[];
  phoneLinks: PhoneContact[];
  linktree: string;
  instagram: string;
  instagramHandle: string;
  linkedin: string;
  qblocksPostUrl: string;
  socials: SocialLink[];
  creativeStack: CreativeStack;
  /** Kept optional and unset until RenderX confirms founding year and location. */
  founded?: string;
  location?: string;
}

export interface ServiceItem {
  id: string;
  slug: string;
  index: string;
  title: string;
  shortName: string;
  tagline: string;
  description: string;
  deliverables: string[];
  portfolioHref: string;
  accent: string;
}

export interface WorkflowStep {
  index: string;
  title: string;
  tagline: string;
  description: string;
}

export interface PodcastEpisode {
  id: string;
  index: string;
  channel: string;
  title: string;
  titleTruncated?: boolean;
  duration: string;
  url: string;
  thumbnail: string;
  thumbnailWidth: number;
  thumbnailHeight: number;
  badge: string;
}

export interface InsightDetail {
  label: string;
  value: string;
  delta?: string;
}

export interface InsightMetricCard {
  id: string;
  label: string;
  dateWindow: string;
  primaryValue: string;
  primaryLabel: string;
  delta?: string;
  details: InsightDetail[];
  image: string;
  imageWidth: number;
  imageHeight: number;
  alt: string;
}

export interface StageSpotlight {
  badge: string;
  title: string;
  caption: string;
  image: string;
  imageWidth: number;
  imageHeight: number;
  alt: string;
  visibleElements: string[];
}

export interface PodcastData {
  headline: string;
  subhead: string;
  tagline: string;
  capabilities: string[];
  vision: string;
  stageSpotlight: StageSpotlight;
  episodes: PodcastEpisode[];
  insights: InsightMetricCard[];
  insightsBadge: string;
  insightsDisclosure: string;
}

export interface PaletteSwatch {
  name: string;
  hex: string;
  textColor: string;
}

export interface CaseStudyAsset {
  id: string;
  title: string;
  caption: string;
  image: string;
  width: number;
  height: number;
  alt: string;
  note?: string;
  maxDisplayWidth?: number;
}

export interface BrandingCaseStudy {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  description: string;
  palette: PaletteSwatch[];
  assets: CaseStudyAsset[];
}

export interface ApparelItem {
  id: string;
  title: string;
  image: string;
  width: number;
  height: number;
  alt: string;
  aspectNote?: string;
}

export interface ApparelCollection {
  id: string;
  name: string;
  badge: string;
  description: string;
  meta: { label: string; value: string }[];
  disclaimer?: string;
  items: ApparelItem[];
}

export interface GraphicsSampleItem {
  id: string;
  title: string;
  badge: string;
  image: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
}

export interface GraphicsSamplesData {
  badge: string;
  footnote: string;
  maxCardWidth: number;
  items: GraphicsSampleItem[];
}

export interface CollaborationItem {
  id: string;
  partners: string;
  badge: string;
  title: string;
  quote: string;
  hashtags: string[];
  sourceUrl: string;
  sourceLabel: string;
  note: string;
}

export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  category: string;
  /** Omitted on active items until exact completion years are verified. */
  year?: string;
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

export interface DriveVaultCategory {
  title: string;
  countLabel: string;
  highlights: string[];
  folderUrl: string;
  accent: string;
  note?: string;
}

export interface SectionDef {
  id: string;
  code: string;
  label: string;
}

export const PORTFOLIO_DRIVE_URL =
  'https://drive.google.com/drive/folders/1qSC-NY4op0OhfC22b7Zbyr9I2yX3LH_X';

export const STUDIO_INFO: StudioInfo = {
  name: 'RenderX',
  fullName: 'RenderX Visuals',
  tagline: 'YOUR IMAGINATION OUR CREATION',
  subtagline:
    'Serving both tech and lifestyle brands with clarity, structure, and visuals that communicate with purpose.',
  description:
    'A company that creates videos, motion graphics, websites, apps, and complete digital content with professional editing, marketing and production.',
  audienceStatement:
    'Serving both tech and lifestyle brands, our graphic productions are crafted to capture the true essence and personality of every brand.',
  closingCta: 'Start your next big move with US.',
  email: 'renderx.vs@gmail.com',
  phone: '95698 87155',
  phones: ['95698 87155', '74882 91067'],
  phoneLinks: [
    { display: '95698 87155', tel: '9569887155' },
    { display: '74882 91067', tel: '7488291067' },
  ],
  linktree: 'https://linktr.ee/renderx.vs',
  instagram: 'https://www.instagram.com/renderx.visuals/',
  instagramHandle: '@renderx.visuals',
  linkedin: 'https://www.linkedin.com/company/renderx-visuals',
  qblocksPostUrl: 'https://lnkd.in/p/d2_9fCN6',
  socials: [
    {
      label: 'Instagram',
      handle: '@renderx.visuals',
      href: 'https://www.instagram.com/renderx.visuals/',
    },
    {
      label: 'LinkedIn',
      handle: 'company/renderx-visuals',
      href: 'https://www.linkedin.com/company/renderx-visuals',
    },
    {
      label: 'Linktree',
      handle: 'linktr.ee/renderx.vs',
      href: 'https://linktr.ee/renderx.vs',
    },
  ],
  creativeStack: {
    verifiedProductionTools: [
      'After Effects',
      'Photoshop',
      'Premiere Pro',
      'Blender',
    ],
    extendedDigitalPipeline: [
      'Illustrator',
      'FFmpeg',
      'Three.js / WebGL',
    ],
  },
};

// Unified 01–06 numbering matching CONTENT_PLAN.md and /sanctuary pavilions.
export const SECTIONS: SectionDef[] = [
  { id: 'plaza', code: '01', label: 'Plaza' },
  { id: 'gallery', code: '02', label: 'Gallery' },
  { id: 'studio', code: '03', label: 'Studio DNA' },
  { id: 'work', code: '04', label: 'Works' },
  { id: 'services', code: '05', label: 'Capabilities' },
  { id: 'contact', code: '06', label: 'Launchpad' },
];

export const SERVICES: ServiceItem[] = [
  {
    id: 'video-editing',
    slug: 'video-editing',
    index: '01',
    title: 'Video Editing & Production',
    shortName: 'Video Editing',
    tagline: 'Frame-accurate pacing built to hold attention.',
    description:
      'Brand films, short-form vertical edits, rhythmic cuts, color grading, and clean sound design tailored for digital platforms.',
    deliverables: ['Brand Films', 'Reels & Shorts', 'Color Grading', 'Sound Design'],
    portfolioHref: '/portfolio#reels',
    accent: '#F87171',
  },
  {
    id: 'podcast-production',
    slug: 'podcast-production',
    index: '02',
    title: 'Podcast Production',
    shortName: 'Podcast Production',
    tagline: 'Visual Storytelling | Set Curation | High-Fidelity Audio',
    description:
      'End-to-end visual framing for spoken-word shows and live stages—combining curated lighting, multi-camera setups, crisp audio, and rhythmic edits.',
    deliverables: ['Set Curation', 'Multi-Cam Recording', 'Episode Editing', 'Social Cutdowns'],
    portfolioHref: '/portfolio#podcasts',
    accent: '#F8E3C7',
  },
  {
    id: 'brand-identity',
    slug: 'brand-identity',
    index: '03',
    title: 'Brand Identity & Systems',
    shortName: 'Brand Identity',
    tagline: 'Clarity and structure across every brand touchpoint.',
    description:
      'Logo systems, color palettes, typography direction, packaging concepts, and launch kits that give brands a consistent visual identity.',
    deliverables: ['Logo & Marks', 'Art Direction', 'Packaging Systems', 'Brand Kits'],
    portfolioHref: '/portfolio#branding',
    accent: '#E4E4E7',
  },
  {
    id: 'motion-graphics',
    slug: 'motion-graphics',
    index: '04',
    title: 'Motion Graphics & Logo Reveals',
    shortName: 'Motion Graphics',
    tagline: 'Kinetic design and 3D reveals with clear intent.',
    description:
      'After Effects compositing, Blender product reveals, custom logo idents, title sequences, and stream opening packs built to move with purpose.',
    deliverables: ['2D / 3D Motion', 'Logo Reveals', 'Title Sequences', 'Stream Packs'],
    portfolioHref: '/portfolio#reels',
    accent: '#F87171',
  },
  {
    id: 'graphic-visuals',
    slug: 'graphic-visuals',
    index: '05',
    title: 'Graphic & Marketing Visuals',
    shortName: 'Graphic Visuals',
    tagline: 'Campaign posters and social assets built for clarity.',
    description:
      'Social media rollouts, promotional posters, carousel kits, and marketing graphics crafted for both tech and lifestyle brands.',
    deliverables: ['Social Rollouts', 'Campaign Posters', 'Carousel Kits', 'Launch Assets'],
    portfolioHref: '/portfolio#graphics',
    accent: '#F8E3C7',
  },
  {
    id: 'apparel-web-3d',
    slug: 'apparel-web-3d',
    index: '06',
    title: 'Apparel Design, Websites & 3D Web',
    shortName: 'Apparel & Web',
    tagline: 'From print-ready garments to interactive web experiences.',
    description:
      'Graphic apparel collections, modern websites, apps, and interactive Three.js / WebGL product or portfolio launches like our 3D Sanctuary.',
    deliverables: ['Apparel Graphics', 'Websites & Apps', 'Interactive WebGL', 'Launch Experiences'],
    portfolioHref: '/portfolio#apparel',
    accent: '#A1A1AA',
  },
];

// Exact 3 verified workflow steps from Podcast PDF p.4 / Main PDF p.9.
export const WORKFLOW_STEPS: WorkflowStep[] = [
  {
    index: '01',
    title: 'Conceptualization',
    tagline: 'Framing the episode narrative.',
    description:
      'Aligning on story arc, visual tone, audience intent, and structured direction before cameras roll or assets enter production.',
  },
  {
    index: '02',
    title: 'Technical Design',
    tagline: 'Precision lighting and sound acoustics.',
    description:
      'Setting up controlled lighting, clear camera framing, and clean acoustic capture so every frame carries intent straight out of production.',
  },
  {
    index: '03',
    title: 'Post-Production',
    tagline: 'Color grading and rhythmic editing.',
    description:
      'Shaping pacing, color balance, graphics, and sound mix into polished deliverables built to hold viewer attention.',
  },
];

export const WORKFLOW_NOTE =
  'Adapted from our podcast & media production deck; scope adjusts per brief for branding, apparel, and web projects.';

export const PODCAST_DATA: PodcastData = {
  headline: 'Immersive Media Production',
  subhead: '[ Scaling Dialogue Into Digital Culture ]',
  tagline: "We don't just capture a conversation; we engineer a brand's presence.",
  capabilities: ['Visual Storytelling', 'Set Curation', 'High-Fidelity Audio'],
  vision: 'Professionalism at every frame.',
  stageSpotlight: {
    badge: 'Live Podcast Set',
    title: 'SAMARTH · SAFALYA 2026 Stage Setup',
    caption:
      'Stage photograph showing the crimson SAMARTH backdrop, SAFALYA 2026 overhead banner, dual Books by Anil Swarup standing banners, two-seat interview layout, Godox softbox with smartphone rig, and DSLR camera on tripod.',
    image: '/portfolio/podcasts/samarth-stage-setup.webp',
    imageWidth: 1400,
    imageHeight: 1050,
    alt: 'Live podcast stage setup featuring a crimson SAMARTH backdrop, SAFALYA 2026 overhead banner, Books by Anil Swarup standing banners, two interview chairs, softbox lighting, and camera rigs.',
    visibleElements: [
      'SAMARTH backdrop',
      'SAFALYA 2026 overhead banner',
      'Books by Anil Swarup banners',
      'Godox softbox + smartphone rig',
      'DSLR camera on tripod',
    ],
  },
  episodes: [
    {
      id: 'ep-gpsir',
      index: '01',
      channel: '@GPsir',
      title: "Stop Running Behind Placements — Here's What @GPsir Really Thinks!",
      duration: '30:46',
      url: 'https://youtu.be/h3gLK2kGqeM?si=-D3LkfvcRzp1mtR5',
      thumbnail: '/portfolio/podcasts/episode-gpsir-thumb.webp',
      thumbnailWidth: 353,
      thumbnailHeight: 264,
      badge: 'Podcast Production',
    },
    {
      id: 'ep-5mineng',
      index: '02',
      channel: '@5MinutesEngineering',
      title: "Students Are Doing This Wrong - @5MinutesEngineering's message ...",
      titleTruncated: true,
      duration: '50:31',
      url: 'https://www.youtube.com/watch?v=mBOgDZJps6M',
      thumbnail: '/portfolio/podcasts/episode-5mineng-thumb.webp',
      thumbnailWidth: 340,
      thumbnailHeight: 261,
      badge: 'Podcast Production',
    },
  ],
  insightsBadge: 'Reported Insights Snapshot',
  insights: [
    {
      id: 'insights-views',
      label: 'Views',
      dateWindow: '20 Dec - 14 Feb',
      primaryValue: '274,296',
      primaryLabel: 'Views',
      details: [
        { label: 'Followers', value: '71.8%' },
        { label: 'Non-followers', value: '28.2%' },
        { label: 'Accounts reached', value: '30,330', delta: '+8.8%' },
      ],
      image: '/portfolio/podcasts/insights-views.webp',
      imageWidth: 721,
      imageHeight: 835,
      alt: 'Instagram Insights Views screenshot showing 274,296 views from 20 Dec to 14 Feb, with 71.8% followers, 28.2% non-followers, and 30,330 accounts reached.',
    },
    {
      id: 'insights-interactions',
      label: 'Interactions',
      dateWindow: '20 Dec - 28 Feb',
      primaryValue: '13,570',
      primaryLabel: 'Interactions',
      details: [
        { label: 'Followers', value: '76.3%' },
        { label: 'Non-followers', value: '23.7%' },
      ],
      image: '/portfolio/podcasts/insights-interactions.webp',
      imageWidth: 720,
      imageHeight: 714,
      alt: 'Instagram Insights Interactions screenshot showing 13,570 interactions from 20 Dec to 28 Feb, with 76.3% followers and 23.7% non-followers.',
    },
    {
      id: 'insights-profile-activity',
      label: 'Profile Activity',
      dateWindow: 'vs 24 Oct - 19 Dec',
      primaryValue: '5,965',
      primaryLabel: 'Profile activity',
      delta: '+12.6%',
      details: [
        { label: 'Profile visits', value: '5,867', delta: '+12.4%' },
        { label: 'External link taps', value: '98', delta: '+27.3%' },
      ],
      image: '/portfolio/podcasts/insights-profile-activity.webp',
      imageWidth: 720,
      imageHeight: 296,
      alt: 'Instagram Insights Profile activity screenshot showing 5,965 total activity (+12.6%), 5,867 profile visits (+12.4%), and 98 external link taps (+27.3%) versus 24 Oct to 19 Dec.',
    },
  ],
  insightsDisclosure:
    'Year and account handle are not shown on the screenshots, and date windows differ between Views (ends 14 Feb) and Interactions (ends 28 Feb).',
};

// Brewva branding case study — clean cropped assets + ACTUAL sampled swatches ONLY.
export const BREWVA_CASE_STUDY: BrandingCaseStudy = {
  id: 'brewva',
  title: 'Brewva — Slow Coffee Culture',
  subtitle: 'Visual identity, packaging, menu, social, and signage exploration',
  badge: 'Branding Case Study',
  description:
    'Clean photo and layout panels extracted from the Brewva branding presentation board, paired with the actual color swatches sampled directly from the artwork.',
  palette: [
    { name: 'Sand Beige', hex: '#F0E1D0', textColor: '#231F20' },
    { name: 'Coffee Brown', hex: '#492F2A', textColor: '#F8E3C7' },
    { name: 'Olive Green', hex: '#7F8864', textColor: '#FFFFFF' },
    { name: 'Off White', hex: '#FEFEFD', textColor: '#231F20' },
  ],
  assets: [
    {
      id: 'brewva-cover',
      title: 'Case Study Cover',
      caption: 'Brewva slow coffee culture identity direction.',
      image: '/portfolio/branding/brewva-cover.webp',
      width: 792,
      height: 501,
      alt: 'Brewva slow coffee culture branding case study cover slide.',
    },
    {
      id: 'brewva-storefront-sign',
      title: 'Storefront Lightbox Sign',
      caption: 'Illuminated exterior signage mockup.',
      image: '/portfolio/branding/brewva-storefront-sign.webp',
      width: 412,
      height: 499,
      alt: 'Brewva illuminated storefront lightbox sign mockup.',
    },
    {
      id: 'brewva-coffee-cup',
      title: 'Branded Ceramic Mug',
      caption: 'Minimal logo mark applied to in-store serveware.',
      image: '/portfolio/branding/brewva-coffee-cup.webp',
      width: 384,
      height: 475,
      alt: 'Branded Brewva ceramic latte mug photography panel.',
    },
    {
      id: 'brewva-packaging',
      title: 'Calm Brew Packaging',
      caption: 'Kraft coffee bag and takeaway cup packaging study.',
      image: '/portfolio/branding/brewva-packaging.webp',
      width: 798,
      height: 483,
      alt: 'Brewva Calm Brew kraft coffee bag and takeaway cup packaging.',
    },
    {
      id: 'brewva-menu',
      title: 'Clipboard Menu Layout',
      caption: 'Printed menu concept photographed beside a latte cup.',
      image: '/portfolio/branding/brewva-menu.webp',
      width: 788,
      height: 487,
      alt: 'Brewva clipboard café menu mockup beside a ceramic coffee cup.',
      note: 'Contains a minor mockup text artifact on the Special Brews row.',
    },
    {
      id: 'brewva-instagram-post',
      title: 'Social Post Concept',
      caption: '"Slow mornings begin with Brewva."',
      image: '/portfolio/branding/brewva-instagram-post.webp',
      width: 292,
      height: 312,
      alt: 'Brewva Instagram post mockup reading Slow mornings begin with Brewva.',
      maxDisplayWidth: 292,
    },
    {
      id: 'brewva-cafe-signage',
      title: 'Café Wall Signage',
      caption: 'Interior wall signage mockup study.',
      image: '/portfolio/branding/brewva-cafe-signage.webp',
      width: 412,
      height: 485,
      alt: 'Brewva interior café wall signage mockup.',
      note: 'Contains a minor floating text artifact from the source mockup.',
    },
  ],
};

export const APPAREL_COLLECTIONS: ApparelCollection[] = [
  {
    id: 'renderx-originals',
    name: 'RenderX Originals',
    badge: 'Original Apparel Concept',
    description:
      'Original in-house garment concepts combining philosophical motifs with bold, high-contrast back prints and minimal chest branding.',
    meta: [
      { label: 'The Vision', value: 'Philosophical depth.' },
      { label: 'The RenderX Touch', value: 'High-contrast execution.' },
    ],
    items: [
      {
        id: 'loving-wisdom-polo',
        title: 'Loving Wisdom Polo',
        image: '/portfolio/apparel/originals-loving-wisdom-polo.webp',
        width: 971,
        height: 800,
        alt: 'Black RenderX Originals polo mockup featuring the Loving Wisdom anatomical heart back graphic and cream XR chest monogram.',
      },
      {
        id: 'flower-tee',
        title: 'Flower Tee',
        image: '/portfolio/apparel/originals-flower-tee-model.webp',
        width: 329,
        height: 950,
        alt: 'Model wearing the black RenderX Originals Flower sunflower back-print t-shirt.',
        aspectNote: 'Portrait cutout — display cleanly at natural aspect ratio.',
      },
    ],
  },
  {
    id: 'cinematic-archive',
    name: 'The Cinematic Archive',
    badge: 'Fan / Editorial Concept',
    description:
      'A tribute to modern mythology. This design balances high-impact cinematic imagery with a structured, editorial layout.',
    meta: [
      { label: 'Design Focus', value: 'Visual Storytelling & Grid Composition.' },
      { label: 'Vibe', value: 'Bold, Iconic, Epic.' },
    ],
    disclaimer:
      'Unofficial editorial tribute concept — not affiliated with or endorsed by Marvel Studios.',
    items: [
      {
        id: 'cinematic-archive-white',
        title: 'The Cinematic Archive — White Tee',
        image: '/portfolio/apparel/cinematic-archive-white.webp',
        width: 815,
        height: 771,
        alt: 'White front and back graphic tee mockup from The Cinematic Archive editorial tribute concept.',
      },
      {
        id: 'cinematic-archive-black',
        title: 'The Cinematic Archive — Black Tee',
        image: '/portfolio/apparel/cinematic-archive-black.webp',
        width: 854,
        height: 811,
        alt: 'Black front and back graphic tee mockup from The Cinematic Archive editorial tribute concept.',
      },
    ],
  },
];

export const GRAPHICS_SAMPLES: GraphicsSamplesData = {
  badge: 'Sample / Concept Graphic Studies',
  footnote:
    'Concept and sample studies created for portfolio demonstration — not implying paid brand or artist endorsement. Placeholder contact details printed inside the perfume mockups are not RenderX Visuals contacts.',
  maxCardWidth: 400,
  items: [
    {
      id: 'french-essence',
      title: 'French Essence',
      badge: 'Sample Perfume Ad Concept',
      image: '/portfolio/graphics/french-essence-poster.webp',
      width: 454,
      height: 569,
      alt: 'French Essence Charm perfume poster sample concept mockup.',
      caption: 'Amber fragrance poster mockup (placeholder contact text inside artwork is not RenderX contact info).',
    },
    {
      id: 'lavie-luxe',
      title: 'Lavie Luxe',
      badge: 'Sample Perfume Ad Concept',
      image: '/portfolio/graphics/lavie-luxe-poster.webp',
      width: 454,
      height: 569,
      alt: 'Lavie Luxe floral perfume poster sample concept mockup.',
      caption: 'Floral fragrance poster mockup (placeholder contact text inside artwork is not RenderX contact info).',
    },
    {
      id: 'bruno-mars',
      title: 'Bruno Mars',
      badge: 'Fan / Concept Poster Study',
      image: '/portfolio/graphics/bruno-mars-poster.webp',
      width: 454,
      height: 568,
      alt: 'Fan and concept editorial poster study featuring Bruno Mars.',
      caption: 'Editorial typography and portrait composition fan study.',
    },
  ],
};

export const VERIFIED_COLLABORATIONS: CollaborationItem[] = [
  {
    id: 'qblocks-tenstorrent',
    partners: 'QBLOCKS & Tenstorrent',
    badge: 'Verified Collaboration',
    title: 'Qblocks Work Showcase',
    quote:
      'When vision meets execution, results speak. We had the opportunity to work with QBLOCKS & Tenstorrent, translating their ideas into visuals that align with their innovative approach. The focus throughout was on clarity, structure, and creating designs that truly represent the brand. At RenderX Visuals, we believe in building visuals that not only look refined but communicate with purpose.',
    hashtags: [
      '#RenderXVisuals',
      '#workshowcase',
      '#Tenstorrent',
      '#Qblocks',
      '#Branding',
      '#Marketing',
    ],
    sourceUrl: 'https://lnkd.in/p/d2_9fCN6',
    sourceLabel: 'View Public LinkedIn Post',
    note: 'Embedded showcase PDF preview is pending — full visuals are available on request.',
  },
];

export const DRIVE_VAULT_CATEGORIES: DriveVaultCategory[] = [
  {
    title: 'Motion Graphics',
    countLabel: 'Collection',
    highlights: ['Final - SaaSWAVE', '3D style', 'Story telling', 'Reel for IIC TMSL'],
    folderUrl: 'https://drive.google.com/drive/folders/19rkWONPKISUWuRI-nAjIuYQJ1vKwSlVn',
    accent: '#F87171',
  },
  {
    title: '3D Renders & Reveals',
    countLabel: 'Collection',
    highlights: ['Can animation 3d', 'MerchReveal_1', 'MerchReveal_2'],
    folderUrl: 'https://drive.google.com/drive/folders/1qSP43Mxf-mQ2GYklv9DMYJP62DRP_iPB',
    accent: '#F8E3C7',
  },
  {
    title: 'Logo Reveal Animation',
    countLabel: 'Collection',
    highlights: ['Custom intro for rana10076', 'Enigma Dance Crew'],
    folderUrl: 'https://drive.google.com/drive/folders/1xlOClxQC3pgCjiuA0ognFHyddk3Y9ovc',
    accent: '#F87171',
  },
  {
    title: 'Flow & Commercial Edits',
    countLabel: 'Collection',
    highlights: ['ResetWithCoke spot', 'Culinary Dosa (Vivo v29)'],
    folderUrl: 'https://drive.google.com/drive/folders/1vGiBqTzu-Av-q9yrghr8h4oi6xa1ko1b',
    accent: '#E4E4E7',
    note: 'Spec or commission status unconfirmed — no brand endorsement implied.',
  },
  {
    title: 'Stream Pack',
    countLabel: 'Collection',
    highlights: ['Anime-like stream opening'],
    folderUrl: 'https://drive.google.com/drive/folders/1LtYLF7jwlsZsjComaMolBURKzu6Qv6Iv',
    accent: '#A1A1AA',
  },
];

// Featured reels pulled directly from the RenderX Visuals Google Drive portfolio.
export const PROJECTS: ProjectItem[] = [
  {
    id: 'project-cinema',
    index: '01',
    title: 'Cinema Showcase',
    category: 'Visual Storytelling & Grading',
    client: 'RenderX Visuals',
    summary:
      'Flagship showcase cut combining atmospheric pacing, precision sound design, and moody color craft.',
    tools: ['Premiere Pro', 'After Effects', 'FFmpeg'],
    accent: '#E11D2E',
    secondaryAccent: '#F8E3C7',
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
    client: 'RenderX Visuals',
    summary:
      'High-impact compositing reel showcasing layered visual effects, crisp speed-ramps, and energetic motion graphics synced tightly to audio.',
    tools: ['After Effects', 'Premiere Pro', 'Photoshop'],
    accent: '#F8E3C7',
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
    client: 'RenderX Visuals',
    summary:
      'Clean 3D merchandise reveal crafted for high-retention social drops—paired with our Can Animation 3D and MerchReveal series inside the Drive vault.',
    tools: ['Blender', 'After Effects', 'Color Grade'],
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
    client: 'RenderX Visuals',
    summary:
      'Atmosphere-first edit blending smooth transitions, flow-driven cuts, and kinetic rhythm—part of our Mist and commercial Flow collection.',
    tools: ['Premiere Pro', 'After Effects', 'Sound Design'],
    accent: '#F87171',
    secondaryAccent: '#E11D2E',
    deliverableType: 'Mist.mp4 · Showcase Cut',
    reelUrl: 'https://drive.google.com/file/d/1_FBgTVvdkfrMGb_ksMOtzl9TlepIM7GE/view',
    driveFileId: '1_FBgTVvdkfrMGb_ksMOtzl9TlepIM7GE',
    driveFolderUrl: PORTFOLIO_DRIVE_URL,
  },
];
