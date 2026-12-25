export interface NavLinkItem {
  label: string;
  href: string;
}

export interface PortfolioFilterItem {
  id: string;
  label: string;
  hash: string;
}

export interface HomeFeaturedCard {
  id: string;
  title: string;
  badge: string;
  description: string;
  href: string;
  image?: string;
  imageAlt?: string;
  ctaLabel: string;
}

export const SITE_METADATA = {
  brandName: 'RenderX Visuals',
  defaultTitle: 'RenderX Visuals — Video, Motion, Branding & Digital Production',
  titleTemplate: '%s | RenderX Visuals',
  defaultDescription:
    'RenderX Visuals creates videos, motion graphics, brand identities, podcasts, apparel concepts, websites, and interactive 3D web experiences.',
  skipToContent: 'Skip to main content',
  navLinks: [
    { label: 'Portfolio', href: '/portfolio' },
    { label: 'Services', href: '/services' },
    { label: 'About', href: '/about' },
    { label: 'Contact', href: '/contact' },
  ] satisfies NavLinkItem[],
  sanctuaryNavLink: {
    label: '3D Sanctuary',
    href: '/sanctuary',
  },
  footer: {
    navHeading: 'Navigation',
    portfolioHeading: 'Archive',
    connectHeading: 'Connect Now',
    portfolioLinks: [
      { label: 'Podcasts & Live Sets', href: '/portfolio#podcasts' },
      { label: 'Motion & Reels', href: '/portfolio#reels' },
      { label: 'Brewva Branding', href: '/portfolio#branding' },
      { label: 'Apparel Design', href: '/portfolio#apparel' },
      { label: 'Graphics & Samples', href: '/portfolio#graphics' },
      { label: 'QBLOCKS Collaboration', href: '/portfolio#qblocks' },
    ] satisfies NavLinkItem[],
    driveVaultLabel: 'Open Full Drive Vault',
    copyright: '© RenderX Visuals. All rights reserved.',
  },
};

export const DISCLAIMERS = {
  insights:
    'Source: Instagram Insights screenshots in RenderX portfolio PDFs. Year and account handle are not shown on the screenshots, and date windows differ between Views (ends 14 Feb) and Interactions (ends 28 Feb).',
  cinematicArchive:
    'Unofficial editorial tribute concept — not affiliated with or endorsed by Marvel Studios.',
  graphicsSamples:
    'Concept and sample studies created for portfolio demonstration — not implying paid brand or artist endorsement. Placeholder contact details printed inside the perfume mockups are not RenderX Visuals contacts.',
  flowCommercial:
    'Spec or commission status unconfirmed — no brand endorsement implied.',
  qblocksPdfPending:
    'Embedded showcase PDF preview is pending — full visuals are available on request.',
  workflowScope:
    'Adapted from our podcast & media production deck; scope adjusts per brief for branding, apparel, and web projects.',
  phonePrefixNote:
    'Numbers shown exactly as printed in RenderX Visuals portfolio PDFs.',
};

