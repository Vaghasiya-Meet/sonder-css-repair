# Multi-Tool Selection, Execution & Fallback Report

**Target Website:** `https://www.sondertattoolondon.com/`  
**Inspection Date:** `2026-12-02`

Per Section 3 & Section 4 requirements, environment capabilities were audited before extraction, multiple independent tools were used to cross-check findings, and no unavailable tool or unexecuted fallback is claimed.

---

## 1. Environment Audit Summary

- **OS & Shell:** Windows / PowerShell
- **Runtimes Available:** Node.js `v24.4.1`, npm `10.2.0`, Bun `1.4.5`, Python `3.12.0`
- **Browsers Installed Locally:**
  - Playwright Headless Chromium `1255` (`%LOCALAPPDATA%\ms-playwright\chromium-1255\chrome-win64\chrome.exe`)
  - Google Chrome (`C:\Program Files\Google\Chrome\Application\chrome.exe`)
  - Microsoft Edge (`C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe`)
- **Python Libraries Pre-Installed:** `requests 2.34.2`, `lxml 6.1.0`, `Pillow 10.4.0`, `numpy 2.1.1`, `fonttools 4.54.1`
- **Installed MCP / Browser Extensions:** No browser MCP servers (`playwright-mcp`, `chrome-devtools-plugin`) were pre-installed in the active workspace session (note: `antigravity-plugins-official/plugin/chrome-devtools-plugin` was identified in the Agent Marketplace catalog as an optional add-on, while local `playwright-core` + native `CDPSession` provided full programmatic Playwright and Chrome DevTools Protocol access directly).

---

## 2. Tools Successfully Executed

| # | Tool / Library | Role in Extraction | Artifacts / Outputs Produced | Reliability |
|---|---|---|---|---|
| 1 | **`playwright-core` (`1.51+`) + Chromium `1255`** | Primary browser automation: JS rendering across `22` routes, `5`-viewport responsive matrix, `getComputedStyle()` & `:root` token probes, `ScrollTrigger.getAll()` inspection, `22` interactive state tests, `139` fixed-viewport & full-page screenshots | `dom-structure.json`, `computed-styles.json`, `screenshots/*` | **100% (Primary)** |
| 2 | **Chrome DevTools Protocol (`CDPSession`)** | Attached directly via `context.newCDPSession(page)` (`DOM.enable`, `CSS.enable`, `Animation.enable`, `Network.enable`) to record `Animation.animationStarted` payloads and low-level browser network responses | `animation-manifest.json` (`cdp_raw_animations_sample`), asset cross-check | **100% (Primary/Cross-check)** |
| 3 | **Native `curl.exe`** | Raw HTTP/1.1 & HTTP/3 response header inspection (`Server: cloudflare`, `x-wf-region`, `surrogate-key`, `Link` preloads, CSP/HSTS headers) | `TECHNOLOGY-STACK.md` | **100% (Cross-check)** |
| 4 | **Python `requests` + `lxml` Crawler** | Fallback/cross-check crawler for `robots.txt`, `sitemap.xml`, all `22` raw HTML documents, JSON-LD `@graph`, `36` inline `<script>` blocks, `33` inline `<style>` blocks, and `16` unminified + minified Slater.app ES modules + `9` Rspack JS chunks | `routes.json`, `ANIMATIONS.md`, `TECHNOLOGY-STACK.md` | **100% (Cross-check)** |
| 5 | **Custom Python CSS AST / Block Parser** | Parsed `355 KB` `sonder-new.shared.b14a298e0.min.css` into `@font-face` rules, `@media` queries, `@keyframes`, and `140` CSS custom property selector blocks | `design-tokens.json`, `DESIGN-SYSTEM.md` | **100% (Cross-check)** |
| 6 | **Multi-Threaded Python Asset Downloader + ISOBMFF AVIF & `Pillow` Inspector** | Concurrent `12`-worker downloader fetching `252` original fonts, AVIF/PNG/JPEG/WebP images, external SVGs, inline DOM `<svg>` icons, and DrawSVG paths, extracting exact pixel dimensions (`ispe` box for `.avif`, `PIL.Image` for raster, `viewBox` for SVG) | `assets/*`, `assets-manifest.json` | **99.6% (`252/253`)** |
| 7 | **Python `fonttools` (`4.54.1`)** | Binary OpenType/TrueType table inspection (`name`, `OS/2`, `head`, `hhea`, `maxp`) on decoded `webflow-icons.ttf` | `DESIGN-SYSTEM.md` | **Confirmed (`ttf`); `woff2` skipped due to missing `brotli` C-ext** |
| 8 | **Python `Pillow` + `NumPy` Visual Diff Validator** | Audited all `139` captured PNG screenshots for exact dimensions, non-zero pixel standard deviation (`std > 2.0`), and computed pixel-change percentages across `9` before/after interaction & animation pairs | `extraction-report.md`, `INTERACTIONS.md` | **100%** |

---

## 3. Listed Tools Unavailable Locally & Exact Fallbacks Executed

Per Section 4 rules, commercial hosted services, manual browser GUI extensions, and uninstalled CLIs were not fabricated:

| Category | Prompt Primary Tool | Availability Status | Actual Executed Fallback(s) |
|---|---|---|---|
| **Browser Automation** | Playwright | **Used Directly** (`playwright-core` + Chromium `1255`) | Cross-checked with **Chrome DevTools Protocol (`CDPSession`)**. (`Playwright MCP` was not installed as an MCP server, so native Node.js Playwright API was used directly.) |
| **Design System Extraction** | Design Snap (`designsnap.io`) | Unavailable (Browser extension / hosted web GUI, not a local CLI) | **Fallback executed:** Direct `getComputedStyle(:root)` + theme-class probe in **Playwright** cross-checked against **Python CSS custom-property block parser** on `sonder-new.shared.b14a298e0.min.css` (`Verbatim`, `CSS Peeper`, and `Sitepeel` are likewise browser extensions / web apps). |
| **Website Crawling** | SiteOne Crawler (`crawler.exe` / PHP) | Unavailable (`crawler`, `siteone-crawler`, and `php` not installed on Windows `PATH`) | **Fallback executed:** **Python `requests` + `lxml` `sitemap.xml` & recursive internal-link crawler** cross-checked against **Playwright rendered DOM link & network resource discovery**. |
| **Asset Extraction** | AssetPullKit (`assetpullkit.com`) | Unavailable (Hosted web service, not a local CLI) | **Fallback executed:** **Playwright network response interceptor** + **HTML/CSS/JS URL & inline `<svg>` parser** + **Python multi-threaded binary asset downloader & dimension verifier**. |
| **Animation Analysis** | Chrome DevTools Animations Panel & Playwright | **Used Directly via CDP `Animation` domain + Playwright** | Augmented with **unminified Slater.app `.dev.js` & inline `<script>` source analysis**, live `window.ScrollTrigger.getAll()` inspection, and **multi-stage Playwright frame capture + `NumPy` diffing**. |
| **Technology Detection** | Wappalyzer | Unavailable (Browser extension / paid API, not installed locally) | **Fallback executed:** **`curl.exe` HTTP header analysis** + **HTML `data-wf-*` / `<script>` / JSON-LD inspection** + **Rspack & Slater bundle analysis** + **Playwright runtime global inspection**. |
| **Screenshot Validation** | Playwright Screenshot Testing | **Used Directly** (Fixed-viewport Playwright captures across `5` viewports) | Cross-checked with **Python `Pillow` + `NumPy` pixel-variance & state-diff comparison**. |
