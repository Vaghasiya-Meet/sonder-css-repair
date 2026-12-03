# Layout, Grid, Container & Z-Index Architecture

**Target Website:** `https://www.sondertattoolondon.com/`  
**Confidence Level:** **Confirmed (100%)** — Verified via CSS source analysis and Playwright `getComputedStyle()` across all 5 viewports.

---

## 1. Global Grid & Container System

### 1.1 Viewport Scaling Bounds & Max Widths
- **Fluid Clamp Range:** `20rem` (`320px`) to `90rem` (`1440px`).
- **Primary Container (`.u-container`):**
  - `--max-width--main`: `calc(var(--site--viewport-max) * 1rem)` = `90rem` (`1440px`).
  - `--max-width--small`: `50rem` (`800px`) — used for narrow FAQ accordions and legal prose.
  - `--max-width--full`: `100%` — used for full-bleed marquees, navbar, and edge-to-edge galleries.
- **Outer Horizontal Gutters (`--site--margin`):**
  - `1440px`: `40px` (`2.5rem`) → usable content width `1360px` (`1440 - 2 × 40`).
  - `1280px`: `37.86px`
  - `768px`: `25.6px`
  - `390px`: `17.5px`
  - `375px`: `17.18px`
- **Inset Panel Frame (`.u-clippath-inset`):**
  - Uses `clip-path: inset(var(--site--margin-small) round var(--radius--main))` (`18px` inset with `16px` rounded corners at `1440px`, `8px` inset at `320px`). This creates the signature floating rounded forest-green card sections (`1404px` visible width inside `1440px`).

### 1.2 12-Column CSS Grid Architecture
- `--site--column-count`: `12`
- `--site--gutter`: `clamp(1rem, ..., 1.25rem)` (`20px` at `1440px`, `16px` at `320px`)
- `--site--column-width`:
  $$\text{colWidth} = \frac{\min(1440\text{px}, 100\% - 2 \times \text{margin}) - 11 \times \text{gutter}}{12}$$
  At `1440px`: `(1360 - 220) / 12 = 95px` per column.
- **Lumos Container-Query Column Switching:**
  Instead of relying solely on viewport `@media` queries, Lumos grids switch column counts via `@container` queries on parent wrappers:
  - Default (`>= 53em` / `848px`): `[data-large-columns="1..12"]` (`--_responsive---large: 1`)
  - `@container (width < 53em)` (`< 848px`): `[data-medium-columns="1..12"]` (`--_responsive---medium: 1`)
  - `@container (width < 42em)` (`< 672px`): `[data-small-columns="1..12"]` (`--_responsive---small: 1`)
  - `@container (width < 27em)` (`< 432px`): `[data-xsmall-columns="1..12"]` (`--_responsive---xsmall: 1`)

---

## 2. Z-Index & Stacking Context Map

| Layer / Component | Selector | Computed `z-index` | Positioning | Purpose |
|---|---|---|---|---|
| Page Transition Label | `html.pt-in::before` | `2147483001` | `fixed`, `inset: 0` | Italic destination title during route wipe |
| Page Transition Wipe & Cursor Ink | `.pt-draw`, `html.pt-in::after`, `.cursor-ink` | `2147483000` | `fixed` | Full-screen DrawSVG S-curve & click ripple |
| ConsentPro Shadow Host | `[fs-consent-element="root"]` | High overlay | `fixed` (bottom aligned) | Cookie banner beside/above sticky CTA & modal |
| Desktop / Mobile Nav & Sticky CTA | `.nav_desktop_wrap`, `.nav_mobile_wrap`, `.cta_sticky` | `100`+ (`u-zindex-*`) | `fixed` | Persistent navigation & morphing Book CTA |
| Orbit Header (Style Detail) | `[data-orbit-header]` | `500` (vs tiles `0..1000` depth) | `relative` in `1/1` grid | Style title suspended inside 3D orbiting tattoo ring |
| Artists Spread Section | `section.u-zindex-91` | `91` | `relative` | Clears neighboring sections so lifted tarot cards aren't clipped |
| Hovered Styles Row / Leaving Row | `.styles_item:hover` / retiring | `6` / `7` | `relative` | Ensures elastic preview photos layer above sibling rows |
| Stacking Artist Card Dim Scrim | `.stacking-cards__item::after` | `5` | `absolute`, `inset: 0` | Darkens covered card (`--card-dim: 0 -> 0.5`) |
| Rich Text Links | `.w-richtext a` | `4` | `relative` | Keeps inline prose links clickable above decorative layers |
| Hero Ink Bloom Trail Items | `[data-trail="item"]` | Monotonic `1, 2, 3...` (`idx`) | `absolute` | Newest spawned tattoo flash always sits on top of older wake |

---

## 3. Section-by-Section Layout Blueprint

