# RenderX Visuals — Portfolio Asset & Content Audit (`PORTFOLIO.md`)

> Strictly derived from the two attached portfolio PDFs, the attached XR line-art monogram PNG, and the existing `public/brand/renderx-logo.png`. No external facts or guesses have been added; every gap, typo, AI-mockup artifact, and licensing ambiguity is flagged explicitly for `MISSING_INFO.md`.

---

## 1. Source Files Audited

| # | Source | File Path | Specs & PDF Metadata |
|---|---|---|---|
| 1 | **Podcast Portfolio PDF** (7 pages) | `media_1798187119553_27aeba7d.pdf` | Title: `Portfolio_Podcast` · 7 pages · 1191×842 pt (A3 landscape) · PDF 1.5 · 1,372,443 B · Creator: Adobe Illustrator 30.2 (Windows) · Created/Mod: `2026-04-09 15:42:59 +05:30` · **0 embedded PDF link annotations** |
| 2 | **Main Portfolio PDF** (11 pages) | `media_1798187119567_50d45d6d.pdf` | Title: `Portfolio` · 11 pages · 1191×842 pt (A3 landscape) · PDF 1.6 · 2,301,192 B · Creator: Adobe Illustrator 30.2 (Windows) · Created/Mod: `2026-03-22 16:09:21 +05:30` · **0 embedded PDF link annotations** |
| 3 | **XR Monogram Line-Art Logo** | `media_1798187141647_aab2eff4.png` | 1024×1024 RGBA transparent PNG · 374,814 B · White fill with thin dark outline · Tight content bbox `(187, 254, 849, 753)` |
| 4 | **Existing Wordmark Logo** | `public/brand/renderx-logo.png` | 1024×576 RGBA transparent PNG · 54,917 B · Warm cream `#F8E3C7` geometric `XR` mark + `RENDERX VISUALS` wordmark (preserved untouched) |

> **PDF Link Check**: `page.get_links()` returned `0` annotations on all 18 pages across both PDFs. Only plain-text YouTube URLs (Podcast p.3) and the stylized QR code (Podcast p.7 / Main p.11) carry destinations.

---

## 2. Verified Contact Details & QR Code Decode

| Channel | Exact Value | Source |
|---|---|---|
| **Email** | `renderx.vs@gmail.com` | Podcast PDF p.7, Main PDF p.11 |
| **Phone 1** | `95698 87155` | Podcast PDF p.7, Main PDF p.11 (no country code printed; likely `+91` Indian mobile — confirm in `MISSING_INFO.md`) |
| **Phone 2** | `74882 91067` | Podcast PDF p.7, Main PDF p.11 (no country code printed; likely `+91` Indian mobile — confirm in `MISSING_INFO.md`) |
| **QR Code URL** | **`https://linktr.ee/renderx.vs`** | Decoded from **both** Podcast PDF p.7 and Main PDF p.11 using `zxing-cpp` (all 6 variants: raw crop, binarized B/W, and full-page renders matched identically). Note: OpenCV's `cv2.QRCodeDetector()` detected corners (`ok=True`) but returned empty string due to rounded stylized modules; `zxing-cpp` decoded it cleanly. |
| **Positioning Line** | `"A company that creates videos, motion graphics, websites, apps, and complete digital content with professional editing,marketing and production."` | Podcast PDF p.2, Main PDF p.2 *(note missing space after `editing,` in original)* |
| **Closing CTA** | `"Start your next big move with US."` / `"Connect Now:"` | Podcast PDF p.7, Main PDF p.11 |

> **⚠️ DO NOT EXPOSE FAKE MOCKUP CONTACT INFO**: `demo@gmail.com` and `+91 12345 67890` appear **inside** the *French Essence* and *Lavie Luxe* sample perfume poster artworks (Main PDF p.5). They are placeholder mockups — **never** display them as RenderX Visuals contact information.

---

