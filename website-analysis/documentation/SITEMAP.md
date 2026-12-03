# Sitemap, Information Architecture & Routing Specification

**Target Website:** `https://www.sondertattoolondon.com/`  
**Webflow Site ID:** `6a3519f9f14ed845358259f8`  
**Confidence Level:** **Confirmed (100%)** — Cross-checked across `robots.txt`, `sitemap.xml`, Python `lxml` recursive link crawler, and Playwright live DOM navigation.

---

## 1. Discovery Summary

- **Public Routes in `sitemap.xml`:** `21`
- **Additional System / Dynamic Routes Verified:** `2` (`/search?query={term}` GET search state + custom `404` error page)
- **Discovered Broken Internal Relative Link:** `1` (`href="tattoo-styles"` resolving to `/tattoo-styles/tattoo-styles` → HTTP `404` on all 7 `/tattoo-styles/{slug}` CMS pages)
- **Total Unique Routes Inspected in Browser:** `22` (+ `/search?query=japanese` query state)

---

## 2. Visual Site Hierarchy

```mermaid
flowchart TD
    Home["/ (Homepage)<br/>pageId: 6a3519fbf14ed84535825a5c"]
    Artists["/tattoo-artists (Artists Hub)"]
    Styles["/tattoo-styles (Styles Infinite Typo-Scroll)"]
    Gallery["/tattoo-gallery (2D Interactive Canvas — 78 Pieces)"]
    Shop["/find-the-shop (Interactive Vector Map & Directions)"]
    Book["/tattoo-booking-form (Enquiry & Reference Upload Form)"]
    Search["/search (GET ?query= Site Search)"]
    Privacy["/privacy-policy"]
    Terms["/terms-and-conditions"]
    Cookie["/cookie-banner (Shadow DOM Consent Source)"]
    Err404["/404 (Custom Page Not Found)"]

    Home --> Artists
    Home --> Styles
    Home --> Gallery
    Home --> Shop
    Home --> Book
    Home --> Privacy
    Home --> Terms
    Home -. "Shadow Root Fetch" .-> Cookie

    Artists --> A1["/tattoo-artists/alex-day"]
    Artists --> A2["/tattoo-artists/carl-giddings"]
    Artists --> A3["/tattoo-artists/nick-reed"]
    Artists --> A4["/tattoo-artists/sophie-rose-hunter"]

    Styles --> S1["/tattoo-styles/black-grey"]
    Styles --> S2["/tattoo-styles/fine-line"]
    Styles --> S3["/tattoo-styles/illustrative"]
    Styles --> S4["/tattoo-styles/japanese"]
    Styles --> S5["/tattoo-styles/neo-traditional"]
    Styles --> S6["/tattoo-styles/ornamental"]
    Styles --> S7["/tattoo-styles/traditional"]
```

---

## 3. Complete Route Inventory

