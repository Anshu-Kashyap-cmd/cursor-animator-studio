# UIACK.md — UI/UX Architecture, Design System & Screen Checklist

> **Purpose:** Tracks visual design rules, responsive layout standards, component states, and installer UX specs for **Cursor Animator Studio**.
> **Theme Identity:** Dark Studio Console (`#1C1512` → `#241A22`) with Amber Accent (`#E8793A`), Soft Peach (`#FFA873`), Emerald Verified (`#7FBF8E`), and subtle glassmorphism.

---

## 1. Color & Typography Tokens
| Role | Hex / Class | Usage |
|---|---|---|
| Primary Canvas | `#1C1512` → `#20171B` → `#241A22` | App background gradient |
| Glass Surface | `bg-white/[0.02..0.04]` + `border-white/10` | Cards, panels, modals |
| Primary Accent | `#E8793A` (hover `#F2925C`) | CTAs, active tabs, hotspots |
| Secondary Glow | `#FFA873` / `#A855F7` | Highlights, links, installer accent bars |
| Success / Safe | `#7FBF8E` / `emerald-400` | Verified badges, Guest Mode notices |
| Primary Text | `#F3EDE7` / `#FFFFFF` | Headings, active controls |
| Muted Text | `#B8ADA3` / `#D6CAC0` | Subtitles, metadata, legal copy |

---

## 2. Screen & Modal Inventory
| Screen / Component | File | Status | Key UX Features |
|---|---|---|---|
| **Landing Page** | `src/pages/Landing.tsx` | Verified | Wrapped responsive header, live status badge, `PWAInstallButton`, **Windows .EXE** button, `TypingHeroText`, UploadZone, Recent Projects, Creator Banner, 7-link Legal Footer |
| **Cursor Editor** | `src/pages/Editor.tsx` | Verified | Frame timeline, Live Playground (`VS Code Dark`, `Gaming HUD`, `Light Page`), Hotspot editor, `.CUR`/`.ANI`/`.GIF`/`.ZIP + install.inf` export, Save & Publish |
| **Video Extractor Modal** | `src/components/VideoToFramesExtractorModal.tsx` | Upgraded | Trim sliders, Chroma Key / Black / White / Custom keying, Hue/Brightness/Contrast/Saturation sliders, Neon/Invert/Pixelate FX, inline error banner (zero `alert()`), live progress bar, Hotspot presets, Play/Pause preview |
| **Community Gallery** | `src/pages/CommunityGallery.tsx` | Verified | Paginated feed, atomic 1-per-user upvotes, 1-click Fork into Editor |
| **Dashboard** | `src/pages/Dashboard.tsx` | Verified | Saved cloud & local IndexedDB projects |
| **Settings** | `src/pages/Settings.tsx` | Verified | Accent color switcher, troubleshooting guides, developer-locked compiler presets |
| **Legal, Safety & Docs Center** | `src/pages/LegalCenter.tsx` | New | Privacy Policy, Terms of Service, Disclaimer, Security Policy, DMCA, About/FAQ (SmartScreen guide), Version Log |
| **Windows Download Modal** | `src/components/WindowsDownloadModal.tsx` | Verified | Free MIT License, customizable install path, Publisher info, SHA-256 checksum note, GitHub Releases link |
| **Creator Banner** | `src/components/CreatorBanner.tsx` | Fixed | `flex-wrap`, `min-w-0`, zero clipping on desktop/tablet/mobile |
| **Auth Modal** | `src/components/AuthModal.tsx` | Hardened | Google OAuth 2.0 + Guest Mode option, actionable Firebase error mapping |
| **Policy Modal** | `src/components/PolicyModal.tsx` | Updated | Accurate Guest Mode + Optional Cloud Sync wording |

---

## 3. Windows `.EXE` Gaming-Console Installer UX Checklist
- [x] Custom sidebar artwork (`build/installerSidebar.bmp`, 164×314, dark grid + neon cursor emblem + console bars)
- [x] Custom header banner (`build/installerHeader.bmp`, 150×57, amber-violet highlight + mini arrow icon)
- [x] Custom Windows icon (`build/icon.ico`, embedded PNG-in-ICO from `public/icon-512.png`)
- [x] Custom Welcome text introducing **Anshu Kashyap**, **Project Page (`https://anshukashyapdev.blogspot.com/p/cursor-animator-studio.html`)**, **More Projects (`https://anshukashyapdev.blogspot.com`)**, and Free to use • Free account sign-in required copy
- [x] Interactive License Agreement screen (`LICENSE`)
- [x] Custom Installation Folder selector (`allowToChangeInstallationDirectory: true`, `oneClick: false`)
- [x] Desktop & Start Menu shortcuts created cleanly
- [x] Finish page with **Visit Creator Hub** clickable link + `runAfterFinish: true`
- [x] Windows Add/Remove Programs publisher metadata (`Publisher`, `URLInfoAbout`, `HelpLink`, `Comments`)
- [x] Sandboxed Electron runtime (`contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`)
- [ ] **Owner Action (Optional Public Trust):** Add CA-issued OV/EV cert (`WIN_CSC_LINK`, `WIN_CSC_KEY_PASSWORD`) in GitHub Secrets to eliminate Windows SmartScreen warnings publicly.

---

## 4. Accessibility & Interaction Rules
- No native browser `alert()` or `confirm()` dialogs anywhere in primary flows (inline banners & in-app modals used instead).
- Keyboard/pointer friendly modals with backdrop dismiss and visible close buttons.
- `prefers-reduced-motion` honored in `TypingHeroText`.
- All external links use `target="_blank" rel="noopener noreferrer"`.
