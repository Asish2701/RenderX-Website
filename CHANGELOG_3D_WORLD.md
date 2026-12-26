# CHANGELOG — RenderX Visuals Full 3D World Rebuild (`3d-world-experience`)

> **Branch:** `3d-world-experience` (branched from committed `content-overhaul` snapshot `2149c5e`).  
> **Deployment / Push:** **None.** All work remains local per instructions.

---

## Architecture Overview
Rebuilt `/` into **one cohesive, fully interactive 3D obsidian-and-crimson studio world** centered on an extruded metallic 3D **XR Monogram** built directly from `public/brand/xr-monogram.svg`, surrounded by **7 service zones** on a smooth scroll-driven orbital camera rail (`GSAP ScrollTrigger` / `CatmullRomCurve3` + `flyTo` / `Back` transitions).

- **Initial transferred payload on `/`:** **`0.709 MB`** (`709 KB`, `0` failed requests — over 5× below the `< 4 MB` budget).
- **Code-splitting:** Zones 2–7 (`ProductZone`, `VideoZone`, `PodcastZone`, `BrandZone`, `WebZone`, `ContactParticles`) lazy-load via `React.lazy` + `<Suspense>` outside the initial `/` chunk.
- **Classic 2D & Sanctuary routes preserved:** `/portfolio`, `/services`, `/about`, `/contact`, and `/sanctuary` remain accessible directly and through the Quick Menu.

---

