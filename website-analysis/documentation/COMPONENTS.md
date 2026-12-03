# Reusable UI Components & DOM Patterns Specification

**Target Website:** `https://www.sondertattoolondon.com/`  
**Confidence Level:** **Confirmed (100%)** — Extracted from live rendered DOM (`dom-structure.json`), `computed-styles.json`, and Webflow Lumos component embeds.

> **Important Scope Note:** The component groupings below describe **observed rendered DOM structures, Webflow Lumos `data-wf--*` variant attributes, and reusable CSS/JS visual patterns**. They do not claim access to internal private Webflow Designer symbol definitions beyond attributes serialized into public HTML/CSS.

---

## 1. Component Catalog Overview (20 Identified Components)

| # | Component Name | Primary Root Selector | Variants / States | Pages Used |
|---|---|---|---|---|
| 1 | Desktop Navigation Bar | `header.nav_desktop_wrap` | Default (light), `.is-dark`, `.is-footer` | All pages |
| 2 | Mobile Expanding Bottom Pill | `nav.nav_mobile_wrap[data-bottom-nav-init]` | `data-bottom-nav-open="false\|true"`, `.is-dark` | All pages (`<880px`) |
| 3 | DrawSVG Nav/Text Link | `[data-draw-line]` | Hover cycles 6 SVG brush underlines | All pages |
| 4 | Primary Action Button (`Button Main`) | `.button_main_wrap` | Base (solid), `variant="ghost"`, morphing `.cta_morph_text` | Global |
| 5 | Secondary Action Controls (`Small`, `Link`, `Pill`) | `.button_small_wrap`, `.button_link_wrap`, `.button_pill_wrap` | Internal `→` vs External `↗`, `aria-pressed`, `.is-copied` | Global |
| 6 | Sticky Contextual CTA Pill | `.cta_sticky` | `data-cta-zone="default\|artist"`, character-roll stack | `/`, Artists, Styles |
| 7 | Artist Avatar Pill (`Pill Artist`) | `.pill_artist_wrap` | `variant="base"`, `variant="head"`, `variant="overlay"` | `/`, Styles, Gallery |
| 8 | Info / Style Tag (`Tag`) | `.info_tag_wrap` | Tint default, `variant="overlay"` (glass on photo) | `/`, Styles, Gallery |
| 9 | Dropping-Cards Preloader | `[data-loading-container]` | Stacked tarot deck → outward peel → `display: none` | `/` |
| 10 | Hero Ink-Bloom Trail Canvas | `[data-trail="wrapper"]` | 18 `.trail-item` flash pieces, circle bloom + blur soak | `/` |
| 11 | Cylindrical Values Picker | `[data-section="values"]` | Desktop scroll wheel vs `<992px` `[data-vm]` auto-wheel | `/` |
| 12 | Stacking Artist Feature Card | `.stacking-cards__item[data-stacking-cards-item]` | Forest green & `#b85568` rose contrast mode | `/` |
| 13 | Tarot Artist Spread Card | `.artist_tile` (`.tarot_card`) | Rest (duotone `#sonder-plate` + line screen) vs `.is-inked` | `/`, `/tattoo-artists` |
| 14 | Styles Typographic Preview Row | `.styles_item` | Fixed list (`.styles_wrap`) vs Infinite loop (`.typo-scroll`) | `/`, `/tattoo-styles` |
| 15 | Interactive 3D Tarot Reading | `.teaser-tarot_wrap[data-tarot-teaser]` | Offscreen → Pile → Dealt → Turned (`rotationY: 180deg`) | `/` |
| 16 | Editorial Testimonial Card | `figure.testimonial_card[data-love-card]` | Zigzag desktop scatter, `Nº 01` counter, 5-star SVG | `/`, Styles, Artists |
| 17 | Flex-Accordion Work Showcase | `.work_wrap` > `.work_list` > `.work_item` | `.is-active` (`flex-grow: 2.667`) vs grayscale veiled | `/`, `/tattoo-styles/*` |
| 18 | Single-Open FAQ Accordion | `.accordion_component` | Collapsed vs `.is-active` (`aria-expanded="true"`) | `/`, `/tattoo-booking-form` |
| 19 | Flash-Layer Spotlight CTA Banner | `.cta_wrap` > `.cta_inner` | `.is-near` & `.is-far` radial-masked flash layers | `/`, `/tattoo-styles/*` |
| 20 | 2D Draggable Gallery & Mini-Wall | `[data-gx]` / `[data-artist-mini]` | 2D field, filtered wall, 12-col detail modal | `/tattoo-gallery`, Artists, Styles |
| 21 | Interactive SVG Transit Map | `section.shop_wrap[data-shop]` | `data-view="map\|photo"`, 3 animated walking routes | `/find-the-shop` |
| 22 | Bespoke Booking Form | `form.form_element` | Underline inputs, radio pills, 3 file uploads, error summary | `/tattoo-booking-form` |
| 23 | Shadow-DOM Consent Banner & Modal | `[fs-consent-element="root"]` | Pill banner (`299.8 × 52px`) + scrollable preferences modal | Global (via `/cookie-banner`) |
| 24 | Uncover Parallax Footer | `footer.footer_main` | Live London clock/status, 6-slice wordmark reveal | Global (except `/tattoo-gallery`) |

