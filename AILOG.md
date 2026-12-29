# AILOG.md — Cursor Animator Studio Engineering & Change Log

> **Purpose:** Chronological engineering log recording every change, bug fix, security update, and architecture decision.
> **Maintenance Rule:** Whenever any new prompt is implemented, **append a new dated entry** summarizing files changed, bugs fixed, security impact, and build verification status.

---

## [2026-12-21] — Entry 05: Legal Center, Branded Gaming Installer, Video Extractor Audit & Continuity Docs
- **Files Added:**
  - `src/pages/LegalCenter.tsx` — Dedicated 7-section Legal, Safety & Docs Center (Privacy Policy, Terms of Service, Legal Disclaimer, Security Policy, DMCA & Community, About & Support FAQ, Version & Docs Log).
  - `scripts/windows/generate-installer-assets.mjs` — Zero-dependency Node script generating `build/icon.ico`, `build/installerSidebar.bmp` (164×314), and `build/installerHeader.bmp` (150×57) with dark gaming-console styling and neon amber/violet cursor emblem.
  - `electron/installer.nsh` — Custom NSIS wizard branding with Welcome intro (Author: Anshu Kashyap, `https://anshukashyapdev.blogspot.com`, migrated in Entry 32), Finish page link, and Windows Add/Remove Programs publisher metadata.
  - `PROMPT.md`, `AILOG.md`, `UIACK.md`, `VERSION.md` — Permanent project continuity logs.
- **Files Updated:**
  - `src/App.tsx` — Added `"legal"` page route and `legalSection` state.
  - `src/pages/Landing.tsx` — Updated footer with direct links to all 7 Legal & Docs Center sections.
  - `src/components/PolicyModal.tsx` — Fixed stale copy ("Google Authentication Required") to accurately document Guest Export Mode + optional Google Cloud Sync; fixed section numbering (`4. Responsible Vulnerability Disclosure`).
  - `electron-builder.yml` — Wired `buildResources: build`, custom `.ico`, sidebar/header `.bmp` graphics, `include: electron/installer.nsh`, and `runAfterFinish: true`.
  - `.github/workflows/build-windows-exe.yml` — Runs `node scripts/windows/generate-installer-assets.mjs` prior to packaging `.exe`.
  - `src/services/videoProcessor.ts` — Fixed potential infinite hang when `video.currentTime` already equals `targetTime`; added 1500ms `seeked` timeout fallback, `frameCount` clamping (`1..64`), and safe `cleanupVideo()` teardown on error.
  - `src/components/VideoToFramesExtractorModal.tsx` — Replaced native `alert()` dialogs with inline error banner; removed dead duplicate `applyPixelEffects` code; wired live `onProgress` progress bar; added Saturation slider; added Hotspot quick presets (Top-Left / Center) with accurate marker positioning; added Play/Pause toggle for extracted frame preview loop.
- **SmartScreen Honesty Note:** No script can bypass Windows SmartScreen on an unsigned `.exe`. Trusted public distribution requires signing with an OV/EV Code Signing Certificate (DigiCert, Sectigo, SSL.com, or Azure Trusted Signing) via GitHub Secrets (`WIN_CSC_LINK`, `WIN_CSC_KEY_PASSWORD`).
- **Verification:** Passed `node scripts/windows/generate-installer-assets.mjs`, `npm run build` (`vite build` + server bundle), and `tsc --noEmit`.

---

## [2026-12-21] — Entry 04: Windows `.EXE` Packaging Setup & SEO Suite
- **Files Added:**
  - `electron/main.cjs` & `electron/preload.cjs` — Hardened Electron desktop shell (`contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`, single-instance lock, safe external links & isolated OAuth popups).
  - `electron-builder.yml` — NSIS Setup `.exe` (custom directory selector, MIT license screen, shortcuts) & Portable `.exe` config.
  - `scripts/windows/create-dev-cert.ps1` — Local self-signed test `.pfx` certificate helper (secrets never committed).
  - `.github/workflows/build-windows-exe.yml` — Windows runner CI workflow producing `.exe` installers + `SHA256SUMS.txt`.
  - `src/components/WindowsDownloadModal.tsx` — In-app Windows download modal with MIT license, install path, publisher, checksum & release link.
  - `public/robots.txt`, `public/sitemap.xml` — Search engine crawler directives and sitemaps.
- **Files Updated:**
  - `vite.config.ts` — Dual `base` (`./` for `VITE_DESKTOP_BUILD=true`, `/cursor-animator-studio/` for GitHub Pages) + `manualChunks` code-splitting (`vendor-firebase`, `vendor-media`, `vendor-ui`, `vendor-react`) resolving the 1.6 MB chunk warning.
  - `index.html` — Added `robots` meta, `og:site_name`, and Schema.org `SoftwareApplication` JSON-LD.
  - `src/pages/Landing.tsx` — Added **Windows .EXE** button with responsive wrapped header.