### 3.1 Homepage (`/`) — 11 Vertical Landmarks (`~13,600px` Desktop Scroll Height)

1. **Navigation Shell (`header.nav_desktop_wrap` / `nav.nav_mobile_wrap`):**
   - Desktop: `fixed` top bar, `1440 × 73px` (`--nav--height: 4.5rem`), `padding: 0 32px`, translucent blush tint `rgba(247, 228, 232, 0.1)` that dynamically toggles `.is-dark` and `.is-footer`.
   - Mobile (`< 880px`): Centered bottom/floating expanding pill (`height: 48px` closed).
2. **§1 Hero (`section[data-loading-header][data-trail="wrapper"]`):**
   - `min-height: 100svh` (`1440 × 900px`), blush paper `#f7e4e8` background.
   - Centered full-width SVG/display wordmark + tagline + pool of 18 absolute-positioned `.trail-item` (`~250px` wide) flash illustrations.
3. **§2 Our Ethos (`section.u-theme-dark.u-clippath-inset`):**
   - Forest green `#355342` panel clipped with `inset(18px round 16px)` (`1440 × 969px`), dynamic vertical padding `88.5px` calculated via `calc((100svh - var(--nav--height)) * 0.1289 + var(--site--margin-small) - 2.516vw)`.
   - Centered `Menobanner Regular` `72px/72px` SplitText heading (`max-width: min(45.875rem, 51vw)` = `734px` at `1440px`) surrounded by 4 absolute corner studio photos (`.intro_img`, `width: 19vw`, `max-width: 274px` at `top: 10.5% left: 6.5%`, `top: 8.5% right: 4.5%`, `bottom: 21% left: 4.5%`, `bottom: 12% right: 4.5%`).
4. **§3 Our Values (`section[data-section="values"]`):**
   - Desktop (`>= 992px`): Pinned scroll wrapper (`.values_pin_wrapper`, `height: step * (N - 1) + 100svh` ≈ `1349px`) housing a `100svh` sticky stage (`.values_sticky`) with a 3D cylindrical word wheel in the center, 4 corner tattoo artworks (`.is-top-left`, `.is-top-right`, `.is-bottom-left`, `.is-bottom-right`, `16rem` wide), and a `343px`-wide descriptive statement below.
   - Tablet/Mobile (`< 992px`): Unpinned `100svh` height with an auto-rotating 3-visible-word ring.
5. **§4 & §5 Meet the Artists — Marquee + Stacking Cards + Tarot Fan Spread:**
   - Full-bleed velocity-sensitive italic `Menobanner` marquee (`#9e5663`).
   - **Stacking Cards (`[data-stacking-cards-item]`):** Full-screen rounded cards (`1404 × 900px`, `border-radius: 16px`, `padding: 40px 40px 0`), sticky-covered on desktop with portrait center (`width = cardHeight * 0.48596`), bio left (`max-width: 21.75rem`), and hung-quote right (`max-width: 24.875rem`).
   - **Tarot Spread (`.artist_list`):** Desktop flex row (`1404 × 622px`) of 4 fanned `.artist_tile` cards (`425 × 570px`, rotated `(i - 1.5) * 7deg` with parabolic vertical offset `(i - 1.5)^2 * 0.9rem`). Below `992px`, switches to a flat 2-column CSS grid (`314px 314px` at `768px`, `180.4px 180.4px` at `390px`).
6. **§6 Tattoo Styles (`.styles_wrap`):**
   - Full-width stacked typographic rows (`.styles_item`, `1440 × 183px` per row, `padding-block: 112px` on section).
   - Desktop (`>= 1001px`): 3-column hover overlay (`1fr auto 1fr`) displaying dual flanking tattoo preview cards (`width: min(11em, 100% - 20px)`) around a dark-green polygon-masked display title.
7. **§7 Your Stories, Our Tradition — Tarot Teaser (`.teaser-tarot_wrap`):**
   - `1440 × 1530px` stage with a fitted 3-row grid (`.teaser-tarot_pin.is-fit`: top headline, `hand` of 5 tarot cards at `316:205` aspect ratio in a shallow arc on `>= 992px` or `2-1-2` staggered formation on `< 992px`, bottom headline).
8. **§8 Art of Love — Testimonials (`.love_wrap`):**
   - Desktop (`>= 992px`): `1440 × 2304px` relative canvas with centered sticky/scrubbed display title (`[data-love-text]`) and 6 absolute-positioned `figure.testimonial_card` items (`width: min(25vw, (100svh - 7rem) * 336/393)` = `371 × 343px`) at `(left: 5%, top: 3%)`, `(right: 5%, top: 16%)`, `(left: 23%, top: 32%)`, `(right: 21%, top: 47%)`, `(left: 7%, top: 62%)`, `(right: 9%, top: 76%)`.
   - Tablet (`768–991px`): 2 staggered columns (`width: min(40vw, 21rem)`).
   - Mobile (`<= 767px`): Single-column vertical stack with the section heading injected between cards 3 and 4.
