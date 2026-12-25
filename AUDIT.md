# RenderX Visuals — Codebase Audit (`AUDIT.md`)

> **Scope:** Complete read-only audit of `c:\Users\ss211\Downloads\renderx-3d-portfolio\renderx-3d-portfolio` prior to website overhaul.  
> **No source files in `src/` or `public/` were modified.**

---

## Executive Summary

- **Current Architecture:** Single-route (`/`), client-rendered (`'use client'`) Next.js 15 App Router app hosting a full-viewport playable **Three.js / React Three Fiber** 3D Japanese sanctuary ("Kyoto garden" + drivable yellow procedural supercar + rigged avatar `ankit.glb`) with overlay HUD drawers and a "Portfolio" toggle modal (`PortfolioDrawer.tsx`).
- **Active vs. Dead Code:** Out of **61 files** in `src/`, **35 are active** (reachable from `src/app/layout.tsx` + `src/app/page.tsx`) and **25 are completely unused** legacy files (from two earlier iterations: a scroll-driven `Experience.tsx` hero and a Blender/City `BlenderWorld.tsx` / `CityExpansion.tsx` scene), plus `globals.css` (imported by `layout.tsx`).
- **Orphaned Assets:** `public/` totals **52,639,276 bytes (50.20 MiB)**. Only **16.60 MiB** is active on `/`; **33.60 MiB** (3 GLB models) is referenced **only by unused files**.
- **Top Issues Identified:**
  1. **Zero SSR SEO Content & Zero `<h1>`:** `src/app/page.tsx` is `'use client'` and renders no `<h1>` anywhere — not even inside `PortfolioDrawer`. No `robots.ts`, `sitemap.ts`, OpenGraph/Twitter meta, canonical URL, or JSON-LD.
  2. **Heavy Blocking Load on `/`:** 16.60 MiB active 3D payload (`ankit.glb` 8.55 MiB + `renderx_dusk_sunset.hdr` 8.00 MiB + logo) plus a hardcoded **3.1 s minimum** loader animation (`1850 ms` min load + `1250 ms` iris reveal).
  3. **Inconsistent / Unverified Brand Claims:** 3D pavilion posters (`PavilionArt.tsx`) claim **Unreal, Blender, Houdini**, while `src/data/renderx.ts` lists **After Effects, Premiere Pro, Photoshop, Illustrator, FFmpeg, Three.js / WebGL**. Contact/social links point to personal **Asish Sharma** accounts (`asish.off@gmail.com`, LinkedIn, GitHub, Vercel portfolio), while the playable avatar is `ankit.glb` ("Ankit"). No official RenderX Instagram/YouTube/agency email is linked.
  4. **No Working Contact Form:** The active app has **zero `<form>` elements** (only `mailto:` / `tel:` links and Copy buttons in `ZoneDrawer`). The unused `ContactSection.tsx` form only triggers `window.location.href = mailto:...` (no backend/API).
  5. **Notable UI/A11y Bugs:** Invisible white-on-white hover bug (`hover:bg-cyber hover:text-white` where `cyber = #FFFFFF`), low-contrast `#7F1D1D` burgundy text on dark cards, missing `role="dialog"` / focus traps / `aria-label`s on multiple icon buttons, and wheel-zoom leaking through open map/menu drawers.

---

## 1. Configuration & Tooling Audit

| File | Key Settings & Observations |
|---|---|
| `package.json` | Name: `renderx-3d-portfolio` v`1.0.0`. Scripts: `dev`, `build`, `start`, `lint` (**no `test` script**, even though `tests/driving.mjs` and `tests/garden.mjs` exist). Key deps: `next` `^15.5.31`, `react` `^19.3.1`, `react-dom` `^19.3.1`, `@react-three/fiber` `^9.8.2`, `@react-three/drei` `^10.7.9`, `@react-three/postprocessing` `^3.2.2`, `postprocessing` `6.36.4`, `three` `0.170.0`, `framer-motion` `^12.43.0`, `lenis` `1.1.18` (only used in unused `SmoothScroll.tsx`), `lucide-react` `0.468.0`, `zustand` `5.0.2`. Dev deps: `typescript` `5.7.2`, `tailwindcss` `3.4.17`, `eslint` `8.57.1` (ESLint v8 with Next 15), `eslint-config-next` `^15.5.31`. |
| `next.config.mjs` | `devIndicators: false`, `transpilePackages: ['three']`, `images: { unoptimized: true }`. No `headers`, `redirects`, `compress`, or remote image patterns configured. |
| `tailwind.config.ts` | Custom colors: `obsidian: '#050505'`, `void: '#111114'`, `crimson: '#E11D2E'`, `burgundy: '#7F1D1D'`, `silver: '#A1A1AA'`, `hairline: '#27272A'`. **Legacy aliases:** `electric: '#E11D2E'`, `cyber: '#FFFFFF'` (**causes invisible hover bug**), `ember: '#991B1B'`. Fonts: `display` (`--font-space-grotesk`), `sans` (`--font-inter`), `mono` (`--font-jetbrains-mono`). Custom `backgroundImage: 'radial-glow'`. |
| `tsconfig.json` | `strict: true`, `target: "ES2020"`, `moduleResolution: "bundler"`, `jsx: "preserve"`, `paths: { "@/*": ["./src/*"] }`. |
| `.eslintrc.json` | `{ "extends": ["next/core-web-vitals"] }` |
| `postcss.config.mjs` | Standard `tailwindcss` + `autoprefixer`. |
| `tests/` | `driving.mjs` (1,189 B) — tests `car`, `drive`, `carFits`, `exitPosition`, `overlapsCar`, `walk` from `src/lib/garden.ts`. `garden.mjs` (1,651 B) — verifies 10 teleports and 12 collectible frames aren't blocked and checks wall collision across `solids` and `halls`. |
| `README.md` | **Outdated.** Describes the removed scroll-driven portfolio (`Experience.tsx`, `RenderXCore.tsx`, `ServiceSculptures.tsx`, `ProjectHelix.tsx`, `Cinema / Wireframe / Neon` switcher, Camera Telemetry HUD, custom cursor), not the current Kyoto Sanctuary 3D app. |

**Root Artifacts:** `.gitignore`, `next-env.d.ts`, `package-lock.json` (250,829 B), `tsconfig.tsbuildinfo` (253,793 B).

---

## 2. Complete File & Asset Inventory

### 2.1 Public Assets (`public/`) — Total: **52,639,276 bytes (50.20 MiB)**