## New Files & Modules (`src/components/world/` & `src/store/`)
- `src/store/useWorldStore.ts` — Zustand state for active/hovered zones, scroll orbit progress, garment/product inspection (`Front/Back`, `Black/White`, `Assembled/Exploded/Label Close-Up`), modals, drawers, device tier (`high` / `balanced` / `lite`), `reducedMotion`, and `audioEnabled` (**strictly `false` by default**).
- `src/components/world/worldConfig.ts` — Verified orbital coordinates (`R = 13.0–14.4 m`), `flyTo` camera keyframes, `GARMENT_SPECS`, `PRODUCT_SPECS`, sampled `BREWVA_SWATCHES` (`#F0E1D0`, `#492F2A`, `#7F8864`, `#FEFEFD`), and all **8 Google Drive folder URLs**.
- `src/components/world/materials.ts` — Shared procedural PBR material cache (brushed dark titanium, champagne bevel, specular chrome, anodized crimson, carbon plinth, satin walnut grain, brushed brass, kraft paper, ceramic cream, matte cotton w/ twill bump & sheen, charcoal leather).
- `src/components/world/XRMonogram.tsx` — Exact `ExtrudeGeometry` built verbatim from the two polygon paths inside `public/brand/xr-monogram.svg`, dual cap/side metallic materials, `EdgesGeometry` pinstripe glow, beveled obsidian plinth, parallax + breathing float, and smooth dissolve handoff for Zone 07.
- `src/components/world/StudioStage.tsx` — Procedural cyclorama gradient dome shader, polar-grid floor (`MeshReflectorMaterial` on `high`, PBR satin on `balanced`/`lite`), zero-KB `<Environment><Lightformer /></Environment>` studio rig (incl. front-key ivory softbox & diagonal sheen strip), dust motes, and clickable orbital floor portals (`01`–`06`).
- `src/components/world/WorldCameraRig.tsx` — Scroll-linked `CatmullRomCurve3` orbit, GSAP `flyTo`/`exitZone` easing, cursor parallax, and priority `Escape` stack.
- `src/components/world/WorldCanvas.tsx` — Device-tier detection, WebGL feature check, error boundary, `webglcontextlost` recovery card, and conditional `<EffectComposer>` (`Bloom` + `ToneMapping` + `Vignette`).
- `src/components/world/LogoLoader.tsx` — Fast SVG stroke-draw reveal of the real `XR` monogram (`click`/`Esc` to skip, `prefers-reduced-motion` aware).
- `src/components/world/WorldHUD.tsx` — Non-overlapping top bar (brand mark, Sound toggle OFF by default, accessible Quick Menu drawer), bottom-left hero `<h1>` safe band, hover tooltip, orbital `01`–`07` nav rail, `← Back to World`, and Apparel Wardrobe inspection controls.
- `src/components/world/ZoneOverlays.tsx` — Rendered at `z-[90]` above the navbar stacking context: Product Showroom mode bar, Video reel picker + Google Drive preview modal + All 8 Drive Folders drawer, Podcast episode links + Reported Insights drawer (with mandatory missing year/handle/date-window disclosure), Brand clickable Brewva swatches, Web links, and Zone 07 `"Start a project."` centerpiece + accessible `ContactForm` inquiry drawer.
- `src/components/world/WorldExperience.tsx` — Top-level orchestrator tying canvas, scroll driver (`h-[500vh]`), lazy-loaded zones, HUD, `z-[90]` overlays, and loader together.
- `src/components/world/ContactParticles.tsx` — `MeshSurfaceSampler`-driven GLSL particle system (`10k` / `5.5k` / `2k` by device tier) dissolving the exact `XR` monogram into a glowing cream/crimson/silver halo around `"Start a project."`.
- **Zone Modules (`src/components/world/zones/`):**
  - `ApparelZone.tsx` — Double-hinged walnut/brass shaker wardrobe with LED rail, matte obsidian slats, 3 sculpted garments on wishbone hangers (`Loving Wisdom Polo`, `Flower Tee`, `The Cinematic Archive Tee` Black/White toggle + unofficial Marvel disclaimer), tucked shoulders/rounded deltoid caps, 360° drag rotation, zoom, Front/Back flip.
  - `ProductZone.tsx` — Stepped rotating turntable with sculpted `Brewva` gusseted coffee bag + stoneware mug/saucer + takeaway cup, `French Essence` amber glass teardrop flacon, and `Lavie Luxe` faceted rose crystal flacon with `Assembled` / `Exploded` / `Label Close-Up` views and zero fake mockup contact info.
  - `VideoZone.tsx` — Sculpted cinema camera on 3-leg carbon tripod (matte box, flags, 3-ring lens, follow focus, animated LCD monitor, rotating tandem spoked film reels) + 3 curved floating cinema screens + 4th cut console strip.
  - `PodcastZone.tsx` — Curved `SAMARTH` / `SAFALYA 2026` backdrop, dual tufted leather lounge chairs, walnut table + mugs, dual boom-arm condenser mics w/ shockmounts & mesh grilles, octagonal Godox-style softbox, `@GPsir` (`30:46`) & `@5MinutesEngineering` (`50:31`, canonical URL without `&t=2780s`) episode screens, and `Insights` tablet.
  - `BrandZone.tsx` — Obsidian presentation table with GSAP staggered spring assembly of 5 deliverables (business cards, unfolding tri-fold brochure, kraft shopping bag w/ rope handles, clipboard café menu, lid-off rigid gift box w/ crimson tissue) + 4 clickable exact Brewva swatch chips.
  - `WebZone.tsx` — Floating metallic unibody laptop, dual angled titanium smartphones, frosted glass tablet displaying real RenderX desktop/mobile screenshots, and verified `QBLOCKS & Tenstorrent` LinkedIn plaque.

---

## Real Extracted Textures Added (`public/textures/`)
- `public/textures/apparel/` — 6 RGB-intact feathered front/back print WebPs (`143 KB` total).
- `public/textures/products/` — 5 clean label WebPs (`25 KB` total, zero fake `demo@gmail.com` / `+91 12345 67890`).
- `public/textures/web/` — 4 real RenderX live-site desktop & mobile screenshots (`150 KB` total).

---

## Verification & QA Fixes Applied
- **Stage 1 Self-Review Fixes:** Added front-key ivory softbox + diagonal sheen `<Lightformer>` & lifted `darkTitanium` gunmetal reflectance; tucked garment sleeves with rounded deltoid shoulder caps (eliminating shoulder-seam hollow gaps); set wardrobe back slats matte (`metalness: 0`) to remove red rim slivers; lifted inspected garment clearance above bottom dock.
- **Stage 2 Full 7-Zone QA Fixes (Round 2 verified 6/6 PASS):**
  - Promoted `ZoneOverlays` outside `WorldHUD` stacking context (`z-[90]`) so Close (`X`) buttons and modal headers sit cleanly above `OFF / MENU` and `Back to World ESC`.
  - Fixed `PodcastZone` async texture shader binding (`key` + `meshBasicMaterial`) so `SAMARTH / SAFALYA 2026` and both YouTube thumbnails render crisply; moved Godox softbox clear of `@GPsir` screen; adjusted camera framing.
  - Separated `WebZone` tablet & `QBLOCKS` plaque clear of the center laptop (`±2.38 m`) and eliminated screen glare hotspots.
  - Fixed `ProductZone` ceramic mug decal z-fighting (`r = 0.1105`, `polygonOffset`), softened pouch crimp ribs, kept `French Essence` dip tube strictly vertical, and tightened exploded offsets inside frame.
  - Raised `BrandZone` floating swatch chips above the standing brochure.