export const HOME_COPY = {
  meta: {
    title: 'RenderX Visuals — Video, Motion, Branding & Digital Production',
    description:
      'RenderX Visuals creates videos, motion graphics, brand identities, podcasts, apparel concepts, websites, and interactive 3D web experiences.',
  },
  hero: {
    eyebrow: 'YOUR IMAGINATION OUR CREATION',
    heading: 'Visual Craft Built With Clarity & Purpose.',
    lead:
      'A company that creates videos, motion graphics, websites, apps, and complete digital content with professional editing, marketing and production.',
    primaryCta: { label: 'View Portfolio', href: '/portfolio' },
    secondaryCta: { label: 'Start a Project', href: '/contact' },
    tertiaryCta: {
      label: 'Explore 3D Sanctuary',
      href: '/sanctuary',
      note: 'Interactive WebGL experience',
    },
    visualCaption: 'SAMARTH · Live Podcast Set',
  },
  featuredWork: {
    index: '01',
    eyebrow: 'Featured Work',
    heading: 'Across Film, Podcasts, Branding & Apparel.',
    viewAllLabel: 'Open Full Archive',
    viewAllHref: '/portfolio',
    cards: [
      {
        id: 'home-podcasts',
        title: 'Podcasts & Live Stage Sets',
        badge: 'Live Podcast Set',
        description:
          'Stage curation, multi-cam lighting, YouTube episodes with @GPsir and @5MinutesEngineering, and reported Insights snapshots.',
        href: '/portfolio#podcasts',
        image: '/portfolio/podcasts/samarth-stage-setup.webp',
        imageAlt: 'SAMARTH live podcast stage setup with lighting and camera rigs.',
        ctaLabel: 'View Podcasts',
      },
      {
        id: 'home-branding',
        title: 'Brewva — Slow Coffee Culture',
        badge: 'Branding Case Study',
        description:
          'Identity system, packaging, storefront lightbox, ceramic mugs, menu layout, and sampled color palette.',
        href: '/portfolio#branding',
        image: '/portfolio/branding/brewva-cover.webp',
        imageAlt: 'Brewva slow coffee culture branding case study cover.',
        ctaLabel: 'Inspect Case Study',
      },
      {
        id: 'home-apparel',
        title: 'RenderX Originals Apparel',
        badge: 'Original Apparel Concept',
        description:
          'High-contrast garment studies led by the Loving Wisdom polo and Flower sunflower back-print tee.',
        href: '/portfolio#apparel',
        image: '/portfolio/apparel/originals-loving-wisdom-polo.webp',
        imageAlt: 'RenderX Originals Loving Wisdom black polo mockup.',
        ctaLabel: 'Browse Apparel',
      },
      {
        id: 'home-reels',
        title: 'Cinema, Motion & 3D Reels',
        badge: 'Portfolio Reels',
        description:
          'Four featured showcase cuts—Cinema, CompX, 3D Product & Merch Reveal, and Mist & Flow—plus the full Google Drive vault.',
        href: '/portfolio#reels',
        image: '/brand/xr-monogram.svg',
        imageAlt: 'RenderX XR monogram mark.',
        ctaLabel: 'Watch Reels',
      },
    ] satisfies HomeFeaturedCard[],
  },
  capabilities: {
    index: '02',
    eyebrow: 'Core Capabilities',
    heading: 'Structured Visual Production From Concept to Final Cut.',
    ctaLabel: 'Explore Services & Workflow',
    ctaHref: '/services',
  },
  collaboration: {
    index: '03',
    eyebrow: 'Verified Collaboration',
    heading: 'Work Built With Clarity & Structure.',
    aboutLinkLabel: 'About RenderX Visuals',
    aboutLinkHref: '/about',
  },
  podcasts: {
    index: '04',
    eyebrow: 'Podcast Spotlight',
    heading: 'Scaling Dialogue Into Digital Culture.',
    subcopy:
      'Watch episodes featured in our podcast deck for @GPsir (30:46) and @5MinutesEngineering (50:31), and review the reported Instagram Insights snapshots with full date-window context.',
    ctaLabel: 'See Episodes & Insights',
    ctaHref: '/portfolio#podcasts',
  },
  sanctuaryTeaser: {
    index: '05',
    eyebrow: 'Interactive 3D World',
    heading: 'Step Inside the 3D Sanctuary.',
    body:
      'Prefer exploring on foot or behind the wheel? Our interactive Kyoto garden runs on a dedicated WebGL route—complete with drivable coupe, pavilion screens, collectible film frames, and playable reels—keeping the main site fast and lightweight.',
    primaryCta: { label: 'Enter 3D Sanctuary', href: '/sanctuary' },
    secondaryCta: { label: 'Browse Reels in 2D', href: '/portfolio#reels' },
  },
  connect: {
    index: '06',
    eyebrow: 'Connect Now',
    heading: 'Start your next big move with US.',
    body:
      'Have a video campaign, podcast series, brand system, or digital launch in mind? Reach out directly or prepare a structured project brief.',
    primaryCta: { label: 'Start a Project Brief', href: '/contact' },
    secondaryCtaLabel: 'Open Linktree',
  },
};