| # | Path | Template Type | HTTP | Webflow `data-wf-page` | `<title>` | ScrollTriggers (Desktop) |
|---|---|---|---|---|---|---|
| 1 | `/` | `homepage` | 200 | `6a3519fbf14ed84535825a5c` | `Bespoke Tattoo Studio Fulham, London \| Sonder Tattoo` | 24+ |
| 2 | `/tattoo-artists` | `collection_hub_artists` | 200 | CMS Hub | `Tattoo Artists \| Sonder Tattoo London` | 2+ |
| 3 | `/tattoo-artists/alex-day` | `cms_detail_artist` | 200 | CMS Template | `Alex Day - Tattoo Artist \| Sonder Tattoo London` | 9+ |
| 4 | `/tattoo-artists/carl-giddings` | `cms_detail_artist` | 200 | CMS Template | `Carl Giddings - Tattoo Artist \| Sonder Tattoo London` | 9+ |
| 5 | `/tattoo-artists/nick-reed` | `cms_detail_artist` | 200 | CMS Template | `Nick Reed - Tattoo Artist \| Sonder Tattoo London` | 9+ |
| 6 | `/tattoo-artists/sophie-rose-hunter` | `cms_detail_artist` | 200 | CMS Template | `Sophie Rose Hunter - Tattoo Artist \| Sonder Tattoo London` | 9+ |
| 7 | `/tattoo-styles` | `collection_hub_styles` | 200 | Static/CMS Hub | `Bespoke Tattoo Styles \| Sonder Tattoo, Fulham, London` | Infinite Lenis |
| 8 | `/tattoo-styles/black-grey` | `cms_detail_style` | 200 | CMS Template | `Black & Grey Tattoo Style \| Sonder Tattoo London` | 15+ |
| 9 | `/tattoo-styles/fine-line` | `cms_detail_style` | 200 | CMS Template | `Fine Line Tattoo Style \| Sonder Tattoo London` | 15+ |
| 10 | `/tattoo-styles/illustrative` | `cms_detail_style` | 200 | CMS Template | `Illustrative Tattoo Style \| Sonder Tattoo London` | 15+ |
| 11 | `/tattoo-styles/japanese` | `cms_detail_style` | 200 | CMS Template | `Japanese Tattoo Style \| Sonder Tattoo London` | 15+ |
| 12 | `/tattoo-styles/neo-traditional` | `cms_detail_style` | 200 | CMS Template | `Neo Traditional Tattoo Style \| Sonder Tattoo London` | 15+ |
| 13 | `/tattoo-styles/ornamental` | `cms_detail_style` | 200 | CMS Template | `Ornamental Tattoo Style \| Sonder Tattoo London` | 15+ |
| 14 | `/tattoo-styles/traditional` | `cms_detail_style` | 200 | CMS Template | `Traditional Tattoo Style \| Sonder Tattoo London` | 15+ |
| 15 | `/tattoo-gallery` | `interactive_2d_canvas_gallery` | 200 | Static + CMS | `Bespoke Tattoo Gallery \| Sonder Tattoo London` | Observer 2D |
| 16 | `/find-the-shop` | `interactive_location_and_map` | 200 | Static | `Find Sonder Tattoo Studio \| 43 Fulham High St, London` | 2+ |
| 17 | `/tattoo-booking-form` | `booking_enquiry_form` | 200 | Static | `Book a Tattoo Session \| Sonder Tattoo, Fulham, London` | 3+ |
| 18 | `/search` | `site_search` | 200 | Search Utility | `Search Results` | 1+ |
| 19 | `/privacy-policy` | `legal_editorial` | 200 | Static | `Privacy Policy \| Sonder Tattoo London` | 1+ |
| 20 | `/terms-and-conditions` | `legal_editorial` | 200 | Static | `Terms & Conditions \| Sonder Tattoo London` | 1+ |
| 21 | `/cookie-banner` | `consent_shadow_dom_source` | 200 | Utility Component | `Cookie Banner` | 0 |
| 22 | `/non-existent-404-probe` | `error_404` | 404 | 404 Utility | `Page Not Found \| Sonder Tattoo London` | 1+ |

---

## 4. Navigation Relationships

### 4.1 Global Desktop Header (`header.nav_desktop_wrap`, `>= 880px` / `55em`)
- **Left Group:** Wordmark Logo (`/` — `Sonder Tattoo London` inline SVG)
- **Center/Right Navigation Links (`nav.nav_links_component`):**
  1. `Artists` → `/tattoo-artists`
  2. `Styles` → `/tattoo-styles`
  3. `Gallery` → `/tattoo-gallery`
  4. `Find the Shop` → `/find-the-shop`
  5. `Contact` → `/tattoo-booking-form`
- **Accessibility Skip Link (`.nav_skip_wrap`):** `Skip to main content` → `#main` (focuses `<main tabindex="-1">`).
- **Note on Dropdowns:** While Lumos dropdown CSS scaffolding (`.nav_dropdown_component`) is compiled into the global embed, the live navigation uses **flat single-level links** with random DrawSVG brush underlines (`[data-draw-line]`) rather than multi-level dropdown menus.

