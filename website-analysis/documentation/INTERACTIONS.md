# Interactive Behavior, State Transitions & User Flows

**Target Website:** `https://www.sondertattoolondon.com/`  
**Confidence Level:** **Confirmed (100%)** — All 21 interactive workflows tested live in Playwright headless Chromium and verified via `Pillow` + `NumPy` pixel-diff analysis (`screenshot_verification.json`).

> **Safety Compliance:** No form submissions, booking requests, analytics opt-ins to external trackers, or destructive actions were executed during testing.

---

## 1. Tested Interactions Matrix & Pixel-Diff Verification

| # | Interaction / Control | Page | Action Performed | Resulting DOM / Visual State | Screenshot Reference | Pixel Diff Verified |
|---|---|---|---|---|---|---|
| 1 | **Cookie Banner Initial** | `/` | Page load (`[fs-consent-element="root"]`) | Shadow DOM banner (`300×52px`) aligns horizontally with sticky CTA pill at `(40, 823)` | `interactions/interact-01-cookie-banner.png` | Baseline |
| 2 | **Cookie Preferences Modal** | `/` | Click `Preferences` (`.consent_ibtn.is-ghost`) | Opens Shadow DOM modal dialog; `window.lenis.isStopped === true` locks background scroll | `interactions/interact-02-cookie-preferences-modal.png` | **90.19%** changed |
| 3 | **Dynamic Navbar Contrast Flip** | `/` | Scroll `.nav_desktop_contain` over `.u-theme-dark` | Adds `.is-dark` class; nav links & wordmark flip from `#203228` ink to `#f7e4e8` blush | `interactions/interact-04-nav-dark-theme.png` | Confirmed (`navIsDark: true`) |
| 4 | **DrawSVG Nav Link Hover** | `/` | Hover `header [data-draw-line]` | Injects `<svg viewBox="0 0 310 40">` into `[data-draw-line-box]` & draws brush stroke (`0.5s`) | `interactions/interact-05-draw-underline-hover.png` | Confirmed (`svgInjected: true`) |
| 5 | **Mobile Bottom Nav Toggle** | `/` (`390×844`) | Click `[data-bottom-nav-toggle]` | `data-bottom-nav-open="true"`, pill expands `240×48px` → `351×503px`, `panel.inert = false` | `interactions/interact-06-mobile-nav-closed.png` / `interact-07-mobile-nav-open.png` | **9.62%** changed |
| 6 | **Cursor Ink Click Ripple** | `/` | Left `pointerdown` on mouse | Appends `<i class="cursor-ink is-go">` at `(clientX, clientY)` expanding `0.3x -> 2.6x` | `interactions/interact-08-cursor-ink-ripple.png` | Confirmed (`count: 1`) |
| 7 | **Artist Tarot Tile Hover** | `/` | Hover `.artist_tile` | Adds `.is-inked`: card straightens (`0deg`), lifts `-24px`, neighbors shift `±56px`, brush stroke floods `#355342`, color portrait clips in | `interactions/interact-09-artist-tile-hover.png` | **48.99%** changed |
| 8 | **Styles Row Hover Preview** | `/` | Move pointer onto `.styles_item` #2 | Polygon dark band snaps to row; 2 flanking tattoo cards elastic-pop (`scale 0.5 -> 1.0`) | `interactions/interact-10-styles-hover-preview.png` | Confirmed |
| 9 | **Selected Work Flex Swap** | `/` | Hover `.work_item` #2 | Card #2 adds `.is-active`, tweens `flex-grow: 1 -> 2.667`, removes grayscale & veil; Card #1 collapses | `interactions/interact-11-work-card-expand.png` | Confirmed (`isActive: true`) |
| 10 | **Sticky CTA Zone Morph** | `/` | Scroll artist stacking card behind `.cta_sticky` | `data-cta-zone="artist"`, swaps to ghost button & rolls characters to `"Book with {Artist}"` | `interactions/interact-12-sticky-cta-morph.png` | Confirmed (`zone: "artist"`) |
| 11 | **FAQ Accordion Expand** | `/` | Click `.accordion_toggle_button` #1 | `aria-expanded="true"`, `.accordion_component.is-active`, content expands `0 -> auto` (`0.3s`) | `interactions/interact-13-faq-accordion-open.png` | Confirmed (`ariaExpanded: "true"`) |
| 12 | **CTA Flash Banner Spotlight** | `/` | Move pointer to `(72%, 42%)` of `.cta_wrap` | Updates `--mx`, `--my` radial mask spotlight and `--px`, `--py` dual-layer flash parallax | `interactions/interact-14-cta-flash-hover.png` | Confirmed |
| 13 | **Tarot Teaser Card Flip** | `/` | Click revealed `[data-tarot-turn].is-live` #3 | Flips center tarot card `rotationY: 180deg -> 0deg` (`0.8s ink`) back to illustrated deck back | `animations/anim-tarot-03-card-flipped.png` | Confirmed |
| 14 | **Cross-Page S-Curve Wipe** | `/` → `/tattoo-artists` | Click `Artists` header link | Intercepts click, draws full-screen `#203228` SVG curve + italic `"Artists"` title, navigates | `animations/anim-page-transition-drawsvg.png` | Confirmed |
| 15 | **Gallery Style Sentence Popover** | `/tattoo-gallery` | Click `every style` (`[data-pick="s"]`) | Opens `[data-pop="s"]` (`aria-expanded="true"`) listing styles with piece counts (`Black & Grey 27`, etc.) | `interactions/interact-15-gallery-style-dropdown.png` | **8.44%** changed |
| 16 | **Gallery Sentence Filter Apply** | `/tattoo-gallery` | Select `Black & Grey` (`27` pieces) | Current tiles clip out (`0.5s exit`), counter rolls `78 -> 27` (`of 78` glides open), filtered field unclips (`1.1s sonder`), clear `×` button appears | `interactions/interact-16-gallery-filtered-wall.png` | Confirmed |
| 17 | **Gallery Pair Detail Modal** | `/tattoo-gallery` | Click / invoke open on tattoo tile | Field scales to `0.94`, `.gx_veil` fades to `0.97`, tile FLIP-zooms into 12-col pair layout beside metadata panel (`Book with {First}`, `More by {Artist}`, `←/→/Esc`) | `interactions/interact-17-gallery-detail-modal.png` | **63.63%** changed |
| 18 | **Shop Transit Route Chip** | `/find-the-shop` | Click `Putney Bridge 4 min` pill | `aria-pressed="true"`, SVG map camera zooms to route (`1.2s sonder`), draws walking path, sets note `"Putney Bridge → Sonder · 334 m · 4 min walk"` | `interactions/interact-18-shop-route-selected.png` | Confirmed |
| 19 | **Shop Map / Photo Switcher** | `/find-the-shop` | Click `Shopfront` toggle in `.shop_view` | Sets `[data-shop-visual][data-view="photo"]`, cross-fading from vector map to Fulham High St storefront photo | `interactions/interact-19-shop-photo-view.png` | **37.31%** changed |
| 20 | **Artist Layered Slider & Mini Wall** | `/tattoo-artists/alex-day` | Click next control on `[data-layered-slider-init]` | Advances layered portfolio slide (`5s` autoplay); `[data-artist-mini]` supports 2D pointer-capture drag + cursor title pill | `interactions/interact-21-artist-layered-slider.png` | Confirmed |
| 21 | **Booking Form Controls (No Submit)** | `/tattoo-booking-form` | Press `Tab`, focus text field, toggle Artist & Style radio pills | Sets `html[data-kbd]` keyboard focus ring, scales `#d87a8b` label dot to `1`, fills checked radio pills in `#355342` ink | `interactions/interact-20-booking-form-interactive.png` | Confirmed |
| 22 | **Site Search Query** | `/search?query=japanese` | Execute read-only GET search | Pre-fills `input[name="query"]` with `"japanese"` and renders `5` matching artist/style CMS result items | `interactions/interact-22-search-results-japanese.png` | Confirmed (`5` results) |

