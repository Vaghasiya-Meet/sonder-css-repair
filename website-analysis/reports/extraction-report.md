# Extraction & Quality Control Report

**Target Website:** `https://www.sondertattoolondon.com/`  
**Generated Output Root:** `website-analysis/`  
**Inspection Date:** `2026-12-02`

---

## 1. Executive Extraction Summary

| Metric | Count / Result | Verification Status |
|---|---|---|
| **Public Pages in `sitemap.xml`** | `21` | Confirmed (`robots.txt` + `sitemap.xml`) |
| **Total Unique Routes Inspected** | `22` (`21` public + custom `404` + `/search?query=japanese` state + `1` broken link probe) | Confirmed (HTTP + Playwright) |
| **Reusable Components Documented** | `24` | Confirmed (`COMPONENTS.md` + `dom-structure.json`) |
| **Assets Discovered** | `253` | Confirmed (`assets-manifest.json`) |
| **Assets Downloaded / Extracted Locally** | `252` (`99.6%` success rate; `1` Webflow dummy placeholder returned HTTP `403`) | Verified on disk (`images: 200`, `icons: 39`, `fonts: 7`, `animations: 7`, `videos: 0`) |
| **Animation Systems Documented** | `24` (`16` Slater modules + `8` inline JS/CSS systems + `18` CDP low-level captures) | Confirmed (`ANIMATIONS.md` + `animation-manifest.json`) |
| **Interactive Workflows Tested** | `22` (Zero form submissions or destructive actions) | Confirmed (`INTERACTIONS.md` + pixel-diff verified) |
| **Responsive Viewports Inspected** | `5` (`1440×900`, `1280×800`, `768×1024`, `390×844`, `375×812`) | Confirmed (`RESPONSIVE.md` + `computed-styles.json`) |
| **Screenshots Captured & Verified** | `139` (`desktop: 63`, `tablet: 15`, `mobile: 24`, `interactions: 21`, `animations: 16`) | `100%` non-blank verified via `Pillow` + `NumPy` |
| **Runtime JavaScript Console Errors** | `0` across all `22` routes | Confirmed via Playwright `pageerror` listener |

---

## 2. Category-by-Category Confidence Ratings

| Extraction Category | Confidence Level | Cross-Check Sources Used |
|---|---|---|
| **Sitemap & Route Hierarchy** | **High — Confirmed (100%)** | `robots.txt` + `sitemap.xml` + `lxml` recursive `<a href>` crawler + Playwright live navigation |
| **Colors & Theme Tokens** | **High — Confirmed (100%)** | `sonder-new.shared.b14a298e0.min.css` `:root` AST + inline `<style>` embeds + Playwright `getComputedStyle()` sRGB probes |
| **Typography & Font Files** | **High — Confirmed (100%)** | `@font-face` WOFF2 downloads (`6` files) + Base64 `webflow-icons.ttf` (`fonttools` binary inspection) + live `getComputedStyle()` across `5` viewports |
| **Spacing, Grid & Layout** | **High — Confirmed (100%)** | CSS `clamp()` & `@container` formulas + Playwright bounding-box & computed padding/margin/grid measurements |
| **DOM & Component Structure** | **High — Confirmed (99%)** | Static HTML (`lxml`) vs. JS-mutated live DOM + Shadow DOM (`[fs-consent-element="root"]`) inspection |
| **Assets (Images, SVGs, Icons, Fonts)** | **High — Confirmed (99.6%)** | HTML attributes + CSS `url()` + inline `<svg>` + Playwright network interceptor + binary dimension parser (`Pillow` & ISOBMFF `ispe`) |
| **Animations & Motion Physics** | **High — Confirmed (100%)** | Unminified Slater.app `.dev.js` modules + production `.prod.js` bundles + inline scripts + live `ScrollTrigger` & CDP `Animation` events |
| **Interactive States** | **High — Confirmed (100%)** | Live Playwright click/hover/drag/keyboard automation + `NumPy` before/after pixel-diff verification (`8.4%`–`90.2%` pixel delta) |
| **Responsive Breakpoints** | **High — Confirmed (100%)** | `@media` + `@container` + JS `matchMedia` rules cross-checked against `5` fixed viewports |
| **Frontend Technology Stack** | **High — Confirmed (98%)** | `curl.exe` HTTP headers + HTML `data-wf-*` + Rspack chunk metadata + `window` globals (only downstream GTM tag triggers inside `GTM-KK2F5VDT` remain opaque under denied consent) |

---

## 3. Multi-Source Cross-Check Highlights

1. **Dynamic Asset Cross-Check Caught Hidden Fetch Asset:** Static HTML/CSS scanning discovered `245` assets (`244` saved). Cross-checking against Playwright's runtime `networkResources` and `[data-src]` DOM attributes uncovered `6ae63e70d2740562ba54529c_sonder-shop-map.svg` (`30,227` bytes, dynamically `fetch()`ed on `/find-the-shop`) plus `7` inline/JS SVG animation assets, raising saved assets to **`252`**.
2. **Container Query vs. Media Query Navigation Discovery:** CSS `@media` inspection alone suggested `991px` as the tablet breakpoint, whereas cross-checking with `@container (min-width: 55em)` (`880px`) and Playwright rendering at `768×1024` confirmed that `768px` portrait tablets hide the top desktop bar and activate the mobile expanding bottom pill!
3. **Broken CMS Link Discovery:** Recursive crawling across all `7` `/tattoo-styles/{slug}` pages uncovered a relative `href="tattoo-styles"` missing its leading `/`, resolving to `/tattoo-styles/tattoo-styles` (HTTP `404`).
