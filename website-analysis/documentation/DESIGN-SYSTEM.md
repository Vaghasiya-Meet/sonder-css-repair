# Design System & Visual Token Specification

**Target Website:** `https://www.sondertattoolondon.com/`  
**Architecture:** Webflow **Lumos v2** CSS Custom Property Architecture (`--_swatch---*`, `--_theme---*`, `--_typography---*`, `--_spacing---*`, `--_state---*`, `--_trigger---*`)  
**Confidence Level:** **Confirmed (100%)** — Extracted directly from `sonder-new.shared.b14a298e0.min.css`, inline `<style>` embeds, and live Chromium `getComputedStyle()` evaluation.

---

## 1. Brand Aesthetic Overview

Sonder Tattoo London pairs an **editorial print / copper-plate engraving sensibility** with tactile tattoo-parlor warmth:
- **Paper & Ink Contrast:** Warm blush paper (`#f7e4e8`) replaces stark white as the primary canvas, contrasted against deep forest ink (`#203228`), forest green panels (`#355342`), and dusty plum/rose headings (`#824953` / `#d87a8b`).
- **Serif + Grotesque Pairing:** High-contrast editorial serif **Meno Banner** (`Menobanner`) in tight-tracked display sizes (`line-height: 0.8–1.0`, `letter-spacing: -0.03em`, frequent italic emphasis) paired with crisp neo-grotesque **PP Neue Montreal** (`Ppneuemontreal`) for body copy, uppercase micro-labels, pills, and UI chrome.
- **Engraved Plate Imagery:** Artist portraits use a custom SVG duotone filter (`#sonder-plate`) plus a `3px` repeating horizontal line-screen mask that floods with each artist's signature pigment on hover.

---

## 2. Color System

All color ramps in `:root` are generated dynamically via `color-mix(in srgb, ...)` from two master hex anchors (`#355342` and `#d87a8b`), verified below against Chromium's computed sRGB output.

### 2.1 Primary Swatch Ramp (Forest Green)

| CSS Token | Raw Definition | Computed Hex | Usage |
|---|---|---|---|
| `--_swatch---primary--primary-100` | `color-mix(in srgb, #355342, white 80%)` | `#d7ddd9` | Secondary card surface (`background-2`), FAQ item fill |
| `--_swatch---primary--primary-200` | `color-mix(in srgb, #355342, white 60%)` | `#aebab3` | Subtle borders (`border-light`), button borders |
| `--_swatch---primary--primary-300` | `color-mix(in srgb, #355342, white 40%)` | `#86988e` | Text `::selection` background |
| `--_swatch---primary--primary-400` | `color-mix(in srgb, #355342, white 20%)` | `#5d7568` | Muted sage accents |
| `--_swatch---primary--primary-500` | `#355342` | `#355342` | **Master Forest Green**, dark section surface, primary buttons |
| `--_swatch---primary--primary-600` | `color-mix(in srgb, #355342, black 20%)` | `#2a4235` | Heading accent token |
| `--_swatch---primary--primary-700` | `color-mix(in srgb, #355342, black 40%)` | `#203228` | **Deep Forest Ink** — primary body text, page transition stroke, shadows |
| `--_swatch---primary--primary-800` | `color-mix(in srgb, #355342, black 60%)` | `#15211a` | Deepest shade |
| `--_swatch---primary--primary-900` | `color-mix(in srgb, #355342, black 80%)` | `#0b110d` | Near-black forest |

### 2.2 Secondary Swatch Ramp (Blush & Dusty Rose)