## 3. Verified Visual Identity Tokens

### RenderX Visuals Palette (sampled from PDF vector text & rendered fills)

| Role | Hex | Notes |
|---|---|---|
| **Brand Crimson / Red** | `#ED1F24` (Main p.1/p.5/p.9, Podcast p.1 bg) · `#ED2024` (Podcast p.3/p.4 text) | Dominant red ground across covers, section headers, and Connect Now page |
| **Warm Cream (Primary Light)** | `#F8E3C7` (existing `renderx-logo.png` & Podcast p.1 text) · `#F9E4C7` (Main p.1/p.3/p.11) · `#FBE7CC` (Podcast p.3 bg, Main p.4/p.6/p.8/p.11) | Signature cream/parchment text & surfaces |
| **Secondary Sand/Bone** | `#EDE2CC` (Main p.3) · `#F9E3C7` (Main p.6) | Subtle cream variant on text spans |
| **Obsidian / Near-Black** | `#070707` (Podcast p.3 dark wave bg) · `#231F20` (Illustrator rich black text on p.2/p.3/p.4/p.9/p.11) | High-contrast dark wave & body ink |
| **Pure White** | `#FFFFFF` | Tagline body text on red divider slides (Podcast p.2, Main p.2) |
| **Link Blue (PDF slide only)** | `#579BD4` | Plain-text YouTube URL color on Podcast p.3 |

### Fonts Observed Inside PDFs (Embedded Font Names)

- `Mileast` — signature condensed editorial display serif (`RENDERX VISUALS`, `PODCASTS`, `APPAREL DESIGNS`, `GRAPHICS WORKS AND SAMPLES`, `PRODUCT/BUSINESS BRANDING`, `IMMERSIVE MEDIA PRODUCTION`, `Reach and Engagements`, `"next big move"`)
- `CascadiaCode-Roman` — monospace intro tagline (Podcast p.2, Main p.2)
- `OpenSansCondensed-ExtraB` — bold condensed body headers & bullet lines (Podcast p.4, Main p.3/p.4/p.9)
- `BebasNeue-Regular` — uppercase section labels (Podcast p.4, Main p.9)
- `Constantia-Bold` — apparel collection headers (`THE CINEMATIC ARCHIVE`, `RENDERX ORIGNALS`)
- `Modern-Regular` — bracketed subhead (`[ SCALING DIALOGUE INTO DIGITAL CULTURE ]`)
- `Aparajita-Bold` — `REGULAR POSTS` / `REACH & ENGAGEMENTS` (Main p.6/p.8)
- `Poppins-SemiBold` & `Gadugi-Bold` — Contact details (`Start your / with US.`, `Connect Now:`, email & phone numbers)

### Brewva Case Study Palette (AI-generated Board vs Actual Sampled Swatches)

| Label on Slide | Text Printed on Slide | **Actual Sampled Swatch Color** | Flag |
|---|---|---|---|
| Sand Beige | `#FSE9DA` *(garbled `S` for `5`)* | **`#F0E1D0`** | Use sampled swatch / confirm intended `#F5E9DA` |
| Coffee Brown | `#4B2E28` *(small font, verify `8` vs `B`)* | **`#492F2A`** | Close match |
| **`Oilve Green`** *(typo!)* | **`#7AFF6B`** *(bright neon green hex — AI hallucination!)* | **`#7F8864`** *(muted sage/olive green)* | **CRITICAL**: Never render `#7AFF6B` as the Olive Green swatch |
| Off White | `#FAFAFA` | **`#FEFEFD`** | Close match |

> Typography printed on Brewva board: Heading `"Poppins Bold"`, Accent `"Allurra Regular"` *(typo for Allura Regular)*, Body `"Poppins Regular"` (specimen alphabet is AI-garbled: `ABCDESEREEVVWKRETTUEVWXYZ`).

---

## 4. External Links & Video Episodes