export const PORTFOLIO_COPY = {
  meta: {
    title: 'Portfolio — Podcasts, Reels, Branding, Apparel & Graphics',
    description:
      'Explore RenderX Visuals podcast production, motion graphics reels, Brewva branding case study, apparel concepts, graphic studies, and Google Drive vault.',
  },
  header: {
    eyebrow: 'Selected Work & Archive',
    heading: 'Selected Work & Visual Archive.',
    lead:
      'Every piece in this archive is labeled honestly—separating verified collaborations, live production work, branding case studies, and concept or sample explorations.',
    primaryCta: { label: 'Start a Project', href: '/contact' },
    driveCtaLabel: 'Open Full Drive Vault',
    sanctuaryCta: { label: 'Explore in 3D', href: '/sanctuary' },
  },
  filters: [
    { id: 'all', label: 'All', hash: '' },
    { id: 'podcasts', label: 'Podcasts', hash: 'podcasts' },
    { id: 'reels', label: 'Motion & Reels', hash: 'reels' },
    { id: 'branding', label: 'Branding', hash: 'branding' },
    { id: 'apparel', label: 'Apparel', hash: 'apparel' },
    { id: 'graphics', label: 'Graphics', hash: 'graphics' },
    { id: 'qblocks', label: 'Collaborations', hash: 'qblocks' },
  ] satisfies PortfolioFilterItem[],
  sections: {
    podcasts: {
      index: '01',
      eyebrow: 'Podcasts & Live Production',
      heading: 'Immersive Media Production',
      insightsHeading: 'Reported Reach & Engagements',
      watchEpisodeLabel: 'Watch on YouTube',
      truncatedNote: 'Episode title is truncated in the source screenshot.',
    },
    reels: {
      index: '02',
      eyebrow: 'Motion & Reels',
      heading: 'Featured Cuts & Drive Vault',
      lead:
        'Select any reel to open an embedded Google Drive preview player or launch the source file directly.',
      playLabel: 'Preview Reel',
      vaultEyebrow: 'Google Drive Vault',
      vaultHeading: 'Browse Full Collections',
      openFolderLabel: 'Open Folder',
    },
    branding: {
      index: '03',
      eyebrow: 'Branding Case Study',
      heading: 'Brewva — Slow Coffee Culture',
      paletteHeading: 'Sampled Color Palette',
      paletteNote:
        'Exact hex values sampled directly from the Brewva artwork panels.',
    },
    apparel: {
      index: '04',
      eyebrow: 'Apparel Design',
      heading: 'Garment Graphics & Editorial Concepts',
    },
    graphics: {
      index: '05',
      eyebrow: 'Graphic Works & Sample Studies',
      heading: 'Poster Mockups & Visual Explorations',
    },
    qblocks: {
      index: '06',
      eyebrow: 'Verified Collaboration',
      heading: 'QBLOCKS & Tenstorrent',
    },
  },
  modal: {
    closeLabel: 'Close reel preview',
    fallbackNote:
      'If the embedded Google Drive preview is blocked by browser privacy or cookie settings, open the reel directly in Google Drive.',
    browseVaultLabel: 'Browse Full Drive Vault',
    openReelLabel: 'Open Reel in Drive',
  },
};

