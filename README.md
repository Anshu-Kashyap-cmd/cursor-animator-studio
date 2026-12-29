# 🖱️ Cursor Animator Studio (.CUR / .ANI Creator & Video Processor)

[![Live Web App](https://img.shields.io/badge/Live%20Web%20App-anshu--kashyap--cmd.github.io-success?style=for-the-badge&logo=googlechrome&logoColor=white)](https://anshu-kashyap-cmd.github.io/cursor-animator-studio/)
[![Sponsor](https://img.shields.io/badge/Sponsor-Support%20Project-FF69B4?style=for-the-badge&logo=githubsponsors&logoColor=white)](https://anshukashyapdev.blogspot.com)
[![Creator](https://img.shields.io/badge/Created%20By-Anshu%20Kashyap-FFA873?style=for-the-badge&logo=codeforces&logoColor=white)](https://anshukashyapdev.blogspot.com)
[![Website](https://img.shields.io/badge/Official%20Hub-anshukashyapdev.blogspot.com-E8793A?style=for-the-badge&logo=blogger&logoColor=white)](https://anshukashyapdev.blogspot.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](./LICENSE)
[![Security Policy](https://img.shields.io/badge/Security-Policy-7FBF8E.svg?style=for-the-badge&logo=shield)](./SECURITY.md)
[![Privacy & Auth](https://img.shields.io/badge/Auth-Google%20Sign--In-blue.svg?style=for-the-badge&logo=google)](./PRIVACY_POLICY.md)

[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-blue.svg?logo=typescript)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB.svg?logo=react)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF.svg?logo=vite)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-38B2AC.svg?logo=tailwind-css)](https://tailwindcss.com/)
[![Firebase](https://img.shields.io/badge/Firebase-Firestore-FFCA28.svg?logo=firebase)](https://firebase.google.com/)

---

### 🚀 **Live Web Application:** **[https://anshu-kashyap-cmd.github.io/cursor-animator-studio/](https://anshu-kashyap-cmd.github.io/cursor-animator-studio/)**
### 📄 **Official Project Page:** **[https://anshukashyapdev.blogspot.com/p/cursor-animator-studio.html](https://anshukashyapdev.blogspot.com/p/cursor-animator-studio.html)**
### 👑 **Author & More Projects:** **[Anshu Kashyap — anshukashyapdev.blogspot.com](https://anshukashyapdev.blogspot.com)**

---

> **Cursor Animator Studio** is an all-in-one, professional web workstation created by **Anshu Kashyap** for designing, animating, converting, and exporting high-fidelity Windows Animated Cursors (`.ani`), Static Cursors (`.cur`), Animated GIFs, and Spritesheets. Featuring client-side hardware-accelerated **Video-to-Frames Extraction**, custom visual effects, timeline tweening, chroma key background removal, and Google Firebase cloud project synchronization.
>
> 🌐 **Free to use (MIT License) — by Anshu Kashyap ([https://anshukashyapdev.blogspot.com](https://anshukashyapdev.blogspot.com))**  
> Create and export `.CUR / .ANI / .ZIP` freely without signing in. Google Sign-In is optional for Cloud Sync and publishing to the Community Gallery. Try it live at **[https://anshu-kashyap-cmd.github.io/cursor-animator-studio/](https://anshu-kashyap-cmd.github.io/cursor-animator-studio/)**.
>
> **Why switch from complex legacy cursor editors?** Instead of installing outdated Windows software and juggling FFmpeg, separate background removers, and manual timing headers, any beginner or developer can drop in a video/GIF/PNG/`.CUR`, apply 1-click effects, align the click hotspot, and export Windows `.ANI`/`.CUR`/`install.inf` or web **CSS/JS/HTML** code in minutes.
>
> **Step-by-Step Guides & FAQ:** [Guides Hub](https://anshu-kashyap-cmd.github.io/cursor-animator-studio/guides/) · [Video to .ANI](https://anshu-kashyap-cmd.github.io/cursor-animator-studio/guides/video-to-ani-cursor.html) · [Install on Windows 11/10](https://anshu-kashyap-cmd.github.io/cursor-animator-studio/guides/how-to-install-ani-cursor-windows-11.html) · [CSS / JS / HTML Cursors](https://anshu-kashyap-cmd.github.io/cursor-animator-studio/guides/custom-animated-cursor-css-js.html)

---

## Website URLs & Automatic Updates

The project has two separate website URLs:

- **GitHub Pages (automatically deployed from this repository):** [https://anshu-kashyap-cmd.github.io/cursor-animator-studio/](https://anshu-kashyap-cmd.github.io/cursor-animator-studio/). Pushing a change to the `main` branch runs `.github/workflows/deploy.yml`, builds `dist/`, and deploys it to this same URL.
- **Google AI Studio site:** [https://cursor-animator-studio.ai.studio](https://cursor-animator-studio.ai.studio). Google AI Studio publishes Build-mode apps to a managed Cloud Run service ([official publishing guide](https://aistudio.google.com/docs/aistudio-deploying)). To update that live app, open the same app in AI Studio, make sure it contains the latest code, then use **Publish** to republish it. This repository has no workflow that publishes to that domain, so a GitHub push alone does not update it.

GitHub Pages setup is a **one-time** repository setting: **Settings → Pages → Build and deployment → Source: GitHub Actions**. It is already configured and has deployed successfully; there is no need to change the URL or revisit Pages settings for every update.

For a normal GitHub Pages update, commit and push changes to `main`; the existing URL stays the same. Edits published from AI Studio update its Cloud Run app, not GitHub Pages. To keep both sites in sync, ensure both deployments use the same latest source; syncing from AI Studio to this repository is not automated by the current workflows.

For a new Windows installer release, update the package version and push a matching `v*` tag (for example `v1.1.5`): the Windows workflow builds and publishes the `.EXE` files, and the downloads archive reads published GitHub Releases automatically. Publishing from AI Studio does not build or publish the Windows installer.

---

## 🌟 Key Features

### 1. 🎥 Video to Animated Cursor Extractor (`src/services/videoProcessor.ts`)
Convert real video clips (MP4, WebM, MOV) or direct video URLs into animated cursor frames:
- **Interval & Time Range Trimming**: Select custom start and end timestamps down to 10ms precision.
- **Frame Rate & Count**: Specify the target frame count (4 to 64 frames) or frame duration in milliseconds.
- **Dynamic Resolution**: Pick standard Windows cursor resolutions (16x16, 24x24, 32x32, 48x48, 64x64, 128x128).
- **Chroma Key & Background Removal**:
  - Auto Black-level removal
  - Auto White-level removal
  - Green Screen (`#00FF00`) with tolerance control
  - Blue Screen (`#0000FF`) with tolerance control
  - Custom Color Picker keying with delta distance threshold
- **Real-time Pixel & Video Effects**:
  - Live Hue Rotation (0° – 360°)
  - Brightness, Contrast, and Saturation adjustments
  - Invert Colors
  - Neon Outer Glow with custom accent colors
  - Pixelate / 8-bit Retro downsampler
- **Interactive Hotspot Placement**: Set hotspot position directly on the canvas preview or use one-click presets (Top-Left, Center, Pointer Tip).

---

### 2. ⏱️ Non-Linear Frame Timeline & Tweening Engine
- **Frame Management**: Add, duplicate, reorder, delete, and reverse frames effortlessly.
- **Individual Frame Durations**: Set custom durations per frame (in milliseconds or standard Windows cursor jiffies: 1 jiffy = 1/60th second).
- **AutoTween Interpolation**: Create smooth transition frames between any two keyframes with customizable easing curves:
  - Linear
  - Ease In / Ease Out / Ease In-Out
  - Elastic & Bounce
- **Ping-Pong & Loop Modes**: Toggle infinite looping, back-and-forth ping-pong playback, or single-shot animations.

---

### 3. 🧪 Live Interactive Sandbox & Cursor Simulator
- **Live Canvas Preview**: Test the animated cursor in real-time at 1x, 2x, 4x, and 8x zoom levels with pixel grid inspection.
- **Interactive Test Bench**: Hover, click, and drag over buttons, text fields, links, and canvas targets to test cursor feel.
- **Background Switcher**: Test cursor visibility against Dark, Light, Transparent Checkered, Blueprint, and Wallpaper backgrounds.
- **Cursor Trail Effects**: Test dynamic trail rendering (Star particle trails, Ghost frames, Neon blur).

---

### 4. 🪄 Cursor Magic Effects Suite
Transform any static icon or graphic into an animation with 1-click procedural effects:
- **Pulse & Breathe**: Scale oscillation with sine wave timing.
- **360° Smooth Spin**: Continuous rotational animation with anti-aliasing.
- **RGB Rainbow Cycle**: Hue-shifting color cycle across the spectrum.
- **Orbiting Sparkles**: Procedural star particles orbiting around the cursor hotspot.
- **Glitch & Cyberpunk Displacement**: Horizontal RGB chromatic split and jitter.
- **Shadow Float**: Hover elevation with dynamic drop-shadow motion.

---

### 5. 📦 Universal Export Suite
Export your creations in multiple industry-standard formats:
- **Windows Animated Cursor (`.ani`)**: Binary RIFF/ACON compliant container with `anih`, `rate`, `seq`, and `icon` frames, ready to apply directly in Windows 10/11 Mouse Settings.
- **Windows Static Cursor (`.cur`)**: Standard Windows cursor file with precise hotspot coordinates.
- **Animated GIF (`.gif`)**: Web-optimized animated GIF for sharing on Discord, GitHub, or portfolio websites.
- **Spritesheet & Atlas**: Horizontal or grid PNG spritesheet alongside a JSON atlas mapping coordinates.
- **PNG Frame Sequence (`.zip`)**: Compressed ZIP archive containing numbered individual transparent PNG frames.
- **CSS Code Snippet**: Instant CSS snippet (`cursor: url(...)`) with base64 data URI fallback for web development.

---

### 6. 🔐 Google Authentication & Cloud Synchronization
- **Optional Google Sign-In**: Create and export `.CUR / .ANI / .ZIP` locally without signing in. Sign in with Google (powered by Firebase Authentication) only when you want Cloud Sync or to publish to the Community Gallery.
- **Cloud Project Sync & Storage**: All projects are automatically synchronized with Google Firestore under the user's authenticated account, enabling users to access and edit their cursor library from any browser or device seamlessly.
- **Privacy & Security**: Authentication tokens and account sessions are handled directly by Google's secure OAuth flow. Media processing and video extraction remain client-side in RAM.

---

## 🏗️ Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| **Frontend Framework** | React 19 + TypeScript | High-performance reactive UI with strict type safety |
| **Build & Dev Tooling**| Vite 6 + Tailwind CSS v4 | Sub-millisecond HMR and utility-first styling |
| **Video & Pixel Engine**| HTML5 Video & Canvas API | Fast client-side decoding, chroma keying, and filter processing |
| **Binary File Engine** | Native TypedArrays (`DataView`, `Uint8Array`) | Accurate RIFF/ACON `.ANI` and ICO/CUR binary serialization |
| **Backend & Dev Server**| Express 4 + TSX | Local API server and asset proxying |
| **Cloud Database** | Firebase Firestore 12 | User projects, cursor library, and metadata storage |
| **Icons & Animation** | Lucide React + Motion | Polished glassmorphic UI components and smooth transitions |

---

## 📂 Project Directory Structure

```text
├── src/
│   ├── components/                  # UI Components & Modal Windows
│   │   ├── AdvancedToolsStudio.tsx  # Advanced cursor editing panel
│   │   ├── AuthModal.tsx            # Firebase user login/signup
│   │   ├── AutoTweenTool.tsx        # Keyframe interpolation & easing curves
│   │   ├── ColorPaletteManager.tsx  # Palette quantization (GameBoy, Cyberpunk, etc.)
│   │   ├── CursorMagicEffects.tsx   # Procedural animation generator
│   │   ├── EasingEditor.tsx         # Bezier & curve visualization
│   │   ├── ExportModal.tsx          # Multi-format export dialog (.ANI, .CUR, .GIF, .ZIP)
│   │   ├── GeminiAssistant.tsx      # AI idea generation & suggestions
│   │   ├── GlassPanel.tsx           # Glassmorphism container wrapper
│   │   ├── Inspector.tsx            # Hotspot, dimensions, and metadata inspector
│   │   ├── PreviewCanvas.tsx        # High-zoom canvas with pixel grid & hotspot crosshair
│   │   ├── Timeline.tsx             # Frame timeline scrubber with drag & drop
│   │   ├── UploadZone.tsx           # Drag & drop upload area for files
│   │   └── VideoToFramesExtractorModal.tsx # Video-to-Cursor extraction studio
│   ├── engine/                      # Core Binary & Graphics Processing
│   │   ├── aniWriter.ts             # RIFF/ACON .ANI binary generator
│   │   ├── curParser.ts             # .CUR and .ICO binary parser
│   │   ├── curWriter.ts             # .CUR binary generator
│   │   └── effects/                 # Procedural mathematical transformations
│   ├── services/
│   │   └── videoProcessor.ts        # HTML5 Video + Canvas frame sampling & chroma keying
│   ├── pages/
│   │   ├── Dashboard.tsx            # User projects & recent files
│   │   ├── Editor.tsx               # Main studio workspace
│   │   ├── Landing.tsx              # Feature walkthrough & hero showcase
│   │   └── Settings.tsx             # Studio preferences & hotkey configuration
│   ├── db/                          # Firebase Firestore configuration & helpers
│   ├── types.ts                     # Core TypeScript type definitions
│   ├── App.tsx                      # Root application router & state provider
│   └── main.tsx                     # React client mounting entry
├── public/                          # Static assets and application icons
├── server.ts                        # Express server entry point (port 3000)
├── package.json                     # Project manifest and scripts
├── tsconfig.json                    # TypeScript compiler configuration
└── vite.config.ts                   # Vite configuration with Tailwind CSS plugin
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm** or **bun** / **yarn**

### Installation

1. **Clone or open the repository**:
   ```bash
   git clone <repo-url>
   cd react-example
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the development server**:
   ```bash
   npm run dev
   ```
   The application will start on **`http://localhost:3000`**.

4. **Production Build**:
   ```bash
   npm run build
   ```
   To test the production server:
   ```bash
   npm run start
   ```

---

## 🛠️ Step-by-Step Usage Guide

### How to Convert a Video to an Animated Cursor (`.ANI`):
1. Launch the app and click the **"🎥 Video to Cursor"** button on the toolbar or upload screen.
2. Either drag-and-drop a video file (MP4, WebM, MOV) or enter a direct video URL.
3. Use the **Trimmer Sliders** to mark the starting point and ending point of the animation (recommended: 0.5s to 2s for optimal cursor file size).
4. Select your desired frame count (e.g., 16 frames) and resolution (32x32 or 48x48).
5. If the video has a solid background (green, black, white), enable **Chroma Key / Background Removal** and adjust the tolerance slider until the preview displays a clean transparent background.
6. Optional: Turn on **Neon Glow** or **Pixelate** for retro effects.
7. Click **"Extract & Load into Timeline"**.
8. Set the **Hotspot** position (where the click registers) by clicking on the preview frame or choosing "Top-Left (0, 0)".
9. Click **"Export"** -> **"Windows Animated Cursor (.ani)"** to download your ready-to-use cursor!

### How to apply `.ANI` cursors in Windows 10 & 11:
1. Open Windows **Settings** (`Win + I`).
2. Navigate to **Bluetooth & devices** > **Mouse** > **Additional mouse settings**.
3. In the Mouse Properties window, select the **Pointers** tab.
4. Highlight the pointer state you want to change (e.g., *Normal Select* or *Working in Background*).
5. Click **Browse...**, select your exported `.ani` or `.cur` file, click **Open**, and then click **Apply**!

---

## 🛡️ Security, Privacy & Legal Policies

| Document | Description | Direct Link |
|---|---|---|
| **Security Policy** | Binary sanitization, zero server vulnerability, responsible vulnerability disclosure | [SECURITY.md](./SECURITY.md) · [Online Policy](https://anshukashyapdev.blogspot.com/p/code-signing-policy.html) |
| **Privacy Policy** | 100% Client-side local in-memory guarantee, zero tracking, no ad cookies | [PRIVACY_POLICY.md](./PRIVACY_POLICY.md) · [Online Policy](https://anshukashyapdev.blogspot.com/p/privacy-policy.html) |
| **Disclaimer & Terms** | MIT open-source warranty, user ownership of created assets, trademark compatibility | [DISCLAIMER.md](./DISCLAIMER.md) · [Terms of Use](https://anshukashyapdev.blogspot.com/p/terms-of-use.html) |
| **Support & Contact** | Direct developer support, bug reports, and release help | [Support Portal](https://anshukashyapdev.blogspot.com/p/support.html) |
| **Official License** | Standard MIT Open Source License | [LICENSE](./LICENSE) |

---

## 👑 Author, Creator & Official Hub

| Attribute | Details |
|---|---|
| **Author / Creator** | **Anshu Kashyap** |
| **Live Web Application** | **[https://anshu-kashyap-cmd.github.io/cursor-animator-studio/](https://anshu-kashyap-cmd.github.io/cursor-animator-studio/)** |
| **Project Page** | **[Cursor Animator Studio Page](https://anshukashyapdev.blogspot.com/p/cursor-animator-studio.html)** |
| **Developer Hub (More Projects)** | **[anshukashyapdev.blogspot.com](https://anshukashyapdev.blogspot.com)** |
| **Pricing & Access** | Free to use • No sign-in required for local exports (Google Sign-In optional for Cloud Sync & Gallery) |
| **Specialization** | AI Tools, Digital Studios, Software Design & Graphic Utilities |

> **🚀 Try Online**: Access the full live web application directly at **[https://anshu-kashyap-cmd.github.io/cursor-animator-studio/](https://anshu-kashyap-cmd.github.io/cursor-animator-studio/)**. Free to use locally without signing in — Google Sign-In is optional for Cloud Sync & Gallery publishing.  
> **Connect & Explore**: For exclusive software releases, custom cursor packs, animated templates, and technical tutorials, visit the official portal at **[https://anshukashyapdev.blogspot.com](https://anshukashyapdev.blogspot.com)**.

---

## 💖 Sponsor & Support the Project

If you find **Cursor Animator Studio** useful for your projects, animations, or Windows customization, please consider supporting development! Your sponsorship helps fund new features, server hosting, and upcoming AI cursor tools.

- ⭐ **Star the Repository**: Click the **Star** button at the top right to boost discoverability on GitHub!
- 🔀 **Fork & Contribute**: Help improve features, report bugs, or submit custom cursor presets.
- 💖 **Sponsor on GitHub**: Click the **"Sponsor"** button on this repository.
- ☕ **Support on Official Portal**: Visit **[anshukashyapdev.blogspot.com](https://anshukashyapdev.blogspot.com)** (or **[Support & Contact](https://anshukashyapdev.blogspot.com/p/support.html)**) for sponsorship options and direct creator support.

---

## 💻 Windows Desktop Installer (.EXE) & Code Signing Policy

Browse every published Windows 10/11 (x64) version on the **[Windows Downloads page](https://anshu-kashyap-cmd.github.io/cursor-animator-studio/downloads/)**, including Setup and Portable installers and per-release SHA-256 files. Each version also has its own **[GitHub Release page](https://github.com/anshu-kashyap-cmd/cursor-animator-studio/releases)** with release notes.

### Which download should I test?

- **Test the installation process:** Download the version's **Setup `.EXE`** (v1.1.5: [`Cursor.Animator.Studio-Setup-1.1.5-x64.exe`](https://github.com/Anshu-Kashyap-cmd/cursor-animator-studio/releases/download/v1.1.5/Cursor.Animator.Studio-Setup-1.1.5-x64.exe)). It opens the Windows setup wizard.
- **Test without installing:** Choose the **Portable `.EXE`**. It runs directly and does not exercise the setup wizard.
- Before running either file, compare its SHA-256 hash with that release's `SHA256SUMS.txt`. Signing availability is noted on the release page; SmartScreen may show a warning if the build is unsigned.

> **Code signing status:** SignPath signing is optional. The v1.1.5 signing steps were skipped, so its installers are unsigned and Windows SmartScreen may show a warning. Verify the SHA-256 checksum before running them. The workflow supports SignPath when its required configuration is available.

### Project handoff for maintainers and AI tools

When continuing work in Google AI Studio or another coding assistant, use these repository files as context:

- [PROMPT.md](./PROMPT.md) — chronological owner requirements.
- [AILOG.md](./AILOG.md) — implemented changes and verification notes.
- [VERSION.md](./VERSION.md) — current release and installer guidance.
- [SECURITY.md](./SECURITY.md) — security controls and known review limitations.

The current source release target is **v1.1.7** (previous published tag: **v1.1.6**). Never put access tokens, signing keys, passwords, or other credentials in prompts, source files, or these documentation files.

---

## 📄 License & Credits

- **Architect & Lead Developer:** **Anshu Kashyap**
- **Official Hub:** **[anshukashyapdev.blogspot.com](https://anshukashyapdev.blogspot.com)**
- Built with ❤️ using React 19, TypeScript, and Tailwind CSS.
- Free to use • No sign-in required for local exports (Google Sign-In optional for Cloud Sync & Gallery).
