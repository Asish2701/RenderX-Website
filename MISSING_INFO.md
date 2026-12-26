# RenderX Visuals — Missing Info & Verification Checklist (`MISSING_INFO.md`)

> Quick client checklist of the **12 unresolved items** from `CONTENT_PLAN.md` §7.  
> None of these items were guessed on the website — unverified claims are omitted or transparently labeled until confirmed here.

---

## High Priority (Confirm Before Public Launch)

### 1. Official Identity & Contact Details
- [ ] Confirm official public contacts (currently live on site from PDFs & Instagram):
  - Email: `renderx.vs@gmail.com`
  - Phones: `95698 87155` · `74882 91067`
  - Linktree: `https://linktr.ee/renderx.vs`
  - Instagram: `https://www.instagram.com/renderx.visuals/` (`@renderx.visuals`)
  - LinkedIn: `https://www.linkedin.com/company/renderx-visuals`
- [ ] Confirm that the personal contacts removed from the previous codebase should remain excluded permanently.
- [ ] Clarify who **Ankit** (3D avatar model `public/models/ankit.glb`) is relative to the RenderX Visuals team — or if the avatar should stay unnamed.

### 2. Phone Country Code & WhatsApp
- [ ] Confirm whether `95698 87155` and `74882 91067` should display the **`+91`** country code.
- [ ] Confirm if either number should link to **WhatsApp** (`wa.me/...`), and which number is primary.

### 3. Founded Year & Studio Location
- [ ] Confirm official **founding year** (previous site listed `January 2026`, while Brewva and `MerchReveal_2` show `2025`, and LinkedIn `About` is login-walled).
- [ ] Confirm whether to display a city/location (e.g., `Kolkata, India`), remote/global service area, or keep location omitted.

### 4. QBLOCKS & Tenstorrent Showcase PDF & Scope
- [ ] Provide the original **PDF or image deck** attached to the LinkedIn post (`https://lnkd.in/p/d2_9fCN6`) — its embedded preview was blocked during research.
- [ ] Confirm exact RenderX deliverables/scope for **QBLOCKS & Tenstorrent** so we can build a full visual case study page.

