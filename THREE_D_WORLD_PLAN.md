# RenderX Visuals — 3D World Art Direction & Engineering Blueprint (`THREE_D_WORLD_PLAN.md`)

> Single source of truth for rebuilding `/` into one cohesive, obsidian-and-crimson interactive 3D studio world using **React Three Fiber 9 (`@react-three/fiber`)**, **Three.js `0.170`**, **`@react-three/drei` 10**, **GSAP `3.15` + ScrollTrigger**, **Lenis**, **Zustand**, and **Next.js 15 App Router**.
>
> All brand facts, contact channels, caveats, and texture paths are verified directly against `BRAND.md`, `PORTFOLIO.md`, `src/data/renderx.ts`, `public/brand/xr-monogram.svg`, and the live `public/` file tree. **Zero legacy multi-MB GLBs or HDRs load on `/`.**

---

## 1. Visual Direction & Identity

### 1.1 Aesthetic Polarity — Architectural Obsidian Cyclorama
A dark, cinema-grade product stage inspired by high-contrast commercial motion studios — calm negative space, surgical lighting edges, and tactile material contrast. Never neon cyberpunk, never generic glowing wireframe, never flat white.

### 1.2 Color & Lighting Token Table

| Role | Token | Hex | Linear / PBR Usage |
|---|---|---|---|
| Studio Cyclorama & Void | Obsidian Black | `#050505` | `<color attach="background" />`, curved backdrop shell, exponential fog (`fogExp2('#050505', 0.022)`) |
| Architectural Plinths | Carbon Surface | `#111114` | Zone risers, camera rigs, table edges (`roughness: 0.42`, `metalness: 0.18`) |
| Primary Rim & Brand Pulse | Signal Crimson | `#E11D2E` | Rear rim `<directionalLight>`, edge bevel accent emissive (`emissiveIntensity: 0.65–1.35` on hover/focus), active portal ring |
| Secondary Ambient Bounce | Deep Burgundy | `#7F1D1D` | Under-rim bounce light, soft cyclorama wall gradient shader, particle tail tint |
| Key Light & Primary Highlights | Warm Cream / Ivory | `#F8E3C7` | Dominant 3/4 key spotlight & lightformers, brushed monogram inner bevel glint, primary hero typography |
| Secondary Paper / Text | Pure White / Silver Muted | `#FFFFFF` / `#A1A1AA` | Specular glints, UI chrome labels (`#A1A1AA` verified WCAG contrast on `#050505`) |
| Structural Hairlines | Border Hairline | `#27272A` | Architectural floor grid lines, subtle frame trims |

> **Verified Brewva palette (for `product` & `brand` zones only):** Sand Beige `#F0E1D0`, Coffee Brown `#492F2A`, **Olive Green `#7F8864`** (*never* `#7AFF6B`), Off White `#FEFEFD`.

### 1.3 Studio Environment & Floor Stage
- **Cyclorama Dome:** Inverted procedural cylinder/hemisphere (`radius: 34 m`, `height: 22 m`) with a custom vertical-gradient GLSL shader transitioning `#050505` zenith → `#13080a` subtle burgundy horizon band → `#050505` lower edge. Zero external skybox download.
- **Stage Floor (`y = 0`):** Circular architectural disk (`radius: 26 m`) combining:
  - Subtle radial polar-grid lines (`#27272A` at `12–18%` opacity, fading smoothly past `18 m` via fragment shader alpha falloff so edges melt into the obsidian void).
  - **Device-tiered reflection:**
    - `high`: Drei `<MeshReflectorMaterial resolution={512} mirror={0.28} mixBlur={1.0} mixStrength={0.85} blur={[280, 90]} roughness={0.78} metalness={0.35} color="#09090b" />` + subtle brushed micro-normal canvas map.
    - `balanced`: `<meshStandardMaterial color="#09090b" roughness={0.38} metalness={0.55} />` lit by PMREM `<Lightformer>` floor bounce strips + contact shadows.
    - `lite`: Matte-satin `<meshStandardMaterial color="#08080a" roughness={0.62} metalness={0.25} />` (zero planar render pass, zero `<ContactShadows>` dynamic rebake).
- **Procedural Studio IBL (0 KB network cost):**
  ```tsx
  <Environment resolution={256} frames={1} environmentIntensity={0.85}>
    {/* Overhead warm cream softbox key */}
    <Lightformer form="rect" intensity={2.6} color="#F8E3C7" position={[4, 9, 6]} rotation={[Math.PI / 2.6, -0.35, 0]} scale={[10, 4, 1]} />
    {/* Cool neutral fill strip */}
    <Lightformer form="rect" intensity={0.85} color="#d4d4d8" position={[-9, 5, 4]} rotation={[0, Math.PI / 2.4, 0]} scale={[8, 3, 1]} />
    {/* Signal Crimson dramatic rear-left rim */}
    <Lightformer form="rect" intensity={3.2} color="#E11D2E" position={[-8, 3.5, -10]} rotation={[0, 0.55, 0]} scale={[6, 5, 1]} />
    {/* Deep Burgundy right edge kicker */}
    <Lightformer form="ring" intensity={2.2} color="#7F1D1D" position={[9, 4, -7]} rotation={[0, -Math.PI / 2.5, 0]} scale={5} />
    {/* Subtle floor bounce */}
    <Lightformer form="rect" intensity={0.25} color="#27272A" position={[0, -3, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[20, 20, 1]} />
  </Environment>
  ```
- **Shadow Strategy:** Single hero `<directionalLight>` key (`castShadow`, `shadow-mapSize={[1024, 1024]}` high / disabled on lite, soft PCF), tight orthographic shadow frustum (`±16 m`), plus per-zone local `<spotLight>` accents *without* shadow casting for crisp studio sculpting.