| Episode / Asset | Exact Visible Title | Duration | Exact URL | Source |
|---|---|---|---|---|
| **Podcast Ep. 1 (`@GPsir`)** | `Stop Running Behind Placements — Here's What @GPsir Really Thinks!` *(Thumbnail headline: `"THIS IS WHY I LEFT U****"`)* | `30:46` | `https://youtu.be/h3gLK2kGqeM?si=-D3LkfvcRzp1mtR5` | Podcast PDF p.3 *(plain text, no PDF link annotation)* |
| **Podcast Ep. 2 (`@5MinutesEngineering`)** | `Students Are Doing This Wrong - @5MinutesEngineering's message ...` *(title truncated in screenshot; Thumbnail headline: `"YOUR COLLEGE WILL NEVER TELL YOU THIS..."`)* | `50:31` | `https://www.youtube.com/watch?v=mBOgDZJps6M&t=2780s` *(note timestamp `&t=2780s` = 46:20 — confirm whether link should drop `&t=2780s`!)* | Podcast PDF p.3 *(plain text, no PDF link annotation)* |
| **Linktree (QR Code)** | RenderX Visuals Linktree | — | `https://linktr.ee/renderx.vs` | Podcast PDF p.7 & Main PDF p.11 QR code |

---

## 5. Verified Reach & Engagements Metrics (Instagram Insights Screenshots)

> **Source**: Podcast PDF p.5 (`xref=20`, `19`, `21`) and duplicated verbatim on Main PDF p.8 (`xref=37`, `36`, `38`). **NO YEAR** and **NO ACCOUNT HANDLE** are visible on any screenshot! Date ranges also **do not match** between Views and Interactions.

| Card | Date Window Printed | Primary Metric | Breakdown / Delta |
|---|---|---|---|
| **Views** (`insights-views.webp`) | `Custom · 20 Dec - 14 Feb` *(no year)* | **`274,296`** Views | Followers: **`71.8%`** · Non-followers: **`28.2%`** · Accounts reached: **`30,330`** (**`+8.8%`**) |
| **Interactions** (`insights-interactions.webp`) | `Custom · 20 Dec - 28 Feb` *(no year — **14 days longer** than Views window!)* | **`13,570`** Interactions | Followers: **`76.3%`** · Non-followers: **`23.7%`** |
| **Profile activity** (`insights-profile-activity.webp`) | `vs 24 Oct-19 Dec` *(no year; implied current window starts 20 Dec)* | **`5,965`** (`+12.6%`) | Profile visits: **`5,867`** (`+12.4%`) · External link taps: **`98`** (`+27.3%`) |

---

## 6. Page-by-Page Breakdown

### A. Podcast Portfolio PDF (`Portfolio_Podcast` — 7 Pages)

