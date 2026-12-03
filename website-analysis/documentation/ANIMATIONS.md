# Animations, Motion Choreography & Scroll Systems Specification

**Target Website:** `https://www.sondertattoolondon.com/`  
**Animation Stack:** **GSAP 3.15.0** (`ScrollTrigger`, `SplitText`, `CustomEase`, `Observer`, `DrawSVGPlugin`) + **Lenis 1.3.23** + **Slater.app ES Module Loader (`20480.js` -> 16 modules)** + **CSS `@property` & `color-mix` State Transitions**  
**Confidence Level:** **Confirmed (100%)** — Extracted verbatim from unminified Slater modules, inline `<script>`/`<style>` blocks, live `ScrollTrigger.getAll()` inspection, CDP `Animation` domain events, and multi-frame screenshots.

---

## 1. Motion Architecture & Global Rules

### 1.1 Registered House Custom Eases (`CustomEase`)
Registered in `<head>` across all pages (`window.Sonder`):
- **`ink`:** `M0,0 C0.22,0.85 0.3,1 1,1` (`cubic-bezier(0.22, 0.85, 0.3, 1)`) — UI, hover states, accordions, morphs, cursor followers.
- **`sonder`** (legacy attribute alias: `osmo`): `M0,0 C0.625,0.05 0,1 1,1` (`cubic-bezier(0.625, 0.05, 0, 1)`) — Signature editorial entrances, reveals, card deals, FLIP transitions.
- **`exit`:** `M0,0 C0.5,0 0.75,0 1,1` (`cubic-bezier(0.5, 0, 0.75, 0)`) — Accelerating dismissals, falling cards, retiring trail items.
- **Additional GSAP Eases:** `expo.out` (`cubic-bezier(0.16, 1, 0.3, 1)` on Values wheel), `elastic.out(1, 0.7)` (Styles preview cards), `power2.inOut` (Page Transition DrawSVG).

### 1.2 Accessibility (`prefers-reduced-motion: reduce`)
Every single animation system honors `prefers-reduced-motion: reduce`:
- Global CSS clamps `animation-duration` and `transition-duration` to `1ms !important`.
- `ReducedLenis` overrides Lenis with `{ lerp: 1, duration: 0, smoothWheel: false }`.
- Mouse trails, parallax (`62636`), scroll reveals (`64769`), marquees (`62154`), orbit loops (`62364`), and page-transition wipes are cleanly bypassed or rendered in their final static layout.

---

## 2. Complete Catalog of All 22 Animation Systems

### System 1: Dropping-Cards Preloader (`Slater 62411`)
- **Pages:** `/`
- **Trigger:** Immediate on homepage module execution.
- **Selectors:** `[data-loading-container]`, `[data-loading-cards-list]`, `[data-loading-card]`, `[data-loading-background]`, `[data-loading-logo]`, `[data-loading-header]`.
- **Choreography:**
  1. `t = 0.5s`: `cardsList` fades `opacity: 0 -> 1` (`0.3s`, `linear`) while `cards` scale from `0.5` into a perspective stack (`scale: 1 - reverseIndex * 0.1`, `yPercent: reverseIndex * -7.5`, `stagger: -0.05s`, `duration: 1.5s`, `ease: "sonder"`).
  2. `t = 2.0s` (`fallStart`): Cards peel from front to back across `totalFallStagger = 0.75s`. Remaining cards advance forward (`1.0s`, `sonder`) while each peeling card drops outward along `x: bias * exitRight * 0.85`, `y: exitDown * 1.15`, `rotate: bias * 30deg ± 8deg` (`duration: 0.8s`, `ease: "exit"`).
  3. `-=0.6s` overlap: Loader `[data-loading-background]` wipes down (`yPercent: 100`, `1.5s`, `sonder`), `[data-loading-logo]` drops out (`yPercent: 100, opacity: 0`, `0.8s`, `exit`), and hero `[data-loading-header]` settles from `{ yPercent: -25, scale: 1.1 }` to `{ yPercent: 0, scale: 1 }` (`1.5s`, `sonder`).
  4. Completion: `gsap.set(container, { autoAlpha: 0, display: "none" })`.
- **Captured Frames:** `screenshots/animations/load-01-loader-cards.png` → `load-04-settled.png`.

### System 2: Hero "Ink Bloom" Opening Stroke & Cursor Trail (`Slater 62157`)
- **Pages:** `/`
- **Trigger:**
  - **Opening Stroke:** Polls `[data-loading-header]` transform matrix and fires when scale settles below `1.03` (`introOverlap: 0.7`), sweeping an arched trajectory across the hero (`duration: 2.2s` desktop arch / `1.9s` mobile 2.5-wave vertical serpentine, `ease: "sonder"`).
  - **Cursor Trail (Desktop `>= 992px` only):** `pointermove` inside `[data-trail="wrapper"]` spawns a flash piece every `150px` of travel (dynamically tightened down to `93px` at high cursor velocity).