| Path | Bytes | Size (MiB) | Status | Referenced By |
|---|---:|---:|---|---|
| `public/brand/renderx-logo.png` | 54,917 | 0.05 MiB | **ACTIVE** | `layout.tsx`, `Navbar.tsx`, `PortfolioDrawer.tsx`, `LumaLoader.tsx`, `SceneLoader.tsx`, `WebGLBoundary.tsx` (also unused `ArchitectureHall.tsx`) |
| `public/env/renderx_dusk_sunset.hdr` | 8,388,659 | 8.00 MiB | **ACTIVE** | `SoundstageExperience.tsx` (Golden Hour `<Environment files="/env/renderx_dusk_sunset.hdr" />`) |
| `public/models/ankit.glb` | 8,966,296 | 8.55 MiB | **ACTIVE** | `PlayerCharacter.tsx` (`useGLTF.preload('/models/ankit.glb')`) |
| `public/models/chinese_temple.glb` | 19,989,144 | 19.06 MiB | **UNUSED** | Only `HeroAssets.tsx` (unused) |
| `public/models/japanese_maple_tree.glb` | 6,154,664 | 5.87 MiB | **UNUSED** | Only `HeroAssets.tsx` (unused) |
| `public/models/rx.glb` | 9,085,596 | 8.66 MiB | **UNUSED** | Only `BlenderWorld.tsx` (unused) |

> **Summary:** Active payload = **16.60 MiB** (17,409,872 B). Orphaned unused GLBs = **33.60 MiB** (35,229,404 B — 67% of `public/`).

### 2.2 Source Files (`src/`) — Total: **61 files** (36 active incl. `globals.css`, 25 unused)

#### `src/app/` (Routes & Global Styles)
| File | Bytes | Lines | Status | Role |
|---|---:|---:|---|---|
| `src/app/globals.css` | 2,167 | 86 | ACTIVE | CSS vars (`--rx-bg: #050505`, `--rx-surface: #111114`, `--rx-ivory: #efe0c9`, `--rx-accent: #e11d2e`), `overflow: hidden` on `html, body`, `.rx-glass`, `.rx-grain` SVG noise overlay, custom scrollbar |
| `src/app/layout.tsx` | 1,051 | 42 | ACTIVE | Loads Google Fonts (`Inter`, `Space_Grotesk`, `JetBrains_Mono`), sets minimal `metadata` (`icons`, `title`, `description`), `<html lang="en">` |
| `src/app/page.tsx` | 1,501 | 45 | ACTIVE | `'use client'` entry; dynamically imports `SoundstageScene` (`ssr: false`, `loading: SceneLoader`), mounts `TabTitleAnimator`, `.rx-grain`, `Navbar`, `GameHud`, `PortfolioDrawer`, `ZoneDrawer`, `ProjectModal`, `LumaLoader` |

#### `src/data/`, `src/store/`, `src/lib/`
| File | Bytes | Lines | Status | Role |
|---|---:|---:|---|---|
| `src/data/renderx.ts` | 7,888 | 223 | ACTIVE | Single data source: `PORTFOLIO_DRIVE_URL`, `DRIVE_VAULT_CATEGORIES` (5), `STUDIO_INFO`, `SECTIONS` (5), `SERVICES` (4), `PROJECTS` (4) |
| `src/store/useSceneStore.ts` | 12,145 | 391 | ACTIVE | Zustand store: UI/view state, `ACHIEVEMENTS` (12), gameplay counters (`collectedIds`, `pinsDown`, `celebrationCount`, `kickedCount`, `visitedZones`, `timeModesVisited`), legacy scroll/hover state |
| `src/lib/garden.ts` | 7,564 | 214 | ACTIVE | World physics/layout constants (`half = 350`), drivable car state/kinematics (`coupe`, `car`, `drive`, `exitPosition`, `overlapsCar`, `carFits`), `halls` (5), `gates` (5), `ponds` (2), `lanterns`, `trees`, `solids`, `signs` (8), spatial hash `blocked()`, `walk()` |
| `src/lib/sanctuaryPBR.ts` | 12,759 | 395 | ACTIVE | Exports `SanctuaryPBRSet`, `getSharedSanctuaryPBR`, `createSanctuaryPBRSet`, `ensureMeshUVs` (procedural textures for `SanctuaryExpansion`) |
| `src/lib/sound.ts` | 7,362 | 224 | ACTIVE | Pure Web Audio API synth engine (`playUiClick`, `playBoost`, `playPulse`, `playBonk`, `playCollect`, `playWinFanfare`, `playPadEnter`, `playReset`) — zero external audio files |
| `src/lib/useIsMobile.ts` | 1,508 | 52 | ACTIVE | `detectMobileDevice`, `useIsMobile`, `usePrefersReducedMotion`, `supportsWebGL` |
| `src/lib/worldLayout.ts` | 4,813 | 186 | ACTIVE | `ZONE_TELEPORTS` (10), `INTERACTIVE_PADS` (5), `COLLECTIBLE_FRAMES` (12). **Dead empty exports:** `PROJECT_SCREENS = []`, `SERVICE_STATIONS = []`, `BOOST_STRIPS = []`, `buildInitialProps() => []` |
| `src/lib/textures.ts` | 23,719 | 742 | **UNUSED** | Legacy procedural canvas texture generators for removed holo/city/obsidian scenes |

#### `src/components/ui/`
| File | Bytes | Lines | Status | Role |
|---|---:|---:|---|---|
| `src/components/ui/Navbar.tsx` | 4,618 | 120 | ACTIVE | Fixed glass header: RenderX logo home/teleport button, `Portfolio`/`Sanctuary` view toggle, Map icon button, Menu icon button |
| `src/components/ui/GameHud.tsx` | 28,876 | 736 | ACTIVE | `InteractiveMapDrawer` (SVG map w/ Full Grounds/Core Pavilions toggle + 10 teleport buttons), `MenuDrawer` (Day/Golden/Night, Follow/Free POV, Gyro, Audio, Respawn, Reset Props & World, 12 Achievements), Welcome Card, Toast, Contextual `[E]` Action Pill, Corner counters, Quick Time-of-Day + Pulse button, Mobile Touch D-Pad |
| `src/components/ui/DriverHud.tsx` | 3,079 | 92 | ACTIVE | Shown near or inside car: km/h speedometer, `[F] Drive car` / `Exit car` button, desktop key legend, mobile touch pedals (`◀`, `▶`, `Brake / R`, `Go`) |
| `src/components/ui/PortfolioDrawer.tsx` | 11,015 | 252 | ACTIVE | Full-screen scrollable overlay when `viewMode === 'portfolio'`: header banner, 01 Featured Reels, 02 Google Drive Vault, 03 Capabilities, 04 Contact strip |
| `src/components/ui/ZoneDrawer.tsx` | 11,734 | 264 | ACTIVE | Modal for Studio DNA, Capability detail (single service by index), and Launchpad Contact (email/phone copy buttons + socials + Drive link) |
| `src/components/ui/ProjectModal.tsx` | 5,322 | 124 | ACTIVE | Project reel modal with embedded Google Drive `<iframe>` preview (`.../preview`), summary, tool pills, Drive Vault & Reel links |
| `src/components/ui/LumaLoader.tsx` | 10,853 | 296 | ACTIVE | Full-screen SVG Luma Matte / mobile CSS fade intro loader synced to Drei `useProgress()`. Min duration `1850ms` + `1250ms` reveal (click to skip) |
| `src/components/ui/TabTitleAnimator.tsx` | 1,068 | 36 | ACTIVE | After `hasEntered`, animates `document.title` every `1000ms` with walking emoji + blossoms/sparkles (`prefers-reduced-motion` respected) |
| `src/components/ui/CustomCursor.tsx` | 1,210 | 35 | **UNUSED** | Legacy magnetic cursor ring (cyan/violet hover colors) |
| `src/components/ui/ScrollHud.tsx` | 1,860 | 43 | **UNUSED** | Legacy scroll telemetry & shader mode bar |

