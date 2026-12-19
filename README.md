# RenderX Visuals — Interactive 3D Portfolio (Next.js + React Three Fiber)

A full-viewport, scroll-driven 3D portfolio built with **Next.js 15 (App Router)**, **React Three Fiber**, **Three.js**, **Drei**, **Postprocessing**, **Framer Motion**, **Lenis**, **Zustand**, and **Tailwind CSS**.

## What Happens on Every Scroll

1. **01 / Hero — The RenderX Core**: An iridescent liquid-chrome centerpiece surrounded by orbiting cinema rings, glowing energy filaments, and a mouse-reactive 3D particle field.
2. **02 / Studio DNA — Kinetic Deconstruction**: As you scroll, the core smoothly explodes into floating geometric shards while the camera orbits into a wide cinematic angle.
3. **03 / Capabilities — 3D Monolith Array**: Four procedural 3D sculptures representing Visual Storytelling, Brand Identity, Social Media Marketing, and Motion & VFX react to card hover and scroll depth.
4. **04 / Selected Works — Spatial Gallery Helix**: Floating holographic cinema frames rotate along a 3D helix and dynamically shift the scene's accent lighting palette based on the active project.
5. **05 / Launchpad — Radiant Portal**: The 3D elements reassemble into a glowing portal framing the contact section.

Interactive extras include a **3D Scene Mode Switcher** (`Cinema` / `Wireframe` / `Neon`), a live **Camera Telemetry HUD**, a custom magnetic cursor, and an interactive **Project Preview Modal**.

## Quick Start (Windows PowerShell / macOS / Linux)

```bash
# 1. Extract the ZIP and open the folder
cd renderx-3d-portfolio

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Customizing Your Content

- **Agency details, services, stack & projects**: Edit `src/data/renderx.ts` to plug in your real client case studies, showreel URLs, thumbnails, and links.
- **3D Scene & Scroll Choreography**: Edit `src/components/canvas/Experience.tsx`, `RenderXCore.tsx`, `ServiceSculptures.tsx`, and `ProjectHelix.tsx`.
- **Custom Shaders**: Edit `src/components/canvas/shaders/energyShader.ts`.

## Production Build & Deploy

```bash
npm run build
npm start
```

Deploy directly to **Vercel** by importing the repository — no extra build config required.
