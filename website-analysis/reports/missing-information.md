# Missing, Inaccessible, or Intentionally Excluded Information

**Target Website:** `https://www.sondertattoolondon.com/`  
**Inspection Date:** `2026-12-02`

In accordance with strict quality-control and ethical reverse-engineering rules, no missing data has been fabricated. Below is the complete record of inaccessible resources, ethical exclusions, and environmental limitations.

---

## 1. Inaccessible / Restricted External Resources

### 1.1 Webflow Internal Placeholder SVG (`HTTP 403`)
- **URL:** `https://cdn.prod.website-files.com/plugins/Basic/assets/placeholder.60f9b1840c.svg`
- **Status:** `HTTP 403 Forbidden` (1 of 253 discovered asset entries).
- **Impact on Recreation:** **Zero visual impact.** This URL only appears on empty CMS fallback `<img>` slots where the site's own CSS/JS explicitly hides it:
  - `.pill_artist_img img[src*="placeholder"] { visibility: hidden; }`
  - `if (!s || /placeholder\./.test(s)) t.classList.add('is-noimg');`

### 1.2 Webflow Designer Source Project & Private CMS Schema
- **Detail:** Public visitors only receive compiled HTML, `sonder-new.shared.b14a298e0.min.css`, and Rspack JS chunks — not the private `.webflow` Designer workspace or authenticated Webflow CMS API.
- **Mitigation:** All public CMS items (`4` artists, `7` tattoo styles, `78` gallery pieces with aspect ratios in `RATIO`, FAQs, and Google reviews) are rendered in full in the public HTML pages and captured in `dom-structure.json` and `assets-manifest.json`. Component names in `COMPONENTS.md` are explicitly documented as observed DOM/Lumos patterns rather than internal Designer symbol names.

### 1.3 Downstream Google Tag Manager (`GTM-KK2F5VDT`) Tags & Post-Submit Backend
- **Detail:** Because Google Consent Mode v2 defaults all advertising/analytics storage to `'denied'` and we did not submit forms or trigger marketing pixels, downstream third-party tags inside `GTM-KK2F5VDT` and the server-side email/webhook handler behind `/tattoo-booking-form` are not observable from the frontend.

---

## 2. Intentionally Excluded Actions (Safety & Scope Rules)

1. **Booking Form Submission (`/tattoo-booking-form`):**
   - Per Phase 6 rules (*"Do not execute purchases, payments, message submissions or destructive actions"*), we tested field focus, `Tab` keyboard focus rings (`html[data-kbd]`), radio pill selection, client-side validation rules (`First Name`, `Email`, `Phone`, `Other Details`), character counter (`maxLength: 1000`), and file-upload UI states **without submitting the form** or solving Cloudflare Turnstile (`0x4AAAAAAAQTptj2So4dx43e`).
   - Consequently, the post-submission `.w-form-done` success message state was inspected from DOM markup rather than triggered via live HTTP POST.
2. **External Social Profiles:**
   - Outbound links to Instagram (`@sondertattoolondon`), Facebook (`/sondertattoo`), and TikTok (`@sonder.tattoo.london`) were recorded in `routes.json` and `SITEMAP.md` without crawling third-party social platforms.

---

## 3. Minor Tooling & Asset Nuances

1. **WOFF2 OpenType Table Decompression (`brotli` Python module absent):**
   - While `fonttools` parsed `webflow-icons.ttf` binary tables directly, local Python `3.12` did not have the optional `brotli` C-extension installed to decompress `.woff2` tables offline.
   - **Mitigation:** All `6` `.woff2` files (`MenoBanner` 400/400i/700/700i and `PPNeueMontreal` 400/600) were downloaded intact (`200 OK`), verified via CSS `@font-face` declarations (`parsed_css_summary.json`), and verified live in Chromium via `getComputedStyle()` and rendered screenshots.
2. **Responsive Image Derivative Variants (`-p-500`, `-p-800`, `-p-1080`, `-p-1600`):**
   - To avoid bloating `assets/images/` with `4–5` duplicate downscaled copies of each photograph, `assets/images/` stores all **`200` primary full-resolution original images** (plus CSS-referenced `-p-500` flash pieces). Responsive `srcset` widths can be regenerated from these originals during implementation.
3. **Videos & Lottie Files (`0` present on target website):**
   - `assets/videos/` is empty and `assets/animations/` contains `7` extracted DrawSVG/underline `.svg` animation assets because `https://www.sondertattoolondon.com/` uses **zero `<video>` files and zero Lottie `.json` animations** — all motion is powered by GSAP, SVG path drawing, and CSS.
