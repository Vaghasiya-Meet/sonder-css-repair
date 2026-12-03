# Technology Stack & Third-Party Integrations Specification

**Target Website:** `https://www.sondertattoolondon.com/`  
**Methodology:** Cross-checked across HTTP response headers (`curl.exe`), HTML attributes/meta/JSON-LD (`lxml`), Rspack/ES module bundle inspection, and live Chromium `window` globals (`Playwright` + `CDP`).

Every finding is strictly classified as **Confirmed**, **Highly likely**, **Inferred**, or **Unknown**.

---

## 1. Technology Inventory Table

| Category | Technology / Tool | Version / Identifier | Classification | Evidence / Verification Source |
|---|---|---|---|---|
| **CMS & Hosting Platform** | **Webflow** | Site ID `6a3519f9f14ed845358259f8` | **Confirmed** | `<html data-wf-domain="www.sondertattoolondon.com" data-wf-site="6a3519f9f14ed845358259f8">`, HTTP header `x-wf-region: us-east-1`, `cdn.prod.website-files.com` |
| **CSS Design System** | **Lumos Framework** (Webflow) | v2 (`--_theme---*`, `--_swatch---*`, `.u-*`) | **Confirmed** | CSS custom property taxonomy (`--_typography---*`, `--_trigger---*`, `--_state---*`), `flattenDisplayContents` helper, `.u-layout-column` container queries |
| **JS Bundler (Webflow Core)** | **Rspack** | `1.3.9` | **Confirmed** | `r.ruid="bundler=rspack@1.3.9"` inside `sonder-new.f3a8343d.06b8e10c765db49d.js` + 9 async chunks (`sonder-new.achunk.*.js`) |
| **External Custom Code Host** | **Slater.app** | Project `20480` (`16` ES modules) | **Confirmed** | Dynamic module loader `https://assets.slater.app/slater/20480.js?v=1.0` (staging mirror `https://slater.app/20480.js`) importing modules `62152`–`64769` |
| **Animation Engine** | **GSAP (GreenSock)** | `3.15.0` | **Confirmed** | Loaded from `https://cdn.prod.website-files.com/gsap/3.15.0/gsap.min.js` |
| **GSAP Plugins** | `ScrollTrigger`, `SplitText`, `CustomEase`, `Observer`, `DrawSVGPlugin` | `3.15.0` | **Confirmed** | Explicit `<script src="https://cdn.prod.website-files.com/gsap/3.15.0/...">` tags + `gsap.registerPlugin(...)` |
| **Smooth Scroll** | **Lenis** (`@studio-freight/lenis`) | `1.3.23` | **Confirmed** | `<script defer src="https://unpkg.com/lenis@1.3.23/dist/lenis.min.js">` + `SmoothScroll` class (`Slater 62153`) |
| **DOM Utility Library** | **jQuery** | `3.5.1` | **Confirmed** | `https://d3e54v103j8qbb.cloudfront.net/js/jquery-3.5.1.min.dc5e7f18c8.js` (Webflow standard runtime dependency) |
| **CDN & Edge Proxy** | **Cloudflare** + **Fastly** + **AWS CloudFront / Lambda** | HTTP/3 (`h3=":443"`), `us-east-1` | **Confirmed** | Headers: `Server: cloudflare`, `CF-Ray`, `CF-Cache-Status: HIT`, `x-lambda-id`, `surrogate-key` (Fastly), fonts on `webflow-files-prod.global.ssl.fastly.net`, jQuery on `cloudfront.net` |
| **Cookie Consent / CMP** | **ConsentPro** (Finsweet Consent Pro) | `v2` | **Confirmed** | `https://api.consentpro.com/v2/cdn/runtime.js`, Shadow DOM `[fs-consent-element="root"]` rendering `/cookie-banner` |
| **Analytics & Tagging** | **Google Tag Manager** + **Consent Mode v2** | `GTM-KK2F5VDT` | **Confirmed** | Inline `gtag('consent', 'default', { ad_storage: 'denied', ... })` + lazy GTM loader after first user interaction or `5000ms` post-load |
| **Bot / Form Protection** | **Cloudflare Turnstile** | Sitekey `0x4AAAAAAAQTptj2So4dx43e` | **Confirmed** | `data-turnstile-sitekey="0x4AAAAAAAQTptj2So4dx43e"` on Webflow forms |
| **Structured Data / SEO** | **Schema.org JSON-LD** | `@type: "TattooParlor"` (`@graph`) | **Confirmed** | `9,092`-byte inline `<script type="application/ld+json">` defining studio address, hours, geo coordinates, artists, and services |
| **Custom Typefaces** | **Meno Banner** + **PP Neue Montreal** + **IcoMoon (`webflow-icons`)** | Self-hosted WOFF2 + Base64 TTF | **Confirmed** | `@font-face` rules in `sonder-new.shared.b14a298e0.min.css`; no Google Fonts or Adobe Typekit requests |
| **Image Encoding** | **AVIF** (primary) + **SVG** + **PNG** + **JPEG/WebP** | Responsive `srcset` (`500w`, `800w`, `1080w`, `1600w`, full) | **Confirmed** | `180` `.avif` assets on `cdn.prod.website-files.com` |
| **Canvas / WebGL / Lottie** | **None (DOM + CSS + SVG only)** | N/A | **Confirmed** | Zero `<canvas>` rendering loops (only offscreen 2D `measureText` in Artist fan spread), zero Three.js/PixiJS/WebGL shaders, zero Lottie `.json` files |
| **Downstream GTM Tags** | GA4 / Meta Pixel / Ads tags inside `GTM-KK2F5VDT` | Container-managed | **Unknown** | GTM container internals are gated behind `analytics_storage: 'denied'` default consent and third-party GTM configuration |