| Page | Visual Layout & Content | Embedded Assets / Key Findings |
|---|---|---|
| **p.1** | Full `#ED1F24` crimson cover. Centered cream XR monogram (`xref=85`, 381×304) above stacked `RENDERX` / `VISUALS` in `Mileast` `#F8E3C7`. | Clean cover; cream XR matches `public/brand/renderx-logo.png`. |
| **p.2** | Crimson slide with white monospace tagline (`"A company that creates videos, motion graphics, websites, apps, and complete digital content with professional editing,marketing and production."`) and huge obsidian `PODCASTS` (`Mileast` `#231F20`). Subtle black wave at bottom edge. | Missing space after comma in `editing,marketing`. |
| **p.3** | Obsidian top half with two YouTube episode card screenshots side-by-side (`@GPsir` 30:46, `@5MinutesEngineering` 50:31) and plain-text blue URLs beneath each. Cream bottom wave with `IMMERSIVE MEDIA PRODUCTION` (`#ED2024`) and `[ SCALING DIALOGUE INTO DIGITAL CULTURE ]`. | Source thumbnails are **very low-res** (`353×264` and `340×261`). Plain-text URLs only (not clickable links). Second URL includes `&t=2780s`. |
| **p.4** | Solid cream `#FBE7CC` background. Copy: `BEYOND THE MICROPHONE` — `"We don't just capture a conversation; we engineer a brand's presence."` / `CAPABILITIES: Visual Storytelling | Set Curation | High-Fidelity Audio.` / `THE VISION: Professionalism at every frame.` / `THE RENDERX WORKFLOW` (`Conceptualization: Framing the episode narrative.`, `Technical Design: Precision lighting and sound acoustics.`, `Post-Production: Color grading and rhythmic editing.`). Large crimson display headline `Reach and Engagements` at bottom. | Clean vector text, great service/workflow copy for site! |
| **p.5** | Cream top transitioning into crimson wave. Three dark-mode Instagram Insights screenshots: Views (`274,296`, `20 Dec - 14 Feb`), Interactions (`13,570`, `20 Dec - 28 Feb`), Profile activity (`5,965`, `vs 24 Oct-19 Dec`). | No account handle, no year, mismatched end dates (`14 Feb` vs `28 Feb`). |
| **p.6** | Full-bleed live podcast stage photo between red top wave and cream bottom wave: crimson backdrop **`SAMARTH`**, two black chairs + wooden side table with mugs, dual standing banners **`Books by ANIL SWARUP`** / **`A Book by ANIL SWARUP` (`YOU CAN MAKE IT HAPPEN`)**, Godox softbox + smartphone rig on left, DSLR camera on tripod on right. | **Discovery from raw embedded image (`xref=57`, 1600×1200)**: the top overhead banner hidden behind the red wave reads **`SAFALYA 2026`**! Uncropped photo exported as `samarth-stage-setup.webp`. |
| **p.7** | Cream top curve holding black `RENDERX VISUALS` logo lockup; crimson body with **`Start your next big move with US.`**, `Connect Now:`, `renderx.vs@gmail.com`, `95698 87155 | 74882 91067`, faint dark-red XR watermark in background, and stylized cream QR code bottom-right. | QR decoded: **`https://linktr.ee/renderx.vs`**. Text on p.7 is rasterized/outlined (not selectable in PDF). |

### B. Main Portfolio PDF (`Portfolio` — 11 Pages)

