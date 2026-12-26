# CHANGELOG — RenderX Visuals Website Content Overhaul

> **Branch:** `content-overhaul` (branched from `main`, preserving all existing 3D Sanctuary changes intact).  
> **Deployment / Git Push:** **None.** All changes remain local per instructions.

---

## Summary of Changes

Transformed the RenderX Visuals website from a single-route client-only 3D blocker (`/` loading `16.6 MiB` of WebGL assets with zero SSR content, zero `<h1>`, and zero forms) into a **fast, SSR-first, SEO-ready, conversion-focused agency portfolio** — while **100% preserving the interactive 3D Kyoto Sanctuary** on `/sanctuary`.

---

## 1. Research & Strategy Artifacts Added
- `AUDIT.md` — Complete read-only audit of all 61 `src/` files, 50.20 MiB `public/` assets, links, forms, SEO/A11y baseline, and unverified claims.
- `BRAND.md` — Verified public brand facts from LinkedIn (`lnkd.in/p/d2_9fCN6` → QBLOCKS & Tenstorrent showcase) and Instagram (`@renderx.visuals`), explicitly documenting login-walled surfaces.
- `PORTFOLIO.md` — Page-by-page breakdown of both attached PDFs (7-page Podcast PDF + 11-page Main PDF), decoded QR code (`https://linktr.ee/renderx.vs`), uncropped `SAMARTH` / `SAFALYA 2026` stage photo, Brewva sampled swatches, and asset inventory.
- `CONTENT_PLAN.md` — Full sitemap, section order, CTAs, strict factual omissions, bug-fix checklist, and sequential single-owner Phase 3 plan.
- `MISSING_INFO.md` — Concise 13-item checklist of facts, approvals, and higher-resolution assets only the client can confirm/supply.

---

## 2. Assets Extracted & Organized (`public/`)
- **24 newly exported, web-optimized assets** (`1.08 MB` total) + preserved existing `public/brand/renderx-logo.png`:
  - `public/brand/`: `xr-monogram.svg` (vector trace, updated fill to warm ivory `#F8E3C7`), `xr-monogram-light.png`, `xr-monogram-dark.png`, `xr-monogram-outline.png`.
  - `public/portfolio/podcasts/`: `samarth-stage-setup.webp` (`1400×1050` uncropped revealing `SAFALYA 2026`), `episode-gpsir-thumb.webp`, `episode-5mineng-thumb.webp`, `insights-views.webp`, `insights-interactions.webp`, `insights-profile-activity.webp`.
  - `public/portfolio/apparel/`: `cinematic-archive-white.webp`, `cinematic-archive-black.webp`, `originals-loving-wisdom-polo.webp`, `originals-flower-tee-model.webp` (RGBA transparent cutouts).
  - `public/portfolio/graphics/`: `french-essence-poster.webp`, `lavie-luxe-poster.webp`, `bruno-mars-poster.webp`.
  - `public/portfolio/branding/`: 7 clean cropped Brewva panels (`brewva-cover.webp`, `brewva-storefront-sign.webp`, `brewva-coffee-cup.webp`, `brewva-packaging.webp`, `brewva-menu.webp`, `brewva-instagram-post.webp`, `brewva-cafe-signage.webp`), excluding AI-garbled board text panels.

---

## 3. Content, Verification & Copy Overhaul
- `src/data/renderx.ts` — Rewritten with typed datasets strictly sourced from verified PDFs, LinkedIn, Instagram, and existing Drive vault URLs:
  - Replaced personal contacts (`asish.off@gmail.com`, `+91 8535924784`, personal GitHub/LinkedIn/Vercel) with verified RenderX details (`renderx.vs@gmail.com`, `95698 87155`, `74882 91067`, `linktr.ee/renderx.vs`, `@renderx.visuals`, `linkedin.com/company/renderx-visuals`).
  - Excluded fake mockup contacts (`demo@gmail.com`, `+91 12345 67890`), unverified location/founding year (`Kolkata, India`, `January 2026`), unverified tools (`Unreal`, `Houdini`), AI hallucinations (`#7AFF6B`, `BREWA`, `Allurra Regular`, `#FSE9DA`), and unverified reel counts (`"5 reels"` → `"Collection"`).
  - Fixed typos (`ORIGNALS` → `ORIGINALS`, `editing,marketing` → `editing, marketing`), removed `&t=2780s` from the `@5MinutesEngineering` YouTube URL, standardized `01–06` numbering, and added tiered `creativeStack` (`Verified Production Tools` vs `Extended Digital Pipeline`).
  - Added `VERIFIED_COLLABORATIONS` (`QBLOCKS & Tenstorrent` verbatim LinkedIn quote), `WORKFLOW_STEPS` (exact 3 verified steps), `PODCAST_DATA` (with mandatory missing year/handle/date-window disclosure), `BREWVA_CASE_STUDY` (actual sampled palette `#F0E1D0`, `#492F2A`, `#7F8864`, `#FEFEFD`), `APPAREL_COLLECTIONS`, and `GRAPHICS_SAMPLES` with mandatory concept/sample disclaimers.
- `src/data/copy.ts` — Structured, cliché-free SSR copy for every route, metadata, validation errors, honest email-draft submission flow, disclaimers, and 404.

---