---

## 2. Custom JavaScript Module Architecture

The frontend uses a clean two-tier custom JavaScript architecture on top of Webflow's native runtime:

### Tier 1: Global & Per-Page Inline `<script>` Embeds (`36` unique blocks)
Placed directly in `<head>` or inside Webflow `.w-embed.w-script` slots immediately following their target component so critical layout math (`data-fit-width`, `--artist-c`, `sizes` overrides, `gx-pre` gate) executes **synchronously before first paint or lazy-image selection**:
- `window.Sonder` namespace (`Sonder.hours`, `Sonder.studioStatus()`, `Sonder.refresh()`, `CustomEase` registration for `ink`, `sonder`, `exit`).
- `sonder-pt` cross-page `sessionStorage` + `DrawSVGPlugin` S-curve transition controller.
- Dynamic Navbar Contrast Observer (`window.__navThemeCheck`).
- Contextual Sticky CTA Character-Roll Controller (`.cta_sticky`).
- Artist Tarot Spread (`§5`), Styles Hover Band, Art of Love Zigzag (`[data-love-wrap]`), Selected Work Flex-Accordion (`.work_wrap`), FAQ Accordion (`.accordion_list`), Flash Spotlight CTA (`.cta_wrap`).
- `/tattoo-gallery` 2D Canvas Engine (`window.__gx`), `/find-the-shop` Vector Map Camera & Routes (`[data-shop]`), `/tattoo-booking-form` Custom Validator, Artist/Style Detail Stack & Draggable Mini-Wall (`[data-artist-mini]`).

### Tier 2: Slater.app Dynamic ES Module Router (`20480.js`)
Loaded on `DOMContentLoaded` from `https://assets.slater.app/slater/20480.js?v=1.0`, conditionally `import()`ing 16 specialized animation modules by URL path:

| Module ID | Module Name | Route Scope | Responsibility |
|---|---|---|---|
| `62153` | `lenis.js` | **Global** | `SmoothScroll` wrapper, mobile native-touch bypass, infinite scroll hook |
| `62632` | `draw-svg-line.js` | **Global** | 6 cycling random DrawSVG brush underlines on `[data-draw-line]` hover |
| `62634` | `footer.js` | **Global** | Uncover parallax (`yPercent: -25 -> 0`) on `[data-footer-parallax]` |
| `62577` | `mobile-navigation.js` | **Global** | Expanding bottom pill menu timeline (`[data-bottom-nav-init]`) |
| `62411` | `loading-animation.js` | `/` | Dropping tarot deck preloader & hero scale settle |
| `62157` | `sliding-mouse-trail.js` | `/` | "Ink Bloom" 18-piece hero mouse trail & opening stroke |
| `64769` | `reveal.js` | `/` | Timed & per-item scrubbed `[data-reveal="group"]` entrances |
| `62636` | `global-parallax.js` | `/` | Attribute-driven `[data-parallax="trigger"]` `yPercent`/`xPercent` scrub |
| `62152` | `values-scroll.js` | `/` | Cylindrical 3D word wheel (desktop scroll / `<992px` 1.8s CSS ring) |
| `62155` | `Stacking Cards Parallax.js` | `/` | Artist stacking card cover dim/shrink & staggered reveal |
| `62191` | `home-teaser-tarot.js` | `/` | 5-card tarot throw, deal, 3D turn & interactive tap-flip |
| `62156` | `highlight-text.js` | `/`, `/tattoo-artists/*`, `/tattoo-styles/*` | `SplitText` word/char opacity, ink-color & `7px` blur scrub |
| `62154` | `marquee.js` | `/`, `/tattoo-artists/*`, `/tattoo-booking-form` | Scroll-direction-inverting infinite marquee |
| `62350` | `full-text.js` | `/`, `/tattoo-styles/*` | `[data-fit-width]` iterative single-line display font fitter |
| `62359` | `infinite-scroll.js` | `/tattoo-styles` | DOM list cloning for Lenis `infinite: true` typographic loop |
| `62364` | `Orbit Tiles Infinite Loop.js` | `/tattoo-styles/*` | Orbiting depth-blurred tattoo tile ring |

---

## 3. Security, Privacy & Performance Headers

- **Strict-Transport-Security:** `max-age=31536000`
- **Content-Security-Policy:** `frame-ancestors 'self'`
- **X-Frame-Options:** `SAMEORIGIN`
- **X-Content-Type-Options:** `nosniff`
- **Consent Default:** All Google Consent Mode v2 storage buckets (`ad_storage`, `analytics_storage`, `functionality_storage`, `personalization_storage`) default to `'denied'` (`security_storage: 'granted'`) until explicit user interaction in ConsentPro.