| Page | Visual Layout & Content | Embedded Assets / Key Findings |
|---|---|---|
| **p.1** | Identical crimson cover as Podcast p.1 (`RENDERX VISUALS` + XR monogram). | `#ED1F24` bg, `#F9E4C7` text. |
| **p.2** | Same tagline as Podcast p.2 over crimson ground + huge condensed obsidian `APPAREL DESIGNS` (`Mileast`). | Same missing space `editing,marketing`. |
| **p.3** | Obsidian ground framed by thin top/bottom crimson waves. Header **`THE CINEMATIC ARCHIVE`**: `"A tribute to modern mythology. This design balances high-impact cinematic imagery with a structured, editorial layout."` · `Design Focus: Visual Storytelling & Grid Composition.` · `Vibe: Bold, Iconic, Epic.` Displays **White** & **Black** front+back **Marvel / Avengers ("THE BIG THREE")** graphic tee mockups (with Stan Lee quote on back). | **Missing glyph box (`□`)** rendered below `"Vibe: Bold, Iconic, Epic."` in PDF. **Third-party IP flag**: Marvel / Avengers / Stan Lee likeness & wordmark — clearly unofficial/concept/tribute work unless licensed. |
| **p.4** | Crimson ground. Header **`RENDERX ORIGNALS`** *(typo — should be `ORIGINALS`!)*. Copy: `The Vision: Philosophical depth.` / `The RenderX Touch: High-contrast execution.` Left: black **`LOVING WISDOM`** polo mockup (back: anatomical mandala heart + barcode + faint vertical `HEART IS THE TRUEST`; front: cream XR monogram on chest). Right: cutout model wearing black **`FLOWER`** sunflower back-print tee. | Both PNGs have crisp embedded alpha masks (`xref=90` = Loving Wisdom polo; `xref=72` = Flower tee model). Fix `"ORIGNALS"` → `"ORIGINALS"` on website! |
| **p.5** | Cream ground. Crimson display header **`GRAPHICS WORKS AND SAMPLES`**. Three poster mockups side-by-side: (1) **French Essence** (`Charm Luxury Perfume for Women`, 30ml Eau De Parfum, amber bottle, `SHOP NOW`, `RENDERX VISUALS` mark at top); (2) **Lavie Luxe** (floral pink/white rose perfume poster, Lily/Rose/Pink Pepper, `RENDERX VISUALS` mark at top); (3) **Bruno Mars** (`SINGER` / `PRODUCER`, `26 th JANUARY | 9AM ONWARDS`, `BRUNOMARS.COM`, circular lyric text around portrait). | **All 3 are low-res** (`454×569` / `454×568`). **French Essence & Lavie Luxe** contain **fake placeholder contact info**: `demo@gmail.com` and `+91 12345 67890`! **Bruno Mars** is a fan/concept poster using celebrity likeness + official domain. Also note `26 th` spacing typo. |
| **p.6** | Obsidian top bar displaying cream **`PRODUCT/BUSINESS BRANDING`**. *(PDF text layer also contains hidden `REGULAR POSTS` behind the black bar!)* Upper half of **Brewva — slow coffee culture** branding board (`xref=98`, 1650×1042): `BRANDING CASE STUDY / 2025` cover slide, `Project Overview` + storefront lightbox photo, `The Concept` + latte mug photo, `Logo System` (Primary Logo / Logo Mark / Submark). | **AI-generated mockup board issues**: garbled body text (`"cherint/im mornings"`, `"timeless timeles brewing tradition"`, `"modern, minimal aestintic"`, `"memerable"`), Submark spells **`BREWA`** instead of **`BREWVA`**! Only the clean cover slide, storefront sign photo, and latte mug photo were exported. |
| **p.7** | Lower half of **Brewva** branding board (`xref=32`, 1653×1025): `Color Palette` + `Typography`, `Calm Brew` kraft bag & takeaway cup packaging photo, clipboard `Menu` (`COFFEE`: Espresso ₹90, Latte ₹120, Cappuccino ₹130, Cold Brew ₹150; `SPECIAL BREWS`: Moon?/Mood? Brew ₹160, Focus Brew ₹170, Energy Brew ₹180; `"SLOW COFFEE, BETTER MOMENTS."`), `Instagram Post` (`"Slow mornings begin with Brewva."`), and `Café Signage` wall mockup. | **AI-generated text issues**: `"Oilve Green #7AFF6B"` (actual swatch is muted olive `#7F8864`!), `"Allurra Regular"`, garbled alphabet, `"MOOD ... / Moon Brew"` overlap on menu, floating `"Café Signage"` / `"Café"` text artifact on wall signage photo. Clean visual photos cropped individually for web use. |
| **p.8** | Obsidian ground + crimson/cream wave. Header **`REACH & ENGAGEMENTS`**. Identical 3 Instagram Insights screenshots as Podcast p.5 (`274,296` views, `13,570` interactions, `5,965` profile activity). | Same missing year, handle, and mismatched date windows. |
| **p.9** | Cream ground. Combines Podcast p.3 headline (`IMMERSIVE MEDIA PRODUCTION` / `[ SCALING DIALOGUE INTO DIGITAL CULTURE ]`) with Podcast p.4 body copy (`BEYOND THE MICROPHONE`, `CAPABILITIES`, `THE VISION`, `THE RENDERX WORKFLOW`). | Notice Main PDF omits the two YouTube episode cards & URLs shown on Podcast p.3. |
| **p.10** | Full-bleed **SAMARTH / Anil Swarup / SAFALYA 2026** stage photo (identical embedded image `xref=107` as Podcast p.6 `xref=57`). | Same hidden `SAFALYA 2026` overhead banner revealed in uncropped image. |
| **p.11** | Identical **Connect Now** closing slide as Podcast p.7 (`Start your next big move with US.`, `renderx.vs@gmail.com`, `95698 87155 | 74882 91067`, QR → `https://linktr.ee/renderx.vs`). | Main PDF uses vector text for headline/contacts (unlike rasterized Podcast p.7). |