---

## 2. Detailed Component Specifications

### 2.1 Desktop Navigation (`header.nav_desktop_wrap`)
- **Dimensions (`1440×900`):** `1440 × 73px` (`--nav--height: 4.5rem`), inner container `.nav_desktop_contain` has `padding: 0 32px`.
- **DOM Structure:**
  ```html
  <header class="nav_desktop_wrap">
    <div class="nav_desktop_contain"> <!-- Toggles .is-dark and .is-footer -->
      <a href="/" class="nav_desktop_logo"> <!-- Inline SVG wordmark --> </a>
      <nav class="nav_links_component">
        <a href="/tattoo-artists" class="nav_links_item" data-draw-line>
          <span class="nav_links_text">Artists</span>
          <span data-draw-line-box></span>
        </a>
        <!-- Styles, Gallery, Find the Shop, Contact -->
      </nav>
    </div>
  </header>
  ```
- **Typography:** `Ppneuemontreal`, `600`, `12px`, `line-height: 1`, `uppercase`.
- **Dynamic Contrast Logic:** `window.__navThemeCheck` inspects `document.elementsFromPoint` at the bar's vertical midline (`y ≈ 36.5px`), checking `[data-nav-theme="light|dark"]` first and WCAG luminance contrast against `#f7e4e8` vs `#203228` second.

### 2.2 Mobile Expanding Bottom Pill (`nav.nav_mobile_wrap`)
- **Visibility:** Hidden at `@container (min-width: 55em)` (`880px+`); active at `768×1024`, `390×844`, and `375×812`.
- **Dimensions (`390×844`):**
  - Closed: `--closed-width: min(90vw, 15em)` (`240px`), `--bar-height: 3rem` (`48px`).
  - Open (`data-bottom-nav-open="true"`): `--open-width: min(90vw, 25em)` (`351px`), `height: 503px`.
- **Toggle Button (`.bottom-nav__toggle`):** Uses `.u-theme-brand` (`#824953` surface, `#f7e4e8` bars); `.bottom-nav__toggle-bar.is--top` and `.is--btm` rotate to `±45deg` (`±0.175em` y-shift).
- **Accessibility:** MutationObserver sets `panel.inert = true` whenever closed so offscreen links are excluded from keyboard tab order.

### 2.3 Action Buttons & Lumos Trigger Engine (`.button_main_wrap`, `.button_small_wrap`, `.button_link_wrap`, `.button_pill_wrap`)
- **State Variables:** Lumos flips `--_trigger---on: 1 -> 0` and `--_trigger---off: 0 -> 1` on `:hover` / `:focus-visible`, and `--_state---true: 1 -> 0` / `--_state---false: 0 -> 1` on `.is-active`, `:checked`, `[aria-pressed="true"]`, or `[target="_blank"]`.
- **`Button Main` (`.button_main_wrap`):**
  - Height: `66px` (`--button-size--large` / custom padding), `border-radius: 8px` (`--radius--medium`).
  - Rising curved ink fill `.button_main_line` with `border-radius: 50% 50% 0 0 / calc(22% * var(--_trigger---on)) ...`.
  - Center-filling SVG circle dot `.button_main_icon:has(svg)::after` scaling from `0` to `1` (`inset: 18%`, `300ms + 400ms` with `220ms` delay on enter).