| CSS Token | Raw Definition | Computed Hex | Usage |
|---|---|---|---|
| `--_swatch---secondary--secondary-100` | `color-mix(in srgb, #d87a8b, white 80%)` | `#f7e4e8` | **Default Page Canvas ("Blush Paper")**, button text on dark |
| `--_swatch---secondary--secondary-200` | `color-mix(in srgb, #d87a8b, white 60%)` | `#efcad1` | Soft blush tint |
| `--_swatch---secondary--secondary-300` | `color-mix(in srgb, #d87a8b, white 40%)` | `#e8afb9` | Brand theme light border |
| `--_swatch---secondary--secondary-400` | `color-mix(in srgb, #d87a8b, white 20%)` | `#e095a2` | Live studio "Open now" status dot |
| `--_swatch---secondary--secondary-500` | `#d87a8b` | `#d87a8b` | **Master Dusty Rose** — cursor ink ring, quote marks, active pill dots, form focus dot |
| `--_swatch---secondary--secondary-600` | `color-mix(in srgb, #d87a8b, black 20%)` | `#ad626f` | Brand theme `background-2` |
| `--_swatch---secondary--secondary-700` | `color-mix(in srgb, #d87a8b, black 40%)` | `#824953` | **Default Editorial Headings** on blush paper; `.u-theme-brand` surface |
| `--_swatch---secondary--secondary-800` | `color-mix(in srgb, #d87a8b, black 60%)` | `#563138` | Form validation error state (`--f-err`) |
| `--_swatch---secondary--secondary-900` | `color-mix(in srgb, #d87a8b, black 80%)` | `#2b181c` | Darkest burgundy |

### 2.3 Neutral, Transparent & Special Component Colors

| Name / Token | Value | Usage |
|---|---|---|
| `--_swatch---neutral--neutral-100` | `#ffffff` | Headings & body text on `.u-theme-dark` and `.u-theme-brand` |
| `--_swatch---neutral--neutral-200` | `#ebebeb` | Light divider |
| `--_swatch---neutral--neutral-500` | `#2f2b2d` | `body-secondary` on light theme |
| `--_swatch---neutral--neutral-600` | `#1f1d1e` | Dark neutral |
| `--_swatch---transparent--100` | `rgba(247, 228, 232, 0.10)` | Desktop navbar translucent backdrop |
| `--_swatch---tints--secondary-light` | `rgba(86, 49, 56, 0.10)` | Ghost / secondary button resting fill |
| Ethos Photo Multiply Tint | `#1b3326` (`opacity: 0.33`, `mix-blend-mode: multiply`) | `.intro-images .intro_img::after` |
| Values Wheel Ink On / Off | `#00200e` / `#224330` (interpolated in `oklab`) | `[data-section="values"] .values_ch` |
| Highlight Text Unlit Ink | `#c9a9b1` | Slater `62156` `data-highlight-ink` default |
| Stacking Card Cover Scrim | `#0b120e` (`opacity: 0 -> 0.5`) | `.stacking-cards__item::after` |
| Marquee Accent Heading | `#9e5663` | Meet the Artists background marquee |
| DrawSVG Random Underline | `currentColor` (normalized from `#e55050` in SVG template) | Slater `62632` `[data-draw-line]` |

### 2.4 Artist Signature CMS Accent Colors

Bound dynamically via Webflow CMS inline styles and read into `--artist-c` / `--c` / `--artist-colour`:
- **Alex Day:** `#355342` (Forest Green)
- **Nick Reed:** `#b85568` (Crimson Rose — triggers automatic `#ffffff` contrast override via `.stacking-cards__item[style*="b85568" i]`)
- **Sophie Rose Hunter:** `#7a5230` (Warm Umber / Bronze)
- **Carl Giddings:** `#3b4a6b` (Indigo / Slate Navy)

### 2.5 Theme Modes (`Lumos` Contextual Surfaces)

