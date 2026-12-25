# RenderX Visuals — Site Architecture & Content Strategy (`CONTENT_PLAN.md`)

> **Phase 2 Blueprint** — Synthesized strictly from [AUDIT.md](file:///c:/Users/ss211/Downloads/renderx-3d-portfolio/renderx-3d-portfolio/AUDIT.md), [BRAND.md](file:///c:/Users/ss211/Downloads/renderx-3d-portfolio/renderx-3d-portfolio/BRAND.md), and [PORTFOLIO.md](file:///c:/Users/ss211/Downloads/renderx-3d-portfolio/renderx-3d-portfolio/PORTFOLIO.md), plus direct inspection of `src/data/renderx.ts`, `tailwind.config.ts`, `src/app/layout.tsx`, and `src/app/globals.css`.  
> **Scope constraint:** Strategy & implementation plan only. No `src/` or `public/` files were modified.

---

## 1. Strategic Transformation Overview

| Dimension | Current Site (`AUDIT.md`) | Target Architecture (`CONTENT_PLAN.md`) |
| --- | --- | --- |
| **Rendering & SEO** | Single client-only route (`/` = `'use client'`), **0 SSR content**, **0 `<h1>`**, no `robots.ts` / `sitemap.ts` / OG meta / JSON-LD | Multi-route **Next.js 15 App Router** with **SSR Server Components** on every marketing page, semantic `<h1>`–`<h3>` hierarchy, complete metadata, `robots.ts`, `sitemap.ts`, OG image, and JSON-LD |
| **Initial `/` Payload** | **16.60 MiB** WebGL load (`ankit.glb` 8.55 MiB + `renderx_dusk_sunset.hdr` 8.00 MiB) + **3.1 s forced `LumaLoader`** | **~100–300 KB** initial image payload on `/` (zero Three.js/R3F/GLB/HDRI loaded on marketing routes!). Target **Lighthouse 90+** across Performance, Accessibility, Best Practices, and SEO |
| **3D Kyoto Sanctuary** | Blocks `/` for every visitor | **100% preserved** at dedicated route **`/sanctuary`**, linked prominently from Navbar, Hero, and Portfolio. `LumaLoader` and `overflow: hidden` are scoped **exclusively** to `/sanctuary` |
| **Scrolling & UX** | Global `html, body { overflow: hidden }` + `select-none` on `<main>` | Native scrolling and text selection across all marketing routes; viewport lock + canvas interaction scoped only to `/sanctuary` |
| **Conversion** | **0 `<form>` elements**, personal `asish.off@gmail.com` / `+91 8535924784` links | Verified agency contacts only (`renderx.vs@gmail.com`, `95698 87155`, `74882 91067`, Linktree, IG, LinkedIn) + accessible inquiry `<form>` on `/contact` + clear CTAs on every route |
| **Brand Integrity** | Contradictory stack (`Unreal/Houdini` vs `After Effects/FFmpeg`), unverified dates/location, AI-garbled Brewva text | Every claim grounded in verified sources, honest **Client vs. Concept/Sample/Study** labeling, unified section numbering, all discrepancies escalated to `MISSING_INFO.md` |

---

## 2. Candidate Page Evaluation (Keep Only Verified Content)

Every candidate page/section from the overhaul brief was evaluated against **real, verified content** available across `BRAND.md`, `PORTFOLIO.md`, and `AUDIT.md`:

| Candidate | Decision | Rationale |
| --- | --- | --- |
| **Home (`/`)** | **KEEP — Dedicated SSR Route** | Fast-LCP agency overview pulling verified positioning, hero work previews, podcast highlight, services snapshot, QBLOCKS & Tenstorrent mention, `/sanctuary` entry card, and closing Connect Now CTA. |
| **Portfolio (`/portfolio`)** | **KEEP — Dedicated SSR Route (w/ Filter Tabs)** | Rich verified asset library across 5 distinct categories (**Podcasts**, **Motion & Reels**, **Branding**, **Apparel**, **Graphics**) + **QBLOCKS & Tenstorrent** collaboration spotlight + **Google Drive Vault**. Uses canonical slug `/portfolio` (matches existing PDFs & UI). Anchorable hashes (`#podcasts`, `#reels`, `#branding`, `#apparel`, `#graphics`, `#qblocks`). |
| **Services (`/services`)** | **KEEP — Dedicated SSR Route** | Cross-verified offerings across PDFs, IG, LinkedIn, and existing `renderx.ts` (Brand Identity, Video & Podcast Production, Motion & Logo Reveals, Graphic & Marketing Visuals, Apparel Design, Websites / Apps / Interactive 3D Web), plus the **3-step Production Workflow** and verified **Creative Stack**. |
| **About (`/about`)** | **KEEP — Dedicated, Concise SSR Route** | Strictly backed by verified company description, target audience (*"tech and lifestyle brands"*), studio voice, verified collaboration (`QBLOCKS & Tenstorrent`), verified Creative Stack, and live stage BTS photo (`samarth-stage-setup.webp`). **No** padded team bios, founding timeline, office address, or awards. |
| **Process (`/process`)** | **OMIT as Standalone Route → Fold into `/services`** | Only **3 verified workflow steps** exist (`Conceptualization`, `Technical Design`, `Post-Production` — originally written for podcast/media production). Creating a standalone `/process` page would invite fake filler steps. Placement inside `/services` (and referenced inside `/portfolio#podcasts`) stays crisp and authentic. |
| **Contact (`/contact`)** | **KEEP — Dedicated SSR Route** | Houses verified direct channels (`renderx.vs@gmail.com`, `95698 87155`, `74882 91067`, Linktree, Instagram, LinkedIn, Drive vault), interactive project brief form (with accessible validation and honest submission handling), and quick project category chips. |
| **3D Sanctuary (`/sanctuary`)** | **KEEP — Dedicated Client-Only Route** | Preserves 100% of the interactive Kyoto garden, drivable supercar, rigged avatar, collectibles, achievements, map, menu, reel billboard, and Web Audio synth without penalizing marketing SEO or LCP. |
| **404 (`not-found.tsx`)** | **KEEP — Branded SSR Fallback** | Consistent obsidian/crimson/cream fallback with direct routes to `/`, `/portfolio`, `/services`, `/sanctuary`, and `/contact`. |
| **Pricing / Packages** | **OMIT** | Zero verified agency pricing exists (`₹90–₹180` belongs only to the Brewva café menu mockup). |
| **Team / Founders** | **OMIT** | Zero verified RenderX team roster; `asishsharma27` / `ankit.glb` relationship is unverified (`MISSING_INFO.md`). |
| **Testimonials / Awards / Press** | **OMIT** | Zero verified client quotes, awards, or press mentions exist. |
| **Blog / Privacy / Terms** | **OMIT (Flag Legal in `MISSING_INFO.md`)** | No articles exist. Because `/contact` has a form and `/portfolio` may embed Google Drive iframes, log Privacy Policy & Terms copy request in `MISSING_INFO.md` (do not invent legal boilerplate). |
| **Case Study `/case-studies/qblocks`** | **OMIT Until PDF Assets Supplied** | LinkedIn post text is verified, but its embedded PDF preview is redacted/missing. Show as a copy-led **Verified Collaboration** block on `/`, `/about`, and `/portfolio#qblocks` instead of an empty case study page. |

---

## 3. Global Navigation, Shell & Design Tokens

### 3.1 Site Navigation
- **Marketing Header (`SiteHeader.tsx` — SSR-friendly, sticky translucent obsidian bar):**
  - Left: `<Link href="/">` with `/brand/xr-monogram.svg` (inline SVG or `<img>` `fill="#F8E3C7"`) + `RENDERX VISUALS` wordmark (never raw giant PNG blocking layout).
  - Center/Right links (5 items max, crisp & scannable):
    1. `Portfolio` (`/portfolio`)
    2. `Services` (`/services`)
    3. `About` (`/about`)
    4. `Contact` (`/contact`)
    5. Highlighted pill link: **`3D Sanctuary`** (`/sanctuary`, subtle crimson outline + cube icon)
  - Mobile menu: Accessible `<button aria-expanded aria-controls="mobile-nav" aria-label="Toggle navigation">` drawer with `Escape` close + focus return.
  - Skip link: `<a href="#main-content" className="sr-only focus:not-sr-only ...">Skip to content</a>`.
- **Marketing Footer (`SiteFooter.tsx` — rendered on all marketing routes, omitted inside `/sanctuary`):**
  - Left column: `/brand/renderx-logo.png` (compact, `loading="lazy"`), verified positioning tagline (`YOUR IMAGINATION OUR CREATION`), concise company descriptor (with fixed grammar: `"editing, marketing and production."`).
  - Middle column: Navigation (`Home`, `Portfolio`, `Services`, `About`, `Contact`, `3D Sanctuary`) + Portfolio jumps (`Podcasts`, `Motion & Reels`, `Branding`, `Apparel`, `Graphics`).
  - Right column: **Verified Connect Now** — `renderx.vs@gmail.com`, `95698 87155`, `74882 91067`, Instagram (`@renderx.visuals`), LinkedIn (`company/renderx-visuals`), Linktree (`linktr.ee/renderx.vs`), Full Drive Vault.
  - Bottom bar: `© RenderX Visuals` (do **not** hardcode unverified `"Est. 2026"` or `"Kolkata, India"`!). Note clearly: *No personal Asish Sharma links or fake mockup contacts anywhere.*
- **`/sanctuary` Shell:** Keeps its own minimal full-viewport game HUD (`Navbar.tsx` upgraded to include `<Link href="/">← Exit to Site</Link>` and `<Link href="/portfolio">Portfolio</Link>` alongside existing Map, Menu, and Sanctuary reset controls).

### 3.2 Visual Token & Contrast Resolution (`AUDIT.md` + `BRAND.md` + `PORTFOLIO.md`)

| Token | Hex | Role & WCAG AA Contrast Guidance |
| --- | --- | --- |
| `obsidian` | `#050505` | Primary page background |
| `void` | `#111114` | Card & elevated surface background |
| `ivory` *(NEW token)* | `#F8E3C7` | Signature warm cream accent matching `renderx-logo.png` & PDF covers (**~16.3:1** on `#050505`, **~15.1:1** on `#111114`) |
| `cream` *(NEW token)* | `#FBE7CC` | Optional light editorial band background (paired with `#231F20` ink, **~13.5:1** contrast) |
| `ink` *(NEW token)* | `#231F20` | Body ink on `cream` / light surfaces |
| `crimson` | `#E11D2E` | Primary CTA button **fill** (with `#FFFFFF` text ≈ **4.88:1** — AA pass!), large display accent / icons / focus rings. **Do NOT use `#E11D2E` for small body text on `#050505`** (≈ 4.18:1 — borderline!) |
| `crimson-text` *(NEW token)* | `#F87171` | Accessible small crimson eyebrow / link / badge text on `#050505` (**~7.0:1**) & `#111114` (**~6.5:1**) |
| `burgundy` | `#7F1D1D` | **Glow / border / decorative background ONLY** (~1.92:1 on `#050505` — **strictly forbidden as text color**) |
| `silver` | `#A1A1AA` | Supporting body text (**~7.9:1** on `#050505`, **~7.3:1** on `#111114`) |
| `hairline` | `#27272A` | Structural borders & dividers |
| **`cyber` (LEGACY BUG)** | ~~`#FFFFFF`~~ | **REMOVE / replace** `hover:bg-cyber hover:text-white` bug everywhere — use `hover:bg-ivory hover:text-obsidian` or `hover:bg-white hover:text-obsidian`! |

### 3.3 Typography Pairing
- Preserve existing Google Fonts loaded via `next/font/google` in `layout.tsx` (zero external font latency):
  - **Display (`font-display`)**: `Space_Grotesk` (tight tracking, bold editorial uppercase headings mirroring the geometric strength of `Mileast` without bundling unlicensed desktop fonts).
  - **Body (`font-sans`)**: `Inter`.
  - **Technical / Metadata (`font-mono`)**: `JetBrains_Mono` (used for section indices `01`, durations `30:46`, and positioning subheads — echoes PDF `CascadiaCode-Roman`).

---

## 4. Verified Data Rules & Mandatory Labeling

### 4.1 Allowed Verified Contacts (ONLY These!)
| Channel | Exact Value / URL | Display & Link Rule |
| --- | --- | --- |
| Email | `renderx.vs@gmail.com` | `mailto:renderx.vs@gmail.com` |
| Phone 1 | `95698 87155` | Display `95698 87155` (do **not** prepend `+91` until confirmed in `MISSING_INFO.md`, though `+91` badge appears on IG thumbnails — flag exact `tel:` format confirmation; meanwhile normalize digits only with no spaces: `tel:9569887155` or confirm `+919569887155`) |
| Phone 2 | `74882 91067` | Display `74882 91067` (`tel:7488291067` — confirm `+91` prefix in `MISSING_INFO.md`) |
| Link Hub | `https://linktr.ee/renderx.vs` | External link, `target="_blank" rel="noopener noreferrer"` |
| Instagram | `https://www.instagram.com/renderx.visuals/` | Display `@renderx.visuals` |
| LinkedIn | `https://www.linkedin.com/company/renderx-visuals` | Company page (public post reference: `https://lnkd.in/p/d2_9fCN6`) |
| Drive Vault (Master) | `https://drive.google.com/drive/folders/1qSC-NY4op0OhfC22b7Zbyr9I2yX3LH_X` | Existing verified URL |
| Drive Vault Subfolders (5) | `19rkWONPKISUWuRI-nAjIuYQJ1vKwSlVn` (Motion Graphics), `1qSP43Mxf-mQ2GYklv9DMYJP62DRP_iPB` (3D Renders & Reveals), `1xlOClxQC3pgCjiuA0ognFHyddk3Y9ovc` (Logo Reveal Animation), `1vGiBqTzu-Av-q9yrghr8h4oi6xa1ko1b` (Flow & Commercial Edits), `1LtYLF7jwlsZsjComaMolBURKzu6Qv6Iv` (Stream Pack) | Use `"Collection"` label instead of unverified counts (fixes `"5 reels"` mismatch where only 4 titles were listed!) |
| Drive Featured Reels (4) | `1mZaLjoA-CzYpkLawEtMh-6ovjfErn6qQ` (`Cinema Showcase`), `1GCAyMLLsMlAFV-L8K09y7hu22wFG67ge` (`CompX Motion Edit`), `1-Fs_SUI5gIQ3oaV3TwnDYxK_SNjz1RQJ` (`3D Product & Merch Reveal`), `1_FBgTVvdkfrMGb_ksMOtzl9TlepIM7GE` (`Mist & Flow Reel`) | Embedded preview modal only on user click + fallback external link to `/view` |

### 4.2 Strictly Excluded Contacts & Identities
- **NEVER display** personal Asish Sharma contacts: `asish.off@gmail.com`, `+91 8535924784`, `https://www.linkedin.com/in/asishsharma27`, `https://github.com/Asish2701`, `https://asish-sharma-portfolio.vercel.app/`.
- **NEVER display** fake perfume poster mockup contacts in HTML/ARIA/alt/copy: `demo@gmail.com`, `+91 12345 67890`.
- **NEVER name** `"Ankit"` on marketing pages or attribute `ankit.glb` as a verified founder/team member.

### 4.3 Mandatory Attribution & Verification Badges (Per Work Item)

| Work Item | Badge / Label | Required Caveat & Copy Rule |
| --- | --- | --- |
| **QBLOCKS & Tenstorrent** | `Verified Collaboration` | Copy-only feature citing the public LinkedIn post (`https://lnkd.in/p/d2_9fCN6`) + IG thumbnail confirmation. **Explicitly note:** *"Showcase PDF preview pending — full visuals available on request."* Do **not** invent deliverables, metrics, or scope. |
| **`@GPsir` Podcast Ep. 1** (`30:46`) | `Podcast Production` | Title: `Stop Running Behind Placements — Here's What @GPsir Really Thinks!` · URL: `https://youtu.be/h3gLK2kGqeM?si=-D3LkfvcRzp1mtR5` · Image: `/portfolio/podcasts/episode-gpsir-thumb.webp` (avoid stretching past ~353 px width until native 1280×720 thumbnail arrives!). |
| **`@5MinutesEngineering` Podcast Ep. 2** (`50:31`) | `Podcast Production` | Title: `Students Are Doing This Wrong - @5MinutesEngineering's message ...` (note title truncated in source screenshot — flag in `MISSING_INFO.md`) · **Canonical URL without forced timestamp:** `https://www.youtube.com/watch?v=mBOgDZJps6M` (original PDF had `&t=2780s` = 46:20; link cleanly from `0:00` and log question in `MISSING_INFO.md`). · Image: `/portfolio/podcasts/episode-5mineng-thumb.webp` (keep constrained to native resolution). |
| **`SAMARTH` / `SAFALYA 2026` Stage Photo** | `Live Podcast Set` | Image: `/portfolio/podcasts/samarth-stage-setup.webp` (1400×1050 high-res — strong hero/spotlight asset!). Caption accurately describes visible elements (`SAMARTH` backdrop, `SAFALYA 2026` overhead banner, `Books by Anil Swarup` standing banners, softbox + DSLR/smartphone multi-cam rig) without inventing role claims until confirmed. |
| **Instagram Insights Snapshots (3 cards)** | `Reported Insights Snapshot` | Exact figures only: **Views `274,296`** (`71.8%` followers / `28.2%` non-followers, `30,330` accounts reached `+8.8%`, `20 Dec - 14 Feb`), **Interactions `13,570`** (`76.3%` followers / `23.7%` non-followers, `20 Dec - 28 Feb`), **Profile activity `5,965` (`+12.6%`)** (`5,867` profile visits `+12.4%`, `98` external link taps `+27.3%`, `vs 24 Oct - 19 Dec`). **MANDATORY disclosure directly beneath cards:** *"Year & account handle not shown on screenshot; date windows differ between Views (ends 14 Feb) and Interactions (ends 28 Feb)."* |
| **Existing Drive Reels (4)** | `Portfolio Reel` | List `Cinema Showcase`, `CompX Motion Edit`, `3D Product & Merch Reveal`, `Mist & Flow Reel`. Remove unverified `"Doom v6"` reference unless linked; omit `year` on `3D Product & Merch Reveal` (`2025` conflicts with old `founded: 2026`!) or verify before showing years. |
| **Drive Vault Categories (5)** | `Drive Collection` | Replace `"5 reels"` / `"3 reels"` / `"2 reels"` / `"1 reel"` with **`"Collection"`** (resolves the 4-listed-vs-5-claimed discrepancy honestly!). For `Flow & Commercial Edits`, clearly note `ResetWithCoke spot` and `Culinary Dosa (Vivo v29)` as *"spec/commission status unconfirmed — no brand endorsement implied."* |
| **`Brewva — Slow Coffee Culture`** | `Branding Case Study` | Show **ONLY** the 7 clean cropped photo/cover assets (`/portfolio/branding/brewva-*.webp`). **Never** show raw AI board text, `"BREWA"` submark, `"Allurra Regular"`, `"#FSE9DA"`, or **`"Oilve Green #7AFF6B"`**. If rendering a palette strip in HTML, use **sampled swatches only**: `#F0E1D0` (Sand Beige), `#492F2A` (Coffee Brown), `#7F8864` (Olive Green), `#FEFEFD` (Off White). Add subtle caption note on `brewva-menu.webp` & `brewva-cafe-signage.webp` regarding mockup artifacts. |
| **`The Cinematic Archive` (White & Black Tees)** | `Fan / Editorial Concept` | Explicitly disclaim: *"Unofficial editorial tribute concept — not affiliated with or endorsed by Marvel Studios."* |
| **`RenderX Originals` (`Loving Wisdom` Polo & `Flower` Tee)** | `Original Apparel Concept` | **FIX typo:** `RENDERX ORIGNALS` → **`RENDERX ORIGINALS`**. |
| **`French Essence` & `Lavie Luxe` Posters** | `Sample / Concept Study` | Label clearly as **sample/concept graphic studies** (do **not** imply paid client endorsement). Note low-res source (`454×569`) — cap displayed card width around 320–400 px. Add subtle caption: *"Artwork contains placeholder contact details (not RenderX contact info)."* |
| **`Bruno Mars` Poster** | `Fan / Concept Poster Study` | Label clearly as **fan/concept poster study** — do **not** imply endorsement or real event commission. Keep displayed width ≤ ~400 px. |

### 4.4 Resolution of `AUDIT.md` Contradictions
- **Creative Stack:** Display **primary verified tools** first (from IG logo reveal reel `DS8fCyjkwaa`): **`After Effects`, `Photoshop`, `Premiere Pro`, `Blender`**. List secondary tools from existing `renderx.ts` separately as *"Digital & Delivery Pipeline"*: **`Illustrator`, `FFmpeg`, `Three.js / WebGL`** (flagged for client confirmation in `MISSING_INFO.md`). **Exclude `Unreal` and `Houdini`** everywhere on the marketing site and fix/remove them from `PavilionArt.tsx` in `/sanctuary`!
- **Founded Year & Location:** **Remove** `"Founded January 2026"`, `"EST. 2026"`, and `"Kolkata, India"` from main marketing copy until verified by RenderX (`2025` appears on Brewva & MerchReveal, and LinkedIn About is login-walled). Flag both in `MISSING_INFO.md`.
- **Marketing Superlatives:** Drop `"BUILT TO OUTPERFORM YOUR COMPETITOR."` and `"FULL-STACK VISUAL POWERHOUSE"` on marketing pages; replace with verified studio phrasing (`"YOUR IMAGINATION OUR CREATION"`, `"clarity, structure, and creating designs that truly represent the brand"`, `"Start your next big move with US."`).
- **Typo Fixes:**
  - `RENDERX ORIGNALS` → `RENDERX ORIGINALS`
  - `editing,marketing and production.` → `editing, marketing and production.`
  - `ZoneDrawer.tsx:161` `"Book Visual Sprint"` / `"Book Brand Sprint"` → `"Inquire About Visual Storytelling"` (or `"Start a Project Inquiry"`)
- **Unified Section Numbering:** Every marketing page uses strictly sequential `01`, `02`, `03`… indices starting at `01` (first section below Hero, or Hero = unnumbered intro and first content section = `01`). In `/sanctuary`, align `PavilionArt.tsx`, `worldLayout.ts`, `useSceneStore.ts`, and `ZoneDrawer.tsx` to one single scheme: **`01 Plaza` · `02 Gallery` · `03 Studio DNA` · `04 Works` · `05 Capabilities` · `06 Launchpad`**.

---

## 5. Complete Route-by-Route Architecture

### Route 1: `/` — Home (SSR Overview, Fast LCP)
- **`<title>`:** `RenderX Visuals — Video, Motion, Branding & Digital Production`
- **`<meta description>`:** `RenderX Visuals creates videos, motion graphics, brand identities, podcasts, apparel concepts, websites, and interactive 3D web experiences.`
- **LCP Target:** Fast-rendering editorial Hero typography (`<h1>`) + crisp static visual (`/portfolio/podcasts/samarth-stage-setup.webp` with `priority` OR clean editorial layout featuring `xr-monogram.svg` — zero WebGL, zero `LumaLoader`!).
- **Section Order (unified numbering):**
  1. **Hero (Unnumbered Intro)** — Eyebrow: `YOUR IMAGINATION OUR CREATION`. **`<h1>`:** `Visual Craft Built With Clarity & Purpose.` Subhead (verified PDF line, typo fixed): *"A company that creates videos, motion graphics, websites, apps, and complete digital content with professional editing, marketing and production."*
     - **Primary CTA:** `View Portfolio` (`/portfolio`)
     - **Secondary CTA:** `Start a Project` (`/contact`)
     - **Tertiary Highlight Link:** `Explore 3D Sanctuary` (`/sanctuary`, subtle animated pulse dot + note: *"Interactive WebGL experience"*)
     - Visual right/below: `/portfolio/podcasts/samarth-stage-setup.webp` (`priority`, framed cleanly with subtle caption `SAMARTH · Live Podcast Set`) OR balanced asymmetric grid with `xr-monogram.svg` watermark.
  2. **`01` · Featured Work Grid** — 4 curated showcase cards linking straight to `/portfolio` anchors:
     - **Podcasts & Stage Setup** (`/portfolio/podcasts/samarth-stage-setup.webp` → `/portfolio#podcasts`)
     - **Brewva Branding Case Study** (`/portfolio/branding/brewva-cover.webp` → `/portfolio#branding`) — badged `Branding Case Study`
     - **RenderX Originals Apparel** (`/portfolio/apparel/originals-loving-wisdom-polo.webp` → `/portfolio#apparel`) — badged `Original Apparel Concept`
     - **Cinema & Motion Reels** (clean dark card with `/brand/xr-monogram-light.png` + Drive preview trigger → `/portfolio#reels`)
  3. **`02` · Core Capabilities Preview** — Compact 2×3 or 4-card overview of verified services linking to `/services` (`Video Editing & Production`, `Podcast Production`, `Brand Identity & Branding`, `Motion Graphics & Logo Reveals`, `Graphic & Marketing Visuals`, `Websites, Apps & 3D Web`).
  4. **`03` · Verified Client Collaboration (`QBLOCKS & Tenstorrent`)** — Crisp dark editorial band quoting the verified LinkedIn post verbatim (`"When vision meets execution, results speak..."`), badge `Verified Collaboration`, honest note (`"Embedded showcase PDF pending — visuals available on request"`), links to public LinkedIn post + `/about`.
  5. **`04` · Podcast Spotlight & Reported Insights Preview** — Side-by-side preview of `@GPsir` (`30:46`) & `@5MinutesEngineering` (`50:31`) episode links (constrained to native thumbnail sizes on crisp card layouts so they never look pixelated!) + compact teaser linking to `/portfolio#podcasts` for full Instagram Insights snapshots (with mandatory missing year/handle disclosure).
  6. **`05` · Interactive 3D Sanctuary Teaser** — Dedicated obsidian-to-burgundy atmospheric banner (pure CSS radial glow + `/brand/xr-monogram.svg`, **zero WebGL on `/`**!) inviting visitors to step into the preserved interactive Kyoto garden, drive the coupe, and explore RenderX reels in 3D. **Primary CTA:** `Enter 3D Sanctuary` (`/sanctuary`). **Secondary CTA:** `Browse Reels in 2D` (`/portfolio#reels`).
  7. **`06` · Connect Now** — Closing band echoing PDF closing line (`"Start your next big move with US."`) + verified email/phones + **CTA:** `Start a Project Brief` (`/contact`) & `Open Linktree`.
- **Deliberately Omitted on `/`:** Heavy WebGL canvas, `LumaLoader`, `TabTitleAnimator`, testimonials, pricing, stats counters without caveats, client logo marquee of unverified brands, founding year/location.

---

### Route 2: `/portfolio` — Full Portfolio & Archive (SSR + Lightweight Filter Tabs)
- **`<title>`:** `Portfolio — Podcasts, Reels, Branding, Apparel & Graphics | RenderX Visuals`
- **`<meta description>`:** `Explore RenderX Visuals' podcast production, motion graphics reels, Brewva branding case study, apparel concepts, graphic studies, and Google Drive vault.`
- **Behavior:** All sections render in SSR HTML for complete SEO indexing. A lightweight `'use client'` filter bar (`All`, `Podcasts`, `Motion & Reels`, `Branding`, `Apparel`, `Graphics`, `Collaborations`) smoothly shows/hides sections and syncs with URL hashes (`#podcasts`, `#reels`, `#branding`, `#apparel`, `#graphics`, `#qblocks`).
- **Section Order:**
  1. **Page Header (Unnumbered)** — **`<h1>`:** `Selected Work & Visual Archive.` Short honest framing explaining how client collaborations, case studies, and concept/sample works are clearly labeled.
     - **Primary CTA:** `Start a Project` (`/contact`)
     - **Secondary CTA:** `Open Full Drive Vault` (external) | `Explore in 3D` (`/sanctuary`)
  2. **`01` · Podcasts & Live Production (`#podcasts`)**
     - Subhead: `[ Scaling Dialogue Into Digital Culture ]` + `"We don't just capture a conversation; we engineer a brand's presence."`
     - Featured Stage Photo: `/portfolio/podcasts/samarth-stage-setup.webp` (`Live Podcast Set` — `SAMARTH` / `SAFALYA 2026` / `Books by Anil Swarup`)
     - Episode Cards (native max-width constrained to keep crisp!):
       - `@GPsir` (`30:46`) — `/portfolio/podcasts/episode-gpsir-thumb.webp` → `https://youtu.be/h3gLK2kGqeM?si=-D3LkfvcRzp1mtR5`
       - `@5MinutesEngineering` (`50:31`) — `/portfolio/podcasts/episode-5mineng-thumb.webp` → `https://www.youtube.com/watch?v=mBOgDZJps6M` *(no forced `&t=2780s`!)*
     - **Reported Instagram Insights Sub-block (3 cards):**
       - `/portfolio/podcasts/insights-views.webp` (`274,296` views, `71.8%` followers / `28.2%` non-followers, `30,330` accounts reached `+8.8%`, `20 Dec - 14 Feb`)
       - `/portfolio/podcasts/insights-interactions.webp` (`13,570` interactions, `76.3%` followers / `23.7%` non-followers, `20 Dec - 28 Feb`)
       - `/portfolio/podcasts/insights-profile-activity.webp` (`5,965` profile activity `+12.6%`, `5,867` profile visits `+12.4%`, `98` link taps `+27.3%`, `vs 24 Oct - 19 Dec`)
       - **Mandatory footnote:** *"Source: Instagram Insights screenshots in RenderX portfolio PDFs. Year and account handle are not shown on the screenshots, and date windows differ between Views (ends 14 Feb) and Interactions (ends 28 Feb)."*
  3. **`02` · Motion & Reels (`#reels`)**
     - 4 Featured Drive Reel Cards (`Cinema Showcase`, `CompX Motion Edit`, `3D Product & Merch Reveal`, `Mist & Flow Reel`) — clicking opens accessible `ProjectModal` (`role="dialog"`, focus trap, `Escape`, Drive `/preview` iframe + fallback link to `/view`). Drop unverified `2025` conflict & unlinked `Doom v6` claim.
     - **Google Drive Vault Strip** (5 verified folder links labeled **`Collection`** — fixes `"5 reels"` count mismatch!): `Motion Graphics`, `3D Renders & Reveals`, `Logo Reveal Animation`, `Flow & Commercial Edits` *(with honest note that `ResetWithCoke` / `Vivo v29` commission status is unconfirmed)*, `Stream Pack`.
  4. **`03` · Branding Case Study: Brewva (`#branding`)**
     - Label: `Branding Case Study · Slow Coffee Culture`
     - Clean **7-asset gallery grid** (zero raw AI-garbled board text!):
       - Hero cover: `/portfolio/branding/brewva-cover.webp`
       - Storefront lightbox: `/portfolio/branding/brewva-storefront-sign.webp`
       - Branded latte mug: `/portfolio/branding/brewva-coffee-cup.webp`
       - Calm Brew packaging: `/portfolio/branding/brewva-packaging.webp`
       - Clipboard menu: `/portfolio/branding/brewva-menu.webp` *(subtle caption: AI mockup artifact on SPECIAL BREWS row)*
       - Social post card: `/portfolio/branding/brewva-instagram-post.webp` *(cap width ≤ 292 px)*
       - Café wall signage: `/portfolio/branding/brewva-cafe-signage.webp` *(subtle caption: minor mockup text artifact)*
     - Clean **HTML Color Palette Strip** (using **actual sampled swatch hexes ONLY**): `#F0E1D0` (Sand Beige), `#492F2A` (Coffee Brown), `#7F8864` (Olive Green — **never `#7AFF6B`!**), `#FEFEFD` (Off White).
     - Do **not** include `"BREWA"`, `"Allurra Regular"`, or `"#FSE9DA"`.
  5. **`04` · Apparel Design (`#apparel`)**
     - Group A: **`RenderX Originals`** *(typo fixed from `ORIGNALS`!)* — `Original Apparel Concept`
       - `/portfolio/apparel/originals-loving-wisdom-polo.webp` (`Loving Wisdom` polo, transparent RGBA on clean dark/carbon surface)
       - `/portfolio/apparel/originals-flower-tee-model.webp` (`Flower` sunflower back-print tee, model cutout)
     - Group B: **`The Cinematic Archive`** — `Fan / Editorial Graphic Concept`
       - `/portfolio/apparel/cinematic-archive-white.webp` (White tee front+back)
       - `/portfolio/apparel/cinematic-archive-black.webp` (Black tee front+back)
       - **Mandatory disclaimer:** *"Unofficial editorial tribute concept — not affiliated with or endorsed by Marvel Studios."*
  6. **`05` · Graphic Works & Sample Studies (`#graphics`)**
     - Label: `Sample / Concept Graphic Studies` — **cap displayed width ~360 px–420 px** so 454 px source rasters stay sharp!
     - `/portfolio/graphics/french-essence-poster.webp` (`French Essence` — Sample Perfume Ad Concept)
     - `/portfolio/graphics/lavie-luxe-poster.webp` (`Lavie Luxe` — Sample Perfume Ad Concept)
     - `/portfolio/graphics/bruno-mars-poster.webp` (`Bruno Mars` — Fan / Concept Poster Study)
     - **Mandatory footnote:** *"Concept/sample studies created for portfolio demonstration — not implying paid brand or artist endorsement. Placeholder contact details printed inside the perfume mockups are not RenderX Visuals contacts."*
  7. **`06` · Verified Client Collaboration (`#qblocks`)**
     - `QBLOCKS & Tenstorrent` — verbatim LinkedIn quote, hashtags (`#Branding`, `#Marketing`, `#RenderXVisuals`), link to `https://lnkd.in/p/d2_9fCN6`, honest note that embedded PDF showcase is pending.
- **Deliberately Omitted on `/portfolio`:** Unverified reel counts, fake client testimonials, unverified year badges where conflicting, raw Brewva AI board text, Marvel/Coke/Vivo/Bruno Mars endorsement claims, fake mockup contact info in HTML.

---

### Route 3: `/services` — Capabilities, Workflow & Stack (SSR)
- **`<title>`:** `Services & Workflow — Video, Podcasts, Branding & Motion | RenderX Visuals`
- **`<meta description>`:** `Explore RenderX Visuals capabilities across brand identity, video editing, podcast production, motion graphics, graphic production, apparel design, websites, and 3D web.`
- **Section Order:**
  1. **Page Header (Unnumbered)** — **`<h1>`:** `Capabilities Designed to Communicate With Purpose.` Lead line targeting tech and lifestyle brands (verified IG graphic copy).
     - **Primary CTA:** `Request a Project Quote` (`/contact`)
     - **Secondary CTA:** `See Selected Work` (`/portfolio`)
  2. **`01` · Service Pillars (6 Verified Cards — unified numbering `01`–`06` inside grid):**
     - `01` **Video Editing & Production** (Brand films, reels & shorts, color grading, sound design) → link to `/portfolio#reels`
     - `02` **Podcast Production** (`Visual Storytelling | Set Curation | High-Fidelity Audio` — exact PDF copy!) → link to `/portfolio#podcasts`
     - `03` **Brand Identity & Systems** (Logo & marks, art direction, packaging, brand kits) → link to `/portfolio#branding`
     - `04` **Motion Graphics & Logo Reveals** (2D/3D motion, title sequences, custom logo idents, stream packs) → link to `/portfolio#reels`
     - `05` **Graphic & Marketing Visuals** (Social rollouts, campaign posters, carousel kits, launch assets) → link to `/portfolio#graphics`
     - `06` **Apparel Design, Websites & 3D Web** (Graphic apparel concepts, websites, apps, interactive Three.js / WebGL launches) → links to `/portfolio#apparel` & `/sanctuary`
     - *CTA inside each card:* Crisp `Inquire About {shortName}` (`/contact?service={slug}` — pre-selects service dropdown on `/contact`!). Fixes awkward `"Book Visual Sprint"` grammar!
  3. **`02` · The RenderX Workflow (3 Verified Steps — from Podcast PDF p.4 / Main PDF p.9):**
     - `01` **Conceptualization** — *"Framing the episode narrative."* (and project direction)
     - `02` **Technical Design** — *"Precision lighting and sound acoustics."* (framed accurately for production shoots)
     - `03` **Post-Production** — *"Color grading and rhythmic editing."*
     - **Honest note:** *"Adapted from our podcast & media production deck; scope adjusts per brief for branding, apparel, and web projects."* (No fake steps added!)
  4. **`03` · Creative & Technical Stack:**
     - **Verified Production Tools** (shown in IG logo reveal reel `DS8fCyjkwaa`): `Adobe After Effects`, `Adobe Photoshop`, `Adobe Premiere Pro`, `Blender`.
     - **Extended Digital Pipeline** (listed in existing site codebase — pending client re-confirmation): `Adobe Illustrator`, `FFmpeg`, `Three.js / WebGL`.
     - **Explicitly Excluded:** `Unreal Engine`, `Houdini`.
  5. **`04` · Closing CTA** — `"Start your next big move with US."` → **Primary:** `Start a Project` (`/contact`), **Secondary:** `Visit 3D Sanctuary` (`/sanctuary`).
- **Deliberately Omitted on `/services`:** Pricing tables, fake turnaround SLAs, fake retainer tiers, unverified `Unreal`/`Houdini` claims, unverified broadcast/live-TV claims beyond the verified `Stream Pack` Drive collection.

---

### Route 4: `/about` — Studio Overview (SSR, Concise & Grounded)
- **`<title>`:** `About RenderX Visuals — Visual Storytelling, Branding & Digital Production`
- **`<meta description>`:** `Learn about RenderX Visuals — crafting videos, motion graphics, brand identities, podcasts, websites, and digital content for tech and lifestyle brands.`
- **Section Order:**
  1. **Page Header (Unnumbered)** — **`<h1>`:** `Your Imagination. Our Creation.` Verbatim company description from PDFs p.2 (with comma spacing fixed: `"editing, marketing and production."`).
     - Visual: Clean cropped `/portfolio/podcasts/samarth-stage-setup.webp` (`Live Podcast Set`) with subtle editorial framing.
     - **Primary CTA:** `Explore Portfolio` (`/portfolio`)
     - **Secondary CTA:** `Work With Us` (`/contact`)
  2. **`01` · Who We Serve** — Verbatim verified positioning from IG `DTpCkCiETq6`: *"Serving both tech and lifestyle brands, our graphic productions are crafted to capture the true essence and personality of every brand."*
  3. **`02` · Verified Collaboration (`QBLOCKS & Tenstorrent`)** — Verbatim LinkedIn post excerpt (`"When vision meets execution, results speak..."`) + link to `https://lnkd.in/p/d2_9fCN6` + honest missing-PDF note.
  4. **`03` · Creative Stack** — Same disciplined two-tier breakdown as `/services` (`After Effects`, `Photoshop`, `Premiere Pro`, `Blender` + extended `Illustrator`, `FFmpeg`, `Three.js / WebGL`).
  5. **`04` · Connect & Explore** — Social links (`@renderx.visuals`, LinkedIn Company Page, `linktr.ee/renderx.vs`), **CTAs:** `Start a Conversation` (`/contact`), `Enter 3D Sanctuary` (`/sanctuary`).
- **Deliberately Omitted on `/about`:** Team roster / founder bio (`Asish` / `Ankit` unverified), founding year (`January 2026` vs `2025` conflict), city/location (`Kolkata, India` unverified outside existing site), awards, follower count vanity cards (live-drifting numbers).

---

### Route 5: `/contact` — Direct Channels & Project Inquiry (SSR + Accessible Form)
- **`<title>`:** `Contact RenderX Visuals — Start a Project`
- **`<meta description>`:** `Connect with RenderX Visuals for video editing, podcast production, branding, motion graphics, apparel design, websites, and 3D experiences.`
- **Section Order:**
  1. **Page Header (Unnumbered)** — **`<h1>`:** `Start Your Next Big Move With Us.` Supporting copy: direct, crisp invitation matching studio voice (`"Ready for podcasts, brand visuals, high-retention edits, or an interactive launch? Reach out directly or send a project brief."`).
  2. **`01` · Direct Channels Grid (Verified Only):**
     - **Email Card:** `renderx.vs@gmail.com` — `mailto:` link + accessible **Copy** button (`aria-live="polite"` feedback `"Copied"`).
     - **Phone Card:** `95698 87155` & `74882 91067` — click-to-call `tel:` links + individual **Copy** buttons. *(Note: do not display unconfirmed `+91` prefix until user confirms in `MISSING_INFO.md`, though IG shows `+91` badge!)*
     - **Social & Archive Card:** Instagram (`@renderx.visuals`), LinkedIn (`company/renderx-visuals`), Linktree (`linktr.ee/renderx.vs`), Google Drive Vault.
  3. **`02` · Accessible Project Inquiry Form (`ContactForm.tsx` — `'use client'`):**
     - Fields: `Name` (required), `Email` (required), `Company / Brand` (optional), `Service Interest` (`select`, pre-fillable via `?service=` query param: Video Editing, Podcast Production, Brand Identity, Motion Graphics / Logo Reveal, Graphic & Marketing Visuals, Apparel Design, Website / App / 3D Web, Other), `Project Details` (`textarea`, required).
     - **Accessible UX:** Explicit `<label htmlFor>`, `aria-invalid`, `aria-describedby` error messages, client validation, honeypot spam field (hidden, `aria-hidden`), clear focus rings.
     - **Honest Submission Handling:** **Do NOT fake `"Message sent to our team!"` without a real backend!** Implement a clean Next.js `POST /api/contact` route ONLY if email transport env vars exist, **OR** clearly implement **`"Prepare Email Draft"`** that validates the brief, opens `mailto:renderx.vs@gmail.com` with pre-filled subject/body, **AND** gives a one-click **`Copy Brief`** button + explicit note: *"Sending opens your email client addressed to renderx.vs@gmail.com (direct server delivery pending mail-server setup)."* Flag email-backend preference (Resend / Formspree / SMTP) in `MISSING_INFO.md`.
  4. **`03` · Quick Links** — `Browse Portfolio` (`/portfolio`), `View Services` (`/services`), `Explore 3D Sanctuary` (`/sanctuary`).
- **Deliberately Omitted on `/contact`:** Fake placeholder `"Aarav Mehta"`, `asish.off@gmail.com`, `+91 8535924784`, `demo@gmail.com`, `+91 12345 67890`, unverified physical street address / Google Map embed, fake office hours / SLA response promises.

---

### Route 6: `/sanctuary` — Interactive 3D Kyoto Sanctuary (Client-Only Preserved Experience)
- **`<title>`:** `3D Sanctuary — Interactive Kyoto Experience | RenderX Visuals`
- **`<meta description>`:** `Explore RenderX Visuals' interactive 3D Kyoto sanctuary — walk on foot, drive the coupe, inspect pavilions, and watch featured studio reels.`
- **Behavior:** Preserves **100%** of the active 3D scene (`SoundstageScene`, `SoundstageExperience`, `Kyoto`, `Supercar`, `Groves`, `Ponds`, `PavilionArt`, `SanctuaryExpansion`, `SanctuaryExtras`, `SanctuaryProps`, `WorldZones`, `Collectibles`, `CinemaDrone`, `PlayerCharacter`, `GameHud`, `DriverHud`, `LumaLoader`, `TabTitleAnimator`, `WebGLBoundary`).
- **Scoping & Required Bug Fixes:**
  - Move `overflow: hidden`, `overscroll-behavior: none`, `select-none`, `LumaLoader`, and `TabTitleAnimator` **strictly inside `/sanctuary`** (never global!).
  - Update `Navbar.tsx` inside `/sanctuary` to provide clear **`← Home`** (`/`) and **`Portfolio`** (`/portfolio`) `<Link>` links.
  - Fix **`PavilionArt.tsx`:** Replace unverified **`Unreal · Blender · Houdini`** with **`After Effects · Blender · Premiere Pro · Photoshop`**; unify zone numbering to `01 Plaza · 02 Gallery · 03 Studio DNA · 04 Works · 05 Capabilities · 06 Launchpad`; remove unverified `"BUILT TO OUTPERFORM YOUR COMPETITOR."` and `"EST. 2026"` / `"KOLKATA"`.
  - Fix **`LumaLoader.tsx`:** Remove hardcoded `KOLKATA · SOUNDSTAGE`, convert clickable `CLICK TO SKIP` `<div>` to accessible `<button type="button">`, shorten forced delay if desired.
  - Fix **`CinemaDrone.tsx`:** Close `menuOpen` / `mapOpen` on `Escape`; pause `onWheel` camera zoom whenever `menuOpen`, `mapOpen`, `studioOpen`, `contactOpen`, or `selectedProjectId !== null`.
  - Fix **`GameHud.tsx` & `DriverHud.tsx`:** Add `aria-label`s to close buttons, Time-of-Day buttons, Pulse button, Achievements badge, Mobile D-Pad arrows, Driver touch pedals; mark SVG map `aria-hidden="true"`.
  - Fix **`SanctuaryExtras.tsx`:** Stop allocating/disposing the 7 unused canvas textures (`signGallery`, `signWorks`, `signCaps`, `signLaunch`, `yearTexs`). Add `F` (Drive car) & `M` (Mute) to A-Frame Chalkboard.
  - Fix **`useSceneStore.ts`:** Remove unreachable `STRIKE! All 10 Studio Light Pins` toast; fix `prop_kicker` wording (`"around the Sanctuary"` instead of `"around the Plaza"`).
  - **Performance:** All 3D JS/GLB/HDRI loads **only** on `/sanctuary`. Never preloaded from `/`.

---

### Route 7: `not-found.tsx` — Branded 404 Fallback (SSR)
- **`<h1>`:** `Frame Not Found.`
- Brief message: *"This route isn't in the archive. Head back to explore our work or step into the 3D Sanctuary."*
- Links: `Go Home` (`/`), `View Portfolio` (`/portfolio`), `Enter 3D Sanctuary` (`/sanctuary`), `Contact` (`/contact`).

---

## 6. Consolidated `AUDIT.md` Bug-Fix Checklist

Every active bug identified in Phase 1 is explicitly assigned to Phase 3:

| # | Bug / Issue | Location | Fix |
| --- | --- | --- | --- |
| 1 | Invisible white-on-white hover (`hover:bg-cyber hover:text-white`) | `tailwind.config.ts`, `PortfolioDrawer.tsx:238` | Remove `cyber: '#FFFFFF'` alias usage; use `hover:bg-ivory hover:text-obsidian` |
| 2 | Low-contrast `#7F1D1D` burgundy text on dark cards | `renderx.ts`, `PortfolioDrawer.tsx:184`, `ZoneDrawer.tsx:124` | Use `#F87171` (`crimson-text`) or `#F8E3C7` (`ivory`) for text; keep `#7F1D1D` strictly decorative |
| 3 | Missing `role="dialog"`, `aria-modal`, `aria-labelledby`, focus trap/restore | `ZoneDrawer.tsx`, `ProjectModal.tsx` | Add proper dialog semantics, focus trap, `Escape`, focus restoration, and Drive iframe fallback copy |
| 4 | Missing `aria-label`s on HUD icon buttons & controls | `GameHud.tsx`, `DriverHud.tsx`, `LumaLoader.tsx` | Add explicit `aria-label`s; convert `LumaLoader` skip `<div>` to `<button>`; mark SVG map `aria-hidden="true"` |
| 5 | `Escape` fails to close `menuOpen` / `mapOpen` | `CinemaDrone.tsx` | Add `menuOpen` & `mapOpen` dismissal to `Escape` handler |
| 6 | Wheel-zoom leaks through open drawers | `CinemaDrone.tsx` | Early-return `onWheel` when any drawer/modal is open |
| 7 | Global `overflow: hidden` + `select-none` blocking scroll/copy | `globals.css`, `page.tsx` | Remove global lock; scope viewport lock & `select-none` exclusively to `/sanctuary` |
| 8 | `LumaLoader` & `TabTitleAnimator` blocking/mutating `/` | `page.tsx` → `/sanctuary/page.tsx` | Render ONLY inside `/sanctuary` |
| 9 | Grammar `"Book Visual Sprint"` / `"editing,marketing"` / `"ORIGNALS"` | `ZoneDrawer.tsx:161`, `renderx.ts`, copy | Replace with clean natural grammar everywhere |
| 10 | `tel:` spaces & missing `noopener` on external links | `renderx.ts`, `PortfolioDrawer.tsx`, `ZoneDrawer.tsx` | Strip spaces in `tel:` URIs; use `rel="noopener noreferrer"` |
| 11 | Section numbering mismatch (`02–06` vs `02–05`) | `renderx.ts`, `PavilionArt.tsx`, `worldLayout.ts`, `ZoneDrawer.tsx` | Standardize to unified `01–06` scheme |
| 12 | 7 unused canvas textures allocated on GPU | `SanctuaryExtras.tsx` | Delete unused `sign*` & `yearTexs` allocations |
| 13 | Unreachable bowling pins toast & misleading `prop_kicker` text | `useSceneStore.ts` | Remove dead pin toast; update wording |
| 14 | Dead legacy code (**25 unused `src/` files** + `lenis` + **33.60 MiB unused GLBs**) | `src/components/sections/*`, `src/components/providers/SmoothScroll.tsx`, legacy canvas modules, `public/models/{chinese_temple,japanese_maple_tree,rx}.glb` | Do **not** import anywhere; quarantine/delete unused `src/` files & `lenis` once approved. **Leave `public/models/*.glb` deletion pending explicit user confirmation** (zero runtime cost since unreferenced!) |

---

## 7. `MISSING_INFO.md` Escalation & Discrepancies Log

Collect **every** unresolved item into `MISSING_INFO.md` (do **not** guess on the live site):

1. **Identity / Contact Discrepancy (`CRITICAL`):** Existing `src/data/renderx.ts` lists **Asish Sharma** personal details (`asish.off@gmail.com`, `+91 8535924784`, `linkedin.com/in/asishsharma27`, `github.com/Asish2701`, `asish-sharma-portfolio.vercel.app`), while official PDFs & IG show **`renderx.vs@gmail.com`**, **`95698 87155`**, **`74882 91067`**, **`linktr.ee/renderx.vs`**, **`@renderx.visuals`**, and **`linkedin.com/company/renderx-visuals`**. Also clarify who **Ankit** (`public/models/ankit.glb`) is vs. Asish Sharma.
2. **Phone Country Code:** Confirm whether `95698 87155` and `74882 91067` should carry **`+91`** (seen on IG badge + Indian 10-digit format) and preferred WhatsApp link (`wa.me/...`).
3. **Founded Year & Studio Location Conflict:** `renderx.ts` states **`January 2026`** & **`Kolkata, India`**, while `MerchReveal_2` & `Brewva` show **`2025`**, and LinkedIn Company About is login-walled. Confirm official founding year and whether to state Kolkata / remote.
4. **QBLOCKS & Tenstorrent Embedded Showcase PDF:** LinkedIn post (`https://lnkd.in/p/d2_9fCN6`) had its PDF iframe redacted — request original PDF/images and exact deliverable scope.
5. **Instagram Insights Ambiguities:** No year, no account handle, and mismatched end dates (`20 Dec - 14 Feb` for Views vs `20 Dec - 28 Feb` for Interactions). Confirm year, account owner (RenderX vs. client), and reconciled window.
6. **Client Work vs. Spec / Concept / IP Confirmation:**
   - `Brewva` (real client vs. spec case study; clean re-typeset board without AI text?)
   - `The Cinematic Archive` (Marvel/Avengers tribute — confirm disclaimer / keep or replace)
   - `French Essence` & `Lavie Luxe` (sample/fictional — request versions without `demo@gmail.com` / `+91 12345 67890`)
   - `Bruno Mars` poster (fan concept — confirm keep/replace)
   - `ResetWithCoke spot`, `Culinary Dosa (Vivo v29)`, `SaaSWAVE`, `IIC TMSL`, `rana10076`, `Enigma Dance Crew` (commission vs. practice/spec?)
   - `SAMARTH` / `SAFALYA 2026` / Anil Swarup (exact RenderX role & permission to feature)
   - `@GPsir` & `@5MinutesEngineering` (full title of Ep. 2, remove `&t=2780s`?, exact RenderX credit)
7. **Low-Resolution Source Assets to Upgrade:**
   - Podcast thumbnails (`353×264`, `340×261` → need 1280×720)
   - Graphic posters (`454×569`, `454×568` → need 1080×1350+)
   - Brewva crops (`brewva-instagram-post.webp` `292×312`, `brewva-coffee-cup.webp` `384×475`, `brewva-storefront-sign.webp` `412×499`)
8. **Creative Stack Confirmation:** Confirm whether `Illustrator`, `FFmpeg`, `Three.js / WebGL`, `Unreal`, or `Houdini` should be listed alongside verified `After Effects`, `Photoshop`, `Premiere Pro`, `Blender`.
9. **Drive Vault Verification:** Verify public access & `/preview` iframe permissions for all 6 Drive folders + 4 video IDs; confirm exact reel counts (e.g., Motion Graphics listed 4 highlights under `"5 reels"`).
10. **Contact Form Backend:** Confirm preferred delivery method (`Resend`, `Formspree`, SMTP env vars, or keep honest `mailto:` draft composer).
11. **Missing Legal & Company Metadata:** Privacy Policy / Terms copy (for Drive embeds & contact form), team members/roles, additional social URLs (YouTube channel, Behance, X/Twitter), verified pricing/packages, testimonials.
12. **Dead 3D GLB Cleanup Approval:** Confirm safe deletion of unused `public/models/chinese_temple.glb` (19.06 MiB), `japanese_maple_tree.glb` (5.87 MiB), and `rx.glb` (8.66 MiB) — **33.60 MiB total** — plus unused legacy `src/` files and `lenis`.

---

## 8. Phase 3 File Ownership & Sequential Implementation Plan

**Strict Rule:** Exactly **one agent owns a given file per wave** — zero concurrent edits to the same file.

### Wave A — **Agent 5: Copywriter & Data Author**
**Mission:** Author clean, verified, typo-free structured content modules and `MISSING_INFO.md`. **Does NOT touch React UI/layout files or CSS.**

| File Owned | Action |
| --- | --- |
| `src/data/renderx.ts` | **Rewrite/Update** — verified contacts only, unified `01–06` scheme, two-tier Creative Stack (no `Unreal`/`Houdini`), fixed `ORIGINALS` / comma / `"Collection"` labels, Brewva sampled swatches (`#F0E1D0`, `#492F2A`, `#7F8864`, `#FEFEFD`), canonical Ep. 2 URL (no `&t=2780s`), Insight cards + mandatory disclosures, QBLOCKS & Tenstorrent verified quote, concept/sample disclaimers |
| `src/data/copy.ts` *(NEW)* | Author exact SSR page copy (metadata titles/descriptions, Hero, section headers, CTAs, honest form helper copy, 404 copy, disclaimer strings) so Agent 6 drops verified copy straight into components |
| `MISSING_INFO.md` *(NEW)* | Compile all 12 items from Section 7 as a clean client-ready checklist |

**Handoff Gate A → B:** Verify `renderx.ts` exports compile cleanly (`npx tsc --noEmit`) with zero personal Asish emails/phones, zero fake `demo@gmail.com` / `+91 12345 67890`, zero `Unreal`/`Houdini`, and zero `#7AFF6B`.

---

### Wave B — **Agent 6: Designer & Developer**
**Mission:** Build the multi-route SSR Next.js 15 app, preserve `/sanctuary` with scoped styles/loaders, and fix all UI/bug items from Section 6. **Reads `src/data/renderx.ts` & `src/data/copy.ts` (read-only). Does NOT touch `src/data/*`, `MISSING_INFO.md`, or SEO-only metadata files created in Wave C.**

| File Owned | Action |
| --- | --- |
| `tailwind.config.ts` | Add `ivory: '#F8E3C7'`, `cream: '#FBE7CC'`, `ink: '#231F20'`, `crimson-text: '#F87171'`; remove/remediate `cyber` alias |
| `src/app/globals.css` | Remove global `overflow: hidden` / `overscroll-behavior: none`; add `.rx-sanctuary-lock` helper scoped to `/sanctuary` |
| `src/app/layout.tsx` | Clean base root layout (`<html lang="en">`, fonts, skip-to-content hook, default RenderX dark theme) — leave advanced OG/JSON-LD polish to Agent 7 |
| `src/components/layout/SiteHeader.tsx` *(NEW)* | Accessible sticky SSR header (`xr-monogram.svg`, 4 links + highlighted `3D Sanctuary` pill, mobile menu drawer) |
| `src/components/layout/SiteFooter.tsx` *(NEW)* | Verified footer (`renderx-logo.png`, nav links, verified contacts/socials, Drive vault, zero unverified dates/city) |
| `src/app/page.tsx` | **Replace** client 3D blocker with SSR **Home** route (sections `01–06` + Hero `<h1>`, zero Three.js!) |
| `src/app/portfolio/page.tsx` + `src/components/portfolio/PortfolioFilter.tsx` *(NEW)* + `src/components/portfolio/ReelModalTrigger.tsx` *(NEW)* | SSR **Portfolio** route (`#podcasts`, `#reels`, `#branding`, `#apparel`, `#graphics`, `#qblocks`) with accessible hash-synced category filter & Drive preview modal trigger |
| `src/app/services/page.tsx` | SSR **Services & 3-Step Workflow** route |
| `src/app/about/page.tsx` | SSR concise **About** route |
| `src/app/contact/page.tsx` + `src/components/contact/ContactForm.tsx` *(NEW)* | SSR **Contact** route + accessible `Copy` buttons + honest validated email-draft inquiry form (pre-selectable via `?service=`) |
| `src/app/not-found.tsx` *(NEW)* | Branded SSR 404 fallback |
| `src/app/sanctuary/page.tsx` + `src/components/sanctuary/SanctuaryClient.tsx` *(NEW)* | Dedicated `/sanctuary` client-only wrapper moving existing 3D experience, `LumaLoader`, `TabTitleAnimator`, `select-none`, and `.rx-sanctuary-lock` here |
| `src/components/ui/Navbar.tsx` | Add `← Home` & `Portfolio` links inside `/sanctuary` |
| `src/components/ui/LumaLoader.tsx` | Remove unverified `KOLKATA · SOUNDSTAGE`; turn skip `<div>` into `<button type="button">` |
| `src/components/ui/ZoneDrawer.tsx` | Fix `#7F1D1D` text, `"Book Visual Sprint"` grammar, unified numbering, `role="dialog"` + focus trap + `Escape` |
| `src/components/ui/ProjectModal.tsx` | Add `role="dialog"`, `aria-modal`, `aria-labelledby`, focus trap, `Escape`, Drive iframe fallback link |
| `src/components/ui/PortfolioDrawer.tsx` | Fix `hover:bg-cyber hover:text-white` bug & `#7F1D1D` text (or route button straight to `/portfolio`) |
| `src/components/ui/GameHud.tsx` & `src/components/ui/DriverHud.tsx` | Add `aria-label`s to all icon/touch controls; mark SVG map `aria-hidden="true"` |
| `src/components/canvas/CinemaDrone.tsx` | Close `menuOpen`/`mapOpen` on `Escape`; block `onWheel` zoom while drawers/modals open |
| `src/components/canvas/PavilionArt.tsx` | Remove `Unreal · Blender · Houdini`, `"BUILT TO OUTPERFORM"`, `"EST. 2026"`, `"KOLKATA"`; align numbering `01–06` |
| `src/components/canvas/SanctuaryExtras.tsx` | Delete 7 unused GPU canvas texture allocations; add `F` / `M` hints to Chalkboard |
| `src/store/useSceneStore.ts` | Remove dead light-pins toast; update `prop_kicker` wording; harmonize zone numbers |
| `src/lib/worldLayout.ts` | Align `ZONE_TELEPORTS` numbering & labels with `01–06` |

**Handoff Gate B → C:** `npm run build` succeeds cleanly with `/` containing **zero** Three.js/R3F/GLB chunks in route manifest, and `node tests/driving.mjs` + `node tests/garden.mjs` pass.

---

### Wave C — **Agent 7: SEO, Metadata & Accessibility Auditor / Finalizer**
**Mission:** Add technical SEO artifacts, structured data, verify WCAG 2.1 AA contrast & keyboard flows across every route, run Lighthouse/lint/build checks, and report concrete results. **Does NOT overwrite marketing copy in `src/data/*`.**

| File Owned | Action |
| --- | --- |
| `src/app/robots.ts` *(NEW)* | Allow indexing of `/`, `/portfolio`, `/services`, `/about`, `/contact`, `/sanctuary`; reference `sitemap.xml` |
| `src/app/sitemap.ts` *(NEW)* | List all 6 live routes with clean priorities & `lastModified` |
| `src/app/opengraph-image.tsx` *(NEW)* | Dynamic OG image (`1200×630`) using obsidian `#050505`, warm cream `#F8E3C7`, crimson `#E11D2E`, and `RenderX Visuals` mark |
| `src/app/manifest.ts` *(NEW)* | Web app manifest with obsidian theme color & brand icons |
| `src/components/seo/JsonLd.tsx` *(NEW)* | Clean `Organization` JSON-LD using **ONLY verified facts** (`name`, `url`, `email: renderx.vs@gmail.com`, `telephone` once confirmed, `sameAs`: Instagram, LinkedIn, Linktree — **no unverified address, foundingDate, or ratings!**) |
| `src/app/layout.tsx` *(sequential handoff AFTER Agent 6)* | Attach `metadataBase`, OpenGraph, Twitter card, `apple-touch-icon` (`/brand/xr-monogram-light.png`), and `<JsonLd />` |
| `src/app/page.tsx` + route `metadata` exports *(audit-only fixes after Agent 6)* | Surgical A11y/contrast/alt-text/`<h1>` fixes only if flagged during live audit |
| `AUDIT_VERIFY.md` *(optional final report)* | Record `npm run build`, `npm run lint`, `tsc --noEmit`, route bundle sizes, contrast & keyboard checks, and Lighthouse 90+ results |

---

## 9. Assets Excluded From Automatic Modification
- All 25 files inside `public/brand/` and `public/portfolio/` remain untouched (optimized at **1.08 MB** total).
- `public/env/renderx_dusk_sunset.hdr` and `public/models/ankit.glb` remain untouched and load **exclusively** on `/sanctuary`.
- `public/models/chinese_temple.glb`, `japanese_maple_tree.glb`, and `rx.glb` remain untouched until user approves deletion (`MISSING_INFO.md` #12).