---

## 7. Exported Web-Ready Asset Inventory (`public/`)

All 24 new assets + 1 preserved original (`renderx-logo.png`) verified directly on disk. **No `src/` files were modified.**

### `public/brand/`

| File Path | Dimensions | Mode | Size | Source & Notes |
|---|---:|---|---:|---|
| `/brand/renderx-logo.png` | 1024×576 | RGBA | 53.6 KB (54,917 B) | **Existing** — preserved untouched. `#F8E3C7` XR mark + `RENDERX VISUALS` wordmark. |
| `/brand/xr-monogram.svg` | 693×531 viewBox | SVG | 0.6 KB (608 B) | Exact vector trace from attached PNG (`fill="currentColor"`). Best for navbar, loader, favicon, watermarks. |
| `/brand/xr-monogram-light.png` | 512×392 | RGBA | 88.2 KB (90,350 B) | Solid warm cream `#F8E3C7` monogram matching `renderx-logo.png` (transparent bg). |
| `/brand/xr-monogram-dark.png` | 512×392 | RGBA | 63.3 KB (64,819 B) | Solid obsidian `#0B0B0D` monogram for cream/light surfaces (transparent bg). |
| `/brand/xr-monogram-outline.png` | 512×392 | RGBA | 116.6 KB (119,434 B) | Cropped transparent line-art original (white fill + thin dark stroke). |

### `public/portfolio/podcasts/`

| File Path | Dimensions | Mode | Size | Source & Notes |
|---|---:|---|---:|---|
| `/portfolio/podcasts/episode-gpsir-thumb.webp` | 353×264 | RGB | 22.2 KB (22,784 B) | Podcast p.3 `xref=9` · `@GPsir` YouTube card (`30:46`). **Low-res source** — request original 1280×720 thumbnail. |
| `/portfolio/podcasts/episode-5mineng-thumb.webp` | 340×261 | RGB | 22.1 KB (22,656 B) | Podcast p.3 `xref=10` · `@5MinutesEngineering` YouTube card (`50:31`). **Low-res source** — request original 1280×720 thumbnail. |
| `/portfolio/podcasts/samarth-stage-setup.webp` | 1400×1050 | RGB | 123.9 KB (126,830 B) | Podcast p.6 `xref=57` / Main p.10 `xref=107` · Full uncropped stage photo revealing **`SAFALYA 2026`** + `SAMARTH` + `ANIL SWARUP` banners. |
| `/portfolio/podcasts/insights-views.webp` | 721×835 | RGB | 19.6 KB (20,068 B) | Podcast p.5 `xref=20` · `274,296` views, `30,330` accounts reached (`+8.8%`), `20 Dec - 14 Feb` *(no year/handle)*. |
| `/portfolio/podcasts/insights-interactions.webp` | 720×714 | RGB | 17.8 KB (18,204 B) | Podcast p.5 `xref=19` · `13,570` interactions, `20 Dec - 28 Feb` *(no year/handle; different end date)*. |
| `/portfolio/podcasts/insights-profile-activity.webp` | 720×296 | RGB | 11.8 KB (12,086 B) | Podcast p.5 `xref=21` · `5,965` profile activity (`+12.6%`) `vs 24 Oct-19 Dec` *(no year/handle)*. |

### `public/portfolio/apparel/`