| Semantic Token | Light / Default (`:root`) | Dark Forest (`.u-theme-dark`, `.footer_main`, `.cta_wrap`, `.work_item`) | Brand Burgundy (`.u-theme-brand`, `.loading-screen__background`, `.bottom-nav__toggle`) |
|---|---|---|---|
| `--_theme---background` | `#f7e4e8` (`secondary-100`) | `#355342` (`primary-500`) | `#824953` (`secondary-700`) |
| `--_theme---background-2` | `#d7ddd9` (`primary-100`) | `#aebab3` (`primary-200`) | `#ad626f` (`secondary-600`) |
| `--_theme---headings` | `#824953` (`secondary-700`) | `#ffffff` (`neutral-100`) | `#ffffff` (`neutral-100`) |
| `--_theme---body-primary` | `#203228` (`primary-700`) | `#ffffff` (`neutral-100`) | `#f7e4e8` (`secondary-100`) |
| `--_theme---border` | `#355342` (`primary-500`) | `#355342` (`primary-500`) | `#d87a8b` (`secondary-500`) |
| `--_theme---border-light` | `#aebab3` (`primary-200`) | `#aebab3` (`primary-200`) | `#e8afb9` (`secondary-300`) |
| `--_theme---action--ink` | `#355342` (`primary-500`) | `#f7e4e8` (`secondary-100`) | `#f7e4e8` (`secondary-100`) |
| `--_theme---action--paper` | `#f7e4e8` (`secondary-100`) | `#355342` (`primary-500`) | `#355342` (`primary-500`) |
| `--_theme---button-primary--background` | `#355342` | `#f7e4e8` | `#f7e4e8` |
| `--_theme---button-primary--text` | `#f7e4e8` | `#355342` | `#355342` |

---

## 3. Typography System

### 3.1 Font Families & Hosted WOFF2 Files

1. **`Menobanner`** (Commercial name: *Meno Banner*, fallback: `Georgia, serif` / `sans-serif`):
   - `400 normal` → `assets/fonts/6ae78f14feb4aaf638445b22-MenoBanner-Regular.woff2` (`font-display: swap`)
   - `400 italic` → `assets/fonts/6ae78f141bade3217c693f89-MenoBanner-Italic.woff2` (`font-display: swap`)
   - `700 normal` → `assets/fonts/6ae78f15b82b0c8fa2844236-MenoBanner-Bold.woff2` (`font-display: swap`)
   - `700 italic` → `assets/fonts/6ae78f153ec9c121edcba028-MenoBanner-BoldItalic.woff2` (`font-display: swap`)
   - **Optical Cap/Baseline Trim:** `--_typography---font-primary--primary-trim-top: 0.44em`, `--_typography---font-primary--primary-trim-bottom: 0.31em`.
2. **`Ppneuemontreal`** (Commercial name: *PP Neue Montreal*, fallback: `Impact, sans-serif`):
   - `400 normal` → `assets/fonts/6ae78f14458d3df32db08b7b-PPNeueMontreal-Regular.woff2` (`font-display: swap`)
   - `600 normal` → `assets/fonts/6ae78f14664cc63a4239b499-PPNeueMontreal-Semibold.woff2` (`font-display: swap`)
   - **Optical Cap/Baseline Trim:** `--_typography---font-secondary--secondary-trim-top: 0.38em`, `--_typography---font-secondary--secondary-trim-bottom: 0.35em`.
3. **`webflow-icons`**:
   - `400 normal` → `assets/fonts/webflow-icons.ttf` (`12` glyphs, `unitsPerEm: 1024`, `ascender: 960`, `descender: -64`).

### 3.2 Optical Line-Height Trim Mechanism

Lumos trims leading above cap-height and below baseline on all headings and paragraphs unless `.u-text-trim-off` is present:
```css
:not(.u-text-trim-off) > :is(h1, h2, h3, h4, h5, h6, p)::before {
  content: '';
  display: table;
  margin-bottom: calc(-0.5lh + var(--_text-style---trim-top));
}
:not(.u-text-trim-off) > :is(h1, h2, h3, h4, h5, h6, p)::after {
  content: '';
  display: table;
  margin-bottom: calc(-0.5lh + var(--_text-style---trim-bottom));
}
```

### 3.3 Fluid Type Scale (`320px` → `1440px` Linear `clamp()`)

Every fluid token interpolates linearly between `--site--viewport-min: 20` (`320px`) and `--site--viewport-max: 90` (`1440px`) assuming `html { font-size: 16px }`:

| Style Token | Font Family | Weight | Line Height | Tracking | Transform | `375px` | `390px` | `768px` | `1280px` | `1440px` |
|---|---|---|---|---|---|---|---|---|---|---|
| `display1` | `Menobanner` | 700 | `0.8` | `-0.03em` | `uppercase` | `84.91px` | `86.25px` | `120.00px` | `165.71px` | `180.00px` |
| `display2` | `Menobanner` | 700 | `1.0` | `-0.03em` | `uppercase` | `41.57px` | `42.00px` | `52.80px` | `67.43px` | `72.00px` |
| `h1` | `Menobanner` | 700 | `1.0` | `-0.03em` | `none` | `58.26px` | `58.88px` | `74.40px` | `95.43px` | `102.00px` |
| `h2` | `Menobanner` | 700 | `1.0` | `-0.03em` | `none` | `33.96px` | `34.50px` | `48.00px` | `66.29px` | `72.00px` |
| `h3` | `Menobanner` | 700 | `1.3` | `-0.03em` | `none` | `24.98px` | `25.25px` | `32.00px` | `41.14px` | `44.00px` |
| `h4` | `Menobanner` | 700 | `1.1` | `0em` | `none` | `20.59px` | `20.75px` | `24.80px` | `30.29px` | `32.00px` |
| `h5` | `Menobanner` | 700 | `1.1` | `0em` | `none` | `16.39px` | `16.50px` | `19.20px` | `22.86px` | `24.00px` |
| `h6` | `Menobanner` | 400 | `1.1` | `0em` | `none` | `12.29px` | `12.38px` | `14.40px` | `17.14px` | `18.00px` |
| `text-large` | `Ppneuemontreal` | 400 | `1.3` | `0em` | `none` | `18.20px` | `18.25px` | `19.60px` | `21.43px` | `22.00px` |
| `text-main` | `Ppneuemontreal` | 400 | `1.3` | `0em` | `none` | `16.10px` | `16.13px` | `16.80px` | `17.71px` | `18.00px` |
| `text-small` | `Ppneuemontreal` | 400 | `1.5` | `0em` | `none` | `14.00px` | `14.00px` | `14.00px` | `14.00px` | `14.00px` |
| `label1` (`label-small`) | `Ppneuemontreal` | 600 | `1.0` | `0em`–`0.06em` | `uppercase` | `12.00px` | `12.00px` | `12.00px` | `12.00px` | `12.00px` |
| `label2` (`label-main`) | `Ppneuemontreal` | 600 | `1.0` | `0em`–`0.06em` | `uppercase` | `12.10px` | `12.13px` | `12.80px` | `13.71px` | `14.00px` |
| `label3` (`label-large`) | `Ppneuemontreal` | 600 | `1.0` | `0em` | `uppercase` | `16.10px` | `16.13px` | `16.80px` | `17.71px` | `18.00px` |

---

## 4. Spacing, Radii, Borders, Shadows & Effects

### 4.1 Fluid Spacing Tokens (`320px` → `1440px`)

| Token | Min (`320px`) | Max (`1440px`) | Role |
|---|---|---|---|
| `--site--margin` | `1rem` (`16px`) | `2.5rem` (`40px`) | Outer horizontal page gutter |
| `--site--margin-small` | `0.5rem` (`8px`) | `1.125rem` (`18px`) | Inset panel margin (e.g., `.u-clippath-inset`) |
| `--site--gutter` | `1rem` (`16px`) | `1.25rem` (`20px`) | 12-column grid gap |
| `--_spacing---space--1` | `0.375rem` (`6px`) | `0.5rem` (`8px`) | Micro gap |
| `--_spacing---space--2` | `0.625rem` (`10px`) | `0.75rem` (`12px`) | Tight element gap |
| `--_spacing---space--3` | `0.875rem` (`14px`) | `1rem` (`16px`) | Compact spacing |
| `--_spacing---space--4` | `1.25rem` (`20px`) | `1.5rem` (`24px`) | Default paragraph / block spacing |
| `--_spacing---space--5` | `1.75rem` (`28px`) | `2rem` (`32px`) | Heading bottom margin / nav inner horizontal padding |
| `--_spacing---space--6` | `2rem` (`32px`) | `2.5rem` (`40px`) | Display bottom margin / card padding |
| `--_spacing---space--7` | `2.25rem` (`36px`) | `3rem` (`48px`) | Heading top margin |
| `--_spacing---space--8` | `2.5rem` (`40px`) | `4rem` (`64px`) | Large block separation |
| `--_spacing---section-space--small` | `3rem` (`48px`) | `5rem` (`80px`) | Compact vertical section padding |
| `--_spacing---section-space--main` | `4rem` (`64px`) | `7rem` (`112px`) | Standard vertical section padding |
| `--_spacing---section-space--large` | `5.5rem` (`88px`) | `10rem` (`160px`) | Hero / feature vertical section padding |
| `--_spacing---section-space--page-top` | `10rem` (`160px`) | `14rem` (`224px`) | Subpage top hero clearance |