export const SERVICES_COPY = {
  meta: {
    title: 'Services & Workflow — Video, Podcasts, Branding & Motion',
    description:
      'Explore RenderX Visuals capabilities across brand identity, video editing, podcast production, motion graphics, graphic production, apparel design, websites, and 3D web.',
  },
  header: {
    eyebrow: 'Services & Capabilities',
    heading: 'Capabilities Designed to Communicate With Purpose.',
    lead:
      'Serving both tech and lifestyle brands across video, podcast production, branding, motion graphics, apparel design, and interactive digital builds.',
    primaryCta: { label: 'Start a Project Inquiry', href: '/contact' },
    secondaryCta: { label: 'See Selected Work', href: '/portfolio' },
  },
  pillars: {
    index: '01',
    eyebrow: 'Service Pillars',
    heading: 'Six Core Production Disciplines.',
    viewExamplesLabel: 'View Work',
    inquirePrefix: 'Inquire About',
  },
  workflow: {
    index: '02',
    eyebrow: 'The RenderX Workflow',
    heading: 'Three Focused Stages From Concept to Cut.',
  },
  stack: {
    index: '03',
    eyebrow: 'Creative & Technical Stack',
    heading: 'Tools Behind the Work.',
    verifiedTitle: 'Verified Production Tools',
    verifiedSubtitle: 'Shown publicly in RenderX Visuals production reels.',
    extendedTitle: 'Extended Digital Pipeline',
    extendedSubtitle:
      'Used across web delivery, automation, and interactive 3D builds.',
  },
  closing: {
    index: '04',
    eyebrow: 'Next Step',
    heading: 'Start your next big move with US.',
    body:
      'Share your goals, format, and timeline to start a scoped conversation with RenderX Visuals.',
    primaryCta: { label: 'Start a Project', href: '/contact' },
    secondaryCta: { label: 'Visit 3D Sanctuary', href: '/sanctuary' },
  },
};

export const ABOUT_COPY = {
  meta: {
    title: 'About RenderX Visuals — Visual Storytelling, Branding & Digital Production',
    description:
      'Learn about RenderX Visuals — creating videos, motion graphics, brand identities, podcasts, websites, and digital content for tech and lifestyle brands.',
  },
  header: {
    eyebrow: 'About RenderX Visuals',
    heading: 'Your Imagination. Our Creation.',
    primaryCta: { label: 'Explore Portfolio', href: '/portfolio' },
    secondaryCta: { label: 'Work With Us', href: '/contact' },
    visualCaption: 'Live Podcast Production · SAMARTH Stage Set',
  },
  whoWeServe: {
    index: '01',
    eyebrow: 'Who We Serve',
    heading: 'Built for Tech and Lifestyle Brands.',
    supportingPrinciples: [
      { label: 'Clarity', text: 'Visual systems that explain ideas quickly without clutter.' },
      { label: 'Structure', text: 'Grid discipline, repeatable identity rules, and clean pacing.' },
      { label: 'Purpose', text: 'Every frame, graphic, and edit serves the message behind the brand.' },
    ],
  },
  collaboration: {
    index: '02',
    eyebrow: 'Verified Collaboration',
    heading: 'QBLOCKS & Tenstorrent',
  },
  stack: {
    index: '03',
    eyebrow: 'Creative Stack',
    heading: 'Production Tools & Digital Pipeline.',
    verifiedLabel: 'Verified Production Tools',
    extendedLabel: 'Extended Digital Pipeline',
  },
  connect: {
    index: '04',
    eyebrow: 'Connect & Explore',
    heading: 'Follow the Work or Start a Conversation.',
    primaryCta: { label: 'Start a Conversation', href: '/contact' },
    secondaryCta: { label: 'Enter 3D Sanctuary', href: '/sanctuary' },
  },
};