9. **§9 Selected Work (`.work_wrap`):**
   - Desktop (`> 991px`): `1360 × 585px` horizontal flexbox row (`.work_list`) where the active `.work_item` expands to `flex-grow: 2.667` (`382px`+ wide depending on item count) while inactive items sit at `flex-grow: 1` in grayscale.
   - Tablet/Mobile (`<= 991px`): Full-bleed horizontal `scroll-snap-type: x mandatory` carousel (`flex: 0 0 min(18.25rem, 84%)`, `aspect-ratio: 292 / 400`).
10. **§10 Frequently Asked Questions (`.accordion_list`):**
    - Centered single column (`800px` wide at `1440px`), stacked `.accordion_component` cards (`border-radius: 8px`, `#d7ddd9` sage surface, `padding: 12px 32px`).
11. **§11 Book the Experience CTA Banner (`.cta_wrap`) & Footer (`footer.footer_main`):**
    - `.cta_wrap`: `1360 × 160px` rounded forest-green banner (`padding: 12px`, inner border `1px` with `4px` radius) housing near & far radial-masked tattoo flash layers.
    - `footer.footer_main`: `1440 × 826px` (`min-height: calc(100svh - var(--nav--height))`), `padding: 45px`, forest green `#355342` surface with uncover parallax (`yPercent: -25 -> 0`), multi-column links/hours/address top, massive 6-letter split `SONDER` wordmark + `Tattoo London` sublogo center, and legal bar bottom.

---

## 4. Internal Page Template Layouts

- **`/tattoo-artists`:** Editorial intro header + 2×2 / responsive grid of `.artist_frames` (portrait cards with SVG brush-stroke borders in each artist's CMS color) + `.u-theme-brand` callout + Footer.
- **`/tattoo-artists/{slug}`:** `.artist_stack` where the hero (`100svh` portrait + giant auto-fitted `h1` name + Roman numeral corner badge) is dynamically clipped (`clip-path: inset(0 0 {cut}px 0)`) by the rising `.u-theme-dark.u-clippath-inset` biography section, followed by SplitText quote, `[data-layered-slider-init]` portfolio carousel, `[data-artist-mini]` 2D draggable mini-wall, `[data-artist-reviews]` fanned review cards, and `[data-artist-next]` cyclic next-artist banner.
- **`/tattoo-styles`:** Full-viewport infinite-looping Lenis typographic list (`.typo-scroll[data-typo-scroll-infinite="true"]`) on desktop; finite mid-band highlighted list on mobile.
- **`/tattoo-styles/{slug}`:** `100svh` `.style_hero[data-style-orbit]` with centered auto-fitted `h1` (first word faded at `50%` opacity when multi-word) surrounded by an elliptical 3D ring of `.style_orbit_tile` artworks, clipped on scroll by the dark About panel, followed by `.work_wrap` showcase, `[data-artist-mini]` draggable wall, `.artist_frames` of matching studio artists, `.love_wrap` testimonials, `.cta_wrap`, and `.style_next`.
- **`/tattoo-gallery`:** Fixed `100vw × 100svh` non-scrolling 2D interactive canvas (`[data-gx]`) with multi-speed masonry columns (or centered equal-height rows when filtered to small sets), sentence filter bar at bottom (`Showing {78} tattoos in [every style] by [every artist]`), and a 12-column `DET = 'pair'` detail modal (image left up to 7 cols + 1 empty gutter col + metadata panel 4 cols at `>=1280px` / 5 cols `<1280px`).
- **`/find-the-shop`:** 2-column split (`shop_wrap`): Left column with SplitText `h1`, live London studio status badge, copyable address (`43 Fulham High Street, London, SW6 3JJ`), hours, and 3 transit route pills (`Putney Bridge 4 min`, `Parsons Green 14 min`, `Fulham High St stop 1 min`); Right column with rounded `12px` visual frame toggling between the interactive SVG street map (`sonder-shop-map.svg`) and studio shopfront photograph.
- **`/tattoo-booking-form`:** Editorial header + single-column/2-column structured `.form_element` (underline text inputs, radio pill groups for Artist, Style, and Body Part, 1000-char textarea with live counter, 3 image/PDF upload slots, Turnstile widget, primary submit CTA) + FAQ accordion + Marquee + Footer.
- **`/privacy-policy` & `/terms-and-conditions`:** 2-column editorial legal layout (`section.pp_wrap`) with sticky table-of-contents / metadata `<header class="pp_aside">` on the left and `.w-richtext` prose on the right.