- **Spawn & Retire Physics:**
  - Pool of `18` `[data-trail="item"]` artworks dealt in Fisher-Yates shuffled order (mobile uses subset `[4, 5, 10, 12, 13, 14]`).
  - **Enter:** `scale: base * 0.94 -> base` (`0.62s`, `sonder`), radial reveal `clip-path: circle(0% at 50% 50%) -> circle(82% at 50% 50%)` (`0.66s`, `sonder`), wake drift `46px` opposite travel vector (`1.9s`, `ink`), alternating rotation `±7deg`. Max `5` live items with recency opacity ramp (`0.94` newest down by `0.52` oldest).
  - **Retire (after `640ms` cursor idle or `900ms` intro hold):** Expands `scale * 1.06`, drifts `-18px`, fades `opacity -> 0`, and blurs `blur(0px -> 2.4px)` ("ink soaking into paper") over `0.9s` (`ease: "exit"`).
- **Captured Frame:** `screenshots/animations/anim-hero-ink-bloom-trail.png`.

### System 3: Lenis Smooth Scroll (`Slater 62153` + Inline Wrapper)
- **Pages:** All pages
- **Configuration:** `lerp: 0.1`, `wheelMultiplier: 0.8`, driven by `gsap.ticker.add(t => lenis.raf(t * 1000))` with `gsap.ticker.lagSmoothing(0)`.
- **Touch Optimization (`<= 991px`):** Passes a detached `<div>` as `eventsTarget` on phones (`<= 767px`) and coarse-pointer tablets (`768–991px`) so iOS Safari 120Hz native touch momentum is never blocked by non-passive touch listeners.
- **Infinite Mode:** Automatically sets `infinite: true` on desktop `/tattoo-styles` when `[data-typo-scroll-infinite="true"]` is present.

### System 4: SplitText Highlight & Blur Release Scrub (`Slater 62156`)
- **Pages:** `/` (§2 Ethos), `/tattoo-artists/*` (Artist Quote), `/tattoo-styles/*` (Style Quote)
- **Trigger:** `ScrollTrigger` (`start: "top 90%"`, `end: "center 40%"`, `scrub: 0.8`).
- **Initial → Final State:** `SplitText` (`type: "words, chars"`, `autoSplit: true`). On `/` §2 (`split="words"`): words animate from `{ autoAlpha: 0.12, filter: "blur(7px)" }` to `{ autoAlpha: 1, filter: "blur(0px)" }` with `duration: 0.7`, `stagger: 0.1`, `ease: "sonder"`. Note: `blur` is disabled below `992px` for mobile GPU performance.
- **Captured Frame:** `screenshots/animations/anim-highlight-text-mid.png`.

### System 5: Global Scrubbed & Timed Element Reveal (`Slater 64769`)
- **Pages:** `/` (`.intro-images` 4 corner photos & `[data-reveal="group"]`)
- **Behavior:**
  - **Timed mode (default):** `gsap.from(targets, { autoAlpha: 0, y: 40, duration: 1, stagger: 0.08, ease: "sonder" })` once at `clamp(top 80%)`.
  - **Scrubbed mode (`[data-reveal-scrub]`):** Each item gets an individual `ScrollTrigger` starting at `clamp(top ${100 - i * 8}%)` and spanning `55%` of viewport height (`y: 54 -> 0`, `autoAlpha: 0 -> 1`), composing cleanly with `yPercent` parallax.

### System 6: Global Scroll Parallax (`Slater 62636`)
- **Pages:** `/`
- **Trigger:** `ScrollTrigger` (`clamp(top bottom)` → `clamp(bottom top)`, `scrub: true`).
- **Behavior:** Tweens `yPercent` (or `xPercent`) from `data-parallax-start` (default `20`) to `data-parallax-end` (default `-20`) with `ease: "none"`. Respects `data-parallax-disable="tablet|mobileLandscape|mobile"`.

### System 7: Values 3D Cylindrical Wheel & Corner Artwork Swap (`Slater 62152`)
- **Pages:** `/` (`[data-section="values"]`)
- **Desktop (`>= 992px`) Engine:**
  - Pins `.values_sticky` inside `.values_pin_wrapper` (`height = step * (N - 1) + 100svh`).
  - Words sit on a cylinder of radius $R$ with angular pitch `ARC = 15°`: `translate3d(0, R * sin(th), 0) scale(s * (0.94 + 0.06 * cos(th)), s * cos(th))`.
  - Active word inks from center character outward (`--u` distance from center) using `@property --ink` (`0 -> 1` in `0.5s expo.out`) mixing `#224330` → `#00200e` in `oklab`.
  - 4 corner tattoo pieces animate in from `{ scale: 0, rotate: 45, yPercent: 50 }` to `{ scale: 1, rotate: 0, yPercent: 0 }` (`0.66s expo.out`), and exit to `{ scale: 0, rotate: -45, yPercent: -50 }`.
