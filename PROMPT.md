# PROMPT.md — Cursor Animator Studio Prompt History

> **Purpose:** Permanent archive of all owner/creator prompts and requirements so development context is never lost across sessions or tools.
> **Project:** Cursor Animator Studio (`cursor-animator-studio`)
> **Creator:** Anshu Kashyap — [https://anshukashyapdev.blogspot.com](https://anshukashyapdev.blogspot.com)
> **Rule:** Append every new prompt chronologically at the bottom of this file without deleting earlier entries.

---

## Prompt 01 — PWA Manifest & `related_applications`
- Requested updating the Web App Manifest (`manifest.json`) to satisfy PWABuilder recommendations and remove packaging errors, including optional/recommended fields such as `related_applications`.

## Prompt 02 — GitHub Pages Blank Screen & Subpath 404 Fixes
- Reported blank white screen on `https://anshu-kashyap-cmd.github.io/cursor-animator-studio/` caused by raw source `main.tsx` being served and hardcoded root paths (`/manifest.json`, `/sw.js`, `/logo.png`).
- Requested:
  1. `base: '/cursor-animator-studio/'` in `vite.config.ts`.
  2. Relative paths (`./manifest.json`, `./sw.js`, `./logo.png`) in `index.html`, manifest, and SW registration.
  3. `.github/workflows/deploy.yml` building and deploying `./dist` to GitHub Pages.

## Prompt 03 — GitHub Pages Artifact & `public/` Asset Verification
- Confirmed subpath prefix worked but `main.tsx`, `manifest.json`, `sw.js`, and `logo.png` still returned 404.
- Requested verifying `.github/workflows/deploy.yml` uses `path: ./dist` after `npm run build`, checking `index.html` script entry (`/src/main.tsx`), and placing static PWA assets in `public/`.

## Prompt 04 — GitHub Sync Guidance
- Asked how to sync the updated code to GitHub since the remote repository still showed the older version.

## Prompt 05 — Creator Card Button Overflow Fix
- Reported that on the Creator Card ("LEAD ARCHITECT & CREATOR — Anshu Kashyap"), the official Blogspot hub URL (`anshukashyapdev.blogspot.com`, migrated in Prompt 37) was clipping on the right edge and `Copy App Link` was pushed out of view.
- Requested `flex-wrap`, `min-w-0` / `max-w-full`, and tighter padding while preserving the dark amber/orange design theme.

## Prompt 06 — Service Worker Cache Invalidation (`sw.js`)
- Reported blank white screens after new GitHub Pages deployments due to stale cached `index.html`.
- Requested Network-First strategy for navigation requests, `self.skipWaiting()` in `install`, `clients.claim()` in `activate`, and old cache cleanup on version bump.

## Prompt 07 — Google Login Check & Hero Typing Animation
- Asked to verify whether Google Email login connects properly to the backend and what critical upgrades remain.
- Requested a typing animation effect for the hero heading and subtitle ("Animate Windows Cursors" / ".ani cursor schemes" / "Video Clips!").

## Prompt 08 — Security Hardening Approval
- Approved applying security upgrades across backend, auth/dev gating, and Firestore rules.

## Prompt 09 — 4 Production-Grade Architecture Upgrades
- Requested:
  1. **Robust Firebase Auth & Cloud Storage Pipeline** (Guest Mode export allowed; upload `.ani`/frames to Storage, metadata to Firestore to avoid 1MB limit; graceful error handling).
  2. **Windows 1-Click `.INF` Auto-Installer (`.ZIP` Export)** writing to `HKCU\Control Panel\Cursors\Schemes` via JSZip.
  3. **Interactive Live Playground** with custom hotspot tracking and multi-background testing.
  4. **Community Gallery & Project Forking** with pagination and atomic 1-per-user upvotes.

## Prompt 10 — Windows `.EXE` Desktop Packaging, SEO Bots & Log Check
- Requested replacing/extending PWA packaging with a Windows `.EXE` desktop installer supporting custom install path, Free MIT license, publisher info, signing certificate support, and professional UI/UX.
- Requested SEO bot files (`robots.txt`, `sitemap.xml`, structured data) for search ranking.
- Shared server/build logs (WebSocket message, chunk size warning) and asked whether `0.0.0.0` / `localhost:3000` exposed their private computer IP.

## Prompt 11 — Groq API Steps, Legal Pages, Gaming-Style Installer, Video Extractor Audit & Continuity Docs
- Asked for step-by-step instructions to get and configure a new `GROQ_API_KEY`.
- Requested adding essential safe & legal pages inside the app (Privacy, Terms, Security, Disclaimer, DMCA, About/FAQ, Changelog).
- Requested upgrading the Windows `.EXE` installer visuals to feel like a premium gaming-console setup wizard showing icons, author name (Anshu Kashyap), Blogger website (`anshukashyapdev.blogspot.com`, migrated in Prompt 37), clear Next steps, and honest guidance on Windows SmartScreen / code signing.
- Requested auditing the **Video to Cursor Frames** extractor for bugs or updates.
- Requested creating permanent documentation files: **`PROMPT.md`**, **`AILOG.md`**, **`UIACK.md`**, and **`VERSION.md`** — and keeping `AILOG.md` & `PROMPT.md` updated with every future prompt and change.

## Prompt 12 — SignPath Free Code Signing & Groq Key Placement
- Requested using **SignPath Foundation** (free open-source code signing) inside the GitHub Actions Windows `.EXE` workflow.
- Asked for exact step-by-step help finding where to add `GROQ_API_KEY` (Secrets panel vs. local `.env` file).

## Prompt 13 — SignPath Foundation Application Form Help
- Shared two screenshots of the SignPath Foundation Open Source Application form and asked exactly what to fill in each field.

## Prompt 14 — Firebase `auth/unauthorized-domain` Fix for GitHub Pages
- Reported Google Sign-In error on `anshu-kashyap-cmd.github.io`: `Domain "anshu-kashyap-cmd.github.io" is not authorized for Google Sign-In yet.`

## Prompt 15 — Fix `.CUR` Upload Corrupted Diagonal Lines & Remove Mobile Touch Simulator
- Shared screenshot showing a `256×256` uploaded `.cur` file rendering diagonal streaked lines at the bottom instead of the visible cursor.
- Requested fixing `.cur` upload parsing completely and removing the entire Mobile Touch Simulator component.

## Prompt 16 — Real-Time Silhouette FX & Windows Release Automation
- Requested adding 12 seamless Ultra cursor effects rendered against real uploaded cursor alpha contours, animated live gallery previews, searchable preset metadata, Ultra/Pro/New/Classic/Favorites filters, and recommended timing.
- Requested premium Windows installer branding and a one-time first-launch publisher dialog while preserving Electron sandboxing and existing cursor exports.
- Requested Windows CI quality gates, optional SignPath/.pfx signing, SHA-256 checksums, and informative GitHub Release notes.
- Requested updating the engineering log and releasing a Windows `.EXE` through GitHub Actions.

## Prompt 17 — Versioned Windows Downloads & Security Hardening
- Requested a GitHub Pages download center listing current and previous Windows `.EXE` versions, with the site header linked to downloads, creator/official-site branding, and version-specific GitHub releases.
- Requested a review and hardening against CI permission misuse, dependency supply-chain issues, and unauthorized access or session bypasses.

## Prompt 18 — Cross-AI Release Context & Local Installer Testing
- Shared a GitHub Actions screenshot showing the successful v1.1.4 Windows build and Pages deployments.
- Requested updating `AILOG.md`, `PROMPT.md`, `VERSION.md`, and related project docs so Google AI Studio and other assistants can understand the current release and its implementation.
- Asked which downloaded `.EXE` to use for testing the installation flow on a Windows PC; clarified that Setup tests the wizard while Portable skips installation.
- Screenshot contains workflow status, not an access token. Never add access tokens or signing credentials to these docs.

## Prompt 19 — Website Hosting & Update Workflow
- Asked whether the Google AI Studio domain or the GitHub Pages URL is the automatically updated website, whether the URL changes after each build, and whether GitHub Pages settings must be changed each time.
- Requested documenting the deployment flow for future work: pushes to `main` update GitHub Pages; version tags trigger Windows release builds; the Google AI Studio host is separate unless explicitly connected.
- Clarified that the Google AI Studio app can be updated by opening the same app in Build mode and using **Publish**; this deploys through AI Studio and is separate from the GitHub Pages workflow.

## Prompt 20 — Fix Missing Logo in Installed Windows App
- Reported that the installed v1.1.4 app showed broken/missing logos in its header and hero area.
- Requested fixing the packaged app, bumping its version, and publishing a new Windows installer.

## Prompt 21 — Replace Remaining AI Studio URLs After GitHub Sync
- Confirmed GitHub Copilot changes synced into AI Studio workspace and asked to update the 4 remaining files (`public/sitemap.xml`, `.github/workflows/build-windows-exe.yml`, `electron/installer.nsh`, `electron/firstLaunchDialog.cjs`) to use `https://anshu-kashyap-cmd.github.io/cursor-animator-studio/`.
- Asked how two-way syncing works between AI Studio and GitHub going forward.

## Prompt 22 — Verify Release Tag & Google Sign-In Inside Installed Windows `.EXE`
- Asked whether to push/sync now with a version tag and verify whether Google Sign-In works cleanly inside the installed Windows desktop app using the existing Firebase/website URLs.

## Prompt 23 — Fix `npm ci` Out-of-Sync `package-lock.json` Error in GitHub Actions
- Shared GitHub Actions failure (`EUSAGE`: `electron@45.8.2`, `electron-builder@26.18.1`, and `semver@7.8.6` missing/mismatched in `package-lock.json`).

## Prompt 24 — Interactive 3D Flipbook Field Manual Page
- Inspired by `cardendenboy.com` and Framer `BookPageTurn`, requested a dedicated separate 3D Flipbook page explaining how Cursor Animator Studio works across both Web & Windows Desktop (`.EXE`), with mouse rotation/tilt, drag/swipe page turning, navigation icons, and sticky tabs.

## Prompt 25 — Hardcover Physics, Corner-Peel Drag, Stacked Pages & Unclipped Index Tabs
- Shared screenshot showing the right-edge sticky index tabs (`Cover`, `Start`, `FX Lab`, `Export`, `Desktop`, `Colophon`) partially tucked/clipped behind the closed Front Cover edge.
- Requested 4 upgrades without changing existing content, colors, fonts, or links:
  1. Thick, rigid, slightly larger embossed Front & Back hardcovers vs. soft flexible inner paper sheets.
  2. Smooth mouse drag with damped hand-held physics, hover corner-peel lift preview, floating edge cue, click-to-flip, and keyboard arrows.
  3. Clearly visible layered left/right stacked paper thickness edges and proper `z-index` / `overflow: visible` / `backface-visibility: hidden` layering.
  4. Right-edge sticky index tabs positioned cleanly outside the book cover and stacked page edge on all states (Front Cover, open spreads, Back Cover), with responsive compact tab bar on smaller viewports.

## Prompt 26 — Real Soft Paper Curl Physics for Interior Pages (Hardcover vs. Soft Paper)
- Reported interior pages still felt too rigid/hard like the Front and Back Covers.
- Shared an external Flipsnack HTML iframe embed snippet as reference for soft flipbook feel; implemented a 100% self-contained offline soft paper curl engine (without external iframe hotlinks) inside `Flipbook3D.tsx`.

## Prompt 27 — Clickable Feature Walkthrough GIFs & Fullscreen Viewer in Flipbook Pages
- Requested adding separate animated mini-GIF demonstrations inside the flipbook's interior pages showing how Cursor Animator Studio practically runs across small features, playable on click and expandable to fullscreen.

## Prompt 28 — Extra Dedicated Visual Tutorial GIF Pages (Upload → Hotspot → Effects → Install)
- Requested adding extra pages inside the flipbook holding step-by-step animated GIFs showing practically how to upload a `.CUR` file, set the hotspot, apply effects, tune timing, export a theme, trim video, and install on Windows.

## Prompt 29 — Flipbook Ideas, Cookie Consent & Feature Updates Popup, and CAPTCHA Advice
- Asked what more can be added to the 3D Flipbook, whether Cloudflare Turnstile or Google reCAPTCHA should be added, and confirmed whether `PROMPT.md` and other `.md` docs are kept updated.
- Requested building an opt-in Cookie Preferences & Feature Update Alerts popup (data kept strictly per user opt-in) so users who enable updates learn about new features.


## Prompt 30 — Daylight Dial Theme Knob, Flipbook Search/Thumbnails & Try in Editor Buttons
- Shared the `Daylight Dial` (`21st.dev`) rotary theme knob reference/code so users can smoothly adjust between Dark Mode and Daylight Mode in real time.
- Requested adding a Page Thumbnail Strip + Quick Search bar inside the interactive 3D Flipbook, plus "Try in Editor" buttons inside chapters so users can launch directly into testing.


## Prompt 31 — Venom Button Sign-In Effect, Support Page (48–72h SLA) & Update Notification Subscribe
- Shared `@apfertkz/venom-button` (`21st.dev`) reference URL requesting the living Venom symbiote animation button effect whenever users sign in via Google on both web and desktop.
- Requested adding a dedicated Support page with an email contact/ticket form (48–72 hour response SLA) plus an opt-in Subscribe for Feature Update Notifications section so subscribed users get notified first when new releases ship across Web and Windows `.EXE`.

## Prompt 32 — Free-Percentage Daylight Dial Lock & Background Theme Color Palette
- Reported that the Daylight Dial was snapping back to `0%` or `100%` instead of staying locked at the exact dialed percentage between Night and Day.
- Requested allowing users to lock the Day/Night blend at ANY exact percentage (persisted across reloads) and adding a multi-color Background Theme Palette selector (plus custom color picker) so users can customize the app's background theme color globally.

## Prompt 33 — Fix Tiny Video-to-Cursor Scaling & Add 5 Animated Ultra Presets (`cursors-4u` Inspired)
- Reported that uploading a video in Video-to-Cursor split it into frames properly, but the extracted mouse cursor became very tiny (tiny default 32×32 canvas + uncropped wide video background margins).
- Requested adding 5 new animated cursor effect styles inspired by `cursors-4u.com` (`christmas-aurora-link-select`, `spiralized-set`, `animated/p6`, `animated/p10`, `animated/p11`) into the Visual Preset Gallery.

## Prompt 34 — Persist Active Page & Editor Session Across Reloads + GitHub Sync
- Reported that refreshing/reloading the browser jumped back to the Landing page instead of staying on the exact page currently open.
- Requested persisting the active route/view (plus current 3D Field Manual spread and active Editor project) across reloads, working cleanly on both GitHub Pages and Windows Desktop `.EXE`, and syncing the update to GitHub.

## Prompt 35 — Prepare Updated Windows `.EXE` Release (`v1.1.6`) via CI/CD Workflow & Full Website Version Notes
- Requested launching the updated Windows `.EXE` installer through the GitHub Actions CI/CD workflow (`.github/workflows/build-windows-exe.yml`) with a complete feature changelog listed on both the GitHub Release and the website's Version History page.

## Prompt 36 — Web Developer CSS/JS/HTML Export, Full Support/Subscriber Messages & Free Email Relay Options
- Requested adding a web developer-friendly **CSS / Animated JS / HTML Demo** export format inside the Export modal so web devs can copy-paste or download ready-to-use cursor code.
- Reported that when someone subscribed or sent a message/comment, only the email showed up without the full message text; requested fixing full message visibility, adding subscriber comments + browser notifications, and recommending free/open-source email sending platforms (EmailJS, FormSubmit.co, Web3Forms, Resend/Brevo, Listmonk/Nodemailer).

## Prompt 37 — Global URL Migration (`anshukashyapdev.blogspot.com`) & Free (Sign-In Required) Copy Update
- Requested replacing every occurrence of the previous Blogspot developer hub domain across the entire repository (React UI, Electron/Windows `.EXE`/installer metadata, HTML/SEO/manifest/downloads, GitHub workflows, and documentation) with `https://anshukashyapdev.blogspot.com`.
- Requested wiring the 4 official legal & policy links (Privacy Policy, Terms of Use, Code Signing & Security Policy, and Support / Contact) required for SignPath.io and Microsoft Store.
- Requested refining free/login phrasing across UI badges, meta tags, README, and sign-in/about dialogs to professional `"Free to use • Free account sign-in required"` messaging without changing existing functionality, auth logic, layout, or styling.
- Requested verifying zero remaining old-domain or legacy free-login phrasing occurrences, listing every modified file and exact changes, and confirming whether the Windows `.EXE` needs to be rebuilt.

## Prompt 38 — Split Project Page URL vs. Developer Hub URL & Release Steps
- Requested using `https://anshukashyapdev.blogspot.com/p/cursor-animator-studio.html` specifically for Cursor Animator Studio project links, `og:url`, `canonical`, JSON-LD `url`, and `package.json` `homepage`.
- Requested keeping `https://anshukashyapdev.blogspot.com` specifically for "More Projects", author credits, and portfolio/developer hub links.
- Requested step-by-step instructions to publish the latest release including Windows `.EXE`.

## Prompt 39 — Bump Version to `v1.1.7` Before Building New Windows `.EXE`
- Confirmed `v1.1.6` is already published as Latest on GitHub Releases (with the old URL).
- Requested bumping the project version to **`1.1.7`** first so the new Windows `.EXE` installer builds cleanly under `v1.1.7`.

## Prompt 40 — Advanced SEO, Problem-Solver Guides & Dedicated FAQ Pages
- Requested actionable SEO guidance for ranking on Google/Ahrefs/Semrush, a detailed problem-solving description (replacing complex legacy Windows cursor tools for everyday users & web devs), and separate SEO-friendly Guide & FAQ pages covering People Also Ask questions with thorough answers.

## Prompt 41 — Python Open-Source SEO Tools & PageSpeed Insights / Lighthouse Fixes
- Asked about older/open-source Python SEO/AEO/technical indexing tools.
- Shared mobile PageSpeed Insights (`Performance 77`, `Accessibility 98`, `Best Practices 96`, `SEO 100`, `Agentic browsing 1/2`, `LCP 4.7s`, `CLS 0.121`) and DevTools Lighthouse screenshot (`Heading elements are not in a sequentially-descending order`, `1` console error) requesting real fixes.

## Prompt 42 — Fix Agentic Browsing `1/2 → 2/2` & Accessibility `95 → 100`
- Shared updated Mobile & Desktop PageSpeed Insights screenshots hitting **`100` Performance**, **`100` Best Practices**, **`100` SEO**, `95` Accessibility, and `1/2` Agentic browsing, pinpointing the single remaining failed audit: prohibited `aria-label` attribute on `<p class="cas-hero-subtitle ...">`.

## Prompt 43 — Single-Row Desktop Header, Consistent Sign-In Copy & "Try Sample Cursor" Demo Button
- Requested keeping the desktop header on one horizontal line by moving lower-priority items (`Settings`, `Support`, `Windows Installer`, `Install App`, `Live Web App`) into a `More` dropdown menu (with a clean collapsible mobile drawer).
- Requested updating the Creator card and all other contradictory `"sign-in required"` strings across the codebase to match the Guest Export banner (`"Free to use • No sign-in required for local exports (Google Sign-In optional for Cloud Sync & Gallery)"`).
- Requested adding a procedural **"Try Sample Cursor"** button in both **Auto-Animate** and **Manual Frames** upload zones.

## Prompt 44 — Cloudflare Workers AI Preset Assistant Integration
- Requested integrating the live Cloudflare Workers AI POST endpoint (`https://cursorstudio.prompthink.workers.dev`) as an **"AI Preset Assistant"** feature inside **Cursor Animator Studio**.
- Requirements:
  - Send `{ "prompt": "<user description>" }` via `POST` with `Content-Type: application/json`.
  - Safely parse `{ speed, effect, color }` JSON returned directly or wrapped inside Cloudflare/OpenAI `choices[0].message.content` (or `result.response`).
  - Provide input placeholder `"Describe your cursor vibe (e.g., fast cyberpunk neon pulse)..."`, **"Ask AI"** button with loading spinner/disabled state, compact suggestion card (**Speed**, **Effect**, **Color**), **"Apply Suggestion"** mapping safely onto existing animation controls, and clean inline error handling.