#### `src/components/providers/` & `src/components/sections/` (All Unused Legacy Scroll Site)
| File | Bytes | Lines | Status | Role |
|---|---:|---:|---|---|
| `src/components/providers/SmoothScroll.tsx` | 1,822 | 61 | **UNUSED** | Lenis smooth scroll wrapper updating `scrollProgress`, `activeSection`, `mouse` |
| `src/components/sections/HeroSection.tsx` | 2,504 | 60 | **UNUSED** | Legacy hero ("We Craft 3D-Grade Visual Worlds.") |
| `src/components/sections/StudioSection.tsx` | 2,194 | 54 | **UNUSED** | Legacy Studio DNA card referencing "28 kinetic shards" |
| `src/components/sections/ServicesSection.tsx` | 3,542 | 89 | **UNUSED** | Legacy 2x2 Capabilities grid hovering 3D sculptures |
| `src/components/sections/WorkSection.tsx` | 4,680 | 107 | **UNUSED** | Legacy Selected Works cards shifting 3D helix palette |
| `src/components/sections/ContactSection.tsx` | 6,292 | 153 | **UNUSED** | Legacy Launchpad with `mailto:` form (`Aarav Mehta` placeholder) & footer |

#### `src/components/canvas/` — Active Modules (18 files)
| File | Bytes | Lines | Summary |
|---|---:|---:|---|
| `SoundstageScene.tsx` | 3,251 | 100 | R3F `<Canvas>` wrapper, WebGL support & context-loss handling, `AdaptiveResolution` (scales DPR 0.7–1.5 by FPS), ACESFilmic tone mapping, soft shadows (desktop only) |
| `SoundstageExperience.tsx` | 11,711 | 340 | Scene root: fog, Day (`Sky` + Lightformers), Night (`Stars` + moon sprite + Lightformers), Golden Hour (`renderx_dusk_sunset.hdr`), key/hemi/rim lights, `Sparkles`, click-to-walk plane, `EffectComposer` (Bloom, ToneMapping, FXAA, Vignette — desktop & non-reduced-motion only) |
| `SceneLoader.tsx` | 759 | 20 | Fallback screen while `SoundstageScene` chunk dynamically loads |
| `WebGLBoundary.tsx` | 2,611 | 76 | React ErrorBoundary + `FallbackCard` offering "Open Portfolio" and "Retry 3D" |
| `WorldState.ts` | 3,212 | 110 | Mutable runtime state (`dronePos`, `droneVel`, `droneYaw`, `keys`, `touchInput`, `pulse`, `waypoint`, `burstQueue`, unused `groundMeshes`/`obstacleMeshes`/`obstacleBounds`) |
| `Kyoto.tsx` | 10,657 | 290 | Procedural Japanese garden architecture: terrain moss, pond rims, stone slab paths, 5 hipped-roof pavilions w/ shoji walls, 5-story north pagoda + bronze sorin, 5 torii gates, stone lanterns, boulders, light pools/AO; mounts `Supercar` & `PavilionArt` |
| `Supercar.tsx` | 9,605 | 234 | Procedural yellow clearcoat coupe (`#ffbd03`) with steerable/spinning wheels, brake lights, click-to-walk/enter |
| `PavilionArt.tsx` | 7,394 | 217 | 5 canvas-textured poster screens mounted inside pavilions (`galleryHero`, `dnaHero`, `worksHero`, `capsHero`, `launch`); clicking opens corresponding `INTERACTIVE_PADS` |
| `Groves.tsx` | 10,821 | 299 | Procedural instanced pine & sakura trees (near/far LOD with wind vertex shader), instanced grass tufts (7,500 mobile / 15,000 desktop), 3 mountain ridge rings |
| `Ponds.tsx` | 4,269 | 121 | Single planar `Reflector` water shader for both ponds (384px mobile / 576px desktop) with animated ripples, Fresnel, Beer-Lambert depth tint |
| `GardenMaterials.ts` | 4,106 | 131 | Procedural periodic-noise PBR texture generator (`cedar`, `tile`, `granite`, `moss`, `iron`), `batch()` instancing helper, `disposeGroup()` |
| `SanctuaryExpansion.tsx` | 8,664 | 308 | Exports `SANCTUARY_LANDMARKS` (6) & `SANCTUARY_HOARDINGS` (8); renders 8 timber-framed clickable billboards scaled to `0.2` around the outer grounds |
| `SanctuaryExtras.tsx` | 11,113 | 319 | Interactive 3D Reel Billboard (4 reels w/ prev/next/play 3D buttons) + A-frame Controls Chalkboard. **Waste:** creates & disposes 7 unused canvas textures (`signGallery`, `signWorks`, `signCaps`, `signLaunch`, `yearTexs` 2024–2026) never mounted to meshes |
| `SanctuaryProps.tsx` | 15,959 | 426 | 9 kickable physics props: `R` & `X` letter blocks, 2 crates, 1 explosive crimson barrel, 2 rolling film reels, 2 clapperboards. (`worldRuntime.groundMeshes` is never populated in active scene, so raycast height fallback is inactive) |
| `WorldZones.tsx` | 2,960 | 88 | 5 pulsing ground rings & floating octahedron beacons for `INTERACTIVE_PADS` (click to walk or open pad) |
| `Collectibles.tsx` | 6,079 | 182 | 12 floating spinning Film Frame tokens + instanced 160-particle burst pool (collect within `1.85m`) |
| `CinemaDrone.tsx` | 34,012 | 908 | Core controller: mouse/gyro/pointer-lock POV, keyboard/touch/click-to-walk locomotion, car entry/driving/exit/camera-clipping, `Free POV` flight, shockwave pulse, pad proximity check, telemetry updates |
| `PlayerCharacter.tsx` | 11,108 | 270 | Loads & preloads `/models/ankit.glb`, plays `IdleV4.2(maya_head)` with procedural bone-rotated walk/run gait, contact shadow & crimson halo |