- **Tablet & Mobile (`< 992px`) Engine (`[data-vm]`):**
  - Unpinned `100svh` section; self-turning ring advances 1 word every `1800ms` via pure CSS transitions (`cubic-bezier(0.16, 1, 0.3, 1)`), tap-to-pause enabled.
- **Captured Frames:** `screenshots/animations/anim-values-wheel-01.png`, `anim-values-wheel-02.png`.

### System 8: Direction-Inverting Scroll Marquee (`Slater 62154`)
- **Pages:** `/`, `/tattoo-artists/*`, `/tattoo-booking-form`
- **Behavior:** Clones `[data-marquee-collection-target]` (`aria-hidden="true"`, `inert`), loops `xPercent: -100` (`linear`), flips `timeScale` direction when user scrolls up vs down, and layers a scrubbed `±scrollSpeed vw` horizontal shift.

### System 9: Meet the Artists Stacking Cards Cover & Reveal (`Slater 62155`)
- **Pages:** `/`
- **Staggered Entrance (`top 70%`, once):** Style tags (`y: 0.75rem`, `0.8s`), artist name lines (`yPercent: 105`, `1.1s`), portrait (`yPercent: 12, autoAlpha: 0`, `1.2s`), bio/quote (`y: 1.25rem`, `0.9s`) all on `sonder` ease.
- **Desktop Cover Scrub (`>= 992px`):** As card `i` scrolls from `top bottom` to `top top`, card `i - 1` scrubs to `{ yPercent: 50, scale: 0.92, '--card-dim': 0.5 }` while its portrait shifts `yPercent: 8`.
- **Captured Frame:** `screenshots/animations/anim-stacking-cards-parallax.png`.

### System 10: Artists Tarot Fan Spread & Brush-Stroke Ink Flood (Inline `#18`)
- **Pages:** `/` (and scroll-flooded variant on `/tattoo-artists` & `/tattoo-styles/*`)
- **Deal Entrance:** When `.artist_list` crosses `35%` intersection, `.is-deal` → `.is-dealt` fans all 4 cards from a central pile (`translate(var(--dx), 5rem)`) to their arched positions (`rotate: (i - 1.5) * 7deg`, `y: (i - 1.5)^2 * 0.9rem`) over `1100ms` (`sonder`, `90ms` stagger).
- **Hover Ink Flood (`.is-inked`):** Hovered card straightens (`0deg`), lifts `-1.5rem`, pushes left/right neighbors `±3.5rem` (`900ms sonder`), snakes a `760px`-wide SVG brush stroke up the card (`1.8s` length / `1.4s` width), wipes full-color portrait upward (`550ms ink`), and choreographs text color flips to `#ffffff` at exact millisecond offsets (`60ms`–`640ms`) as the rising ink crosses each label.
- **Captured Frames:** `screenshots/animations/anim-artists-fan-spread.png`, `screenshots/interactions/interact-09-artist-tile-hover.png`.

### System 11: Styles Polygon Band & Elastic Preview Cards (Inline `#19` + `Slater 62359`)
- **Pages:** `/`, `/tattoo-styles`
- **Behavior (`>= 1001px` fine pointer):** A `requestAnimationFrame` loop lerps `--mt` and `--mb` (`k = 0.16`) to slide a dark forest-green `clip-path: polygon(...)` band across rows. Entering a `.styles_item` pops 2 flanking preview photos from `{ scale: 0.5, rotate: ±7deg }` to `{ scale: 1, rotate: 0 }` (`1.15s`, `elastic.out(1, 0.7)`, `0.05s` stagger) with `±26px` cursor parallax; leaving drops them `1.15x` height + `±70px` drift + `±16deg` tilt (`0.75s`, `exit`).

### System 12: Home Teaser Tarot 3-Stage Reading (`Slater 62191`)
- **Pages:** `/` (`[data-tarot-teaser]`)
- **Trigger:** `ScrollTrigger` at `start: "top 25%"` plays the full 3-stage timeline automatically; scrolling back above `top 25%` reverses it at `1.67x` speed.
- **Stages:**
  1. **Throw (`start` → `ready`):** Headline rises (`1.2s sonder`, `0.1s` stagger) while 5 cards fly in from alternating offscreen sides (`±(innerWidth/2 + w)`, `±22deg`) with accelerating gaps (`0.15s, 0.12s, 0.10s, 0.08s`) and square up (`0.45s ink`).
  2. **Deal (`ready` → `dealt`):** Top-down deal into a 5-card arc (`x = d * w * 1.14`, `rot = d * 3deg` on desktop; `2-1-2` grid on mobile) over `1.2s sonder` (`0.08s` stagger).
  3. **Turn (`dealt` → `turned`):** Center card first, then outward pairs flip `rotationY: 0 -> 180deg` (`1.2s sonder`, `0.16s` stagger) with a `-6%` y-lift and `1.05x` scale pulse. Once revealed, clicking any card flips it `180 <-> 0deg` (`0.8s ink`).