### 1.4 Signature PBR Material Contrast Library (`src/components/world/materials.ts`)
Shared, memoized materials (zero per-frame allocations) with procedural `<canvas>` micro-textures (`256×256`–`512×512`):
1. **Brushed Dark Titanium:** `#16161a`, `metalness: 0.90`, `roughness: 0.28`, directional brushed `roughnessMap` + `bumpMap` (`bumpScale: 0.008`).
2. **Specular Chrome:** `#e4e4e7`, `metalness: 1.0`, `roughness: 0.08`, `envMapIntensity: 1.45`.
3. **Anodized Crimson Trim:** `#b81624`, `metalness: 0.72`, `roughness: 0.24`, subtle `#E11D2E` emissive (`0.35`).
4. **Matte Cotton Fabric (Apparel):** `metalness: 0.0`, `roughness: 0.92`, `MeshPhysicalMaterial` with `sheen: 0.55`, `sheenRoughness: 0.75`, subtle woven twill `bumpMap`.
5. **Frosted / Clear Flacon Glass (Perfume):** `MeshPhysicalMaterial` (`transmission: 0.92` on high, `opacity: 0.36` fallback on balanced/lite; `ior: 1.52`, `thickness: 0.45`, `roughness: 0.06` clear / `0.38` frosted, `attenuationColor` amber `#a86420` for French Essence & rose `#d89ca8` for Lavie Luxe).
6. **Warm Satin Timber (Wardrobe Doors / Studio Table):** `#261b17`, `roughness: 0.62`, `metalness: 0.04`, subtle vertical walnut grain canvas map.
7. **Warm Brushed Brass (Handles / Accents):** `#c8a26a`, `metalness: 0.88`, `roughness: 0.26`.

---

## 2. Core Concept — One Cohesive 3D World

All 7 RenderX capabilities live together in **one uninterrupted studio world**. Users never trigger hard page reloads to explore disciplines: scrolling glides smoothly along a curated orbital camera rail, clicking a zone portal or Quick Menu entry flies directly into that pavilion with GSAP easing, and `Back` (or `Esc`) returns seamlessly to the orbit ring.

### 2.1 Centerpiece Hero — Extruded Metallic 3D XR Monogram (`(0, 2.35, 0)`)
Built **verbatim** from the two polygon paths inside `public/brand/xr-monogram.svg` (`viewBox="0 0 693 531"`). **Do not substitute `rx.glb` or approximate shapes.**

**Exact SVG → Three.js Coordinate Transform:**
- Combined tight polygon bounds in SVG space: `minX = 17`, `maxX = 677` (`width = 660`, `cx = 347.0`), `minY = 18`, `maxY = 514` (`height = 496`, `cy = 266.0`).
- Target world width `W = 4.2 m` ⇒ uniform scale `s = 4.2 / 660 = 0.006363636`, yielding world height `H ≈ 3.16 m`.
- Vertex mapping (Y-down SVG → Y-up Three.js):
  ```ts
  xWorld = (xSvg - 347.0) * (4.2 / 660);
  yWorld = (266.0 - ySvg) * (4.2 / 660);
  ```
- **Exact Polygon Path 1 (`X` stroke — 13 vertices):**
  `[17,150], [206,332], [18,511], [146,512], [271,391], [400,514], [525,514], [333,331], [490,180], [458,150], [396,151], [273,267], [144,150]`
- **Exact Polygon Path 2 (`R` wing — 14 vertices):**
  `[89,18], [272,194], [337,146], [283,96], [481,98], [578,189], [422,338], [609,514], [677,514], [677,460], [543,336], [671,220], [671,160], [509,19]`
- Ensure consistent CCW winding via `THREE.ShapeUtils.isClockWise(pts)` (reverse array if clockwise so outward normals and bevel faces match cleanly).
- **Extrusion Profile (`THREE.ExtrudeGeometry`):**
  ```ts
  { depth: 0.44, bevelEnabled: true, bevelThickness: 0.065, bevelSize: 0.048, bevelOffset: 0, bevelSegments: 4, curveSegments: 8 }
  ```
  Center Z around `0` (`translate(0, 0, -0.22)`).
- **Dual-Material Split (Material Group 0 = Front/Back Cap, Group 1 = Extruded Side Walls + Bevel):**
  - **Caps (Group 0):** Brushed anodized obsidian-chrome (`#18181c`, `metalness: 0.94`, `roughness: 0.22`, clearcoat `0.35`).
  - **Sides & Bevels (Group 1):** Warm brushed champagne-cream (`#F8E3C7`, `metalness: 0.92`, `roughness: 0.24`) with subtle rim-reactive inner pinstripe edge (`LineSegments` built from `EdgesGeometry(geo, 28)` in `#E11D2E` / `#F8E3C7` glowing gently on hover & scroll beats).
- **Idle Motion & Parallax:**
  - Floating height: `y = 2.35 + sin(t * 0.72) * 0.09`
  - Subtle sway: `rotY = mouseX * 0.24 + sin(t * 0.35) * 0.035`, `rotX = -mouseY * 0.14` (damped with `THREE.MathUtils.damp`, `lambda = 4.2`; disabled under `prefers-reduced-motion`).
  - Low chamfered circular studio plinth directly underneath at `[0, 0, 0]` (`radius: 2.35 m`, `height: 0.14 m`) with recessed `#E11D2E` light ring (`y = 0.145 m`).

### 2.2 Orbital Floor Plan — All 7 Service Zones

