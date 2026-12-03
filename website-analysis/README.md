# Sonder Tattoo London — Website Reverse-Engineering Package

**Target Website:** [https://www.sondertattoolondon.com/](https://www.sondertattoolondon.com/)  
**Studio:** Sonder Tattoo London (`43 Fulham High Street, Fulham, London, SW6 3JJ`)  
**Extraction Scope:** Documentation, Design Tokens, DOM/Component Blueprints, Original Assets, Motion/Interaction Specs & Multi-Viewport Reference Screenshots (**Extraction Only — No Clone Implementation**)

---

## 1. Package Overview

This repository contains a complete, multi-source verified technical reverse-engineering package for **`sondertattoolondon.com`**, engineered so another AI coding agent or frontend engineering team can recreate the website with maximum visual, typographic, responsive, interactive, and motion fidelity.

### Key Architectural Takeaways for Implementing Agents
1. **Platform & Styling System:** Built on **Webflow** using the **Lumos v2** CSS custom-property framework (`--_swatch---*`, `--_theme---*`, `--_typography---*`, `--_spacing---*`, `--_trigger---*`, `--_state---*`) with fluid linear `clamp()` scaling from `320px` (`20rem`) to `1440px` (`90rem`) and **CSS `@container` queries** (`55em`, `53em`, `42em`, `27em`).
2. **Color & Surface Signature:** Blush paper (`#f7e4e8`) primary canvas, Forest green (`#355342`) dark inset panels (`clip-path: inset(18px round 16px)`), Deep forest ink (`#203228`) body copy, Dusty plum/rose (`#824953` / `#d87a8b`) editorial headings & accents, plus 4 artist-specific CMS pigments (`#355342`, `#b85568`, `#7a5230`, `#3b4a6b`) and an engraved copper-plate SVG filter (`#sonder-plate`).
3. **Typography:** Self-hosted **Meno Banner** (`Menobanner` 400, 400i, 700, 700i) for tight-tracked editorial headings paired with **PP Neue Montreal** (`Ppneuemontreal` 400, 600) for body copy, uppercase micro-labels, pills, and navigation, with CSS `::before`/`::after` optical cap/baseline leading trim.
4. **Motion & Interaction Stack:** **GSAP 3.15.0** (`ScrollTrigger`, `SplitText`, `CustomEase`, `Observer`, `DrawSVGPlugin`) + **Lenis 1.3.23** smooth scroll + **16 modular Slater.app scripts** + **3 house easing curves** (`ink`: `cubic-bezier(0.22, 0.85, 0.3, 1)`, `sonder`: `cubic-bezier(0.625, 0.05, 0, 1)`, `exit`: `cubic-bezier(0.5, 0, 0.75, 0)`). Zero WebGL or `<video>` dependencies.

---

## 2. Directory Structure

```text
website-analysis/
├── README.md                              # Package overview & agent implementation guide
│
├── documentation/
│   ├── SITEMAP.md                         # All 21 public routes, 404, /search, nav graph & broken link note
│   ├── DESIGN-SYSTEM.md                   # Exact hex/sRGB swatches, 3 themes, WOFF2 fonts, fluid clamp tables
│   ├── LAYOUT.md                          # 12-col grid, container queries, z-index stack, page-by-page layouts
│   ├── COMPONENTS.md                      # 24 reusable UI components, DOM anatomy, variants & ARIA contracts
│   ├── ANIMATIONS.md                      # All 24 motion systems (loader, trail, wheel, tarot, 2D canvas, map)
│   ├── INTERACTIONS.md                    # 22 tested user interactions, state flips & pixel-diff verification
│   ├── RESPONSIVE.md                      # 5-viewport measured matrix (1440, 1280, 768, 390, 375) & breakpoints
│   └── TECHNOLOGY-STACK.md                # Confirmed CMS, bundler, libraries, CDN, consent & security headers
│
├── extracted-data/
│   ├── design-tokens.json                 # Machine-readable swatches, themes, fluid scales, cursors & eases
│   ├── dom-structure.json                 # Rendered landmark & component trees across all 22 inspected routes
│   ├── computed-styles.json               # Live Chromium getComputedStyle() & 5-viewport responsive metrics
│   ├── assets-manifest.json               # 253 discovered assets (252 saved locally) with dimensions & usage
│   ├── animation-manifest.json            # Structured GSAP/Slater/CSS animation specs + CDP animation samples
│   └── routes.json                        # Complete route metadata, Webflow IDs, titles, descriptions & links
│
├── assets/
│   ├── images/                            # 200 original full-res AVIF, PNG, JPEG & WebP photographs/artworks
│   ├── fonts/                             # 7 font files (6 WOFF2 MenoBanner & PPNeueMontreal + webflow-icons.ttf)
│   ├── icons/                             # 39 SVG icons, wordmarks, custom cursors, map SVG, favicons & filter
│   ├── videos/                            # Empty (site uses 0 video files)
│   └── animations/                        # 7 extracted DrawSVG page-transition & brush-underline SVG assets
│
├── screenshots/
│   ├── desktop/                           # 63 screenshots (1440x900 all pages + 11 sections + 1280x800 pages)
│   ├── tablet/                            # 15 screenshots (768x1024 viewports & full-page layouts)
│   ├── mobile/                            # 24 screenshots (390x844 & 375x812 viewports & full-page layouts)
│   ├── interactions/                      # 21 screenshots (hover states, modals, filters, mobile nav, form)
│   └── animations/                        # 16 screenshots (4-stage preloader, trail, values, tarot, wipe, orbit)
│
└── reports/
    ├── extraction-report.md               # Quality control metrics, confidence levels & cross-check findings
    ├── missing-information.md             # Webflow 403 placeholder note, non-submitted form & GTM boundaries
    └── tool-usage-report.md               # Environment audit, 8 executed tools & documented fallbacks
```

---

## 3. Recommended Implementation Sequence for a Coding Agent

1. **Bootstrap Tokens & Fonts First:** Load the 6 `.woff2` files from `assets/fonts/` and import the `:root`, `.u-theme-dark`, and `.u-theme-brand` CSS custom properties from `extracted-data/design-tokens.json` and `documentation/DESIGN-SYSTEM.md`.
2. **Implement Global Shell & Custom Cursors:** Build `header.nav_desktop_wrap` (`>=880px`), `nav.nav_mobile_wrap` (`<880px`), `.cta_sticky`, `footer.footer_main`, `#sonder-plate` SVG `<defs>`, custom stencil cursors (`assets/icons/*cursor-stencil-*.svg`), and `sonder-pt` DrawSVG page transition.
3. **Build Core Reusable Components:** Follow `documentation/COMPONENTS.md` for `Button Main`, `Pill Artist`, `Tarot Card` (`.artist_tile`), `Work Flex-Accordion`, `Testimonial Card`, and `Single-Open FAQ Accordion`.
4. **Assemble Page Templates & CMS Data:** Use `extracted-data/routes.json` and `dom-structure.json` to wire all `21` routes (`4` artists, `7` styles, `78`-piece 2D `/tattoo-gallery`, interactive `sonder-shop-map.svg` on `/find-the-shop`, and `/tattoo-booking-form`), fixing the live site's relative `href="tattoo-styles"` bug to `/tattoo-styles`.
5. **Layer GSAP + Lenis Choreography:** Implement the `24` motion systems documented in `documentation/ANIMATIONS.md` using `ink`, `sonder`, and `exit` custom eases, and validate visually against `screenshots/` across all `5` viewports (`1440×900`, `1280×800`, `768×1024`, `390×844`, `375×812`).
