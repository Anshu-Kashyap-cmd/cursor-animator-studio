# VERSION.md — Cursor Animator Studio Release History

> **Current Release (`package.json`):** `v1.1.7` (2026-12-25)
> **Previous Tagged Release:** [`v1.1.6`](https://github.com/Anshu-Kashyap-cmd/cursor-animator-studio/releases/tag/v1.1.6)
> **All Windows Downloads:** [GitHub Pages archive](https://anshu-kashyap-cmd.github.io/cursor-animator-studio/downloads/)
> **Maintainer:** Anshu Kashyap ([https://anshukashyapdev.blogspot.com](https://anshukashyapdev.blogspot.com))
> **License:** MIT — Free to use • Free account sign-in required

---

## Upcoming / Ready to Tag & Publish — `v1.1.7` (2026-12-25)
- **Web Developer Code Export (`src/lib/webCursorExport.ts`, `src/components/ExportModal.tsx`):** Export **Static CSS**, **Animated CSS (`@keyframes`)**, zero-dependency **Animated JS Player**, or a **Standalone HTML Demo** with live hover preview, Copy Code, and `.css`/`.js`/`.html` downloads.
- **Full-Message Support & Subscriber Notifications (`src/pages/Support.tsx`, `src/db/support.ts`, `server.ts`):** Removed truncation across tickets, added **Copy Message** & Owner **Reply via Email**, optional subscriber comments + opt-in **Browser Notifications**, and server-side email relay (`POST /api/notify`).
- **Official Project Page & Developer Hub Migration:** Separated Project Page (`https://anshukashyapdev.blogspot.com/p/cursor-animator-studio.html`) and Developer Hub (`https://anshukashyapdev.blogspot.com`) across Web, SEO, Electron/NSIS installer metadata, Help menu, first-launch dialog, and docs, plus all 4 policy/support links.
- **Professional Free Sign-In Copy & Version Sync:** Updated copy to *"Free to use • Free account sign-in required"*, bumped `package.json`, `package-lock.json`, `index.html`, `sw.js` (`v6`), `CookieConsentModal`, and `LegalCenter` to **`1.1.7`**.

---

## Published Release — `v1.1.6` (2026-12-23)
- **Interactive 3D Field Manual (`src/pages/Guidebook.tsx`, `src/components/Flipbook3D.tsx`):** 8 physical sheets (14 pages + rigid embossed Front & Back Hardcovers) with true diagonal soft paper curl, hover corner-peel preview, damped drag physics, stacked paper edges, and 7 unclipped right-edge index tabs (`Cover`, `Start`, `FX Lab`, `Export`, `Demos`, `Desktop`, `Colophon`).
- **16 Looping HD Feature GIF Demos (`src/components/BookFeatureClips.tsx`):** Dedicated Visual Tutorial spreads (`Pages 08–11`) plus inline clips on Pages 03–07 & 12–14 with a Fullscreen Cinema Lightbox (`Play/Pause`, scrubber, speed control, `Prev/Next`, keyboard shortcuts).
- **Privacy-First Cookie Preferences & Opt-In Updates (`src/components/CookieConsentModal.tsx`):** Local-only consent banner, preferences popup, `Cookie Settings` footer links, opt-in Flipbook progress memory, and opt-in `What's New` in-app alert.
- **Adjustable Daylight Dial & Background Theme Palette (`src/components/ui/daylight-dial.tsx`, `src/components/ThemeDialButton.tsx`, `src/lib/themePalettes.ts`):** Interactive rotary `Night ↔ Daylight` knob with real-time pixel moon/sun morph, exact `0%–100%` percentage lock & persistence (slider + `Night` / `50%` / `Daylight` presets), and a **12-swatch + Custom Color** background palette selector that live-blends across the Studio shell, Support page, and 3D Field Manual reading desk.
- **Flipbook Quick Search, Page Thumbnail Strip & Try in Editor (`src/components/Flipbook3D.tsx`, `src/pages/Guidebook.tsx`):** Searchable chapter/GIF index with 1-click jump chips, scrollable spread thumbnail strip, and chapter `Try in Editor` / `Try Upload` / `Try Hotspot` buttons that launch straight into the editor with a starter pointer frame.
- **Venom Button Sign-In Effect (`src/components/ui/venom-button.tsx`, `src/components/AuthModal.tsx`):** WebGL2 liquid symbiote tendrils that reach toward the cursor on `Google Sign-In` plus a brief fullscreen symbiote flood transition on sign-in (works on Web & Windows `.EXE`).
- **Support Page & Feature Update Subscriptions (`src/pages/Support.tsx`, `src/db/support.ts`, `firestore.rules`):** Dedicated Support form with **48–72 hour email response SLA**, ticket tracking (with verified owner triage view), direct email fallback for guests, and opt-in release notification subscriptions synced with `update_subscribers` & in-app alerts.
- **Video-to-Cursor Auto-Fit Zoom & HD Sizing (`src/services/videoProcessor.ts`, `src/components/VideoToFramesExtractorModal.tsx`):** High-res union bounding-box auto-crop removes empty video margins so extracted cursors fill the canvas crisply, paired with **`64×64` default** (`32 / 48 / 64 / 96 / 128 px` options) and a manual **`1.0×–4.0×` Zoom** slider.
- **5 New `ULTRA` Animated Effect Presets (`src/engine/effects/advancedPresets.ts`, `presetRegistry.ts`, `EffectGallery.tsx`):** Added offline procedural silhouette presets **Christmas Aurora**, **Spiralized Vortex**, **Starlight Glitter**, **Rainbow Comet**, and **Neon Pulse Ribbon** with live animated previews in the Visual Preset Gallery.
- **Reload-Safe Page & Session Persistence (`src/App.tsx`, `src/pages/Editor.tsx`, `src/pages/Guidebook.tsx`):** URL hash routing (`#/guidebook`, `#/support`, `#/editor`, `#/legal/:section`, etc.) + `localStorage` / `sessionStorage` recovery keeps users on the exact same page, legal tab, flipbook spread, and active Editor project after refreshing the browser (safe on both GitHub Pages & Windows `.EXE`).
- **Desktop Loopback Google Sign-In (`electron/main.cjs`, `src/components/AuthModal.tsx`):** Strict `127.0.0.1` loopback server for reliable Firebase Auth popups inside installed Windows `.EXE` builds.
- **Lockfile Sync (`package-lock.json`):** Resynced with `package.json` (`1.1.6`) to resolve GitHub Actions `npm ci` mismatch.
- **Web Developer Code Export (`src/lib/webCursorExport.ts`, `src/components/ExportModal.tsx`):** Export **Static CSS**, **Animated CSS (`@keyframes`)**, zero-dependency **Animated JS Player** (touch & reduced-motion safe, `window.CASCursor.destroy()`), or a **Standalone HTML Demo** with live animated hover testing, Copy Code, and `.css`/`.js`/`.html` downloads.
- **Full-Message Support & Subscriber Notifications (`src/pages/Support.tsx`, `src/db/support.ts`, `server.ts`):** Removed message truncation across tickets, added **Copy Message** and Owner **Reply via Email** (with quoted original message), added optional **Subscriber Comment** box + opt-in **Browser Notifications**, and added optional env-configured `POST /api/notify` email relay (Resend/Brevo) with clean static/offline fallback.
- **Global URL Migration & Free (Sign-In Required) Copy Update:** Separated dedicated Project Page (`https://anshukashyapdev.blogspot.com/p/cursor-animator-studio.html` — `canonical`, `og:url`, JSON-LD `url`, `package.json` `homepage`, NSIS `URLInfoAbout`/Finish link, Electron Help menu & first-launch dialog) and Developer Hub (`https://anshukashyapdev.blogspot.com` — author credit / More Projects) plus official Privacy, Terms, Code Signing Policy, and Support pages. Refined product messaging to `"Free to use • Free account sign-in required"`.

---

## Platform Compatibility Matrix
| Target | Status | Entry / Artifact |
|---|---|---|
| **GitHub Pages (Primary Live Site)** | Active | `https://anshu-kashyap-cmd.github.io/cursor-animator-studio/` |
| **Windows Downloads Archive** | Active | `https://anshu-kashyap-cmd.github.io/cursor-animator-studio/downloads/` |
| **Web Studio (AI Studio — separate)** | Active | `https://cursor-animator-studio.ai.studio` |
| **PWA (Offline / Installable)** | Active | `public/manifest.json` + `public/sw.js` (`v5`) |
| **Windows 10/11 (x64 Setup `.EXE`)** | Published (`v1.1.5`) | `Cursor.Animator.Studio-Setup-1.1.5-x64.exe` |
| **Windows 10/11 (x64 Portable `.EXE`)** | Published (`v1.1.5`) | `Cursor.Animator.Studio-Portable-1.1.5-x64.exe` |

---

## Current Release — `v1.1.5` (2026-12-22)

- **GitHub Release:** https://github.com/Anshu-Kashyap-cmd/cursor-animator-studio/releases/tag/v1.1.5
- **Auto-updating website:** https://anshu-kashyap-cmd.github.io/cursor-animator-studio/ — updated by pushes to `main` through the GitHub Pages Actions workflow.
- **Separate AI Studio host:** https://cursor-animator-studio.ai.studio — Google AI Studio publishes Build-mode apps to managed Cloud Run. Update the app there and click **Publish** to republish; this repository's workflows do not deploy to that host. See [Google's publishing guide](https://aistudio.google.com/docs/aistudio-deploying).
- **Setup installer:** `Cursor.Animator.Studio-Setup-1.1.5-x64.exe`
- **Portable app:** `Cursor.Animator.Studio-Portable-1.1.5-x64.exe`
- **Checksums:** `SHA256SUMS.txt` is attached to the release. Verify the downloaded `.EXE` against it before running.
- **Installation test:** Download the **Setup installer** to test the Windows installation wizard, install-location selection, and shortcuts. The **Portable app** runs without installation and does not test the installer wizard.
- **Logo fix:** React app logos are imported as bundled Vite assets so the packaged Electron app loads them from its `dist/assets` folder instead of relying on a relative public-file URL.
- **Signing status:** The optional SignPath signing steps were skipped for v1.1.5; the published installers are unsigned. Windows SmartScreen may show a warning. Verify the SHA-256 checksum before running either file.
- **Build status:** GitHub Actions completed the v1.1.5 Windows build and release upload successfully. The GitHub Pages deployment also completed successfully on 2026-12-22.

### Routine update flow

1. Push website/source changes to `main`; GitHub Actions redeploys to the same GitHub Pages URL. Repository Pages settings do not need to be changed on each push.
2. To publish a new Windows installer version, bump `package.json`, create and push the matching `v*` tag, and wait for the Windows workflow to finish. The download archive lists published releases automatically.
3. To update the Google AI Studio URL, open that app in AI Studio Build mode, ensure it has the desired source, and click **Publish**. A GitHub push alone does not update that Cloud Run deployment.
4. The current workflows do not sync source between AI Studio and GitHub. If both URLs should show the same code, sync the source to both deployments.

---

## Milestone `v1.2.0` — 2026-12-21
> Historical documentation/feature milestone label; it is not the current Windows package version.

### Added
- Dedicated **Legal, Safety & Docs Center** (`src/pages/LegalCenter.tsx`) covering Privacy Policy, Terms of Service, Disclaimer, Security Policy, DMCA, About & FAQ, and Version Log.
- Gaming-console branded Windows NSIS installer assets generator (`scripts/windows/generate-installer-assets.mjs` → `build/icon.ico`, `build/installerSidebar.bmp`, `build/installerHeader.bmp`).
- Custom NSIS branding script (`electron/installer.nsh`) with Author intro, Creator Hub Finish link, and Windows Uninstall metadata.
- Permanent project continuity documentation: `PROMPT.md`, `AILOG.md`, `UIACK.md`, `VERSION.md`.

### Fixed & Improved
- **Video-to-Cursor Extractor (`videoProcessor.ts` + `VideoToFramesExtractorModal.tsx`):**
  - Prevented infinite seek hangs on frame 0 / already-at-target timestamps.
  - Added 1500ms timeout guard and proper video teardown on error.
  - Replaced `alert()` popups with clean inline error notices.
  - Removed dead duplicate `applyPixelEffects` code.
  - Added real extraction progress bar, Saturation slider, Hotspot presets (Top-Left / Center), accurate preview hotspot dot, and Play/Pause preview loop toggle.
- Updated `PolicyModal.tsx` wording to accurately reflect Guest Mode + optional Google Sign-In Cloud Sync.

---

## Milestone `v1.1.0` — 2026-12-21
### Added
- Electron Desktop Shell (`electron/main.cjs`, `electron/preload.cjs`), `electron-builder.yml`, `scripts/windows/create-dev-cert.ps1`, and `.github/workflows/build-windows-exe.yml`.
- In-app **Windows .EXE Download Dialog** (`src/components/WindowsDownloadModal.tsx`).
- SEO / Bot ranking files: `public/robots.txt`, `public/sitemap.xml`, and Schema.org `SoftwareApplication` JSON-LD in `index.html`.
- Guest Export Mode + Firebase Storage Cloud Pipeline (`src/db/cloudPipeline.ts`).
- Windows 1-Click `.INF` Auto-Installer `.ZIP` export (`src/engine/infGenerator.ts`).
- Interactive Live Playground (`src/components/LivePlayground.tsx`).
- Community Gallery & Project Forking (`src/pages/CommunityGallery.tsx`, `src/db/community.ts`).
- Hero Typing Effect (`src/components/TypingHeroText.tsx`).

### Security & Performance
- Removed hardcoded fallback Groq API key from `server.ts`.
- Removed plaintext developer passcode bypass from `src/lib/devMode.ts`.
- Hardened and deployed `firestore.rules`.
- Added Vite `manualChunks` code-splitting and dual `base` path (Web vs. Electron).

---

## Milestone `v1.0.0` — Initial Release
- Static `.CUR` and animated `.ANI` client-side binary compiler.
- Timeline editor, procedural cursor effects, and chroma-key video extractor.
- PWA manifest, icons, Network-First service worker (`cursor-animator-studio-v4`), and GitHub Pages Actions workflow.
- Responsive Creator Banner (`src/components/CreatorBanner.tsx`).