Zones sit on a studio ring of radius `13.0–14.4 m`, every physical pavilion rotated so its local `+Z` faces the origin `(0, 0, 0)` (`rotY = atan2(-x, -z)`). Adjacent physical zones keep **44°–54° angular separation (10.7–11.9 m center-to-center)** with a **112° open hero corridor along `+Z`**.

```mermaid
flowchart TD
    subgraph StudioRing["Obsidian Studio Floor (R = 13.0–14.4 m)"]
      Hero["Center (0, 2.35, 0): 3D XR Monogram + Contact Dissolve Stage"]
      Z1["apparel (-110°, R=13.0 m): [-12.22, 0, -4.45]"]
      Z2["product (-56°, R=13.2 m): [-10.94, 0, 7.38]"]
      Z3["video (-158°, R=14.2 m): [-5.32, 0, -13.17]"]
      Z4["podcast (+158°, R=14.4 m): [5.39, 0, -13.35]"]
      Z5["brand (+110°, R=13.0 m): [12.22, 0, -4.45]"]
      Z6["web (+56°, R=13.4 m): [11.11, 0, 7.49]"]
      Z7["contact (0° View): Central Particle Dissolve & Inquiry"]
    end
    Hero --- Z1
    Hero --- Z2
    Hero --- Z3
    Hero --- Z4
    Hero --- Z5
    Hero --- Z6
    Hero -.-> Z7
```

| Zone ID | Label | Polar (`θ`, `R`) | World Position `[x, y, z]` | `rotY` (rad / deg) | Pad Footprint | `flyTo(zoneId)` Camera Pos | LookAt Target |
|---|---|---|---|---|---|---|---|
| `monogram` *(hero)* | XR Monogram | `0°`, `0.0 m` | `[0.00, 2.35, 0.00]` | `0.000` (`0°`) | Ø `4.7 m` | `[0.00, 2.55, 9.40]` | `[0.00, 2.20, 0.00]` |
| `apparel` | Apparel Wardrobe | `-110°`, `13.0 m` | `[-12.22, 0.00, -4.45]` | `+1.222` (`+70.0°`) | `4.4 × 2.8 m` | `[-7.61, 1.95, -2.19]` | `[-12.22, 1.75, -4.45]` |
| `product` | Product Showroom | `-56°`, `13.2 m` | `[-10.94, 0.00, 7.38]` | `+2.164` (`+124.0°`) | Ø `4.2 m` | `[-7.16, 1.85, 4.23]` | `[-10.94, 1.35, 7.38]` |
| `video` | Video & Motion | `-158°`, `14.2 m` | `[-5.32, 0.00, -13.17]` | `+0.384` (`+22.0°`) | `5.0 × 3.4 m` | `[-3.75, 2.15, -7.54]` | `[-5.32, 1.80, -13.17]` |
| `podcast` | Podcast Studio | `+158°`, `14.4 m` | `[5.39, 0.00, -13.35]` | `-0.384` (`-22.0°`) | `5.0 × 3.6 m` | `[3.74, 2.05, -7.66]` | `[5.39, 1.65, -13.35]` |
| `brand` | Brand Identity | `+110°`, `13.0 m` | `[12.22, 0.00, -4.45]` | `-1.222` (`-70.0°`) | `4.4 × 3.2 m` | `[7.74, 2.55, -3.30]` | `[12.22, 1.05, -4.45]` |
| `web` | Websites & Apps | `+56°`, `13.4 m` | `[11.11, 0.00, 7.49]` | `-2.164` (`-124.0°`) | `4.8 × 3.0 m` | `[6.32, 2.00, 4.93]` | `[11.11, 1.65, 7.49]` |
| `contact` | Start a Project | `0°`, `0.0 m` | `[0.00, 2.10, 0.00]` *(dissolves centerpiece)* | `0.000` (`0°`) | Shared center plinth | `[0.00, 2.05, 8.20]` | `[0.00, 2.15, 0.00]` |

> **Clearance Guarantee:** Every `flyTo` camera sits on a safe panoramic ring `7.92–8.52 m` from `(0, 0, 0)` — completely outside the monogram bounding radius (`2.35 m`) and cleanly in front of its pavilion at a subtle 3/4 establishing offset.

### 2.3 Scroll Camera Path (`scroll 0 → 1`) + Fly-In / Fly-Out Contract
Scroll uses **Lenis** + **GSAP ScrollTrigger** mapped across a normalized timeline (`scrollProgress ∈ [0, 1]`) driving a smooth `CatmullRomCurve3` for camera position and target (paused automatically whenever a zone is locked in `focused` inspect mode):

| `scroll` | Beat | Camera `[x, y, z]` | LookAt `[x, y, z]` | World State / Visual Cue |
|---|---|---|---|---|
| `0.00` | Hero Establish | `[0.00, 2.55, 9.40]` | `[0.00, 2.20, 0.00]` | Solid extruded XR Monogram, warm cream glint, hero title & `Explore` + `Quick Menu` cue |
| `0.12` | Monogram Pass | `[-3.80, 2.80, 8.20]` | `[-1.20, 1.95, 0.60]` | Slight parallax reveal showing crimson bevel thickness & showroom silhouette left |
| `0.24` | `product` Glance | `[-7.16, 1.85, 4.23]` | `[-10.94, 1.35, 7.38]` | Showroom turntable spotlight rises; Brewva + Perfume plinths highlight |
| `0.37` | `apparel` Glance | `[-7.61, 1.95, -2.19]` | `[-12.22, 1.75, -4.45]` | Wardrobe doors crack open `18°` revealing warm LED glow + hanging garments |
| `0.50` | `video` Glance | `[-3.75, 2.15, -7.54]` | `[-5.32, 1.80, -13.17]` | Cinema reels spin up; floating curved screens fade in |
| `0.63` | `podcast` Glance | `[3.74, 2.05, -7.66]` | `[5.39, 1.65, -13.35]` | Key softbox warms `SAMARTH / SAFALYA 2026` backdrop |
| `0.76` | `brand` Glance | `[7.74, 2.55, -3.30]` | `[12.22, 1.05, -4.45]` | Identity collateral rests slightly elevated ready to snap-assemble on entry |
| `0.88` | `web` Glance | `[6.32, 2.00, 4.93]` | `[11.11, 1.65, 7.49]` | Sculpted laptop, dual phones & glass tablet fan open smoothly |
| `1.00` | `contact` Finale | `[0.00, 2.05, 8.20]` | `[0.00, 2.15, 0.00]` | **XR Monogram dissolves into glowing particles** forming a halo around `"Start a project"` |