## 4. Architecture, Routes & UI/UX
- **New SSR Marketing Routes (zero WebGL on marketing routes):**
  - `/` (`1.54 kB` / `117 kB` First Load JS) — Editorial Hero (`<h1>`), `01` Featured Work, `02` Core Capabilities, `03` QBLOCKS & Tenstorrent Collaboration, `04` Podcast Spotlight, `05` CSS-only 3D Sanctuary Teaser, `06` Connect Now.
  - `/portfolio` (`3.58 kB` / `122 kB`) — Hash-synced accessible filter tabs (`All`, `Podcasts`, `Motion & Reels`, `Branding`, `Apparel`, `Graphics`, `Collaborations`), accessible Drive reel preview modal (`ReelModalTrigger.tsx`), clean Brewva swatches, disclaimers, and compact native-proportioned card frames for low-res PDF crops.
  - `/services` (`1.54 kB` / `117 kB`) — 6 verified pillars deep-linking to `/contact?service=...`, exact 3-step Production Workflow, two-tier Creative Stack.
  - `/about` (`1.54 kB` / `117 kB`) — Grounded studio overview without invented team, founding year, city, or awards.
  - `/contact` (`3.57 kB` / `122 kB`) — Verified direct channels with inline `Copy` buttons (`aria-live="polite"`) and an accessible validated inquiry form (`ContactForm.tsx`) using an honest `Prepare Email Draft` (`mailto:renderx.vs@gmail.com`) + `Copy Brief` flow (no fake server confirmation).
  - `/sanctuary` (`239 kB` / `351 kB`) — Full preserved interactive 3D Kyoto Sanctuary with `LumaLoader`, `TabTitleAnimator`, `select-none`, and `.rx-sanctuary-lock` scoped strictly while mounted.
  - `not-found.tsx` — Branded SSR 404 (`"Frame Not Found."`).
- **Shared Layout & Styling:** `SiteHeader.tsx`, `SiteFooter.tsx`, `MarketingShell.tsx`, `tailwind.config.ts` (added `ivory`, `cream`, `ink`, `crimson-text`; removed legacy `cyber: '#FFFFFF'`), `globals.css` (removed global scroll lock & heavy `feTurbulence` `.rx-grain` filter, added `.rx-sanctuary-lock`, `.no-scrollbar`, visible `:focus-visible`, `prefers-reduced-motion`).

---

## 5. SEO, Accessibility & Bug Fixes
- **Technical SEO:** Added `src/app/robots.ts`, `src/app/sitemap.ts`, `src/app/opengraph-image.tsx` (`1200×630`), `src/app/manifest.ts`, `src/components/seo/JsonLd.tsx` (verified-only `Organization` schema), route-specific `canonical`/`openGraph`/`twitter` metadata, and `noindex` on `404`.
- **Accessibility Fixes:** Single `<h1>` per route (incl. `sr-only` `<h1>` on `/sanctuary`), skip-to-content link, `role="dialog"` + `aria-modal` + `aria-labelledby` + focus trap + `Escape` + focus restoration on modals/drawers, `aria-label`s on all `/sanctuary` HUD/D-pad/pedal/loader controls, fixed `#7F8864` Olive Green swatch text contrast (`#050505`, 5.44:1), `#F87171` `crimson-text`, and form placeholder contrast (`placeholder-zinc-400`).
- **Sanctuary Cleanup & Fact-Check Fixes:**
  - `Navbar.tsx`: Added `← Home` & `Portfolio` links.
  - `LumaLoader.tsx`: Removed `KOLKATA · SOUNDSTAGE` / `RX // 2026`, converted skip control to `<button type="button">`.
  - `CinemaDrone.tsx`: `Escape` closes `menuOpen`/`mapOpen`; `onWheel` ignores zoom when drawers/modals are open.
  - `PavilionArt.tsx` & `SanctuaryExpansion.tsx`: Removed `Unreal · Blender · Houdini`, `BUILT TO OUTPERFORM`, `EST. 2026`, `KOLKATA`, `FULL-STACK VISUAL POWERHOUSE`, `Directing Films · CGI Commercials · VFX Finishing`, `BROADCAST PACKS`; aligned `01–06` numbering and reel descriptions.
  - `PortfolioDrawer.tsx`: Fixed invisible white-on-white hover (`hover:bg-cyber`), improved backdrop contrast, added `cat.note` disclaimer rendering on Drive Vault cards.
  - `ZoneDrawer.tsx`: Updated for tiered `creativeStack`, removed optional `location`/`founded`, fixed `"Book Visual Sprint"` grammar.
  - `SanctuaryExtras.tsx`: Removed 7 unused GPU canvas texture allocations; fixed dangling `"MIST &"` billboard title truncation; added `F: DRIVE` & `M: MUTE` hints.
  - `useSceneStore.ts`: Removed unreachable bowling pins toast; fixed `prop_kicker` wording.
  - `SanctuaryClient.tsx`: Changed `w-screen` → `w-full max-w-full` (eliminated `+7px` mobile overflow at `360px`).
  - `src/components/sections/StudioSection.tsx`: 1-line type compatibility fix for `creativeStack`.

---

## 6. Verification Results
- `npx tsc --noEmit`: **Exit 0**
- `npm run lint`: **Exit 0** (0 warnings, 0 errors)
- `node tests/driving.mjs` & `node tests/garden.mjs`: **Pass**
- `npm run build`: **Exit 0** (13/13 static routes generated)
- Active-file forbidden-string audit: **`ACTIVE_SRC_FORBIDDEN_HITS: NONE`**
- Interactive QA (8/8 flows): **Pass** (0 console errors, 0 failed network requests, 0 broken images)
- Lighthouse 13.9.1 (Accessibility / Best Practices / SEO): **`100 / 100 / 100`** on **all 6 runs**; Performance reached **`100`** on `/about` (`0 ms` TBT) and **`91`** on `/portfolio` (`230 ms` TBT) — see final summary for honest headless software-rasterization TBT note on remaining runs.