### 4.2 Border Radii, Strokes & Shadows

- **Radii:**
  - `--radius--small`: `0.25rem` (`4px`) — Inner frames, form focus ring, `.cta_inner`
  - `--radius--medium`: `0.5rem` (`8px`) — Primary buttons, work cards, FAQ items, `.cta_wrap`
  - `--radius--main`: `1rem` (`16px`) — Inset dark sections (`.u-clippath-inset`), tarot cards, stacking artist cards
  - `--radius--round`: `100vw` — Filter pills, radio pills, mobile bottom nav pill, tags
- **Borders & Focus Rings:**
  - `--border-width--main`: `0.094rem` (`1.5px`)
  - `--focus--width`: `0.125rem` (`2px`), `--focus--offset-outer`: `0.1875rem` (`3px`), `--focus--offset-inner`: `-0.125rem` (`-2px`)
- **Box Shadows:**
  - Resting Artist Tarot Card: `0 1.5rem 2rem -1.5rem rgba(32, 50, 40, 0.35)`
  - Inked Artist Tarot Card: `0 1.75rem 2.5rem -1.75rem color-mix(in srgb, var(--artist-c, #203228) 70%, transparent)`
  - Testimonial Card (`[data-love-wrap]`): `0 1.5rem 2rem -1.5rem rgba(32, 50, 40, 0.34), 0 0.125rem 0.375rem rgba(32, 50, 40, 0.07)`

### 4.3 Custom SVG Duotone Filter (`#sonder-plate`) & Custom Stencil Cursors

- **Engraved Plate Filter (`assets/icons/sonder-plate-duotone-filter.svg`):**
  Desaturates (`saturate=0`), boosts contrast (`slope="1.6" intercept="-0.32"`), and maps luminance to a 3-stop forest-ink engraving ramp (`R: [0.125, 0.42, 0.902]`, `G: [0.196, 0.49, 0.914]`, `B: [0.157, 0.45, 0.906]`).
- **Custom Stencil Cursors (`assets/icons/*cursor-stencil-*.svg`):**
  5 state-specific custom SVG cursors (`default` hotspot `4 4`, `pointer` hotspot `4 4`, `text` hotspot `16 16`, `grab` hotspot `16 16`, `grabbing` hotspot `16 16`) with a `#d87a8b` pink ink hotspot dot and click ripple (`.cursor-ink`).

### 4.4 House Easing Curves

Registered globally via GSAP `CustomEase` and mirrored in CSS `cubic-bezier()`:
1. **`ink`** (`cubic-bezier(0.22, 0.85, 0.3, 1)`): Snappy tactile UI & state transitions (buttons, hover strokes, accordions, cursor labels).
2. **`sonder`** / alias `osmo` (`cubic-bezier(0.625, 0.05, 0, 1)`): Signature slow-in / dramatic-out editorial entrance curve (hero reveal, SplitText scrub, tarot deal, gallery FLIP zoom).
3. **`exit`** (`cubic-bezier(0.5, 0, 0.75, 0)`): Accelerating exit curve (falling loader cards, retiring mouse trail pieces, closing menus).