- **`Button Small` & `Button Link` Directional Arrows (`.button_icon_svg`):**
  - Dual arrow clones (`.is-a` and `.is-b`) translate `110%` horizontally (`→` when internal) or diagonally (`↗` when `target="_blank"` activates `data-state="external"`), creating a seamless pass-through arrow loop in `520ms cubic-bezier(0.22, 0.85, 0.3, 1)`.
- **`Button Pill` / Radio Choice (`.button_pill_wrap`):**
  - Rounded `100vw` pill with `1.5px` border (`64%` ink at rest → `100%` ink on hover → solid ink fill with `#f7e4e8` label and `#d87a8b` `.button_pill_dot` when `aria-pressed="true"` or `input.form_ui_input:checked`).

### 2.4 Tarot Artist Card (`.artist_tile` / `.tarot_card`)
- **Dimensions (`1440×900`):** `425 × 570px`, `border-radius: 1rem` (`16px`).
- **Layered Anatomy:**
  1. **Ink Flood SVG (`.tile_stroke`):** Injected `viewBox="0 0 512 543.875"` serpentine path in `var(--artist-c)` that animates `stroke-dasharray` (`0 -> 100`) and `stroke-width` (`0px -> 760px`).
  2. **Ornamental Frame (`.tarot_card_inner`):** Outer border + `::after` inset hairline (`inset: 0.25rem`, `1px solid rgba(53, 83, 66, 0.28)`), `::before` italic `Menobanner` Roman numeral (`I`, `II`, `III`, `IV`) top-left, and `"Tattoo Artist"` uppercase `Ppneuemontreal` label (`11px`, `0.09em` tracking) top-right.
  3. **Portrait Stack (`.tarot_card_img`):**
     - `::before`: Background flash ornament (`artist-tile-ornament-alex-440.avif` on odd, `artist-tile-ornament-nick-440.avif` on even) at `26%` opacity (inverts & scales `1.04x` when inked).
     - `.u-image`: Flipped horizontally (`scaleX(-1)`) with `filter: url(#sonder-plate)`.
     - `.u-image-wrapper::before`: `3px` repeating horizontal engraving scanline masked to the portrait alpha channel.
     - `.u-image-wrapper::after`: Full-color portrait revealed upward via `clip-path: inset(100% 0 0 0) -> inset(0 0 0 0)` on `.is-inked`.
  4. **Footer Strip (`.testimonial_title`):** Artist name (`clamp(1.5rem, 10.5cqi, 2.75rem)`, auto-shrunk via 2D Canvas `measureText` if wider than card minus `32px`) + style subtitle `.tarot_card_meta` that cross-fades upward into `"VIEW PORTFOLIO"` on `.is-inked`.

### 2.5 Selected Work Flex-Accordion Card (`.work_wrap` / `.work_item`)
- **Container (`1440×900`):** `1360 × 585px` flex row (`column-gap: 20px`).
- **Active vs Inactive Geometry:**
  - Active card (`i === active`, default `0`): `flex-grow: 2.6667` (`1 / 0.375`), full-color photo, bottom dark-green gradient scrim (`linear-gradient(0deg, ... 42%)`), visible work title + top glass pills (`Pill Artist` overlay + `Info Tag` overlay).
  - Inactive cards: `flex-grow: 1`, `filter: grayscale(1)`, `80%` `#203228` `.work_card_visual_veil`, top-left 3-digit padded index (`001`, `002`, ...) visible (`opacity: 1`), meta pills `pointer-events: none`.