**Portal, Fly-In & Back Transition Spec:**
- **`flyTo(zoneId)`:** Disables scroll-scrub control, stores `previousScroll`, cancels any active tween, animates `camera.position` + `orbitTarget` over `1.15 s` (`power3.inOut`), ramps the target zone's key spotlight from `0.4 → 1.0`, dims non-active zones smoothly to `0.35`, and fires `onZoneEnter(zoneId)` (e.g., opens wardrobe doors, runs brand assembly stagger, starts particle dissolve).
- **`Back` / `Esc` Fly-Out:** Reverses any active inspect focus (e.g. returns held garment to hanger, closes exploded perfume toggle, re-forms logo if exiting `contact`), glides camera smoothly back over `0.85 s` (`power2.inOut`) to the last orbit position, and resumes scroll-linked orbit seamlessly.
- **Zone Floor Portals:** Each pavilion has a thin recessed circular floor ring (`outerRadius: 2.4 m`, `innerRadius: 2.32 m`) with a soft crimson-to-cream sweep shader, subtle floating index numeral (`01`–`07`), and clean raycast hitbox (`onPointerOver` changes cursor + lifts emissive + subtle scale pulse `1.03`).

---

## 3. Detailed Zone Specifications (Zero Primitive Cubes Standing In for Models!)

Every prop is built procedurally using sculpted `ExtrudeGeometry`, `LatheGeometry`, `TubeGeometry`, `RoundedBoxGeometry` (`drei`), curved `CylinderGeometry` shells, and real verified WebP textures.

### Zone 1 — `apparel`: **3D Wardrobe** *(Stage 1 Priority)*
- **Local Footprint:** `3.2 m (W) × 2.9 m (H) × 1.15 m (D)` on a `4.4 × 2.8 × 0.14 m` beveled carbon plinth.
- **Hero Architecture:**
  - Beveled cabinet frame (satin dark walnut `#261b17` exterior + brushed obsidian matte-black inner lining).
  - **Double Hinged Doors:** Each leaf sculpted with recessed shaker panel framing (`ExtrudeGeometry` outer stile + inset bevel panel), **cylindrical brushed-brass bar handles** with stand-off brackets (`CylinderGeometry` + `TorusGeometry` collars). Hinges pivot smoothly at `±1.48 m` outer edges (`gsap.to(leftDoor.rotation, { y: -Math.PI * 0.62, duration: 1.05, ease: 'power3.out' })`, right door mirrors `+Math.PI * 0.62`).
  - **Warm Interior LED Rail:** Horizontal brushed-steel hanging bar (`r = 0.022 m`) spanning `2.7 m` at `y = 2.28 m`, tucked beneath a recessed warm `#F8E3C7` LED diffuser strip illuminating garment shoulders with soft internal bounce light.
- **3 Sculpted Hanging Garments:**
  Each garment hangs from a **beveled wooden hanger** (`ExtrudeGeometry` wishbone profile + curved steel `TubeGeometry` hook around the rail), gently swaying asynchronously around the hook axis (`sin(t * 0.9 + phase) * 0.028`). Garment bodies are custom **sculpted double-sided torso/sleeve meshes** (lofted curved `BufferGeometry` with soft shoulder slope, subtle chest contour, hem drape wave, sleeve tubes, and ribbed crew/polo collar `TorusGeometry` — **never flat rectangles**):
  1. **RenderX Originals — Loving Wisdom Polo** (`x = -0.82 m`, black matte cotton):
     - Texture: `/portfolio/apparel/originals-loving-wisdom-polo.webp` (`971×800`, RGBA). Split via offscreen `<canvas>` UV crop so the **front chest shows the cream XR monogram crest** and the **back displays the anatomical heart + barcode graphic**. Sculpted 2-button placket collar.
  2. **RenderX Originals — Flower Tee** (`x = 0.00 m`, black matte cotton):
     - Texture: `/portfolio/apparel/originals-flower-tee-model.webp` (`329×950`, RGBA cutout). Crop cleanly to the **back torso sunflower artwork region** before mapping onto the tee's back panel (preserves natural graphic proportion without stretching the tall portrait model cutout; front left chest carries a minimal subtle `XR` crest or clean matte obsidian knit). Keep full cutout preview available inside the 2D detail drawer.
  3. **The Cinematic Archive Tee** (`x = +0.82 m`, color toggle: **White** / **Black**):
     - Textures: `/portfolio/apparel/cinematic-archive-white.webp` (`815×771`, RGBA) and `/portfolio/apparel/cinematic-archive-black.webp` (`854×811`, RGBA). Crop front graphic panel + back editorial graphic panel onto respective front/back garment UVs.
     - **Mandatory Disclaimer Pill:** Displays verbatim *"Unofficial editorial tribute concept — not affiliated with or endorsed by Marvel Studios."* whenever inspected.