| File Path | Dimensions | Mode | Size | Source & Notes |
|---|---:|---|---:|---|
| `/portfolio/apparel/cinematic-archive-white.webp` | 815×771 | RGBA | 111.3 KB (113,990 B) | Main p.3 `xref=68`+smask `69` · White front+back Marvel "The Big Three" tee mockup (transparent bg). **IP caveat.** |
| `/portfolio/apparel/cinematic-archive-black.webp` | 854×811 | RGBA | 59.3 KB (60,762 B) | Main p.3 `xref=64`+smask `66` · Black front+back Marvel "The Big Three" tee mockup (transparent bg). **IP caveat.** |
| `/portfolio/apparel/originals-loving-wisdom-polo.webp` | 971×800 | RGBA | 50.4 KB (51,646 B) | Main p.4 `xref=90`+smask `87` · Black RenderX Originals polo (`LOVING WISDOM` back graphic + XR monogram chest). |
| `/portfolio/apparel/originals-flower-tee-model.webp` | 329×950 | RGBA | 33.9 KB (34,666 B) | Main p.4 `xref=72`+smask `80` · Cutout model wearing black `FLOWER` sunflower back-print tee. |

### `public/portfolio/graphics/`

| File Path | Dimensions | Mode | Size | Source & Notes |
|---|---:|---|---:|---|
| `/portfolio/graphics/french-essence-poster.webp` | 454×569 | RGB | 47.4 KB (48,564 B) | Main p.5 `xref=22` · **SAMPLE/CONCEPT**. Contains `demo@gmail.com` & `+91 12345 67890` inside artwork. Low-res. |
| `/portfolio/graphics/lavie-luxe-poster.webp` | 454×569 | RGB | 46.2 KB (47,332 B) | Main p.5 `xref=24` · **SAMPLE/CONCEPT**. Contains `demo@gmail.com` & `+91 12345 67890` inside artwork. Low-res. |
| `/portfolio/graphics/bruno-mars-poster.webp` | 454×568 | RGB | 62.3 KB (63,788 B) | Main p.5 `xref=25` · **CONCEPT/FAN POSTER**. Celebrity likeness & `BRUNOMARS.COM`. Low-res. |

### `public/portfolio/branding/` *(clean photo panels cropped from Brewva board; garbled AI text panels intentionally excluded)*

| File Path | Dimensions | Mode | Size | Source & Notes |
|---|---:|---|---:|---|
| `/portfolio/branding/brewva-cover.webp` | 792×501 | RGB | 28.8 KB (29,522 B) | Main p.6 `xref=98` top-left · `BRANDING CASE STUDY / 2025 / BREWVA slow coffee culture`. |
| `/portfolio/branding/brewva-storefront-sign.webp` | 412×499 | RGB | 22.4 KB (22,966 B) | Main p.6 `xref=98` top-right photo only · Glowing lightbox sign (excludes garbled Overview text). |
| `/portfolio/branding/brewva-coffee-cup.webp` | 384×475 | RGB | 28.8 KB (29,528 B) | Main p.6 `xref=98` bottom-center photo only · Branded ceramic latte mug (excludes garbled Concept text). |
| `/portfolio/branding/brewva-packaging.webp` | 798×483 | RGB | 39.1 KB (40,048 B) | Main p.7 `xref=32` top-right · `Calm Brew` kraft coffee bag & takeaway cup. |
| `/portfolio/branding/brewva-menu.webp` | 788×487 | RGB | 50.9 KB (52,134 B) | Main p.7 `xref=32` bottom-left · Clipboard menu (`₹90–₹180`) + latte cup *(minor AI text overlap on `SPECIAL BREWS` first row)*. |
| `/portfolio/branding/brewva-instagram-post.webp` | 292×312 | RGB | 15.0 KB (15,340 B) | Main p.7 `xref=32` bottom-right-left card · `"Slow mornings begin with Brewva."` (headroom preserved above `b` mark). |
| `/portfolio/branding/brewva-cafe-signage.webp` | 412×485 | RGB | 19.1 KB (19,560 B) | Main p.7 `xref=32` bottom-right-right photo · Wall signage mockup *(contains minor floating `"Café Signage"` / `"Café"` AI text artifact)*. |