#### `src/components/canvas/` — **UNUSED** Legacy Modules (17 files)
> Note: `CityExpansion.tsx`, `BlenderWorld.tsx`, `ArchitectureHall.tsx`, `PavilionDetails.tsx`, `ExteriorWorld.tsx`, `HeroAssets.tsx`, `DynamicProps.tsx`, `AtmosphereFX.tsx`, `Experience.tsx`, `RenderXCore.tsx`, `ServiceSculptures.tsx`, `ProjectHelix.tsx`, `ParticleField.tsx`, `CameraRig.tsx`, `Scene.tsx`, `shaders/energyShader.ts` are **ALL unused**. By contrast, **`Kyoto.tsx`, `Supercar.tsx`, and `DriverHud.tsx` ARE actively used.**

| File | Bytes | Lines | Exports / Notes |
|---|---:|---:|---|
| `ArchitectureHall.tsx` | 19,969 | 536 | `ArchitectureHall` — unused hall using `/brand/renderx-logo.png` |
| `AtmosphereFX.tsx` | 4,338 | 144 | `AtmosphereFX` — unused lighting/atmosphere wrapper |
| `BlenderWorld.tsx` | 21,349 | 534 | `BlenderWorld` — **only consumer of `public/models/rx.glb` (8.66 MiB)** |
| `CameraRig.tsx` | 1,608 | 45 | `CameraRig` — unused scroll-driven camera rig |
| `CityExpansion.tsx` | 23,906 | 677 | `CityBuilding`, `CityHoarding`, `CITY_BUILDINGS`, `CITY_HOARDINGS`, `CityExpansion` |
| `DynamicProps.tsx` | 12,567 | 374 | `DynamicProps` — unused physics props (imports unused `lib/textures.ts`) |
| `Experience.tsx` | 1,909 | 60 | `Experience` — old scroll-driven 3D portfolio root |
| `ExteriorWorld.tsx` | 21,510 | 569 | `ExteriorWorld` — old exterior world (only imported by unused `ArchitectureHall.tsx`) |
| `HeroAssets.tsx` | 5,813 | 174 | `HeroAssets` — **only consumer of `chinese_temple.glb` (19.06 MiB) & `japanese_maple_tree.glb` (5.87 MiB)** |
| `ParticleField.tsx` | 2,363 | 80 | `ParticleField` — old scroll hero particle field |
| `PavilionDetails.tsx` | 26,797 | 688 | `PavilionDetails` — unused pavilion detailing |
| `ProjectHelix.tsx` | 3,343 | 95 | `ProjectHelix` — old 3D project helix |
| `RenderXCore.tsx` | 8,981 | 255 | `RenderXCore` — old liquid-chrome core centerpiece |
| `Scene.tsx` | 597 | 25 | `Scene` — old `<Canvas>` wrapper for `Experience` |
| `ServiceSculptures.tsx` | 2,776 | 79 | `ServiceSculptures` — old 4 capability sculptures |
| `shaders/energyShader.ts` | 1,691 | 57 | `energyVertexShader`, `energyFragmentShader` |

---

## 3. Routes & Active UI/3D Map

Only **one route** exists: **`/`** (`src/app/page.tsx`). There are no `/work`, `/portfolio`, `/about`, `/services`, `/contact`, `/privacy`, `/robots.ts`, `/sitemap.ts`, or API routes.

### Active Interactive Views (all client-state overlays on `/`)
1. **LumaLoader** (`phase: 'loading' | 'revealing' | 'done'`) — blocks viewport on initial load.
2. **3D Sanctuary Play Mode** (`viewMode === 'play'`):
   - Spawn Welcome Card (`!hasEntered`)
   - Active HUD (`hasEntered && !driving`)
   - Driving HUD (`hasEntered && (driving || besideCar)`)
   - `InteractiveMapDrawer` (`mapOpen`)
   - `MenuDrawer` (`menuOpen`)
   - Contextual `[E]` Pad Action Pill (`hasEntered && activePad`)
   - 3D Clickable Elements: 5 Pavilion Screens (`PavilionArt`), 5 Zone Beacons/Rings (`WorldZones`), 8 Outer Hoardings (`SanctuaryExpansion`), 1 Interactive Reel Billboard w/ Prev/Play/Next (`SanctuaryExtras`), Supercar (`Supercar`), Click-to-walk ground plane (`SoundstageExperience`).
3. **Portfolio Drawer** (`viewMode === 'portfolio'`) — 4 sections: Header, `01 · Featured Reels`, `02 · Google Drive Vault`, `03 · Capabilities`, `04 · Contact`.
4. **Zone Drawer** (`studioOpen || contactOpen || selectedServiceIndex !== null`) — modal dialog.
5. **Project Modal** (`selectedProjectId !== null`) — modal dialog w/ embedded Google Drive iframe player.

---

## 4. Complete Visible Text String Inventory (Active App)

### 4.1 Metadata & Document Title
- Initial `<title>`: `RenderX Visuals — Interactive 3D Portfolio`
- `<meta name="description">`: `Visual storytelling, branding, social media marketing, and interactive 3D web experiences crafted by RenderX Visuals.`
- Animated `<title>` (`TabTitleAnimator.tsx`, loops every 1s after entering):
  - `RenderX Visuals · 🌸 🚶     🎬` (walks right, swaps 🎬 → ✨ on return)

### 4.2 Loaders & Fallback Screens
- `SceneLoader.tsx`: `Loading RenderX Soundstage` | img alt `RenderX Visuals`
- `LumaLoader.tsx`:
  - Stage labels: `CALIBRATING LUMINANCE`, `WARMING SHADERS & REFLECTIONS`, `READY FOR TAKE 01`, `OPENING LUMA MATTE`
  - Footer/telemetry: `LUMA MATTE · 60 FPS`, `CLICK TO SKIP`, `RX // 2026`, `KOLKATA · SOUNDSTAGE`
  - `aria-label="Loading RenderX Visuals"`
- `WebGLBoundary.tsx`:
  - Eyebrow: `3D Viewport Unavailable`
  - Copy: `Your browser or GPU paused WebGL rendering. You can still browse all real RenderX Visuals reels and capabilities in Portfolio mode.`
  - Context-lost copy: `WebGL graphics context was interrupted. Click Retry 3D or explore our Portfolio directly.`
  - Buttons: `Open Portfolio`, `Retry 3D`

### 4.3 `Navbar.tsx`
- Logo button: `<img alt="RenderX Visuals" />`
- Mode switch: `Portfolio` / `Sanctuary` (hidden label on `< sm` screens — icon only!)
- Icon buttons: `aria-label="Toggle sanctuary map"` (`title="Sanctuary Map"`), `aria-label="Toggle menu"` (`title="Menu & Achievements"`)