- **Sub-Interactions:**
  - Click any garment → smooth GSAP pull-forward to inspection pedestal position `[0, 1.55, 2.55]` (wardrobe-local), other two dim/recede slightly, enables **360° drag orbit**, **scroll/pinch zoom (`2.0–4.2 m`)**, **Front / Back flip toggle** (`180°` Y tween), and **White / Black color toggle** on *The Cinematic Archive Tee* (cross-fade material maps smoothly).
  - Compact floating inspect HUD (garment title, collection badge, material swatch, toggle controls, `Return to Rack` button).

### Zone 2 — `product`: **Rotating Showroom**
- **Local Footprint:** `Ø 4.2 m` tiered showroom stage with **central motorized stepped turntable** (`3 concentric beveled tiers`, matte obsidian + brushed brass edge trim + recessed warm cream under-glow). Slow idle rotation (`0.14 rad/s`, pauses on hover/inspect).
- **Hero Product Trio:**
  1. **Brewva — Calm Brew Gusseted Coffee Bag** + **Ceramic Latte Cup** (`pos = [-0.88, topY, 0.35]`):
     - Bag: Lofted pillow-pouch geometry with side gussets, crimped flat top heat-seal fin, rounded bottom fold, matte kraft-paper finish (`#c8a882`, `roughness: 0.88`). Wrapped label uses clean cropped panel from `/portfolio/branding/brewva-packaging.webp` (`798×483`).
     - Cup: `LatheGeometry` stoneware mug profile with D-shaped `TubeGeometry` handle, glossy latte foam top disk with subtle swirl normal map, branding mark cropped from `/portfolio/branding/brewva-coffee-cup.webp` (`384×475`).
  2. **French Essence — Charm Luxury Perfume Flacon** (`pos = [0.22, topY + 0.12, -0.35]`):
     - Sculpted faceted `LatheGeometry` + rounded shoulders glass bottle (`transmission` amber liquid inner core mesh visible inside!), **crimped gold metallic atomizer collar**, vertical spray nozzle tube (`dip tube` visible inside glass), **fluted cylindrical cap** (`ExtrudeGeometry` star/gear profile), matte label plate wrapped around the front face.
     - **CRITICAL TEXTURE RULE:** Source `/portfolio/graphics/french-essence-poster.webp` (`454×569`) contains fake placeholder contact info (`demo@gmail.com` / `+91 12345 67890`) near the bottom edge. **Crop strictly via offscreen `<canvas>` UV bounds excluding the bottom contact strip** so zero fake contact details ever appear on the bottle or HUD!
  3. **Lavie Luxe — Floral Perfume Flacon** (`pos = [1.02, topY + 0.06, 0.38]`):
     - Slender teardrop/arched `LatheGeometry` rose-tinted glass bottle, inner liquid core, **rose-gold crimped atomizer collar**, fluted crystal cap, curved front label cropped cleanly from `/portfolio/graphics/lavie-luxe-poster.webp` (`454×569`) — **excluding the placeholder contact strip**.
- **Sub-Interactions:**
  - Click any hero product → glides smoothly to center focus with **360° orbit & zoom**.
  - **View Toggle:** `Assembled` ↔ **`Exploded`** (animates cap up `+0.55 m`, atomizer collar `+0.28 m`, inner dip tube/liquid offset gently, label plate slightly forward `+0.18 m` with thin hairline callout leaders!) ↔ **`Label Close-Up`** (macro camera framing the embossed front label texture).
  - Subtle badge: *"Sample / Concept Product Studies"* on perfumes and *"Brewva — Branding Case Study"* on coffee packaging.

### Zone 3 — `video`: **Video & Motion Suite**
- **Local Footprint:** `5.0 × 3.4 m` dark cinema bay with acoustic ribbed backdrop fins (`InstancedMesh` matte charcoal vertical slats).
- **Hero Centerpiece — Sculpted Cinema Camera on Fluid-Head Tripod:**
  - Machined body (`RoundedBoxGeometry`), beveled top carry handle, cold-shoe mount, side LCD flip monitor (showing subtle animated waveform canvas), **3-ring matte lens barrel** (`LatheGeometry` + knurled focus/zoom/iris grip bands), **follow-focus gear wheel**, trapezoidal **matte box** with side French flags (`ExtrudeGeometry`), ocular **viewfinder eyepiece** with subtle tinted glass optic, and **dual rotating top cinema film reels** (`ExtrudeGeometry` spoked reels slowly spinning with subtle rim glint). Supported on splayed carbon-fiber tripod legs + fluid head pan bar.
- **3 Floating Curved Cinema Screens (Arc Array Behind Camera):**
  Curved `CylinderGeometry` arc segments framed by razor-thin brushed titanium bezels and warm backlit glow:
  1. Left Screen (`-1.72 m`): **`Cinema Showcase`** (`Cinema.mp4 · Hero Cut`, Drive ID `1mZaLjoA-CzYpkLawEtMh-6ovjfErn6qQ`).
  2. Center Hero Screen (`0.00 m`, largest): **`CompX Motion Edit`** (`CompX.mp4 · VFX & Motion`, Drive ID `1GCAyMLLsMlAFV-L8K09y7hu22wFG67ge`).
  3. Right Screen (`+1.72 m`): **`Mist & Flow Reel`** (`Mist.mp4 · Showcase Cut`, Drive ID `1_FBgTVvdkfrMGb_ksMOtzl9TlepIM7GE`).
  - Subtle floating lower selector chip right beside the plinth also exposes the 4th verified cut: **`3D Product & Merch Reveal`** (`MerchReveal_2.mp4 · 3D Drop`, Drive ID `1-Fs_SUI5gIQ3oaV3TwnDYxK_SNjz1RQJ`), swapping the center screen frame & opening its Drive modal preview!
  - Screen surfaces run a lightweight animated procedural motion-preview shader (subtle editorial film grain, crimson/cream timecode bars, kinetic frame sweep) labeled honestly with verified reel metadata until clicked — clicking opens the clean modal player (with embedded Google Drive preview iframe + direct external link fallback).

