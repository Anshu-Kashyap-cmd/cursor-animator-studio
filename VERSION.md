# VERSION.md — Cursor Animator Studio Release History

> **Current Windows Release (`package.json`):** `v1.1.5` (2026-12-22)
> **Release Tag:** [`v1.1.5`](https://github.com/Anshu-Kashyap-cmd/cursor-animator-studio/releases/tag/v1.1.5)
> **All Windows Downloads:** [GitHub Pages archive](https://anshu-kashyap-cmd.github.io/cursor-animator-studio/downloads/)
> **Maintainer:** Anshu Kashyap ([https://aicreation2026.blogspot.com](https://aicreation2026.blogspot.com))
> **License:** MIT (100% Free & Open-Source)

---

## Platform Compatibility Matrix
| Target | Status | Entry / Artifact |
|---|---|---|
| **Web Studio (AI Studio)** | Active | `https://cursor-animator-studio.ai.studio` |
| **GitHub Pages** | Active | `https://anshu-kashyap-cmd.github.io/cursor-animator-studio/` |
| **Windows Downloads Archive** | Active | `https://anshu-kashyap-cmd.github.io/cursor-animator-studio/downloads/` |
| **PWA (Offline / Installable)** | Active | `public/manifest.json` + `public/sw.js` (`v4`) |
| **Windows 10/11 (x64 Setup `.EXE`)** | Published | `Cursor.Animator.Studio-Setup-1.1.5-x64.exe` |
| **Windows 10/11 (x64 Portable `.EXE`)** | Published | `Cursor.Animator.Studio-Portable-1.1.5-x64.exe` |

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
