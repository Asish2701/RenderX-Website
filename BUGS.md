# BUGS.md — RenderX 3D World Audit & Final Round 3 Status

> Strictly grounded in visual audits across **3 independent reviewer rounds** on `http://localhost:3000/`, live screenshots, and source code inspection (`src/components/world/*`). No new zones or features added.

---

## Round-by-Round Independent Reviewer Scores (Strict / Honest)

| Criterion | Round 1 (Hero + Wardrobe v2) | Round 2 (All 7 Zones + Mobile) | Round 3 Final (All 7 Zones + Mobile) |
|---|---:|---:|---:|
| **Smoothness** | `7/10` | `7/10` | **`8/10`** |
| **Lighting** | `6/10` | `6/10` | **`7/10`** |
| **Composition** | `7/10` | `6/10` | **`8/10`** |
| **Detail** | `5/10` | `5/10` | **`6/10`** |

- **Console Errors:** `0` across all 3 rounds
- **Failed Network Requests:** `0` (`30` initial Hero requests; `50` across all 7 zones)

---

## 1. Wardrobe (`01 Apparel`)

| ID | Issue | Status | Round 3 Notes |
|---|---|---|---|
| **W-01** | Detached sphere-cap shoulder contours & wooden hanger bar slicing shoulders | **Partially Fixed** | Detached `SphereGeometry` deltoid caps removed and wooden wishbone hanger shrunk/dropped inside collar cavity (zero clipping). Subtle stepped/bulbous sleeve-cap transition remains on close-ups. |
| **W-02** | No traveling ripple along the rail | **Fixed** | Coupled 3-hanger spring-pendulum physics (`RACK_SLOTS = [-0.86, 0, 0.86]`, `0.14s` staggered delay) propagates ripple across neighbors on hover/select/return. |
| **W-03** | Static offset print decals | **Fixed** | Synchronized `applyClothWave` vertex deformation runs identically on torso, hem ring, sleeves, cuffs, and front/back print decals. |
| **W-04** | Washed-out black cotton & bright blue rear slat hotspot | **Fixed** | Blue hotspot eliminated (`0.45` warm-neutral `#f5eadc`); black cotton lowered to `#050507` with restrained sheen (`0.14`, `envMapIntensity: 0.22`), reading deep charcoal/near-black inside the lit cabinet. |
| **W-05** | Interior LEDs lit before doors open | **Fixed** | Top/bottom LEDs and interior lights ramp smoothly via real live door angle (`smoothstep`). |
| **W-06** | Dock clipping garment hem; drag-to-rotate coverage | **Fixed** | Compact dock + `INSPECT_POS [0, 1.66, 2.22]` clears hem cleanly on desktop; canvas-wide `pointerdown` enables effortless 360° drag rotation with inertia; door clicks locked during inspect. |
| **W-07** | White Archive Tee back `MARVEL` gold `E`/`L` washout | **Open (Weak)** | White front chest crest box is cleanly transparent, but the back artwork's warm gold `MARVEL` `E`/`L` letters still partially fade into the white cotton with faint cream haze. |
| **W-08** | Mobile `390×844` wardrobe framing & pill truncation | **Open (Weak)** | Left sleeve of `Loving Wisdom Polo` clips off the left edge and bottom dock pill `"The Cinematic Archi"` truncates horizontally at `390px`. |

---

## 2. Global Lighting, Spotlight Cones & Readability

| ID | Issue | Status | Round 3 Notes |
|---|---|---|---|
| **L-01** | Dark/crushed Hero XR legs & overall muddiness | **Fixed** | Lifted `darkTitanium`, `ambientLight`, `hemisphereLight`, `Environment`, and added low front-bottom warm `<Lightformer>` bounce so lower `X`/`R` legs gleam cleanly. |
| **L-02** | Volumetric spotlight cone & floor pool visibility | **Open (Weak)** | Shader cone (`DoubleSide`, `1.45×` boost) and pool decals are implemented and scroll-weighted, yet remain visually faint/invisible against the obsidian hero backdrop under ACES tone mapping. |
| **L-03** | Overlay contrast & Insights image decode | **Fixed** | `loading="eager"` / `decoding="sync"` on Insights images, deeper Zone `07` card backing (`bg-[#07070a]/88`), crisp high-contrast labels. |

---

## 3. Smoothness, Culling & Responsive Framing

| ID | Issue | Status | Round 3 Notes |
|---|---|---|---|
| **S-01** | Render only active + next zone | **Fixed** | `visibleZones` culling hides off-screen zones while keeping active/hovered/neighbor zones mounted. |
| **S-02** | Unified damped camera path & exit glide | **Fixed** | Removed hard snap on `exitZone()`; switched to `1.15s` eased GSAP dolly-out back to the `CatmullRomCurve3` scroll path. |
| **S-03** | Selective lazy preload & adaptive DPR | **Fixed** | `FrameBudgetWatcher` steps `deviceTier` down if rolling 45-frame avg > `32ms`; strict DPR caps (`1.0 / 1.25 / 1.5`); `0.709 MB` initial load (`550 kB` First Load JS). |
| **S-04** | Mobile `390×844` hero framing | **Partially Fixed** | Responsive portrait FOV (`38° → 60°`) fits the XR monogram and clears CTA text; outer left/right edges of the circular floor pedestal still crop at `390px`. |

---

## 4. Zones `02`–`07`

| ID | Zone | Status | Round 3 Notes |
|---|---|---|---|
| **Z2-01** | `02 Product Showroom` | **Fixed** | Brewva mug & saucer shifted clear of Tier 3 pedestal (zero clipping); ceramic blowout eliminated; **both** `French Essence — Charm` and `Lavie Luxe — Lily` opaque gold labels render legibly ahead of the glass. |
| **Z2-02** | `02 Product Showroom` | **Open (Weak)** | `Lavie Luxe` bottle/cap silhouette remains somewhat blocky; prop contact shadows are subtle; hard grey grid-to-black horizon line remains. |
| **Z3-01** | `03 Video & Motion` | **Fixed** | All 3 curved cinema screens fit **uncropped** inside `1440×900` with crisp obsidian `meshBasicMaterial` contrast; scaled camera rig (`0.78`) clears center `PLAY REEL` button. *(Tripod feet sit tight against bottom dock; minor bezel aliasing.)* |
| **Z4-01** | `04 Podcast Studio` | **Fixed** | Godox octabox softbox moved onto the floor left of stage, **100% clear** of `@GPsir` monitor. *(Source backdrop/thumbnail resolution remains soft from PDF extraction.)* |
| **Z5-01** | `05 Brand Identity` | **Fixed / Stable** | Slate table, gift box, brass hairlines, and swatches render clearly above the dock. *(Small tabletop prop contact shadows and low-res PDF texture softness remain.)* |
| **Z6-01** | `06 Websites & Apps` | **Fixed** | All 5 devices cleanly separated (left phone clears upper-left tablet), seated lower toward pedestal, crimson rim glow calmed. *(Laptop keyboard keycaps remain low-contrast/soft; front pedestal rim overlaps bottom dock.)* |
| **Z7-01** | `07 Start a Project` | **Fixed / Stable** | High-contrast translucent card framed cleanly by the particle halo. *(Minor torus center shading seam; `"US"` caps preserved/noted.)* |