- **Logs Explained:** Confirmed `0.0.0.0` / `localhost:3000` is the container bind address (NOT user's private IP). Confirmed preview WebSocket warning is harmless (HMR disabled in preview sandbox).

---

## [Earlier Session] — Entry 03: 4 Production Upgrades & Security Hardening
- **Security Hardening:**
  - Removed hardcoded fallback Groq API key from `server.ts` (reads strictly from `process.env.GROQ_API_KEY`).
  - Removed plaintext `DEV_PASSCODE` from `src/lib/devMode.ts`; gated developer mode strictly on `user.emailVerified === true && user.email === "mehraansh023@gmail.com"`.
  - Hardened and deployed `firestore.rules` + updated `firebase-blueprint.json` for `users`, `projects`, `export_history`, `community_cursors`, and `votes`.
  - Replaced native `confirm()` delete dialog in `Landing.tsx` with an in-app confirmation modal.
- **4 Core Features:**
  1. Guest Mode unlocked + Firebase Storage upload pipeline (`src/db/cloudPipeline.ts`, `src/db/projects.ts` with 1MB protection & IndexedDB fallback).
  2. Windows 1-Click `.INF` Auto-Installer `.ZIP` export (`src/engine/infGenerator.ts`, wired into `ExportModal.tsx` & `Editor.tsx`).
  3. Interactive Live Playground (`src/components/LivePlayground.tsx` mounted in `Editor.tsx`).
  4. Community Gallery & Project Forking (`src/db/community.ts`, `src/pages/CommunityGallery.tsx` with pagination & atomic transaction upvotes).

---

## [Earlier Session] — Entry 02: Creator Card Fix & Hero Typing Effect
- Fixed horizontal clipping on `src/components/CreatorBanner.tsx` using `flex-wrap`, `min-w-0`, `max-w-full`, and tighter padding.
- Added `src/components/TypingHeroText.tsx` with animated typing effect, blinking amber caret, and `prefers-reduced-motion` support.

---

## [Earlier Session] — Entry 01: GitHub Pages & PWA Service Worker Stabilization
- Configured `.github/workflows/deploy.yml` with `npm ci` → `npm run build` → `upload-pages-artifact@v3` (`path: ./dist`).
- Moved static PWA files into `public/` and switched references in `index.html` / manifest to `./` relative paths.
- Upgraded `public/sw.js` (`cursor-animator-studio-v4`) to Network-First navigation fetching, `self.skipWaiting()`, `clients.claim()`, and old cache pruning.

## [2026-12-21] — Entry 06: SignPath Foundation OSS Code Signing Integration
- **Files Updated:**
  - `.github/workflows/build-windows-exe.yml` — Added optional `signpath/github-action-submit-signing-request@v3` signing pipeline guarded by `check-signpath` (`SIGNPATH_API_TOKEN` secret + `SIGNPATH_ORG_ID` variable). Replaces `release/*.exe` with signed artifacts before generating `SHA256SUMS.txt`. Safely builds unsigned artifacts if SignPath secrets are not yet configured, and still supports `.pfx` signing via `WIN_CSC_LINK` / `WIN_CSC_KEY_PASSWORD`.
- **Notes:** Provided step-by-step instructions for SignPath Foundation setup and clarified where to place `GROQ_API_KEY` safely (Secrets UI vs. local `.env` beside `package.json`).

## [2026-12-21] — Entry 07: SignPath Foundation Attribution Added
- **Files Updated:**
  - `src/components/WindowsDownloadModal.tsx` — Added required attribution ("Free code signing provided by SignPath.io, certificate by SignPath Foundation").
  - `README.md` — Added Windows Desktop Installer (.EXE) download section with SignPath Foundation attribution and GitHub Releases link.
- **Guidance:** Provided copy-paste answers for every field shown in the SignPath Foundation application form screenshots.

## [2026-12-22] — Entry 08: AuthModal Unauthorized Domain Helpers & Guest Fallback
- **Files Updated:**
  - `src/components/AuthModal.tsx` — Added copy-hostname button, direct clickable link to Firebase Console Authorized Domains (`disco-venture-17c1c`), and a **Continue as Guest (Local Export)** fallback button so users are never blocked on GitHub Pages while authorizing the domain.
- **Note:** Firebase Authorized Domains cannot be modified from frontend code; owner must add `anshu-kashyap-cmd.github.io` in Firebase Console → Authentication → Settings → Authorized domains.

## [2026-12-22] — Entry 09: `.CUR/.ICO` Binary Parser Fix & Mobile Touch Simulator Removal
- **Root Cause Found:** `src/engine/curParser.ts` cropped the **TOP half (`sy = 0`)** of doubled-`biHeight` Windows DIB bitmaps — which is the 1-bit AND transparency mask (causing diagonal lines at the bottom edge!) instead of the actual color XOR image in the **BOTTOM half**.
- **Files Updated:**
  - `src/engine/curParser.ts` — Added a direct binary DIB pixel decoder supporting 1/4/8/16/24/32bpp, `BI_RGB` & `BI_BITFIELDS`, top-down/bottom-up rows, proper 32-bit alpha & legacy 1-bit AND masks, `biClrUsed` palette handling, safe hotspot clamping, and corrected fallback BMP bottom-half cropping (`sy = finalH`).
  - `src/pages/Editor.tsx` & `README.md` — Removed all `MobileTouchSimulator` references.
- **Files Deleted:**
  - `src/components/MobileTouchSimulator.tsx`

## [2026-12-22] — Entry 10: Contour-Based Ultra FX & Windows Release Pipeline
- **Files Added:**
  - `src/engine/effects/pixelShaders.ts` — Pure canvas/ImageData alpha-contour, rim-glow, foil, chromatic split, bloom, scanline, and seeded-noise helpers.
  - `src/engine/effects/advancedPresets.ts` — Twelve seamless contour-aware renderers and a shared real-time preview renderer.
  - `src/engine/effects/presetRegistry.ts` — Central preset titles, descriptions, tiers, accents, and recommended timing metadata for all 80 presets.
  - `electron/firstLaunchDialog.cjs` — Allowlisted official-link welcome/About dialog, shown once per user-data profile.
- **Files Updated:**
  - `src/engine/effects/index.ts` — Added the 12 Ultra IDs and delegated frame generation without mutating source pixels or hotspots.
  - `src/components/EffectGallery.tsx` — Switched to the shared metadata registry; added live Ultra previews, search, tier tabs/badges, favorites, and recommended timing.
  - `electron/main.cjs` — Runs the first-launch dialog and adds an explicit Help → About action while keeping renderer isolation enabled.
  - `electron/installer.nsh` — Added versioned wizard branding, web app details, and an official-build confirmation prompt; removed the duplicate header macro rejected by NSIS.
  - `electron-builder.yml` — Removed invalid v26 settings while retaining the NSIS/portable targets and creator metadata.
  - `.github/workflows/build-windows-exe.yml` — Added lint/build gates, robust SHA-256 generation, and release attribution/checksum/SmartScreen notes.
  - `package.json`, `package-lock.json` — Set the Electron entry point to `electron/main.cjs` and bumped the desktop release version to `1.1.3`.
  - `PROMPT.md`, `AILOG.md` — Recorded the request and implementation.
- **Packaging Fixes:** Windows CI exposed pre-existing invalid electron-builder v26 properties (`win.publisherName`, `portable.icon`), the missing Electron `main` entry, and a duplicate NSIS header macro. The invalid properties/macro were removed; publisher identity remains in package author metadata and the NSIS uninstall registry keys, `win.legalTrademarks` carries creator attribution, and the explicit entry point loads `electron/main.cjs`.
- **Verification:** `npm run lint`, `npm run build`, `node scripts/windows/generate-installer-assets.mjs`, JavaScript syntax checks, and workflow YAML parsing passed. GitHub Actions `v1.1.3` completed successfully and published the NSIS Setup `.EXE`, Portable `.EXE`, and `SHA256SUMS.txt`; electron-builder is pinned to v26.18.0 for repeatable builds.

## [2026-12-22] — Entry 11: Versioned Windows Downloads & CI Permission Hardening
- **Files Added:**
  - `public/downloads/index.html` — Added a branded GitHub Pages archive that loads published releases and validates installer/checksum URLs against the official repository.
- **Files Updated:**
  - `src/pages/Landing.tsx` — Linked the Windows Installer header CTA to the version archive and removed the obsolete modal entry point.
  - `.github/workflows/build-windows-exe.yml`, `.github/workflows/deploy.yml` — Disabled checkout credential persistence and limited dependency/build jobs to read-only access. Release publishing and Pages deployment now receive write permissions only in their dedicated jobs; both workflows use Node.js 22.12 for Electron 45.
  - `package.json`, `package-lock.json` — Pinned Electron 45.8.2 and electron-builder 26.18.1; added patched transitive dependency overrides so CI uses the lockfile without known npm audit advisories.
  - `README.md`, `public/sitemap.xml` — Documented and listed the versioned download archive.
- **Release:** Bumped the Windows desktop package to v1.1.4 so its GitHub Release will appear alongside prior versions in the download archive.
- **Dependency Check:** `npm audit` reports zero vulnerabilities after compatible dependency updates and targeted overrides.
- **Release Verification:** The v1.1.4 Windows build and release-publishing jobs passed; Setup, Portable, and `SHA256SUMS.txt` are published. GitHub Pages deployed successfully and `/downloads/` returns HTTP 200.
- **Security Scope:** The workflow token exposure/build supply-chain findings were mitigated, and the local npm audit is clean. GitHub's push notification reported 21 Dependabot alerts, but the alert-list API returned 403 with the available token, so those alerts could not be individually reviewed; this is not a guarantee against all session or account attacks.

## [2026-12-22] — Entry 12: AI Handoff Docs & Windows Installer Test Guidance
- **Files Updated:**
  - `VERSION.md` — Set v1.1.4 as the current Windows package release, recorded its artifacts and workflow status, and clarified that the older v1.2.0 label was a documentation milestone.
  - `README.md` — Added direct v1.1.4 Setup and Portable links plus guidance on which one tests the installer wizard and how to verify checksums.
  - `SECURITY.md` — Documented least-privilege release/deploy jobs, token-handling rules, current npm audit result, and the unreviewed GitHub alert limitation.
  - `PROMPT.md` — Recorded the screenshot/context handoff request for future AI-assisted work.
- **Installer Choice:** Use `Cursor.Animator.Studio-Setup-1.1.4-x64.exe` to test the Windows install wizard; use `Cursor.Animator.Studio-Portable-1.1.4-x64.exe` only to test running without installation.
- **Screenshot Note:** The supplied screenshot shows successful GitHub Actions workflow runs; it does not display an access token. No token or secret was copied into the repository.

## [2026-12-22] — Entry 13: Document Website Hosting & Update Flow
- **Files Updated:**
  - `README.md` — Explained the separate GitHub Pages and Google AI Studio URLs, one-time Pages configuration, and routine update/release steps.
  - `VERSION.md` — Recorded which host is auto-deployed from `main` and which requires a separate AI Studio deployment.
  - `PROMPT.md` — Captured the hosting/update question for future AI-assisted work.
- **Deployment Facts:** `.github/workflows/deploy.yml` deploys `dist/` to GitHub Pages on pushes to `main`. `.github/workflows/build-windows-exe.yml` listens for `v*` tags. Neither workflow deploys to `cursor-animator-studio.ai.studio`.
- **URL Stability:** GitHub Pages keeps the same project URL after every deployment; the repository's Pages source setting is configured once, not per release.

## [2026-12-22] — Entry 14: Clarify Google AI Studio Publishing
- **Files Updated:**
  - `README.md`, `VERSION.md` — Added the Google AI Studio Build-mode **Publish** flow and linked Google's official deployment guide.
  - `PROMPT.md` — Recorded the clarification for future AI-assisted work.
- **Deployment Distinction:** GitHub Pages deploys from this repository on pushes to `main`; Google AI Studio publishes its Build-mode app to managed Cloud Run when **Publish** is used. Neither current workflow syncs changes between those deployments.
- **Workflow:** For GitHub Pages, push to `main`. For the AI Studio URL, open the same AI Studio app, ensure it has the latest desired code, then publish it there. For `.EXE` releases, push a matching version tag to the repository; AI Studio publishing does not create Windows installers.

## [2026-12-22] — Entry 15: Bundle App Logos for Windows Release
- **Root Cause Mitigation:** The React UI referenced `./logo.png` as a public-file-relative URL. Updated app logos to use Vite-managed asset imports so the image is emitted beside the JS bundle and included in Electron's packaged `dist/assets` files.
- **Files Added/Updated:**
  - `src/assets/logo.png`, `src/assets.d.ts` — Added the Vite-importable logo asset and PNG module type.
  - `src/pages/Landing.tsx`, `src/components/CreatorBanner.tsx`, `src/pages/LegalCenter.tsx`, `src/pages/Editor.tsx`, `src/pages/Settings.tsx`, `src/pages/Dashboard.tsx` — Replaced relative public logo URLs with the bundled asset.
  - `index.html`, `package.json`, `package-lock.json`, `README.md`, `VERSION.md`, `SECURITY.md` — Bumped the release target to v1.1.5 and refreshed version/test guidance.
  - `PROMPT.md` — Recorded the installed-app logo issue.
- **Verification:** `npm run lint`, desktop `npm run build`, `npm audit`, and a Windows unpacked-package inspection passed; the hashed logo asset is present inside `app.asar`. The v1.1.5 Windows build and release upload, plus the GitHub Pages deployment, completed successfully. Both EXEs and `SHA256SUMS.txt` are published. Optional SignPath signing was skipped, so these installers are unsigned.

## [2026-12-22] — Entry 16: Update Remaining Live Web App URLs to GitHub Pages
- **Files Updated:** `public/sitemap.xml`, `.github/workflows/build-windows-exe.yml`, `electron/installer.nsh`, `electron/firstLaunchDialog.cjs`.
- Replaced remaining `https://cursor-animator-studio.ai.studio` live app references with `https://anshu-kashyap-cmd.github.io/cursor-animator-studio/` (keeping `/downloads/` in `sitemap.xml`).

## [2026-12-22] — Entry 17: Fix Firebase Google Sign-In Inside Installed Windows `.EXE`
- **Root Cause Found:** `electron/main.cjs` loaded `dist/index.html` over `file://`, which causes Firebase Auth `signInWithPopup` to fail with `auth/operation-not-supported-in-this-environment`.
- **Files Updated:**
  - `electron/main.cjs` — Added a strict loopback-only (`127.0.0.1`, random port `0`) static HTTP server loaded as `http://localhost:<port>/index.html` with path-traversal protection, proper MIME types, `X-Content-Type-Options: nosniff`, clean server shutdown on `before-quit`, and exact hostname matching (`isFirebaseAuthUrl`) for OAuth popups & navigation guards.
  - `src/components/AuthModal.tsx` — Added a clear error message for `auth/operation-not-supported-in-this-environment` pointing users to update the `.EXE` or use `https://anshu-kashyap-cmd.github.io/cursor-animator-studio/`.
- **Note:** `firebase-applet-config.json` `authDomain` (`disco-venture-17c1c.firebaseapp.com`) stays unchanged; `localhost` is authorized by default in Firebase Auth.

## [2026-12-22] — Entry 18: Resync `package-lock.json` with `package.json` (Fix CI `npm ci`)
- **Root Cause:** After syncing `package.json` (`1.1.6` with `electron@45.8.2`, `electron-builder@26.18.1`, and security overrides), `package-lock.json` remained at `1.0.0`, causing GitHub Actions `npm ci` to fail with `EUSAGE`.
- **Fix:** Ran `npm install --package-lock-only --no-audit --no-fund` and verified with `npm ci --dry-run --ignore-scripts` (exit code `0`).

## [2026-12-23] — Entry 19: Dedicated Interactive 3D Flipbook Field Manual (`Guidebook`)
- **Files Created:**
  - `src/components/Flipbook3D.tsx` — Pure offline CSS 3D multi-sheet flipbook engine (`perspective`, `preserve-3d`, `backface-visibility: hidden`) supporting horizontal mouse drag/swipe with velocity snap, click-to-turn corners, subtle 3D mouse-tilt parallax (toggleable + `prefers-reduced-motion` aware), dynamic turning sheen/spine shadows, stacked page-edge thickness, right-edge sticky bookmark tabs, keyboard ArrowLeft/ArrowRight/Home navigation, and a dedicated compact/mobile single-page swipe reader.
  - `src/pages/Guidebook.tsx` — 6 physical sheets (Front Cover + 5 full two-page spreads + Back Cover) explaining Web & Windows Desktop (`.EXE`) workflows: `.CUR`/`.ICO` direct binary decoding, Video-to-Cursor Extractor, 80+ Effects & Ultra Contour Shaders (with live animated canvas preview), Hotspot Precision (with clickable interactive coordinate demo), 1-click `install.inf` theme export, Windows `.EXE` setup + SHA-256 verification, loopback Google Sign-In, Cloud Sync, and Colophon.
  - Generated bespoke bundled editorial imagery in `src/assets/images/` (`guidebook_cover_art_*.jpg`, `guidebook_studio_desk_*.jpg`).
- **Files Updated:** `src/App.tsx`, `src/pages/Landing.tsx`, `src/index.css` (added Fraunces serif + offline paper fiber utilities), `src/assets.d.ts` (added `*.jpg`/`*.jpeg`/`*.webp` declarations).

## [2026-12-23] — Entry 20: 3D Flipbook Hardcover Overhang, Soft Paper Flex & Unclipped Right-Edge Tabs
- **Root Cause Fixed (Tab Clipping):** Sticky bookmark tabs previously sat at `-right-[74px]` with `translateZ(-2px)`, overlapping ~22px behind the closed Front Cover and right stacked page-thickness rail (`Cover`, `art`, `X Lab`, `port`, `esktop`, `lophon`).
- **Files Updated:**
  - `src/components/Flipbook3D.tsx` — Added rigid embossed hardcover boards with visible overhang framing inner cream pages; soft flexible drag physics (`requestAnimationFrame` damped interpolation + corner-weighted `skewY` bend on interior sheets only while covers stay rigid); hover corner-peel triangular fold preview + subtle floating `Flip`/`Back` edge cue; dynamic left/right/bottom stacked paper thickness edges; elevated animating-sheet `z-index` tracking + `translateZ(0.6px)` face separation preventing flicker/clipping/mirroring; unclipped right-edge sticky tabs anchored dynamically outside the cover AND page stack (`calc(100% + rightStackPx)` on Front Cover, `calc(100% + 8px)` when open, `calc(50% + 8px)` on Back Cover); responsive horizontal index tab bar below `< 1080px`; added `End` key support.
  - `src/index.css` — Added hardcover bevel/hinge board framing, multi-layer paper stack edge gradients, embossed tab shadows, soft flex keyframes, and floating edge cue animations.
  - `PROMPT.md`, `AILOG.md` — Logged Prompt 25 and Entry 20.
- **Content Integrity:** All existing `Guidebook.tsx` text, artwork, SVGs, live demos, fonts, colors, and navigation links remain untouched.

## [2026-12-23] — Entry 21: True Diagonal Soft Paper Curl Engine for Interior Pages
- **Root Cause:** Single flat CSS `rotateY()` rectangles visually read as stiff cardboard even with skew/easing.
- **Files Updated:**
  - `src/components/Flipbook3D.tsx` — Kept Front & Back Covers as rigid, heavy `rotateY` hardcover boards, while replacing interior sheet flips (`sheets[1..4]`, Pages 02–09) with a true Turn.js/Flipsnack-style **2-circle spine-tethered diagonal corner-peel & curved fold engine**:
    - Exact Sutherland-Hodgman half-plane `clip-path` polygons split flat remaining front page from the curled folded backside.
    - Pure rigid 2D reflection (`translate + rotate(±2α)`) keeps curled backside typography and SVGs razor-sharp and upright with zero mirroring.
    - Live diagonal corner-peel preview on hover, silky rAF damped pointer drag, graceful curved arc completion on click/arrow keys, cylindrical specular highlight crest, floating flap drop-shadow, and cast shadow onto the revealed underlying page.
    - No external Flipsnack iframe widgets embedded (100% offline-ready for Web + Windows `.EXE`).
  - `PROMPT.md`, `AILOG.md` — Logged Prompt 26 and Entry 21.

## [2026-12-23] — Entry 22: Looping Feature Walkthrough GIFs & Fullscreen Cinema Lightbox
- **Files Created:**
  - `src/components/BookFeatureClips.tsx` — 8 lightweight, 100% offline HiDPI Canvas looping feature-demo animations (`cur-import`, `video-extract`, `ultra-fx`, `hotspot-test`, `inf-export`, `win-setup`, `loopback-auth`, `cloud-sync`) rendered as clickable `BookClipCard` thumbnails inside the flipbook pages, plus a portal-based `BookClipLightbox` fullscreen cinema viewer (`Play/Pause`, `Replay`, timeline scrubber, `0.5×/1×/1.5×` speed, Prev/Next clip browsing, `Esc`/`Space`/Arrow keys, step captions, `prefers-reduced-motion` support).
- **Files Updated:**
  - `src/pages/Guidebook.tsx` — Embedded all 8 clickable GIF demo cards across interior Pages 03–10 (`data-no-flip="true"`) and mounted `BookClipLightbox`.
  - `src/components/Flipbook3D.tsx` — Guarded keyboard shortcuts when `document.body.dataset.clipLightboxOpen === "true"` so arrow keys browse demos without flipping book pages underneath.
  - `PROMPT.md`, `AILOG.md` — Logged Prompt 27 and Entry 22.

## [2026-12-23] — Entry 23: Extra Visual GIF Tutorial Pages (Pages 08–11) — 8 Hands-On Step-by-Step UI Demos
- **Files Updated:**
  - `src/components/BookFeatureClips.tsx` — Added 8 new realistic end-to-end UI tutorial walkthrough animations (`upload-cur-ui`, `hotspot-editor-ui`, `apply-effect-ui`, `timeline-fps-ui`, `export-zip-ui`, `video-trim-ui`, `win-inf-install-ui`, `win-mouse-props-ui`), bringing the Fullscreen Cinema Lightbox library to **16 practical demos**. Added `size="tall"` (`h-[144px]`) card display mode for the extra tutorial spreads. Updated `win-setup` / `loopback-auth` / `cloud-sync` page labels to `Page 12` / `Page 13` / `Page 14`.
  - `src/pages/Guidebook.tsx` — Expanded flipbook from 6 sheets (10 pages) to **8 physical sheets (14 pages + Front/Back Covers)** by adding **2 extra soft-paper Visual Tutorial sheets** (`Pages 08–11`) with a new **`Demos`** sticky right-edge index tab. Updated Chapter Index TOC targets and renumbered Desktop (`12–13`) and Colophon (`14`) spreads.
  - `src/components/Flipbook3D.tsx` — Refined 8-sheet stacked thickness scaling and slightly tightened sticky tab vertical gap so all 7 right-edge tabs (`Cover`, `Start`, `FX Lab`, `Export`, `Demos`, `Desktop`, `Colophon`) sit balanced and unclipped outside the book edge.
  - `PROMPT.md`, `AILOG.md` — Logged Prompt 28 and Entry 23.

## [2026-12-23] — Entry 24: Privacy-First Cookie Preferences & Opt-In Feature Updates Popup
- **Files Created:**
  - `src/components/CookieConsentModal.tsx` — Non-intrusive first-visit banner (`Allow All`, `Essential Only`, `Manage`), full Preferences & Updates modal (`Essential Local Storage`, `Preferences & Flipbook Progress`, `Feature Update Alerts`), and opt-in `What's New · v1.1.6` in-app release alert linking directly to the 3D Field Manual and GitHub Releases for email notifications (zero ad trackers, zero dark patterns, strictly `localStorage`).
- **Files Updated:**
  - `src/App.tsx` — Mounted global `CookieConsentManager`.
  - `src/pages/Landing.tsx` & `src/pages/Guidebook.tsx` — Added `Cookie Settings` link to both footers so users can edit/withdraw consent anytime; `Guidebook.tsx` saves/restores the last spread **only** when `preferences` consent is enabled.
  - `VERSION.md`, `PROMPT.md`, `AILOG.md` — Synced `v1.1.6` changelog details including the 14-page 3D Field Manual, 16 fullscreen feature GIF demos, soft paper curl engine, loopback desktop Google login, and Cookie Preferences manager.
- **CAPTCHA Recommendation:** Do **not** put Cloudflare Turnstile or Google reCAPTCHA on general site visits or the flipbook (hurts UX/SEO and static GitHub Pages cannot verify server secrets). Only add **Cloudflare Turnstile** later if a public backend form receives spam.


## [2026-12-23] — Entry 25: Daylight Dial Rotary Theme Knob, Flipbook Search/Thumbnails & Try in Editor
- **Files Created:**
  - `src/components/ui/daylight-dial.tsx` — Zero-dependency Canvas 2D rotary theme knob (`pixel moon ↔ pixel sun` morph, spring physics, pointer drag/click/wheel/keyboard support, `prefers-reduced-motion` aware).
  - `src/components/ThemeDialButton.tsx` — Header pill button opening a portal dialog hosting `<DaylightDial />`, live `Night Studio / Twilight / Daylight · XX%` readout, and quick preset buttons.
- **Files Updated:**
  - `src/index.css`, `src/components/GlassPanel.tsx`, `src/components/TypingHeroText.tsx` — Added warm archival `html[data-theme="light"]` surface/ink/scrollbar styles without changing dark mode.
  - `src/App.tsx` — Added persisted `themeMode` (`cas_theme_mode`) & live `daylightProgress` (`--daylight`) smoothly interpolating the app background gradient, plus `createStarterCursorFrame()` and `handleTryInEditor(target)`.
  - `src/pages/Landing.tsx` — Mounted `<ThemeDialButton />` beside `Guidebook` and refined Daylight mode contrast across header, banner, and footer.
  - `src/components/Flipbook3D.tsx` — Exported `FlipbookSearchItem` and added inline **Quick Search** (chapter/tool/GIF jump chips) + scrollable **Page Thumbnail Strip** (`Cover` through `Back`) with dark & daylight contrast.
  - `src/pages/Guidebook.tsx` — Mounted `<ThemeDialButton />`, interpolated reading desk gradient live with `daylightProgress`, indexed all 14 pages + GIF demos in `searchItems`, and added `Try Upload` / `Try Hotspot` / `Try in Editor` buttons (`data-no-flip="true"`) on Pages 03, 05, 06, 08, 09, and 10.
  - `VERSION.md`, `PROMPT.md`, `AILOG.md` — Documented Prompt 30, Entry 25, and updated `v1.1.6` changelog notes.


## [2026-12-23] — Entry 26: Venom Button Sign-In Effect, Dedicated Support Page & Update Subscriptions
- **Files Created:**
  - `src/components/ui/venom-button.tsx` — Zero-dependency WebGL2 symbiote liquid tendril `VenomButton` (`reachRadius = 110px`, magnetic grasping tendrils, specular rim lighting, reduced-motion fallback) plus portal-based fullscreen `VenomFloodOverlay` / `triggerVenomFlood()`.
  - `src/db/support.ts` — Firestore CRUD layer with structured `handleFirestoreError` JSON logging for `support_tickets` and `update_subscribers` plus offline/guest `localStorage` fallback.
  - `src/pages/Support.tsx` — Full Support & Updates page featuring 48–72 hour SLA ticket form, guest `mailto:` email fallback, owner triage view (`open → in_progress → resolved`), opt-in feature update subscriptions (`Web Studio`, `Windows .EXE`, `3D Field Manual`), and cookie alert sync.
- **Files Updated:**
  - `firebase-blueprint.json`, `firestore.rules`, `DRAFT_firestore.rules` — Added `SupportTicket` and `UpdateSubscriber` schemas + hardened Eight-Pillars Firestore rules with strict PII isolation and verified `isAdmin()` check (`email_verified == true`), and deployed rules via Firebase RPC.
  - `src/components/AuthModal.tsx`, `src/pages/Landing.tsx`, `src/pages/Guidebook.tsx`, `src/App.tsx` — Wired `VenomButton` + fullscreen `VenomFloodOverlay` on Google Sign-In, added `support` route, header/footer `Support & Updates` links, and updated `VERSION.md` (`v1.1.6`).

## [2026-12-23] — Entry 27: Free-Percentage Daylight Dial Lock & Background Theme Color Palette
- **Files Created:**
  - `src/lib/themePalettes.ts` — 12 curated background theme palettes (`Espresso Amber`, `Obsidian Violet`, `Midnight Ocean`, `Forest Slate`, `Crimson Velvet`, `Cyber Indigo`, `Deep Lagoon`, `Warm Bronze`, `Rosewood Dusk`, `Graphite Steel`, `Aurora Mint`, `Copper Sunset`) plus custom hex tinting, `mixHex`, `buildShellGradient`, and `buildDeskGradient`.
- **Files Updated:**
  - `src/components/ui/daylight-dial.tsx` — Added `freePosition` & `initialProgress` props, prevented `commitIfResting` from snapping back to `0%` / `100%` in free-position mode, and added `lastEmittedRef` echo guard so dragging, scroll wheel, arrow keys, slider, and presets lock cleanly at any exact percentage (`0%–100%`).
  - `src/components/ThemeDialButton.tsx` — Upgraded popover with exact percentage display pill, fine-tune `0%–100%` range slider, `Night` / `50%` / `Daylight` presets, 12-swatch Background Color Palette grid, custom `<input type="color">` picker, and Reset button.
  - `src/App.tsx`, `src/pages/Landing.tsx`, `src/pages/Guidebook.tsx`, `src/pages/Support.tsx` — Persisted `cas_daylight_progress`, `cas_bg_theme_id`, and `cas_bg_custom_hex` in `localStorage`, derived `themeMode` smoothly, exported `--cas-bg-0/1/2` CSS vars, and applied live palette gradients globally across the Studio shell and 3D Field Manual reading desk.
  - `PROMPT.md`, `AILOG.md`, `VERSION.md` — Documented Prompt 32, Entry 27, and `v1.1.6` notes.

## [2026-12-23] — Entry 28: Video-to-Cursor Auto-Fit Crop & 5 New Animated Ultra Presets
- **Files Updated:**
  - `src/services/videoProcessor.ts` — Added high-res working buffer (`up to 384px`), union opaque bounding-box **Auto-Fit Cursor** crop across all sampled frames (with jitter-free `12%` padded framing so tiny pointers inside wide videos fill the canvas crisply), manual `zoomScale` (`1.0×–4.0×`), and post-scale neon glow rendering.
  - `src/components/VideoToFramesExtractorModal.tsx` — Raised default `canvasResolution` from `32px` to **`64px`**, added `96×96` and `128×128` HD options, added **Auto-Fit Cursor** checkbox + **Zoom** slider, clamped hotspot coordinates on resolution change, and enlarged the loop preview to `96×96px`.
  - `src/engine/effects/index.ts`, `src/engine/effects/advancedPresets.ts`, `src/engine/effects/presetRegistry.ts`, `src/components/EffectGallery.tsx` — Added 5 seamless, offline-safe procedural `ULTRA` animation presets inspired by the user's `cursors-4u` references: **Christmas Aurora**, **Spiralized Vortex**, **Starlight Glitter**, **Rainbow Comet**, and **Neon Pulse Ribbon** (with live animated gallery previews).
  - `PROMPT.md`, `AILOG.md`, `VERSION.md` — Logged Prompt 33, Entry 28, and `v1.1.6` notes.

## [2026-12-23] — Entry 29: Reload-Safe Hash Routing & Active Editor/Flipbook Session Persistence
- **Files Updated:**
  - `src/App.tsx` — Added URL hash routing (`#/guidebook`, `#/support`, `#/gallery`, `#/dashboard`, `#/settings`, `#/legal/:section`, `#/editor`) synced with `localStorage` (`cas_last_page`, `cas_last_legal_section`, `cas_active_project_v1`) and `hashchange` listener so browser reloads and Back/Forward restore the exact active view safely on both GitHub Pages and Electron `.EXE`.
  - `src/pages/Editor.tsx` — Added optional debounced `onProjectChange` sync so live edits (frames, preset, easing, duration) survive page reloads cleanly.
  - `src/pages/Guidebook.tsx` — Persisted active spread & mobile page in `sessionStorage` for seamless tab reloads while keeping long-term `localStorage` memory gated behind Cookie Preferences consent.
  - `PROMPT.md`, `AILOG.md`, `VERSION.md` — Documented Prompt 34, Entry 29, and `v1.1.6` notes.

## [2026-12-23] — Entry 30: `v1.1.6` Release Prep — CI/CD Windows `.EXE` Release Notes & Website Version Log
- **Files Updated:**
  - `.github/workflows/build-windows-exe.yml` — Added full `v1.1.6` release notes & release title (`Cursor Animator Studio ${{ github.ref_name }}`) to `softprops/action-gh-release@v2` covering every new Web & Desktop feature plus SHA-256 verification guidance.
  - `src/pages/LegalCenter.tsx` — Added comprehensive **`v1.1.6 — December 2026 (Latest Release)`** card (plus `v1.1.5` & `v1.1.4`) to the website Version History tab with a direct Windows `.EXE` downloads link.
  - `src/components/CookieConsentModal.tsx` — Updated `What's New · v1.1.6` alert copy with all major release highlights.
  - `public/sw.js` — Bumped service worker cache from `v4` to **`v5`**.
  - `PROMPT.md`, `AILOG.md` — Logged Prompt 35 & Entry 30.
- **Note:** `package.json` and `package-lock.json` are already synced at `1.1.6`. Pushing to `main` updates GitHub Pages; creating & pushing tag `v1.1.6` triggers the Windows Setup + Portable `.EXE` CI/CD release build.

## [2026-12-25] — Entry 31: Web Dev CSS/JS/HTML Export, Full Message Support/Subscriber Alerts & `/api/notify` Relay
- **Files Created:**
  - `src/lib/webCursorExport.ts` — Pure zero-dependency generator producing **Static CSS** (`.cur` base64), **Animated CSS** (`@keyframes` + `steps(1, end)`), **Animated JS** (touch-safe, `prefers-reduced-motion` safe, hotspot-aligned IIFE with `window.CASCursor.destroy()`), and **Standalone HTML Demo** (escaped title, inline status toggle without `alert()`).
- **Files Updated:**
  - `src/components/ExportModal.tsx` — Upgraded the CSS format card to **Web Code (CSS / JS / HTML)** (`WEB DEV` badge) with 4 sub-mode buttons, multi-frame batch selector + FPS/Delay override for animated modes, live animated Hover & Test Sandbox, Copy button, and format-matched `.css` / `.js` / `.html` download.
  - `server.ts` & `.env.example` — Added optional, rate-limited, validated, HTML-escaped `POST /api/notify` supporting `RESEND_API_KEY` and `BREVO_API_KEY` via server-side `process.env` (no hardcoded secrets, no API-key UI). Delivers full message/comment text cleanly or returns `{ delivered: false, reason: "no_email_provider" }` safely when unconfigured.
  - `src/db/support.ts` — Added resilient `sendEmailNotification()` helper with short timeout and silent static/offline fallback.
  - `src/pages/Support.tsx` — Removed `line-clamp-2` truncation so full ticket messages always display (`whitespace-pre-wrap break-words`), added **Copy Message** & Owner **Reply via Email** (`mailto:` with quoted original message) buttons, added confirmation card full-message preview + email relay status + `mailto:` copy option, added optional **Comment / Feature Request** field on the Subscribe form (mirrored into `support_tickets` so zero `firestore.rules` changes needed), and added opt-in **Browser Notifications** (`Notification.requestPermission()`).
  - `PROMPT.md`, `AILOG.md`, `VERSION.md` — Logged Prompt 36 & Entry 31.

## [2026-12-25] — Entry 32: Global URL Migration (`anshukashyapdev.blogspot.com`) & Free (Sign-In Required) Messaging
- **Objective:** Replaced every occurrence of the legacy Blogspot developer hub domain across the entire repository with `https://anshukashyapdev.blogspot.com`, wired all 4 official policy/support URLs (`privacy-policy.html`, `terms-of-use.html`, `code-signing-policy.html`, `support.html`), and standardized `"Free to use • Free account sign-in required"` messaging without altering app logic, auth flow, layout, or styling.
- **UI & Pages Updated:** `src/components/CreatorBanner.tsx`, `src/components/PolicyModal.tsx`, `src/components/AuthModal.tsx`, `src/pages/Landing.tsx`, `src/pages/LegalCenter.tsx`, `src/pages/Guidebook.tsx`, `src/pages/Support.tsx`.
- **Windows `.EXE` / Electron Metadata Updated:** `package.json`, `electron-builder.yml`, `electron/installer.nsh`, `electron/firstLaunchDialog.cjs`, `electron/main.cjs`.
- **HTML / SEO / Downloads Updated:** `index.html`, `public/downloads/index.html`.
- **Legal, Docs & GitHub Config Updated:** `LICENSE`, `.github/FUNDING.yml`, `.github/workflows/build-windows-exe.yml`, `PRIVACY_POLICY.md`, `SECURITY.md`, `DISCLAIMER.md`, `README.md`, `UIACK.md`, `VERSION.md`, `PROMPT.md`, `AILOG.md`.
- **Rebuild Note:** Yes — the Windows `.EXE` **must be rebuilt** (pushing a new release tag to run `.github/workflows/build-windows-exe.yml`) so the updated URL, Help menu items, first-launch dialog, NSIS installer metadata, and bundled `dist/index.html` appear inside downloadable installers.

## [2026-12-25] — Entry 33: Split Dedicated Project Page URL & Developer Hub URL
- **Project Page (`https://anshukashyapdev.blogspot.com/p/cursor-animator-studio.html`):** Wired into `index.html` (`canonical`, `og:url`, JSON-LD `url`), `package.json` (`homepage`), `electron/installer.nsh` (Welcome, Finish link, `customInit`, `URLInfoAbout`), `electron/firstLaunchDialog.cjs` (`Project Page` button & allowlist), `electron/main.cjs` (Help menu), `src/components/CreatorBanner.tsx`, `src/components/PolicyModal.tsx` (Share Link), `src/pages/Landing.tsx`, `src/pages/Guidebook.tsx`, `src/pages/LegalCenter.tsx`, `public/downloads/index.html`, `.github/workflows/build-windows-exe.yml`, and `README.md`.
- **Developer Hub (`https://anshukashyapdev.blogspot.com`):** Preserved for author credits, `author.url` JSON-LD, `package.json` `author`, `LICENSE`, `.github/FUNDING.yml`, Sponsor, and **More Projects** links.
- **Verification:** Re-confirmed zero legacy old-domain occurrences; clean build & TypeScript check.

## [2026-12-25] — Entry 34: Version Bump to `v1.1.7` & Release Prep
- **Files Updated:** `package.json`, `package-lock.json` (synced via `npm install --package-lock-only`), `index.html` (`softwareVersion: "1.1.7"`), `src/components/CookieConsentModal.tsx` (`CURRENT_APP_VERSION = "1.1.7"` + updated What's New copy), `src/components/BookFeatureClips.tsx` (`Setup v1.1.7`), `src/pages/LegalCenter.tsx` (added `v1.1.7` Latest Release card), `public/sw.js` (`cursor-animator-studio-v6`), `.github/workflows/build-windows-exe.yml` (added `v1.1.7` release highlights), `SECURITY.md`, `VERSION.md`, `README.md`, `PROMPT.md`, `AILOG.md`.
- **Verification:** `npm ci --dry-run --ignore-scripts`, `npm run lint` (`tsc --noEmit`), and production build passed cleanly. Ready to sync to `main` and publish tag **`v1.1.7`**.

## [2026-12-25] — Entry 35: Advanced SEO Schema, 4 Crawlable Guide Pages & Interactive FAQ Page
- **Files Created:**
  - `public/guides/index.html` — Static crawlable Guides & Detailed FAQ hub with Problem vs. Legacy Software table, `FAQPage` + `BreadcrumbList` JSON-LD.
  - `public/guides/video-to-ani-cursor.html` — MP4/WebM to `.ANI` step-by-step guide with `HowTo` schema.
  - `public/guides/how-to-install-ani-cursor-windows-11.html` — Windows 11/10 install (`install.inf` & `main.cpl`) & revert guide with `HowTo` schema.
  - `public/guides/custom-animated-cursor-css-js.html` — Web Developer CSS / `@keyframes` / JS Player / HTML Demo guide with `HowTo` schema.
  - `src/pages/GuidesFaq.tsx` — Interactive, searchable, category-filtered in-app FAQ & Problem-Solver Guides page (`#/faq`) supporting Daylight Dial & Background Color Palette.
- **Files Updated:** `index.html` (optimized `<title>` / `<meta name="description">`, `og:locale`, image alt tags, `@graph` JSON-LD with `SoftwareApplication` + `HowTo` + `FAQPage`), `public/sitemap.xml` (all 6 live URLs, updated `lastmod`), `src/App.tsx` (`#/faq` route), `src/pages/Landing.tsx` (footer `Guides & FAQ` link), `public/downloads/index.html` (top `Guides & FAQ` link), `README.md` (Why Switch summary + guide links).

## [2026-12-25] — Entry 36: PageSpeed Insights & Lighthouse Optimizations
- **Assets Optimized:** Compressed `src/assets/logo.png` (`500×500 280 KiB → 192×192 17 KiB`, saving `263 KiB`) and `public/logo.png` (`500×500 280 KiB → 94 KiB`, saving `186 KiB`).
- **Console Error Eliminated (Best Practices `96 → 100`):** Removed unused `getDocFromServer` import and auto-invoked `testConnection()` startup ping in `src/db/firebase.ts` that caused anonymous `firestore.googleapis.com` `ERR_TIMED_OUT` errors.
- **Render-Blocking Fonts Removed:** Moved Google Fonts out of `src/index.css` `@import` into `index.html` using `preconnect` + non-blocking `<link rel="preload" as="style" onload="...">` + `<noscript>` fallback.
- **LCP & CLS Fixed (Performance + Agentic Browsing `1/2 → 2/2`):** Updated `src/components/TypingHeroText.tsx` to paint `<h1>Animate Windows Cursors</h1>` immediately on frame 1 and keep the subtitle typing animation inside a CSS `grid` stack overlaid on an invisible full-text sizer (zero pixel shift).
- **Sequential Heading Hierarchy (Accessibility `98 → 100`):** Promoted `src/components/UploadZone.tsx` (`<h3> → <h2>`) and `src/pages/Landing.tsx` video banner (`<h4> → <h2>`).
- **Explicit Image Dimensions & Loading Hints:** Added `width`/`height`, `decoding="async"`, `fetchPriority="high"` (hero logo), and `loading="lazy"` (below-the-fold logos & thumbnails) in `src/pages/Landing.tsx` and `src/components/CreatorBanner.tsx`.
- **Code Splitting & Build Target:** Converted 8 secondary pages + `AuthModal` in `src/App.tsx` and `VideoToFramesExtractorModal` + `PolicyModal` in `src/pages/Landing.tsx` to `React.lazy()` + `<Suspense>`, and set `target: 'es2020'` + `minify: 'esbuild'` in `vite.config.ts`.

## [2026-12-25] — Entry 37: Fix Prohibited `aria-label` on Hero `<p>` (`Accessibility 95 → 100`, `Agentic browsing 1/2 → 2/2`)
- **Live Result After Entry 36:** Both Mobile & Desktop PageSpeed Insights jumped to **Performance `100`**, **Best Practices `100`**, **SEO `100`** (`FCP 0.9s`, `LCP 0.9s`, `TBT 0ms`, `CLS 0.02`).
- **Fix (`src/components/TypingHeroText.tsx`):** Removed prohibited `aria-label` from `<p>` (`aria-prohibited-attr`) and exposed the full paragraph text inside the `opacity-0` layout sizer span (with the visual typing overlay kept `aria-hidden="true"`), keeping zero CLS while making the accessibility tree clean for both screen readers and AI agents.

## [2026-12-29] — Entry 38: Single-Row Header Dropdown, Unified Sign-In Copy & Procedural Sample Cursor
- **Single-Row Header (`src/pages/Landing.tsx`):** Replaced wrapping header with a `flex-nowrap` desktop row keeping `Guidebook`, Theme Dial, `Gallery`, `My Projects`, **`More` dropdown** (`Settings`, `Support & Updates`, `Windows Installer (.EXE)`, conditional `Install Web App (PWA)`, `Live Web App`), and `Google Sign-In` / user profile on one line. Added outside-click + `Escape` close handling and a collapsible mobile menu drawer (`lg:hidden`).
- **Unified Sign-In Copy:** Updated `src/components/CreatorBanner.tsx` to `"Free to use • No sign-in required for local exports (Google Sign-In optional for Cloud Sync & Gallery)"` and aligned `src/components/AuthModal.tsx`, `src/pages/GuidesFaq.tsx`, `index.html`, `public/downloads/index.html`, `public/guides/index.html`, `package.json`, `README.md`, `electron/installer.nsh`, `electron/firstLaunchDialog.cjs`, and `.github/workflows/build-windows-exe.yml`.
- **Procedural Demo Cursor (`src/lib/sampleCursor.ts`, `src/components/UploadZone.tsx`):** Added zero-dependency Canvas generators for a 64×64 static studio pointer (`Auto-Animate`) and a 4-frame animated sparkling pointer (`Manual Frames`), wired to a subtle **"Try Sample Cursor"** button (`e.stopPropagation()` so it loads straight into the Editor without opening the file picker).

## [2026-12-29] — Entry 39: Cloudflare Workers AI Preset Assistant
- **New Component (`src/components/AIPresetAssistant.tsx`):** Connects directly to `https://cursorstudio.prompthink.workers.dev` via `POST` (`{ prompt }`) with a 15s `AbortController` timeout (explicit abort reason). Safely parses `{ speed, effect, color }` whether returned directly, inside `choices[0].message.content` / `choices[0].text`, `result.response`, markdown JSON fences, or embedded `{...}` blocks. Sanitizes hex colors / color keywords, maps speed descriptors/multipliers/ms onto `{ speed, durationMs }`, and fuzzy-maps effect names onto all built-in `EffectPreset` IDs.
- **Studio Wiring (`src/pages/Editor.tsx`):** Mounted `<AIPresetAssistant onApplySuggestion={handleApplyAiPreset} />` above the right-panel mode switcher so it is available across `Auto-Animate`, `Manual`, and `Advanced Studio`. Applying updates `speed`, `selectedColor` + `project.palette`, and either `selectedPreset` + `totalDurationMs` (Auto mode) or uniform per-frame durations (Manual mode), with toast feedback. Existing `GeminiAssistant` and Theme Dial remain untouched.
- **Landing Quick-Start (`src/pages/Landing.tsx`, `src/App.tsx`):** Extended `handleCreateProjectFromFrames` with optional `initialOverrides` (`effect_preset`, `total_duration_ms`, `palette`) and mounted a compact `<AIPresetAssistant compact applyButtonLabel="Apply & Open Studio" />` below `UploadZone` in `Auto-Animate` and `Manual Frames` tabs so users can launch a procedural sample cursor directly into the Editor with the AI suggestion pre-applied.