### 4.4 `GameHud.tsx` & `DriverHud.tsx`
- Welcome card: `Explore on foot or press F to drive the car` | Buttons: `Enter Sanctuary`, `Portfolio`
- Map drawer: `Sanctuary Map` | Scope tabs: `Full Grounds`, `Core Pavilions` | Legend: `Hoardings`, `Districts`, `Frames` | 10 district buttons (`01 Plaza`, `02 Gallery`, `03 Studio DNA`, `04 Works`, `05 Capabilities`, `06 Launchpad`, `07 South Gate`, `08 Sakura Pond`, `09 North Pagoda`, `10 Zen Garden`)
- Menu drawer: `Sanctuary Menu` | `Atmosphere` (`Day`, `Golden`, `Night`) | `Follow` / `Free POV` | `Gyro On` / `Gyro Off` | `Audio On` / `Audio Muted` | `Respawn` | `Reset Props & World` | `Achievements` (`X / 12`)
- **12 Achievements (`useSceneStore.ts`):**
  1. `Sanctuary Visitor` — `Entered the RenderX 3D world`
  2. `Set Wrecker` — `Kicked 3 studio props around the Plaza` *(note: props are placed at South Gate/Launchpad/approaches, not Plaza)*
  3. `Screening Room` — `Switched reels on the 3D billboard`
  4. `Director of Photography` — `Explored Day, Golden & Night modes`
  5. `Gallery Guest` — `Visited 02 Gallery`
  6. `DNA Decoded` — `Visited 03 Studio DNA`
  7. `Suite Access` — `Visited 04 Works`
  8. `Full Stack` — `Visited 05 Capabilities`
  9. `Ready for Launch` — `Visited 06 Launchpad`
  10. `Studio Explorer` — `Discovered all 5 pavilions`
  11. `Frame Hunter` — `Collected 6 Film Frames`
  12. `Master Archivist` — `Collected all 12 Film Frames`
- **Toasts (`useSceneStore.ts`, `GameHud.tsx`, `CinemaDrone.tsx`):**
  - `Daylight active` / `Night mode active` / `Golden Hour active`
  - `Gyro active — tilt forward/back to walk • roll to strafe • turn to look!` / `Gyro controls turned off`
  - `Gyroscope is not supported on this device/browser.` / `Motion permission denied in Safari settings.` / `Could not activate gyroscope permission.`
  - `Free POV active: Move cursor to look • WASD + Q/E to fly • Double-click for FPS lock • [C] Follow`
  - `Follow POV active: Move cursor to rotate around character • Scroll to zoom • [C] Free POV`
  - `First Film Frame collected! Find all 12 around the Sanctuary.`
  - `DIRECTOR'S CUT UNLOCKED! All 12/12 Film Frames Collected!`
  - `STRIKE! All 10 Studio Light Pins knocked down!` *(unreachable — no pins exist!)*
  - `Sanctuary reset! All studio props restaged.` / `Respawned at Central Plaza`
  - `No room to exit. Move the car first.`
- **Pad action labels (`worldLayout.ts`):** `Watch Cinema Showcase`, `Inspect Studio DNA`, `Watch CompX Motion Edit`, `Explore Studio Capabilities`, `Book a Creative Sprint`
- **Driver HUD (`DriverHud.tsx`):** `{speed} km/h` (prefixed `R ` when reversing), `F` `Drive car` / `Exit car`, `W / S · Drive & reverse　 A / D · Steer　 Space · Brake　 Shift · Boost`, mobile pedals: `◀`, `▶`, `Brake / R`, `Go`
- **Mobile D-Pad (`GameHud.tsx`):** `▲`, `◄`, `▼`, `►` (no `aria-label`!)

### 4.5 `PortfolioDrawer.tsx`, `ZoneDrawer.tsx`, `ProjectModal.tsx`
- `PortfolioDrawer.tsx`:
  - Eyebrow: `Kolkata, India · Quick Portfolio Overview`
  - Subtagline: `We design kinetic brand worlds, high-retention edits, and scroll-stopping visual systems built for modern digital audiences.`
  - CTAs: `Open Full Drive`, `Back to 3D Soundstage`
  - `01 · Featured Reels` / `Watch Showcase Cuts` (4 cards from `PROJECTS`)
  - `02 · Google Drive Vault` / `Browse All Reel Collections` (5 category cards from `DRIVE_VAULT_CATEGORIES`)
  - `03 · Capabilities` (4 cards from `SERVICES`)
  - `04 · Contact` / `Ready to launch your next visual drop?` + email, phone, social pills
- `ZoneDrawer.tsx`:
  - Studio view: `02 · Studio DNA`, `RenderX Visuals`, `Kolkata, India · Founded January 2026`, `Creative Stack`, `Open Drive Vault`, `Work With Us`
  - Service view: `03 · Capability {index}`, `Key Deliverables`, **`Book {service.title.split(' ')[0]} Sprint`** *(awkward grammar: "Book Visual Sprint", "Book Brand Sprint", "Book Social Sprint", "Book Motion Sprint")*
  - Contact view: `05 · Launchpad`, `Let's Build Something Unforgettable`, `Ready for high-retention reels, 3D drops, or an interactive launch experience? Reach out directly.`, email + `Copy`/`Copied`, phone + `Copy`/`Copied`, socials, `Google Drive Reels`
- `ProjectModal.tsx`:
  - `Reel {index} · {year}`, title, `{category} · {deliverableType}`, iframe (`https://drive.google.com/file/d/{id}/preview`), summary, tool pills, `Browse Full Drive Vault`, `Open Reel in Drive`

### 4.6 Structured Data (`src/data/renderx.ts`)
- **`STUDIO_INFO`:** `name`: `RenderX`, `fullName`: `RenderX Visuals`, `founded`: `January 2026`, `location`: `Kolkata, India`, `tagline`: `Visual Storytelling, Branding & Motion Craft in Full Dimension.`, `email`: `asish.off@gmail.com`, `phone`: `+91 8535924784`, `creativeStack`: `After Effects`, `Premiere Pro`, `Photoshop`, `Illustrator`, `FFmpeg`, `Three.js / WebGL`.
- **`SERVICES` (4):**
  1. `01` `Visual Storytelling & Video` — deliverables: `Brand Films`, `Reels & Shorts`, `Color Grading`, `Sound Design` (`#E11D2E`)
  2. `02` `Brand Identity & Systems` — deliverables: `Logo & Marks`, `Brand Guidelines`, `Art Direction`, `Packaging` (`#FFFFFF`)
  3. `03` `Social Media Marketing` — deliverables: `Content Strategy`, `Campaign Rollouts`, `Carousel Kits`, `Launch Assets` (`#A1A1AA`)
  4. `04` `Motion Design & 3D Web` — deliverables: `2D/3D Motion`, `Title Sequences`, `Interactive WebGL`, `Launch Microsites` (`#7F1D1D` — low contrast!)