---

## 2. Deep-Dive Interactive Mechanics

### 2.1 Keyboard vs. Pointer Focus Differentiation (`html[data-kbd]`)
- A global capture listener in `<head>` sets `<html data-kbd="">` when `Tab` is pressed and removes `data-kbd` on `pointerdown`.
- Mouse/touch clicks into `.form_field` only darken the bottom border (`--f-ink`) and pop the `#d87a8b` label dot, whereas keyboard `Tab` focus additionally draws `outline: 2px solid #203228; outline-offset: 4px; border-radius: 4px`.

### 2.2 `/tattoo-gallery` 2D Canvas & Keyboard/Screen-Reader Support
- **Pointer/Wheel:** Mouse wheel pans both `X` and `Y` (`delta * 1.5`), pointer drag pans `1:1` with velocity throw (`velocity * 0.3`) and rubber-band edge resistance (`0.35x` past bounds). After `2400ms` of inactivity, gentle autonomous drift (`0.32px/frame`) resumes, bouncing softly off canvas edges.
- **Popover Keyboard Pattern:** Follows WAI-ARIA listbox/combobox ergonomics — single tab stop for options list, `ArrowUp`/`ArrowDown`/`Home`/`End` cycle non-disabled options, `Enter`/`Space` selects, `Escape` closes and returns focus to trigger button.
- **Detail Modal Focus Trap:** Opening a tattoo tile moves focus to `closeBtn`, traps `Tab` / `Shift+Tab` inside `.gx_detail_panel`, supports `ArrowLeft` / `ArrowRight` (and touch horizontal swipe `>50px`) to step between pieces, and restores focus to the originating tile on `Escape` or backdrop click.

### 2.3 `/find-the-shop` Clipboard & Live London Clock
- **Copy Address Button:** Reads `.shop_address` DOM text (`"43 Fulham High Street, London, SW6 3JJ"`), formats with `data-copy-label`, writes to `navigator.clipboard` (with `<textarea>` `execCommand('copy')` fallback), rolls `.button_link_stack` `translateY(-50%)` via `.is-copied` (`Copy address` → `Copied`) for `2200ms`, and announces in `[data-shop-copy-status]` live region.
- **Studio Status (`window.Sonder.studioStatus`):** Uses `Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })` against `Mon–Sat 11:00–18:00` to display `"Open now · until 18:00"`, `"Closed · opens today 11:00"`, `"Closed · opens tomorrow 11:00"`, or `"Closed · opens Monday 11:00"`, refreshing every `20–30s` while visible.