### Zone 4 — `podcast`: **3D Podcast Studio**
- **Local Footprint:** `5.0 × 3.6 m` acoustic stage platform.
- **Hero Stage Props:**
  - **Live Backdrop Wall:** Curved cyclorama frame mounting `/portfolio/podcasts/samarth-stage-setup.webp` (`1400×1050` — revealing `SAMARTH` + overhead `SAFALYA 2026` + `Books by Anil Swarup`!) flanked by subtle crimson edge pilasters and warm overhead wash bar.
  - **Two Sculpted Leather Lounge Chairs:** Curved plywood outer shells (`ExtrudeGeometry`), tufted matte-charcoal leather seat & backrest cushions (`RoundedBoxGeometry`), angled tapered black steel legs & warm brass foot caps, angled inward `±22°` toward conversation center.
  - **Low Studio Table:** Round beveled dark walnut top (`r = 0.56 m`) on tripod brushed-metal pedestal, topped with two minimalist ceramic matte-black mugs.
  - **Dual Boom-Arm Condenser Mics:** Articulated scissor arms (`TubeGeometry` + pivot knuckles) clamped to table edges, **ring shockmounts** with elastic crisscross bands, cylindrical matte-black mic bodies, and woven metallic **mesh capsule grilles** (procedural crosshatch bump/alpha map).
  - **Softbox Key Light + Light Stand:** Tall tripod stand (`left wing`) holding a sculpted octagonal **Godox-style softbox diffuser** (warm `#F8E3C7` emissive inner bounce face with dark fabric grid rim).
- **Floating Episode Screens & Insights Drawer:**
  - Left floating screen: **`@GPsir`** (`30:46`, `/portfolio/podcasts/episode-gpsir-thumb.webp`, URL `https://youtu.be/h3gLK2kGqeM?si=-D3LkfvcRzp1mtR5`). *Note in UI that source thumb is `353×264` — display softly framed with crisp typography beside it.*
  - Right floating screen: **`@5MinutesEngineering`** (`50:31`, `/portfolio/podcasts/episode-5mineng-thumb.webp`, URL `https://www.youtube.com/watch?v=mBOgDZJps6M` — `&t=2780s` stripped cleanly!).
  - Floating **`Insights`** trigger pill opens an accessible slide-over drawer displaying `insights-views.webp` (`274,296` views, `20 Dec - 14 Feb`), `insights-interactions.webp` (`13,570` interactions, `20 Dec - 28 Feb`), and `insights-profile-activity.webp` (`5,965`, `vs 24 Oct - 19 Dec`), with the **mandatory disclosure note** explaining no year/account handle is shown on source screenshots and date windows differ.

### Zone 5 — `brand`: **Brand Identity Table**
- **Local Footprint:** `4.4 × 3.2 m` studio flat-lay presentation table (`topY = 0.86 m`, matte obsidian slate surface with beveled brass edge trim & overhead architectural pendant strip light).
- **5 Tactile Brand Deliverables (GSAP Staggered Spring Assembly on Zone Entry!):**
  Each piece spawns slightly lifted/rotated above the tabletop (`y + 0.35..0.65 m`, subtle tilt) when scrolled away, and **animates smoothly down into crisp studio alignment (`ease: 'back.out(1.25)'`, `stagger: 0.09 s`)** the moment the user flies into `brand`:
  1. **Stacked Business Cards** (RenderX Visuals cream/obsidian/crimson foil edge card stack, crisp `xr-monogram-light.png` / `xr-monogram-dark.png` + `renderx.vs@gmail.com`).
  2. **Tri-Fold Brochure** (hinged 3-panel `BoxGeometry` mesh that smoothly unfolds from closed to `118°` showcase angle using `/portfolio/branding/brewva-cover.webp`).
  3. **Brewva Kraft Bag** (folded gusseted retail shopping bag with twisted cord rope handles `TubeGeometry`, matte kraft paper, logo cropped from `/portfolio/branding/brewva-packaging.webp`).
  4. **Clipboard Café Menu** (dark walnut board, metallic sprung wire clip, printed menu sheet mapped from `/portfolio/branding/brewva-menu.webp` `788×487`, subtle note noting minor mockup typo if zoomed).
  5. **Lid-Off Rigid Gift Box** (two-part bevel-edged matte obsidian box base + detached lid resting at a crisp angled corner; warm crimson tissue lining + lifted reveal animation hovering the lid softly before seating beside the base).
- **Side Color Bar:** Physical floating **swatch chips** displaying the **exact sampled Brewva palette** (`#F0E1D0` Sand Beige, `#492F2A` Coffee Brown, **`#7F8864` Olive Green**, `#FEFEFD` Off White) — clicking any chip copies its hex! Plus a subtle badge referencing the verified **QBLOCKS & Tenstorrent** collaboration post (`https://lnkd.in/p/d2_9fCN6`).