- **`PROJECTS` (4):**
  1. `01` `Cinema Showcase` (`2026`, `RenderX Visuals`, `Cinema.mp4 · Hero Cut`, tools: `Premiere Pro`, `After Effects`, `FFmpeg`)
  2. `02` `CompX Motion Edit` (`2026`, `RenderX Visuals`, `CompX.mp4 · VFX & Motion`, tools: `After Effects`, `Premiere Pro`, `Photoshop`)
  3. `03` `3D Product & Merch Reveal` (`2025`, `RenderX 3D Lab`, `MerchReveal_2.mp4 · 3D Drop`, tools: `3D Render`, `After Effects`, `Color Grade`) — **note year `2025` predates `founded: January 2026`!**
  4. `04` `Mist & Flow Reel` (`2026`, `RenderX Visuals`, `Mist.mp4 · Showcase Cut`, tools: `Premiere Pro`, `After Effects`, `Sound Design`) — summary mentions `Doom v6` (not listed in Drive Vault highlights!)
- **`DRIVE_VAULT_CATEGORIES` (5 — total label claims: 13 reels):**
  1. `Motion Graphics` (`5 reels`) — highlights: `Final - SaaSWAVE`, `3D style`, `Story telling`, `Reel for IIC TMSL` *(only 4 listed for "5 reels")*
  2. `3D Renders & Reveals` (`3 reels`) — `Can animation 3d`, `MerchReveal_1`, `MerchReveal_2`
  3. `Logo Reveal Animation` (`2 reels`) — `Custom intro for rana10076`, `Enigma Dance Crew`
  4. `Flow & Commercial Edits` (`2 reels`) — `ResetWithCoke spot`, `Culinary Dosa (Vivo v29)`
  5. `Stream Pack` (`1 reel`) — `Anime-like stream opening` (`#7F1D1D` — low contrast!)

### 4.7 Visible In-World 3D Canvas Text Strings
- **`PavilionArt.tsx` (5 pavilion posters):**
  - Gallery: `02 · CINEMA ARCHIVE` / `RENDERX VISUALS` / `Directing Films · CGI Commercials · VFX Finishing` / `CINEMA`, `COMPX`, `MERCH REVEAL`, `MIST`
  - Studio DNA: `03 · STUDIO DNA` / `BUILT TO OUTPERFORM` / `YOUR COMPETITOR.` / `KOLKATA · EST. 2026  |  CONCEPT → 3D → VFX → GRADE` / `01 STORY`, `02 3D LOOKDEV`, `03 MOTION`, `04 FINISH`
  - Works: `04 · SELECTED WORKS` / `POST & MOTION SUITE`
  - Capabilities: `05 · CAPABILITIES` / `FULL-STACK VISUAL STUDIO` / **`3D CGI & PRODUCT FILMS — Unreal · Blender · Houdini`** / `MOTION GRAPHICS — Title Systems · Launch Reels` / `LOGO REVEALS — Signature Brand Idents` / `STREAM & BROADCAST — Real-Time Overlays · Packages`
  - Launchpad: `06  /  LAUNCHPAD` / `Book a creative sprint` / `Contact RenderX Visuals`
- **`SanctuaryExpansion.tsx` (8 outer hoardings, all stamped `RENDERX VISUALS · SANCTUARY GROUNDS`):**
  - `hd-south`: `RENDERX VISUALS` / `BUILT TO OUTPERFORM` / `3D CGI · VFX · BRAND FILMS · KOLKATA`
  - `hd-south-outer`: `BOOK A SPRINT` / `START YOUR PROJECT` / `CLICK TO CONTACT THE STUDIO →`
  - `hd-west-1`: `REEL 01 · FILM` / `CINEMA SHOWCASE` / `CLICK TO PLAY 3D SHORT FILM ▶`
  - `hd-west-2`: `REEL 04 · VFX` / `MIST VISUALS` / `CLICK TO WATCH VFX BREAKDOWN ▶`
  - `hd-north-1`: `REEL 02 · MOTION` / `COMPX EDIT` / `HIGH-ENERGY MOTION GRAPHICS ▶`
  - `hd-north-2`: `EST. 2026` / `RENDERX SANCTUARY` / `FULL-STACK VISUAL POWERHOUSE`
  - `hd-east-1`: `REEL 03 · CGI` / `MERCH REVEAL` / `CLICK TO WATCH LAUNCH FILM ▶`
  - `hd-east-2`: `STREAM & LIVE` / `BROADCAST PACKS` / `REAL-TIME 3D & OVERLAY SYSTEMS`
- **`SanctuaryExtras.tsx` (Billboard + A-Frame):**
  - Billboard: `REEL 0{n} / 04`, truncated project title (first 2 words), category, `CLICK SCREEN TO PLAY REAL REEL  ▶`
  - Chalkboard: `CONTROLS` — `WALK: WASD`, `SPRINT: SHIFT`, `LOOK: CURSOR`, `PULSE: SPACE`, `OPEN: E`, `POV: C`, `REEL: CLICK ← →` *(omits `F` to drive car, `M` to mute, `R` to reset, `Q/E` vertical fly in free cam)*
- **`SanctuaryProps.tsx`:** Sculptural letter cubes `R` and `X`.

### 4.8 Inconsistencies, Legacy Copy & Minor Typos
- **Section Numbering Mismatch:** `useSceneStore.ts` / `PavilionArt.tsx` / `worldLayout.ts` number zones `02 Gallery`, `03 Studio DNA`, `04 Works`, `05 Capabilities`, `06 Launchpad`. Meanwhile `src/data/renderx.ts` `SECTIONS`, `ZoneDrawer.tsx`, and unused `sections/*` number them `02 Studio DNA`, `03 Capabilities`, `04 Selected Works`, `05 Launchpad`.
- **Dead `visualMode` State:** `'cinema' | 'wireframe' | 'neon'` exists in `useSceneStore.ts` and affects `SoundstageExperience.tsx` Bloom + `Collectibles.tsx` wireframe/emissive, but **no UI control exists** to toggle it.
- **Unmounted GPU Textures:** `SanctuaryExtras.tsx` allocates & disposes `signGallery`, `signWorks`, `signCaps`, `signLaunch`, and `yearTexs` (`2024`, `2025`, `2026`) without rendering them.
- **Unused Legacy Form Copy:** `src/components/sections/ContactSection.tsx` has fake placeholder `Aarav Mehta` and `you@brand.com`.
- **Grammar:** `ZoneDrawer.tsx:161` renders `"Book Visual Sprint"` / `"Book Brand Sprint"` / `"Book Social Sprint"` / `"Book Motion Sprint"`.
- **Dead Physics Props Warning:** `SanctuaryProps.tsx` checks `worldRuntime.groundMeshes`, which is never populated in the active scene; `SanctuaryProps.tsx` clamps props to `[-124, 124]` while world `half` is `350`.
- **Achievement Copy vs Layout:** `prop_kicker` says `"around the Plaza"`, but props are at South Gate (`z=58`), Launchpad (`x=20..24`), and side approaches.
- **`MenuDrawer` / `MapDrawer` Escape Bug:** Pressing `Escape` in `CinemaDrone.tsx` does NOT close `menuOpen` or `mapOpen`.
- **Scroll Zoom Leak:** `CinemaDrone.tsx` `onWheel` listener does NOT pause while `mapOpen` or `menuOpen` is true — scrolling the drawer zooms the 3D camera behind it.