### 5. Instagram Insights Screenshot Context
- [ ] Confirm the **year** for the three Instagram Insights screenshots (`20 Dec - 14 Feb`, `20 Dec - 28 Feb`, `vs 24 Oct - 19 Dec`).
- [ ] Confirm **which Instagram account** these belong to (RenderX Visuals' own account vs. a podcast client such as `SAMARTH`).
- [ ] Share updated screenshots with **matching date windows** (Views ends `14 Feb`, Interactions ends `28 Feb`), if available.

---

## Portfolio Attribution, Licensing & Asset Quality

### 6. Client Commission vs. Concept / Spec / IP Status
Confirm how each item should be credited (and whether any should be replaced):
- [ ] **Brewva (`Slow Coffee Culture`)**: Real client or spec/concept case study? Do clean re-typeset board/menu/signage files exist without AI mockup text artifacts (and confirming `#F5E9DA` vs sampled `#F0E1D0`)?
- [ ] **The Cinematic Archive (Marvel / Avengers tribute tees)**: Confirm keeping as unofficial tribute concept with disclaimer, or replace.
- [ ] **French Essence & Lavie Luxe perfume posters**: Fictional sample mockups or real work? Please share clean exports **without placeholder contact text** inside the artwork.
- [ ] **Bruno Mars poster**: Fan/concept study — confirm keeping or replacing.
- [ ] **Drive Vault items** (`ResetWithCoke spot`, `Culinary Dosa / Vivo v29`, `SaaSWAVE`, `IIC TMSL`, `rana10076`, `Enigma Dance Crew`): Mark which are **paid client commissions** vs. **spec/practice edits**.
- [ ] **`SAMARTH` / `SAFALYA 2026` / Anil Swarup stage setup**: Confirm official event name, RenderX's exact role (set design, lighting, filming, editing?), and permission to credit.
- [ ] **Podcast episodes (`@GPsir` & `@5MinutesEngineering`)**: Confirm exact **full title** of Episode 2 (truncated in PDF screenshot), confirm removing `&t=2780s` from its YouTube link, and confirm RenderX's exact role (full production vs. editing/thumbnails).

### 7. Low-Resolution Assets to Replace
- [ ] Native `1280×720` YouTube thumbnails for **`@GPsir`** (`353×264` current) and **`@5MinutesEngineering`** (`340×261` current).
- [ ] Full-resolution (`1080×1350+`) exports for **French Essence**, **Lavie Luxe**, and **Bruno Mars** posters (`454×569` current).
- [ ] High-resolution source photos for **Brewva** (`brewva-instagram-post.webp` `292×312`, `brewva-coffee-cup.webp` `384×475`, `brewva-storefront-sign.webp` `412×499`).

---

## Technical, Legal & Housekeeping

### 8. Creative & Technical Stack Confirmation
- [ ] Currently tiered as:
  - **Verified Production Tools:** `After Effects`, `Photoshop`, `Premiere Pro`, `Blender`
  - **Extended Digital Pipeline:** `Illustrator`, `FFmpeg`, `Three.js / WebGL`
- [ ] Confirm which extended tools should stay listed — and confirm whether `Unreal Engine` or `Houdini` are actually used (currently excluded everywhere).

### 9. Google Drive Vault Access & Reel Counts
- [ ] Verify **incognito public view & iframe embed permissions** for all 6 Drive folders and all 4 featured reel video IDs (`Cinema`, `CompX`, `MerchReveal_2`, `Mist`).
- [ ] Confirm exact item counts per folder (labels currently read `Collection` to avoid unverified counts).

### 10. Contact Form Delivery Backend
- [ ] Choose preferred form submission method (currently validates cleanly and opens a pre-filled `mailto:renderx.vs@gmail.com` draft with a **Copy Brief** button):
  - `Resend` API key
  - `Formspree` endpoint
  - Custom SMTP credentials
  - Keep honest `mailto:` draft composer

### 11. Missing Legal & Company Content
- [ ] **Privacy Policy** & **Terms of Use** copy (recommended since `/contact` collects inquiries and `/portfolio` embeds Google Drive previews).
- [ ] Team member names/roles & photos (if you want a team section on `/about`).
- [ ] Additional official social URLs (YouTube channel, Behance, X/Twitter, etc.) and contents of `https://linktr.ee/renderx.vs`.
- [ ] Verified service packages/pricing ranges (if you want pricing shown publicly).
- [ ] Verified client testimonials / quotes (none added until supplied).

### 12. Dead 3D Asset & Legacy File Cleanup Approval
- [ ] Approve deletion of **33.60 MiB** of unreferenced 3D models in `public/models/` (zero impact on live site):
  - `chinese_temple.glb` (19.06 MiB)
  - `japanese_maple_tree.glb` (5.87 MiB)
  - `rx.glb` (8.66 MiB)
- [ ] Approve deletion of unused legacy `src/` files (old scroll hero, `CityExpansion`, `BlenderWorld`, etc.) and unused `lenis` dependency.

### 13. Production Domain (`NEXT_PUBLIC_SITE_URL`)
- [ ] Provide your live production domain (e.g. `https://yourdomain.com`) so `robots.txt`, `sitemap.xml`, canonical URLs, Open Graph tags, and `Organization` JSON-LD stop falling back to `http://localhost:3000`.

### 14. Additional 3D World Artwork & Drive Quota Notes
- [ ] **Flat front & back print artwork for `Flower Tee`**: Only a side-profile model photo (`329×950`) existed in the source PDF, so the 3D wardrobe maps a clean partial back graphic crop. Supply full straight-on artwork to upgrade the 3D tee.
- [ ] **Higher-resolution bottle labels & coffee pouch artwork**: `french-essence-label.webp` (`109×142`), `lavie-luxe-label.webp` (`123×125`), and `brewva-bag-label.webp` were cropped cleanly from PDF poster mockups to avoid fake `demo@gmail.com` / `+91 12345 67890` text. Supply clean standalone flat label exports for sharper macro close-ups.
- [ ] **Google Drive shared API quota (`403 RATE_LIMIT_EXCEEDED`)**: Folders `Graphics Work` (`12YnJvn-...`, 13 items) and `SaaS Marketing Work` (`1KENz9VK-...`, 4 items incl. `Qblocks Graphics.pdf`) were listed; remaining Drive downloads and 6 other folders were rate-limited by Google's shared project quota (`1071006060591`). All 8 folder URLs are linked directly inside Zone 03 (`Video & Motion` → `All 8 Drive Folders`).
- [ ] **Self-authored 3D model provenance**: Every 3D object in `/` (XR Monogram, Apparel Wardrobe, sculpted garments/hangers, Brewva pouch/cup/takeaway cup, perfume flacons, cinema camera/tripod/reels, lounge chairs/table/mics/softbox, stationery/gift box, laptop/smartphones/tablet, and particle halo) is **100% procedurally modeled in Three.js** inside this repo (zero unlicensed third-party 3D models).

---

**Reply with filled items / links / high-res assets whenever ready — we can drop them straight into `src/data/renderx.ts`, `src/data/copy.ts`, and `public/portfolio/`.**