### 4.2 Mobile & Portrait Tablet Expanding Bottom Pill (`nav.nav_mobile_wrap`, `< 880px`)
- Fixed centered pill at bottom/top boundary (`width: min(90vw, 15em)` closed → `min(90vw, 25em)` open, `height: 3rem` closed → `503px` open at `390×844`).
- Contains Logo (`/`), Hamburger/Close 2-bar toggle (`button.bottom-nav__toggle[data-bottom-nav-toggle]`), and revealed panel (`[data-bottom-nav-panel]`):
  - Primary links: `Home` (`/`), `Artists` (`/tattoo-artists`), `Styles` (`/tattoo-styles`), `Gallery` (`/tattoo-gallery`), `Find the Shop` (`/find-the-shop`), `Contact` (`/tattoo-booking-form`).
  - Divider (`[data-bottom-nav-divider]`) + Secondary/Social links.

### 4.3 Contextual Sticky Bottom CTA Pill (`.cta_sticky`)
- Present on `/`, `/tattoo-artists`, `/tattoo-artists/{slug}`, and `/tattoo-styles/{slug}`.
- Default state: `Book a Session` → `/tattoo-booking-form`.
- Dynamically morphs via character-roll when scrolling over an artist or style card:
  - Over Artist Card: `Book with {Artist Name}` → `/tattoo-booking-form?artist={slug}` (or `/tattoo-artists/{slug}` depending on `data-cta-href`).
  - Over Next Style Card: `Explore {Style Name}` → `/tattoo-styles/{slug}`.

### 4.4 Global Footer (`footer.footer_main`)
- **Studio Status Live Indicator (`[data-studio-status]`):** Computed in `Europe/London` timezone (`Mon–Sat 11:00–18:00`, closed Sunday).
- **Address Link:** `43 Fulham High Street, London, SW6 3JJ` → `/find-the-shop`.
- **Direct Email:** `mailto:hello@sondertattoo.com`.
- **Primary Sitemap Column:** `Home`, `Artists`, `Styles`, `Gallery`, `Find the shop`, `Contact ↗` (`/tattoo-booking-form`).
- **Social External Links (`target="_blank"`):**
  - Instagram: `https://www.instagram.com/sondertattoolondon/`
  - Facebook: `https://www.facebook.com/sondertattoo`
  - TikTok: `https://www.tiktok.com/@sonder.tattoo.london`
- **Legal & Consent Bar:**
  - `Privacy Policy` → `/privacy-policy`
  - `Terms & Conditions` → `/terms-and-conditions`
  - `Cookie settings` (`button.footer_bottom_link_wrap.is-button` — re-opens ConsentPro preferences modal)
  - Dynamic Copyright Year (`[data-dynamic-year]`).

### 4.5 Sequential "Next Item" Cyclic Navigation
- **Artist Detail Pages (`/tattoo-artists/{slug}`):** `[data-artist-next]` computes the next artist in CMS ring order (`alex-day` → `nick-reed` → `sophie-rose-hunter` → `carl-giddings` → `alex-day`) and renders a full-bleed marquee + portrait card at the bottom of the page.
- **Style Detail Pages (`/tattoo-styles/{slug}`):** `.style_next[data-artist-next]` cycles to the next tattoo style in CMS order.
- **Cross-Page Transition (`sonder-pt`):** Clicking internal links triggers a full-screen GSAP `DrawSVGPlugin` S-curve stroke wipe in `#203228` (or the target artist's signature color: `#355342`, `#b85568`, `#7a5230`, `#3b4a6b`) displaying the italic `Menobanner` destination title before navigating.

---

## 5. Discovered Routing Quirk (Live Site Bug)

- On all 7 `/tattoo-styles/{slug}` pages (`black-grey`, `fine-line`, `illustrative`, `japanese`, `neo-traditional`, `ornamental`, `traditional`), an anchor tag uses a relative `href="tattoo-styles"` without a leading `/`. Browsers resolve this relative to `/tattoo-styles/`, producing `https://www.sondertattoolondon.com/tattoo-styles/tattoo-styles`, which returns HTTP `404` (`Page Not Found | Sonder Tattoo London`). When recreating the site, normalize this href to `/tattoo-styles`.