---

## 5. Links & Forms Map

### 5.1 Internal Links
- **None.** There are zero `<Link>` components or internal multi-page routes in the active app (`#hero`, `#work`, `#contact` only exist in unused `sections/HeroSection.tsx`). All navigation is Zustand state toggling (`viewMode`, `openPad`, `teleportDroneTo`).

### 5.2 External Links (Active)
| Label / Location | Target URL | Target / Rel | Notes |
|---|---|---|---|
| Full Drive Vault (`PortfolioDrawer`, `ZoneDrawer`, `ProjectModal`) | `https://drive.google.com/drive/folders/1qSC-NY4op0OhfC22b7Zbyr9I2yX3LH_X` | `_blank` / `noreferrer` | Prefer `noopener noreferrer` |
| Vault: Motion Graphics | `https://drive.google.com/drive/folders/19rkWONPKISUWuRI-nAjIuYQJ1vKwSlVn` | `_blank` / `noreferrer` | Verify public link sharing |
| Vault: 3D Renders & Reveals | `https://drive.google.com/drive/folders/1qSP43Mxf-mQ2GYklv9DMYJP62DRP_iPB` | `_blank` / `noreferrer` | Also `driveFolderUrl` on project 03 |
| Vault: Logo Reveal Animation | `https://drive.google.com/drive/folders/1xlOClxQC3pgCjiuA0ognFHyddk3Y9ovc` | `_blank` / `noreferrer` | Verify public link sharing |
| Vault: Flow & Commercial Edits | `https://drive.google.com/drive/folders/1vGiBqTzu-Av-q9yrghr8h4oi6xa1ko1b` | `_blank` / `noreferrer` | Verify public link sharing |
| Vault: Stream Pack | `https://drive.google.com/drive/folders/1LtYLF7jwlsZsjComaMolBURKzu6Qv6Iv` | `_blank` / `noreferrer` | Verify public link sharing |
| Reel 01 (`Cinema Showcase`) | `https://drive.google.com/file/d/1mZaLjoA-CzYpkLawEtMh-6ovjfErn6qQ/view` | `_blank` / `noreferrer` | Embedded via `/preview` iframe |
| Reel 02 (`CompX Motion Edit`) | `https://drive.google.com/file/d/1GCAyMLLsMlAFV-L8K09y7hu22wFG67ge/view` | `_blank` / `noreferrer` | Embedded via `/preview` iframe |
| Reel 03 (`3D Product & Merch Reveal`) | `https://drive.google.com/file/d/1-Fs_SUI5gIQ3oaV3TwnDYxK_SNjz1RQJ/view` | `_blank` / `noreferrer` | Embedded via `/preview` iframe |
| Reel 04 (`Mist & Flow Reel`) | `https://drive.google.com/file/d/1_FBgTVvdkfrMGb_ksMOtzl9TlepIM7GE/view` | `_blank` / `noreferrer` | Embedded via `/preview` iframe |
| Social: `LinkedIn` | `https://www.linkedin.com/in/asishsharma27` | `_blank` / `noreferrer` | Personal profile (not RenderX page) |
| Social: `GitHub` | `https://github.com/Asish2701` | `_blank` / `noreferrer` | Personal profile |
| Social: `Portfolio` | `https://asish-sharma-portfolio.vercel.app/` | `_blank` / `noreferrer` | Personal portfolio |
| Email (`PortfolioDrawer`, `ZoneDrawer`) | `mailto:asish.off@gmail.com` | — | Personal Gmail; no agency domain email |
| Phone (`PortfolioDrawer`, `ZoneDrawer`) | `tel:+91 8535924784` | — | Contains spaces in `tel:` URI (normalize to `+918535924784`) |

> **Missing expected links:** No RenderX **Instagram**, **YouTube**, **X/Twitter**, **Behance**, **WhatsApp** (`wa.me`), or **LinkedIn Company Page**.

### 5.3 Forms
- **Active App:** **0 forms.** Contact only offers `mailto:`, `tel:`, and clipboard copy buttons (`ZoneDrawer.tsx`).
- **Unused Legacy Form (`src/components/sections/ContactSection.tsx`):** Mock client-side submit only — constructs a `mailto:` URL and assigns `window.location.href`, setting local `sent = true`. No API endpoint, validation errors, rate limiting, or server delivery.

---

## 6. SEO, Accessibility & Performance Baseline

### 6.1 SEO
- **Critical Gaps:**
  - `src/app/page.tsx` is `'use client'` → search engines receive near-empty initial HTML without hero headline, services, portfolio items, or contact info.
  - **Zero `<h1>` elements** in the active DOM (even inside `PortfolioDrawer`, hierarchy starts at `<h2>`).
  - Missing `metadataBase`, `openGraph`, `twitter`, `alternates.canonical`, `keywords`, `robots` metadata.
  - Missing `src/app/robots.ts` (`robots.txt`), `src/app/sitemap.ts` (`sitemap.xml`), `src/app/opengraph-image.png`, `manifest.webmanifest`, and JSON-LD (`Organization` / `CreativeWork` / `VideoObject`).
  - `html, body { overflow: hidden }` restricts standard scrolling/reading flow.
  - Only a single PNG favicon (`/brand/renderx-logo.png`) — no `apple-touch-icon` or `.ico`.
  - No privacy policy / terms pages despite phone/email/embed iframes (Google Drive).

### 6.2 Accessibility (WCAG 2.1 AA Baseline)
- **Contrast / Hover Bugs:**
  - `PortfolioDrawer.tsx:238`: `hover:bg-cyber hover:text-white` → `cyber` maps to `#FFFFFF` in `tailwind.config.ts`, producing **invisible white text on white background** on hover!
  - `SERVICES[3].accent` (`#7F1D1D` burgundy) used as text color in `ZoneDrawer.tsx:124` and `PortfolioDrawer.tsx:184` on `#050505`/`#111114` fails contrast severely. Same for `DRIVE_VAULT_CATEGORIES[4].accent` (`#7F1D1D`).