- **Checks:** `npx tsc --noEmit` (exit `0`), `npm run lint` (`0` warnings/errors), `npm run build` (`13/13` static routes), `0` failed requests, `0` console/WebGL errors, initial `/` transfer **`0.709 MB`**.

---

## Fix & Polish Pass (3 Independent Reviewer Rounds)
- **Round 1 (`Smoothness 7 | Lighting 6 | Composition 7 | Detail 5`):** Built `BUGS.md`, lifted global studio lighting & material reflectance, added `visibleZones` active+next culling, `FrameBudgetWatcher` adaptive DPR/tiering, Wardrobe v2 (removed detached sphere deltoid caps, synchronized `applyClothWave` vertex displacement across torso/hem/sleeves/decals, coupled 3-hanger pendulum ripple physics, door-angle-synced LEDs/interior lights).
- **Round 2 (`Smoothness 7 | Lighting 6 | Composition 6 | Detail 5`):** Shrunk & tucked wooden hanger wishbone inside collar cavity (eliminated shoulder clipping), restored jet-black cotton baseline, softened rear interior rim light (killed blue hotspot behind Flower Tee), refined white-crest alpha knockout, enabled canvas-wide `pointerdown` for 360° inspect drag, compacted Apparel dock + raised `INSPECT_POS` (`[0, 1.66, 2.22]`), switched `exitZone()` to smooth `1.15s` eased GSAP dolly-out, added low front-bottom warm bounce `<Lightformer>` for lower XR legs.
- **Round 3 Final (`Smoothness 8 | Lighting 7 | Composition 8 | Detail 6`):**
  - `ApparelZone.tsx`: deepened black cotton to `#050507` (`sheen 0.14`, `envMapIntensity 0.22`), dialed interior key/spot lights, tucked/slimmed sleeve roots, locked door clicks while inspecting, protected warm gold pixels (`r - b > 14`) during `light-neutral` alpha knockout.
  - `ProductZone.tsx`: shifted Brewva cluster/mug cleanly clear of Tier 3 pedestal edge (zero clipping), toned ceramic reflection down, switched `French Essence` & `Lavie Luxe` labels to opaque front-proud meshes ahead of transmissive glass (gold typography now readable).
  - `VideoZone.tsx` & `worldConfig.ts`: converted cinema screens to crisp high-contrast `meshBasicMaterial`, pulled camera back so all 3 screens fit uncropped, scaled camera rig (`0.78`) below `PLAY REEL`.
  - `PodcastZone.tsx`: moved Godox softbox onto the floor left of stage, 100% clear of `@GPsir` monitor.
  - `WebZone.tsx`: lowered 5-device cluster toward deck, separated left phone from upper-left tablet, calmed crimson rim halo, darkened aluminum/keyboard deck reflectance.
  - `WorldCameraRig.tsx`: added responsive portrait FOV scaling (`38° → 60°`) for mobile `390×844` framing.
  - **Honest Remaining Weaknesses:** Hero volumetric spotlight cone & bright floor pool remain faint against obsidian void; White Tee back `MARVEL` `E`/`L` letters partially blend into white cotton; procedural cloth silhouette still shows slight sleeve-cap step vs baked Marvelous Designer `.glb`; Mobile `390×844` wardrobe clips left sleeve & truncates dock pill; Laptop keyboard keycaps and PDF-extracted source artwork (Podcast/Brand/Products) remain soft/low-res; `Lavie Luxe` bottle geometry is simple. See `BUGS.md` for full item-by-item status.
