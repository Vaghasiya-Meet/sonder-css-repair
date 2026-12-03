# Responsive Design, Breakpoints & Multi-Viewport Behavior

**Target Website:** `https://www.sondertattoolondon.com/`  
**Viewports Inspected:** `1440×900`, `1280×800`, `768×1024`, `390×844`, `375×812`  
**Confidence Level:** **Confirmed (100%)** — Verified via CSS `@media` + `@container` rule parsing, JS `matchMedia` audit, and live Playwright rendering across all 5 viewports.

---

## 1. Dual-Layer Breakpoint Architecture (`@media` + `@container` + `matchMedia`)

Sonder Tattoo London combines **three distinct responsive layers**:

### 1.1 Viewport `@media` Queries (Webflow + Custom Embeds)
- **`min-width: 1280px`:** `/tattoo-gallery` detail panel narrows from `5` grid columns to `4` grid columns (`span = vw >= 1280 ? 4 : 5`).
- **`min-width: 1001px` (`(hover: hover) and (pointer: fine)`):** Enables `.styles_wrap` / `.typo-scroll` polygon hover band & elastic floating preview cards; hidden at `<= 1000px`.
- **`min-width: 992px` vs `max-width: 991px` (Primary Desktop/Tablet Split):**
  - `>= 992px`: Desktop Ethos corner photo placement (`19vw`), pinned scroll-scrubbed Values wheel, Stacking Artist Cards cover scrub, 4-card arched Tarot Fan Spread, 1-row 5-card Tarot Teaser arc, scattered absolute 6-card Art of Love canvas, flex-grow Selected Work row, Hero cursor trail.
  - `<= 991px`: Self-turning 1.8s CSS Values wheel (`[data-vm]`), unstacked Artist Cards, 2-column flat Artist Tarot grid (`314px 314px` at `768px`), `2-1-2` Tarot Teaser layout, horizontal scroll-snap Selected Work carousel, Cookie banner stacked `8px` above `.cta_sticky`, SplitText `blur` disabled for 120Hz mobile performance.
- **`min-width: 768px` vs `max-width: 767px` (Tablet/Phone Split):**
  - `<= 767px`: Lenis `lerp: 1` native touch bypass + `ScrollTrigger.config({ ignoreMobileResize: true })`, `/tattoo-styles` disables infinite DOM cloning, Art of Love stacks 1-column with title moved between cards 3 & 4, Artist detail reviews clear fan transforms, CTA flash spotlight radius drops `22rem -> 12rem`.
- **`max-width: 479px` (Small Phone):** Marquee duration multiplier `0.25x` (vs `0.5x` `<991px`, `1.0x` desktop).
- **Short Landscape Guard (`(orientation: landscape) and (max-height: 500px)`):** Dedicated compact rules across Values, Tarot Teaser, Artist Hero, and Gallery so UI chrome never collides on landscape phones.

### 1.2 CSS `@container` Queries (Lumos Grid & Navigation Switch)
- **`@container (min-width: 55em)` (`880px`):** Shows `header.nav_desktop_wrap` and hides `nav.nav_mobile_wrap`. Below `880px` (which includes `768×1024` portrait tablet!), `header.nav_desktop_wrap` is hidden and the expanding bottom pill `nav.nav_mobile_wrap` takes over!
- **`@container (width < 53em)` (`848px`):** Activates `[data-medium-columns]` and `--_responsive---medium: 1`.
- **`@container (width < 42em)` (`672px`):** Activates `[data-small-columns]` and `--_responsive---small: 1`.
- **`@container (width < 27em)` (`432px`):** Activates `[data-xsmall-columns]` and `--_responsive---xsmall: 1`.
- **Card-Level Container Queries (`cqw` / `cqi`):** `.artist_tile .tarot_card` and `.teaser-tarot_card` use `container-type: inline-size` to scale card titles in `cqi`/`cqw` (`10.5cqi` desktop → `12cqi` `<992px`).

---

## 2. Measured 5-Viewport Comparison Matrix (Homepage `/`)