- **Missing Semantic Markup & ARIA:**
  - Zero `<h1>` in active UI.
  - `ZoneDrawer.tsx` & `ProjectModal.tsx` lack `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, focus trapping, and focus restoration.
  - `GameHud.tsx`:
    - `InteractiveMapDrawer` close button (line 89) — missing `aria-label`.
    - `MenuDrawer` close button (line 338) — missing `aria-label`.
    - Time-of-Day buttons (line 650) — have `title` + `aria-pressed`, missing `aria-label`.
    - Pulse Wave button (line 674) — has `title`, missing `aria-label`.
    - Achievements badge button (line 626) — only text `0/12`, missing `aria-label`.
    - Mobile D-Pad buttons (`▲ ◄ ▼ ►`, lines 690–730) — no `aria-label`; use touch/mouse events instead of pointer events with capture.
    - SVG map `<g onClick=...>` pins (line 228) — not keyboard accessible (duplicated by buttons below, so SVG should be `aria-hidden="true"`).
  - `LumaLoader.tsx:114` — clickable `<div onClick=...>` (`CLICK TO SKIP`) has no `role="button"`, `tabIndex`, or keyboard handler.
  - `DriverHud.tsx` — touch pedals (`◀`, `▶`) lack `aria-label`.
  - No `skip to portfolio / skip 3D` link for keyboard/screen-reader users.
  - `select-none` on `<main>` (`page.tsx:20`) blocks text selection everywhere (including copying descriptions, email/phone in `PortfolioDrawer`!).
  - Google Drive preview iframe (`ProjectModal.tsx:63`) lacks fallback text if third-party cookies/permissions block embedding.
- **Reduced Motion:** Well-supported in `TabTitleAnimator`, `SoundstageExperience` (skips `Sparkles` & `EffectComposer`), `Groves` (stops wind), `Ponds` (stops ripples), `CinemaDrone` (stops shake/speed FOV lag). Good baseline to preserve.

### 6.3 Performance & LCP Blockers
- **16.60 MiB Active 3D Payload on `/`:** `ankit.glb` (8.55 MiB) + `renderx_dusk_sunset.hdr` (8.00 MiB) + logo (53.6 KiB) are fetched immediately on initial load before entering the experience.
- **Artificial 3.1s Loader Gate:** `LumaLoader.tsx` forces `TOTAL_MIN_MS = 1850` + `REVEAL_MS = 1250` before the scene is fully unobstructed (fallback timeout `4200ms`).
- **No Optimization Pipeline:** `images: { unoptimized: true }`, raw `<img>` tags everywhere, no Draco/Meshopt compression noted on GLBs, no KTX2/reduced HDRI size (1024×512 `.hdr` vs 8 MiB).
- **Procedural Startup Cost on Main Thread:** On mount, `Kyoto.tsx`, `GardenMaterials.ts` (5× 256×256 procedural noise/normal/ORM textures), `Groves.tsx` (15,000 grass tufts + instanced pine/sakura trees + 3× 640-seg ridges), `PavilionArt.tsx` (5× 1024×512 canvas), `SanctuaryExpansion.tsx` (8× 1024×480 canvas), `SanctuaryExtras.tsx` (11 canvas textures, 7 unused!), and `sanctuaryPBR.ts` all generate synchronously on CPU during mount.
- **Dead Bundle Weight:** 25 unused `.ts`/`.tsx` files + `lenis` dependency + 33.60 MiB orphaned GLBs in `public/models/`.
- **WebGL Shadow & PostFX Overhead:** `2048x2048` shadow maps (cached), planar `Reflector` pass (`576x576` desktop / `384x384` mobile), `EffectComposer` (Bloom mipmapBlur + ToneMapping + FXAA + Vignette). Good adaptive DPR logic (`0.7–1.5`).

---

## 7. Facts & Claims in `src/data/renderx.ts` (and 3D Posters) Requiring Verification

| Claim / Field | Current Value | Source File | Verification Needed |
|---|---|---|---|
| **Studio Full Name** | `RenderX Visuals` | `renderx.ts`, posters | Confirm exact registered/official brand name & capitalization. |
| **Founded Date vs. Project Years** | Founded `January 2026`, yet `PROJECTS[2]` (`3D Product & Merch Reveal`) is dated **`2025`** (and unmounted `yearTexs` lists `2024`, `2025`, `2026`). | `renderx.ts:80, 194`; `SanctuaryExtras.tsx:157` | Verify official founding date and actual project completion years. |
| **Location** | `Kolkata, India` | `renderx.ts:81`, `LumaLoader`, hoardings | Verify official studio location / service area (remote vs. Kolkata). |
| **Contact Email & Phone** | `asish.off@gmail.com` / `+91 8535924784` | `renderx.ts:85–86` | Confirm whether personal Gmail/phone should be public or replaced with official RenderX email/WhatsApp/business contact. |
| **Founder / Brand Identity & Socials** | `LinkedIn` (`asishsharma27`), `GitHub` (`Asish2701`), `Portfolio` (`asish-sharma-portfolio.vercel.app/`), avatar `ankit.glb` ("Ankit") | `renderx.ts:87–91`, `PlayerCharacter.tsx:9, 41` | Confirm official RenderX social handles (Instagram, YouTube, LinkedIn Page, Behance, etc.) and clarify who Asish Sharma vs. Ankit are (avoid wrong persona name on site). |
| **Creative / Tech Stack** | `renderx.ts` says: `After Effects, Premiere Pro, Photoshop, Illustrator, FFmpeg, Three.js / WebGL`. **`PavilionArt.tsx` says: `Unreal · Blender · Houdini`!** | `renderx.ts:92–99`; `PavilionArt.tsx:157` | **Contradiction.** Verify which 3D/VFX/edit tools RenderX actually uses and ships work in. |
| **Reel Counts & File Names** | `Motion Graphics`: **"5 reels"** (only 4 listed: `Final - SaaSWAVE`, `3D style`, `Story telling`, `Reel for IIC TMSL`). `Mist & Flow Reel` mentions `Mist, Doom v6, and commercial Flow collection` (not in Drive Vault highlights). | `renderx.ts:41–74, 214` | Verify exact folder contents, reel counts, and file permissions (public view) for all 6 Drive folders and 4 Drive video IDs. |
| **Client / Credit Attribution** | `SaaSWAVE`, `IIC TMSL`, `rana10076`, `Enigma Dance Crew`, `ResetWithCoke spot`, `Culinary Dosa (Vivo v29)`, `RenderX 3D Lab` | `renderx.ts:43–64, 195` | Verify which are **paid client commissions** vs. **spec ads / practice edits** (especially `ResetWithCoke` and `Vivo v29` — do NOT imply official brand endorsement if spec work!). |
| **Service Offering Scope** | `Social Media Marketing`, `Packaging`, `Brand Guidelines`, `Broadcast Packs`, `Real-Time 3D & Overlay Systems`, `Directing Films`, `CGI Commercials`, `VFX Finishing`, `Launch Microsites` | `renderx.ts`, `PavilionArt.tsx`, `SanctuaryExpansion.tsx` | Verify against official PDF/deck/services list — remove unsupported or aspirational offerings. |
| **Marketing Superlative** | `"BUILT TO OUTPERFORM YOUR COMPETITOR."` / `"FULL-STACK VISUAL POWERHOUSE"` | `PavilionArt.tsx:98–101`; `SanctuaryExpansion.tsx:53, 122` | Confirm brand voice/tone and ensure claims are substantiated or toned appropriately. |
| **Google Drive Link Accessibility** | 6 folder URLs + 4 file URLs/embed IDs | `renderx.ts:28–221` | Manually confirm none are 404, private, or blocked from `/preview` iframe embedding in incognito. |