- **Captured Frames:** `screenshots/animations/anim-tarot-01-dealing.png` → `anim-tarot-03-card-flipped.png`.

### Systems 13–22 Summary Table

| # | System | Module / Source | Trigger | Key Motion Parameters |
|---|---|---|---|---|
| 13 | **Art of Love Zigzag Parallax** | Inline `#20` | `ScrollTrigger` per card | 6 cards scrub `yPercent` (`[35..-20]` to `[55..-30]`) & `rot` (`±2deg -> ±1deg`) with individual `scrub: 1.0–1.6`; title scrubs `y: 8% -> -8%` (`scrub: 6`). |
| 14 | **Selected Work Flex-Accordion** | Inline `#23` | `pointerover` / `focusin` / Arrow keys | Active card tweens `flexGrow: 2.667` (`1.2s ink`), clears `grayscale(1)` & dark veil, reveals title (`0.35s` delay) & pills (`0.5s` delay). |
| 15 | **FAQ Height Accordion** | Inline `#21` | `click` | `height: 0 <-> auto` (`0.3s ink`), single-open auto-collapse + `ScrollTrigger.refresh()`. |
| 16 | **CTA Flash Radial Spotlight** | Inline `#22` | `IntersectionObserver` + `pointermove` | Idle Lissajous drift (`sin(t)*34`) + `lag = 9` pointer tracking updating `--mx`, `--my` radial mask & `--px`, `--py` 2-layer parallax (`1.0x` near, `0.34x` far). |
| 17 | **Sticky CTA Character Roll** | Inline `#14` | 1px midline `IntersectionObserver` | Per-character 2-face vertical roll (`min(24ms, 320/n)` delay) + smooth width morph between `"Book a Session"` and `"Book with {Name}"`. |
| 18 | **DrawSVG Random Underline** | `Slater 62632` | `mouseenter` / `mouseleave` | Cycles 6 hand-drawn SVG paths (`310×40`), draws `drawSVG: 0% -> 100%` (`0.5s ink`), retracts `100% 100%` (`0.5s ink`) on leave. |
| 19 | **Cursor Ink Click Ring** | Inline Head + Style `#6` | `pointerdown` (mouse left-click) | Spawns fixed `10×10px` `#d87a8b` ring scaling `0.3 -> 2.6` and fading `0.9 -> 0` (`550ms ink`). |
| 20 | **Page Transition S-Curve (`sonder-pt`)** | Inline Head + `DrawSVGPlugin` | Internal `<a href>` click | Full-screen `stroke-width` S-curve (`M1180 150 ...`) in `#203228` or artist color + italic `Menobanner` label, followed by `.pt-rise` (`1.0s sonder`) on destination load. |
| 21 | **2D Gallery Canvas & Detail FLIP** | Inline `#29` (`/tattoo-gallery`) | Load + `Observer` wheel/drag + click | `2.4x` centered logo intro (`1.0s sonder`), `lerp(0.06)` 2D pan/throw, velocity scale compression (`--gx-s`), `1.1s sonder` FLIP zoom into 12-column detail view. |
| 22 | **Style 3D Orbit & Shop Vector Map** | Inline `#36` & `#30` + `Slater 62364` | Auto-step / Scroll / Route chip click | Style hero steps elliptical ring (`Rx=0.4w, Ry=0.31h`) every `2.5s` (`1.6s sonder` + `0.9s` pause) & flattens `60%` on scroll; Shop page runs `3.6s` intro & `1.2s sonder` SVG `viewBox` camera + `strokeDashoffset` walking route draw. |
| 23 | **Footer Uncover & 6-Slice Wordmark** | `Slater 62634` + Inline `#24` | `ScrollTrigger` + `IntersectionObserver` | Footer inner uncovers from `yPercent: -25 -> 0` (`linear` scrub); 6 clipped `SONDER` letters rise (`1.2s sonder`, `0.08s` stagger) + `Tattoo` / `London` SVG groups (`1.0s`, `0.55s` delay). |
| 24 | **Text Fit-to-Width** | `Slater 62350` + Inline `#33/#35` | `ResizeObserver` + `fonts.ready` | Iteratively scales display `font-size` (`5` passes to `<0.2%` tolerance) so single-line display headings fill exact container width. |