| Property / Component | `1440 × 900` (Desktop Lg) | `1280 × 800` (Desktop Std) | `768 × 1024` (Tablet Portrait) | `390 × 844` (iPhone 14/15) | `375 × 812` (iPhone Mini/X) |
|---|---|---|---|---|---|
| `html` Base `font-size` | `16px` | `16px` | `16px` | `16px` | `16px` |
| Outer Page Margin (`--site--margin`) | `40.0px` | `37.86px` | `25.60px` | `17.50px` | `17.18px` |
| Desktop Top Nav (`.nav_desktop_wrap`) | **Visible** (`1440×73px`) | **Visible** (`1280×73px`) | Hidden (`<55em`) | Hidden | Hidden |
| Mobile Bottom Pill (`.nav_mobile_wrap`) | Hidden | Hidden | **Visible** (`240×48px`) | **Visible** (`240×48px` → `351×503px` open) | **Visible** (`240×48px`) |
| `h1` Computed `font-size` / `line-height` | `102px / 102px` | `95.43px / 95.43px` | `74.40px / 74.40px` | `58.88px / 58.88px` | `58.26px / 58.26px` |
| Ethos Highlight Heading | `72px` (`734px` max-w) | `66.29px` | `48.00px` (no blur) | `34.50px` (no blur) | `33.96px` (no blur) |
| Hero Ink Trail Mode | Opening arch + live cursor trail (18-item pool) | Opening arch + live cursor trail | Serpentine intro only (6-item pool) | Serpentine intro only (5 pieces shown) | Serpentine intro only (5 pieces shown) |
| Values Section Engine | Pinned scroll wheel (`1349px`) | Pinned scroll wheel | Auto-turning `1.8s` CSS ring (`[data-vm]`, `1024px`) | Auto-turning `1.8s` CSS ring (`[data-vm]`, `844px`) | Auto-turning `1.8s` CSS ring (`[data-vm]`, `812px`) |
| Stacking Artist Cards | Sticky 3D cover (`scale 0.92`, dim `0.5`) | Sticky 3D cover | Normal vertical scroll; negative `-0.45x` portrait overlap | Normal vertical scroll; left-aligned quote | Normal vertical scroll; left-aligned quote |
| Artists Tarot Spread (`.artist_list`) | `flex` 4-card arched fan (`±21deg`) | `flex` 4-card arched fan | `grid` 2×2 flat (`314px 314px`), midline scroll ink | `grid` 2×2 flat (`180.38px 180.38px`), midline scroll ink | `grid` 2×2 flat (`173px 173px`), midline scroll ink |
| Styles Preview Photos | Floating 2-card elastic hover | Floating 2-card elastic hover | Hidden (`display: none` `<=1000px`) | Hidden (`display: none`) | Hidden (`display: none`) |
| Tarot Teaser Spread | 5-card single row arc | 5-card single row arc | `2-1-2` 3-row staggered grid | `2-1-2` 3-row staggered grid | `2-1-2` 3-row staggered grid |
| Art of Love Testimonials | 6 absolute cards (`25vw` max) | 6 absolute cards | 2 staggered columns (`40vw` / `21rem` max) | 1-col stack; heading between card 3 & 4 | 1-col stack; heading between card 3 & 4 |
| Selected Work (`.work_list`) | Flex-grow hover accordion | Flex-grow hover accordion | Horizontal `scroll-snap` (`min(18.25rem, 84%)`) | Horizontal `scroll-snap` (`292:400` ratio) | Horizontal `scroll-snap` (`292:400` ratio) |
| Sticky Bottom CTA (`.cta_sticky`) | `288×66px` at `(576, 816)` | `280×65px` at `(500, 718)` | `257×61px` at `(256, 951)` | `239×58px` at `(76, 778)` | `239×58px` at `(68, 746)` |

---

## 3. Responsive Image Bandwidth Optimizations

Several inline scripts explicitly override Webflow's default `sizes="100vw"` before lazy-loading fires so mobile devices download `-p-500.avif` instead of `2000w` originals:
1. **Hero Trail (`Slater 62157`):** Caps `img.sizes` to `Math.min(offsetWidth, 250) + "px"` (`250px × 2 DPR = 500w` exact rung match).
2. **Ethos Photos (`.intro-images img`):** Rewrites `sizes="(max-width: 767px) 32vw, 952px"`.
3. **Values Artworks (`.values_image`):** Parks `src`/`srcset` in `data-src`/`data-srcset` until within `75%` `rootMargin` or `500ms` post-load, with `sizes="(max-width: 767px) 9rem, (max-width: 991px) 12rem, 16rem"`.
4. **Tarot Teaser (`Slater 62191`):** Sets `img.sizes = Math.ceil(gw) + "px"` (`~150–256px`).

---

## 4. Screenshot Reference Index by Viewport

- **Desktop (`1440×900` & `1280×800`):** `screenshots/desktop/1440x900-*-viewport.png`, `1440x900-*-full.png`, `1280x800-*-viewport.png`, and `home-section-01..11.png` (`63` screenshots).
- **Tablet (`768×1024`):** `screenshots/tablet/768x1024-*-viewport.png` and `768x1024-*-full.png` (`15` screenshots).
- **Mobile (`390×844` & `375×812`):** `screenshots/mobile/390x844-*-viewport.png`, `390x844-*-full.png`, and `375x812-*-viewport.png` (`24` screenshots).