### 2.6 Testimonial Card (`[data-love-wrap] figure.testimonial_card`)
- **Semantic Upgrade:** Runtime JS upgrades `.testimonial_card` `<div>` into `<figure aria-labelledby="love-name-N">` and `.u-rich-text` into `<blockquote>`, stripping literalCMS quotation marks.
- **Dimensions (`1440×900`):** `371 × 343px`.
- **Visual Details:**
  - Top-right CSS counter: `"Nº " counter(aol, decimal-leading-zero)` in italic `Menobanner` `14px`.
  - Oversized decorative opening quote: `\201C` in `Menobanner` `5rem` (`80px`), `#d87a8b` rose.
  - Watermark tattoo illustration (`.testimonial_img`) at `13%` opacity, rotated `-8deg` bottom-right.
  - Bottom bar: Reviewer name left + 5-star SVG (`sonder-rating-5-stars.svg`, `72 × 13px`) + `"Google"` badge right.

### 2.7 FAQ Accordion (`.accordion_component`)
- **Dimensions (`1440×900`):** `800px` wide container; closed header row `98px` tall (`padding: 12px 32px`, `border-radius: 8px`, background `#d7ddd9`).
- **Button Typography:** `Menobanner Bold`, `44px` (`h3` fluid scale), `line-height: 57.2px`, color `#203228`.
- **Behavior:** Single-open accordion (`previousIndex` auto-closes when another opens), `0.3s` height tween on `ink` ease, full ARIA wiring (`aria-expanded`, `aria-controls`, `aria-labelledby`).

### 2.8 Booking Form (`form.form_element` on `/tattoo-booking-form`)
- **Text Inputs (`input.form_field`, `textarea.form_field.is-textarea`):**
  - Transparent background, bottom border only (`1.5px solid rgba(53, 83, 66, 0.64)` → `#203228` on hover/focus/filled).
  - Uppercase `Ppneuemontreal Semibold` `12px` (`0.06em` tracking) label above with an animated `#d87a8b` `7.3px` circle dot (`::after`) that scales `0 -> 1` on `:focus-within`.
  - Keyboard-only rounded focus ring (`html[data-kbd] .form_field:focus-visible { outline: 2px solid #203228; outline-offset: 4px }`).
- **Radio Pill Fieldsets (`.form_fieldset_list`):**
  - **Artist:** `No Preference`, `Alex Day`, `Carl Giddings`, `Nick Reed`, `Sophie Rose Hunter`
  - **Tattoo Style:** `Black & Grey`, `Fine Line`, `Illustrative`, `Japanese`, `Neo Traditional`, `Ornamental`, `Traditional`, `Not Sure`
  - **Body Part:** `Arms`, `Legs`, `Torso`, `Neck & Head`, `Hands & Feet`, `Other`
- **Textarea & Uploads:**
  - `Other Details`: `maxLength = 1000` with live character counter `.form_count` (turns `.is-near` above `900` chars).
  - 3 Webflow file upload slots (`Image-1`, `Image-2`, `Image-3`, `accept="image/*,.pdf"`).
  - Custom client-side error summary banner (`.form_alert`) prepended to form with smooth-scrolling anchor links to invalid fields, plus Cloudflare Turnstile (`sitekey: 0x4AAAAAAAQTptj2So4dx43e`).

### 2.9 ConsentPro Shadow DOM Banner (`[fs-consent-element="root"]`)
- **Isolation:** Rendered inside an open Shadow Root populated from `/cookie-banner`.
- **Banner Pill (`.consent_banner`):** `300 × 52px` at `(left: 40px, top: 823px)` on `1440×900` — dynamically positioned on the exact horizontal centerline of the centered `"Book a Session"` `.cta_sticky` pill on desktop, or `8px` above `.cta_sticky` at `<= 991px`!
- **Controls:** Copy `"Mind a few cookies?"` + 3 inline buttons: `Preferences` (`.is-ghost`), `Reject` (`.is-outline`), `Accept` (`.is-solid`). Opening Preferences pauses Lenis smooth scroll (`lenis.stop()`) so the modal scrolls independently.