export const CONTACT_COPY = {
  meta: {
    title: 'Contact RenderX Visuals — Start a Project',
    description:
      'Connect with RenderX Visuals for video editing, podcast production, branding, motion graphics, apparel design, websites, and 3D experiences.',
  },
  header: {
    eyebrow: 'Connect Now',
    heading: 'Start Your Next Big Move With Us.',
    lead:
      'Ready for podcasts, brand visuals, high-retention edits, or an interactive launch? Reach out directly or prepare a project brief below.',
  },
  directChannels: {
    index: '01',
    eyebrow: 'Direct Channels',
    heading: 'Reach RenderX Visuals Directly.',
    emailLabel: 'Email',
    phoneLabel: 'Phone',
    socialLabel: 'Social & Archive',
    copyLabel: 'Copy',
    copiedLabel: 'Copied',
    driveLabel: 'Google Drive Vault',
  },
  form: {
    index: '02',
    eyebrow: 'Project Brief',
    heading: 'Prepare a Project Inquiry.',
    honestNote:
      'Submitting validates your brief and opens your email client addressed to renderx.vs@gmail.com (direct server delivery is pending mail-server setup). You can also copy the formatted brief in one click.',
    fields: {
      name: {
        label: 'Your Name',
        placeholder: 'Your full name',
        requiredError: 'Please enter your name.',
      },
      email: {
        label: 'Email Address',
        placeholder: 'name@company.com',
        requiredError: 'Please enter your email address.',
        invalidError: 'Please enter a valid email address.',
      },
      company: {
        label: 'Company / Brand',
        placeholder: 'Optional — brand or channel name',
      },
      service: {
        label: 'Service Interest',
        options: [
          { value: 'video-editing', label: 'Video Editing & Production' },
          { value: 'podcast-production', label: 'Podcast Production' },
          { value: 'brand-identity', label: 'Brand Identity & Systems' },
          { value: 'motion-graphics', label: 'Motion Graphics & Logo Reveals' },
          { value: 'graphic-visuals', label: 'Graphic & Marketing Visuals' },
          { value: 'apparel-web-3d', label: 'Apparel Design, Websites & 3D Web' },
          { value: 'other', label: 'Other / Multi-Discipline Project' },
        ],
      },
      details: {
        label: 'Project Details',
        placeholder:
          'Share the deliverable format, references, target timeline, and goals...',
        requiredError: 'Please share a short summary of your project.',
      },
    },
    submitLabel: 'Prepare Email Draft',
    copyBriefLabel: 'Copy Brief',
    copiedBriefLabel: 'Brief Copied',
    draftOpenedMessage:
      'Email draft prepared for renderx.vs@gmail.com. If your mail client did not open, use Copy Brief above and paste it into an email.',
  },
  quickLinks: {
    index: '03',
    eyebrow: 'Keep Exploring',
    heading: 'Jump Back Into the Studio.',
    links: [
      { label: 'Browse Portfolio', href: '/portfolio' },
      { label: 'View Services', href: '/services' },
      { label: 'Explore 3D Sanctuary', href: '/sanctuary' },
    ] satisfies NavLinkItem[],
  },
};

export const SANCTUARY_COPY = {
  meta: {
    title: '3D Sanctuary — Interactive Kyoto Experience',
    description:
      'Explore RenderX Visuals interactive 3D Kyoto sanctuary — walk on foot, drive the coupe, inspect pavilions, and preview featured studio reels.',
  },
  navHomeLabel: 'Home',
  navPortfolioLabel: 'Portfolio',
  loaderFooterLabel: 'RX · SOUNDSTAGE',
  loaderAriaLabel: 'Loading RenderX Visuals 3D Sanctuary',
  skipLoaderLabel: 'Skip intro',
};

export const NOT_FOUND_COPY = {
  meta: {
    title: 'Page Not Found',
    description: 'The requested RenderX Visuals route could not be found.',
  },
  eyebrow: '404 · Not Found',
  heading: 'Frame Not Found.',
  body:
    "This route isn't in the archive. Head back to explore our work or step into the 3D Sanctuary.",
  links: [
    { label: 'Go Home', href: '/' },
    { label: 'View Portfolio', href: '/portfolio' },
    { label: 'Enter 3D Sanctuary', href: '/sanctuary' },
    { label: 'Contact', href: '/contact' },
  ] satisfies NavLinkItem[],
};