> **Total newly exported assets**: 24 files · 1,101.3 KB (1.08 MB) combined across all categories (well-optimized for Lighthouse 90+).

---

## 8. Items to Escalate into `MISSING_INFO.md`

1. **Typo corrections to confirm**
   - Main p.4: `"RENDERX ORIGNALS"` → confirm `"RENDERX ORIGINALS"`.
   - Podcast p.2 & Main p.2: `"editing,marketing"` → confirm `"editing, marketing"`.
   - Main p.5 (Bruno Mars poster): `"26 th JANUARY"` → `"26th JANUARY"` (baked into raster image).
   - Main p.7 (Brewva board): `"Oilve Green"` (Olive Green), `"Allurra Regular"` (Allura Regular), `"BREWA"` submark (Brewva), `"#7AFF6B"` wrong hex (actual olive swatch `#7F8864`), `#FSE9DA` (`#F5E9DA`).
2. **Analytics / Insights Ambiguities (Podcast p.5 & Main p.8)**
   - **No year** shown on `20 Dec - 14 Feb`, `20 Dec - 28 Feb`, or `vs 24 Oct-19 Dec` (PDF dates suggest Dec 2025 – Feb 2026, **not confirmed**).
   - **No account handle** or client attribution — is this RenderX Visuals' own Instagram account or a podcast client's (e.g. SAMARTH)?
   - **Mismatched end dates** (`14 Feb` for Views/Accounts Reached vs `28 Feb` for Interactions).
3. **Client Commission vs Concept / Sample / Unlicensed IP**
   - **The Cinematic Archive (Marvel / Avengers / Stan Lee)**: concept/tribute piece or licensed client commission?
   - **Bruno Mars Poster**: fan/concept poster or real event design?
   - **French Essence (`Charm`) & Lavie Luxe (`Lily`)**: fictional brand mockups/samples or real clients? Confirm replacement assets without `demo@gmail.com` / `+91 12345 67890` if displaying prominently.
   - **Brewva (`slow coffee culture`, 2025)**: fictional/spec branding case study or real café client? Confirm whether clean re-typeset brand board / menu files exist without AI-generated text artifacts.
   - **SAMARTH / Anil Swarup / `SAFALYA 2026`**: confirm official event name, RenderX's exact role (set curation, lighting, multi-cam filming, editing?), and client credit/permission to feature.
   - **Podcast Episodes (`@GPsir` & `@5MinutesEngineering`)**: confirm exact full title of the second episode (truncated in screenshot), whether `&t=2780s` should be removed from the second YouTube URL, and confirm RenderX's exact credit (full production vs editing/thumbnails).
4. **Low-Resolution Source Assets to Replace**
   - YouTube episode thumbnails (`353×264`, `340×261`) — request native 1280×720 thumbnails (or permission to pull `maxresdefault.jpg` from YouTube).
   - Graphic posters (`454×569`, `454×568`) — request full-res exports (1080×1350+).
   - Brewva individual photos (Instagram post `292×312`, coffee cup `384×475`, storefront `412×499`) — request original high-res files.
5. **Contact & Company Metadata Missing from PDFs**
   - Phone country code (assumed `+91` based on INR `₹` pricing & Indian 10-digit format `95698 87155` / `74882 91067`, **unconfirmed**).
   - Office city / location, founding year, team names/roles (note existing 3D model `ankit.glb` exists in `public/models/` — verify before naming any team member!).
   - Individual social URLs beyond the QR code `https://linktr.ee/renderx.vs` (e.g., Instagram, YouTube, LinkedIn, WhatsApp).
   - Official pricing / service packages / testimonials / press mentions.