### Zone 6 — `web`: **Websites & Apps Gallery**
- **Local Footprint:** `4.8 × 3.0 m` clean floating showcase array hovering cleanly over a subtle recessed light deck (`y = 0.0–2.4 m`).
- **Sculpted Hardware Trio + Glass Tablet:**
  1. **Metallic Laptop (Center, tilted `10°` open):** Unibody chamfered aluminum base (`ExtrudeGeometry`), recessed keyboard deck with subtle procedural keycap relief texture, glass trackpad, slim hinge cylinder, ultra-thin display bezel (`#111114`). Displays **RenderX Visuals live site hero / portfolio screenshot**.
  2. **Left Angled Smartphone:** Rounded titanium chassis (`ExtrudeGeometry` pill profile), subtle side buttons, camera bump ring, edge-to-edge OLED glass display showing **RenderX mobile `/portfolio` view** or **QBLOCKS digital showcase card** (using only verified public facts from `BRAND.md`!).
  3. **Right Angled Smartphone:** Matching titanium frame displaying **Brewva digital card / Instagram post** (`/portfolio/branding/brewva-instagram-post.webp`, `292×312`, cleanly framed inside a dark-mode phone UI shell so low source res isn't over-scaled).
  4. **Floating Frosted Glass Tablet (Upper-Left Offset):** Bezel-less slate displaying **`Brewva Slow Coffee Culture` brand system & swatch grid** (`brewva-cover.webp` + exact sampled swatches).
- **Screenshot Asset Strategy (Zero Fabricated Dashboards):**
  - *Note:* No pre-existing website screenshot WebPs live in `public/` yet. During Stage 2, capture **clean, compressed WebP screenshots** of our own live RenderX routes (`/` hero, `/portfolio` mobile) via Playwright into `public/portfolio/web/` (target `< 45 KB` each). For QBLOCKS, build a crisp typographic digital card strictly quoting the verified public LinkedIn showcase copy (zero invented metrics/screens).

### Zone 7 — `contact`: **About & Contact ("Start a project")**
- **No extra obstructing monolith on `+Z`!** Re-uses the **central XR Monogram (`(0, 2.35, 0)`)** as the emotional climax of the journey.
- **Particle Dissolve & Re-Formation Shader (`Points` / `BufferGeometry` + Custom GLSL):**
  - Sample **`12,000` (high) / `6,500` (balanced) / `2,400` (lite)** surface points evenly across the exact extruded XR Monogram triangles (`MeshSurfaceSampler` from `three/examples/jsm/math/MeshSurfaceSampler.js`) as attribute `aOrigin`.
  - Compute matching target ring/halo positions `aTarget` forming an atmospheric elliptical portal framing the central **`"Start a project"`** HTML/typography focal region (clear dark interior hole so text stays effortlessly crisp and readable!).
  - Animate a single uniform **`uDissolve ∈ [0, 1]`** (driven by GSAP when entering `contact` or scrolling `0.88 → 1.0`):
    - Solid XR mesh smoothly fades opacity/emissive down over `0.0 → 0.35`.
    - Particles burst outward with curl-like sinusoidal turbulence (`0.2 → 0.65`), shimmering between **Warm Cream `#F8E3C7`**, **Signal Crimson `#E11D2E`**, and **Silver `#E4E4E7`** with additive soft-circle sprite falloff.
    - Particles settle gracefully into the slow-breathing framed ring (`0.65 → 1.0`).
- **Verified Contact Actions & Accessible Inquiry Drawer (Exact Data Only):**
  - Closing headline: **`"Start your next big move with US."`** / **`"Start a project"`**
  - Direct email: **`renderx.vs@gmail.com`** (`mailto:renderx.vs@gmail.com` + one-click copy)
  - Direct phones: **`95698 87155`** · **`74882 91067`** *(no unconfirmed country code forced into text until user confirms `+91`)*
  - Verified socials: **Linktree** (`https://linktr.ee/renderx.vs`), **Instagram** (`https://www.instagram.com/renderx.visuals/`), **LinkedIn** (`https://www.linkedin.com/company/renderx-visuals`)
  - **Accessible Inquiry Drawer:** Slide-over form (Name, Email, Discipline selector matching the 6–7 zones, Brief, `mailto:` / client submit fallback) with full focus trapping, `aria-modal`, and keyboard Escape close. **Zero `demo@gmail.com` or `+91 12345 67890` anywhere.**

---

## 4. Build Order & Quality Gate

```mermaid
flowchart LR
    S1["Stage 1: Core Engine + XR Monogram + Loader + Apparel Wardrobe"] --> G1{"Screenshot & FPS Gate"}
    G1 -- Pass --> S2["Stage 2: Lazy Zones 2–7 (Product, Video, Podcast, Brand, Web, Contact)"]
    S2 --> G2{"Full Orbit, A11y & Perf Audit"}
    G2 -- Pass --> Ship["Production Build"]
```

### Stage 1 — Build First (`src/components/world/*`)
Deliver a **complete, visually stunning vertical slice** before building Zones 2–7:
1. `worldStore.ts` (Zustand: `tier`, `activeZone`, `inspectId`, `soundEnabled` defaulting `false`, `reducedMotion`, `scrollProgress`, `flyTo`, `goBack`).
2. `deviceTier.ts` (GPU/viewport/`prefers-reduced-motion` classifier → `high` / `balanced` / `lite`).
3. `zones.ts` (Single source of truth for polar coords, `flyTo` cameras, labels, portals, metadata).
4. `materials.ts` (Memoized PBR canvas textures & shared materials).
5. `StudioShell.tsx` (Cyclorama GLSL dome, polar grid floor with tiered reflection, `<Environment><Lightformer /></Environment>`, lighting rig, optional subtle bloom).
6. `XrMonogram.tsx` (Exact SVG path `ExtrudeGeometry` dual-material centerpiece + bevel edge lines + parallax/breathing float + ready for `uDissolve` handoff).
7. `BrandLoader.tsx` (Fast, tasteful **XR Monogram SVG stroke-draw → 3D extrusion reveal** synced to actual asset readiness — never an artificial multi-second stall!).
8. `CameraRig.tsx` (GSAP ScrollTrigger orbital `CatmullRomCurve3` + smooth `flyTo(zoneId)` + `Back` + gentle pointer drift + respects reduced motion).
9. `ZonePortals.tsx` (Accessible floor rings, floating indices, raycast hover states, 2D Quick Menu overlay synced to world).
10. `zones/ApparelWardrobe.tsx` (**Full Zone 1** built to final production polish: double swinging timber/brass doors, LED rail, all 3 sculpted swaying garments with real cropped artwork, 360° inspect orbit, front/back & white/black toggles, tribute disclaimer).
11. **Stage 1 Quality Gate:** Capture desktop (`1440×900`) & mobile (`390×844`) screenshots of: (a) Loader mid-reveal, (b) Hero monogram, (c) Wardrobe closed, (d) Wardrobe open, (e) Garment 360° inspect front & back + white/black toggle. Verify zero console errors, zero stretched textures, crisp bevel highlights, clear floor grounding, and `< 4 MB` initial transfer. Fix everything before Stage 2!

### Stage 2 — Lazy Zones 2–7 (`React.lazy` + Dynamic Imports)
Each remaining zone lives in its own code-split chunk under `src/components/world/zones/` and loads on demand (pre-warmed gently when idle or within `45°` of the camera):
- `ProductShowroom.tsx` (`product`)
- `VideoSuite.tsx` (`video`)
- `PodcastStudio.tsx` (`podcast`)
- `BrandTable.tsx` (`brand`)
- `WebGallery.tsx` (`web`)
- `ContactParticles.tsx` (`contact`)

Each zone must pass the **exact same visual bar** as Stage 1 (beveled silhouettes, crisp contact shadows/grounding, zero floating unintended props, zero fake contact text, mobile-safe UI drawers).

---

## 5. Performance, Device Tiering & Accessibility Budget

### 5.1 Initial Load & Asset Budget (`< 4.0 MB` Hard Cap on `/`)
- **Explicitly Excluded on `/` (Saves `50.14 MB`!):**
  - `ankit.glb` (`8.55 MB`) — **do not load**
  - `rx.glb` (`8.66 MB`) — **do not load** (replaced by exact SVG procedural `ExtrudeGeometry`)
  - `chinese_temple.glb` (`19.06 MB`) — **do not load**
  - `japanese_maple_tree.glb` (`5.87 MB`) — **do not load**
  - `renderx_dusk_sunset.hdr` (`8.00 MB`) — **do not load** (replaced by 0 KB `<Lightformer>` PMREM rig)
- **Estimated Initial `/` Transfer Budget:**
  - Next.js / React / Three.js / R3F / GSAP JS chunks (gzipped): `~650–950 KB`
  - Stage 1 Brand SVG + Apparel WebP textures (`originals-loving-wisdom-polo`, `originals-flower-tee-model`, `cinematic-archive-white/black`): `~256 KB`
  - Lazy Zones 2–7 combined assets (loaded only as user approaches/enters): `~700–900 KB`
  - **Total Initial Load: `~1.1–1.5 MB` (well below the `4.0 MB` ceiling!)**

### 5.2 Device Tiering Matrix

| Setting | `high` (Discrete/Modern Desktop) | `balanced` (Laptop / Newer Mobile) | `lite` (Weak GPU / Reduced Motion / Save-Data) |
|---|---|---|---|
| `dpr` Cap | `[1, 1.75]` | `[1, 1.4]` (desktop) / `[1, 1.25]` (mobile) | `[1, 1.0]` |
| Floor Reflection | `MeshReflectorMaterial` (`512`) | Metallic PBR + `<Lightformer>` | Matte satin PBR (no planar pass) |
| Perfume Glass | Physical `transmission: 0.92` | Alpha frosted glass (`opacity: 0.36`) | Tinted glossy transparent mesh |
| Post-Processing | `<Bloom mipmapBlur luminanceThreshold={1.1} intensity={0.35} />` + subtle `<ToneMapping />`, `multisampling={0}` | Subtle tone-mapping only (no bloom) | None (raw ACESFilmic canvas) |
| Key Shadow Map | `1024×1024` PCFSoft | `512×512` PCF | Disabled (contact gradient blob) |
| Contact Particles | `12,000` points | `6,500` points | `2,400` points (static halo if reduced motion) |
| Idle Sway / Camera Drift | Full | Reduced amplitude (`0.6×`) | Disabled if `prefers-reduced-motion: reduce` |

### 5.3 Audio, Keyboard, SEO & Accessibility
- **Optional Web Audio Soundscape:** Synthesized subtle ambient pad + soft UI ticks via Web Audio API (**0 KB audio files**). Strictly **OFF by default** with a clear header toggle (`Sound: Off / On`).
- **Quick Menu & Full Keyboard Navigation:** Persistent minimal top-bar `Quick Menu` button opens an accessible index of all 7 zones (`1`–`7` hotkeys, `ArrowLeft`/`ArrowRight` step zones, `Esc` executes `Back`). Every interactive 3D object mirrors a real semantic `<button>` focus stop inside an accessible companion rail / screen-reader layer so mouse-free users can explore every garment, product, video reel, episode, and contact channel.
- **Semantic SEO Fallback & 2D Archive:** Render real SSR HTML `<header>`, `<h1>`, service summaries, verified contact details, and a prominent link to **`/portfolio`** (the fast 2D accessible archive) behind/below the WebGL canvas, plus a graceful WebGL-unavailable fallback so search crawlers and low-end devices always get the full RenderX story.
