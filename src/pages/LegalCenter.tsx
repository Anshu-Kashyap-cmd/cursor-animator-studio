import React, { useState, useEffect } from "react";
import logoAsset from "../assets/logo.png";
import {
  ArrowLeft,
  ShieldCheck,
  Lock,
  FileText,
  Scale,
  AlertTriangle,
  HelpCircle,
  BookOpen,
  ExternalLink,
  CheckCircle2,
  UserCheck,
  Globe,
  Monitor,
} from "lucide-react";
import { GlassPanel } from "../components/GlassPanel.tsx";
import { CreatorBanner } from "../components/CreatorBanner.tsx";

export type LegalSectionId =
  | "privacy"
  | "terms"
  | "disclaimer"
  | "security"
  | "dmca"
  | "about"
  | "changelog";

interface LegalCenterProps {
  initialSection?: LegalSectionId;
  onNavigateHome: () => void;
}

const SECTIONS: {
  id: LegalSectionId;
  label: string;
  subtitle: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  {
    id: "privacy",
    label: "Privacy Policy",
    subtitle: "Data handling & local processing",
    icon: Lock,
  },
  {
    id: "terms",
    label: "Terms of Service",
    subtitle: "MIT license & usage rules",
    icon: Scale,
  },
  {
    id: "disclaimer",
    label: "Legal Disclaimer",
    subtitle: "Warranty & trademark notices",
    icon: FileText,
  },
  {
    id: "security",
    label: "Security Policy",
    subtitle: "Safety architecture & disclosures",
    icon: ShieldCheck,
  },
  {
    id: "dmca",
    label: "DMCA & Community",
    subtitle: "Copyright & takedown guidelines",
    icon: AlertTriangle,
  },
  {
    id: "about",
    label: "About & Support FAQ",
    subtitle: "Creator info & Windows .EXE guide",
    icon: HelpCircle,
  },
  {
    id: "changelog",
    label: "Version & Docs Log",
    subtitle: "Release history & project logs",
    icon: BookOpen,
  },
];

export const LegalCenter: React.FC<LegalCenterProps> = ({
  initialSection = "privacy",
  onNavigateHome,
}) => {
  const [active, setActive] = useState<LegalSectionId>(initialSection);

  useEffect(() => {
    setActive(initialSection);
  }, [initialSection]);

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-[#1C1512] via-[#20171B] to-[#241A22] text-[#F3EDE7] py-8 px-4 sm:px-6">
      {/* Header */}
      <header className="max-w-6xl mx-auto w-full flex flex-wrap items-center justify-between gap-3 mb-8">
        <div className="flex items-center space-x-3">
          <button
            type="button"
            onClick={onNavigateHome}
            className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-[#B8ADA3] hover:text-white transition-all cursor-pointer"
            aria-label="Back to home"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="w-px h-6 bg-white/10" />
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#2A1810] via-[#1C1512] to-[#2E1838] flex items-center justify-center border border-[#E8793A]/40 overflow-hidden shrink-0">
            <img
              src={logoAsset}
              alt="Cursor Animator Studio Logo"
              className="w-full h-full object-contain p-0.5"
            />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-extrabold tracking-tight text-white">
              Legal, Safety &amp; Docs Center
            </h1>
            <p className="text-[11px] text-[#B8ADA3]">
              Cursor Animator Studio • Last updated December 21, 2026
            </p>
          </div>
        </div>

        <a
          href="https://aicreation2026.blogspot.com"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E8793A]/15 hover:bg-[#E8793A]/25 border border-[#E8793A]/35 text-xs font-bold text-[#FFA873] transition-all"
        >
          <Globe className="w-3.5 h-3.5" />
          <span>aicreation2026.blogspot.com</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </header>

      {/* Main layout */}
      <main className="max-w-6xl mx-auto w-full flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Sidebar nav */}
        <aside className="lg:col-span-4 space-y-2">
          <GlassPanel className="p-3 space-y-1.5" intensity="medium">
            {SECTIONS.map((sec) => {
              const Icon = sec.icon;
              const isActive = active === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => setActive(sec.id)}
                  className={`w-full flex items-center gap-3 p-3 rounded-xl text-left transition-all cursor-pointer border ${
                    isActive
                      ? "bg-[#E8793A]/15 border-[#E8793A]/50 text-white shadow-md shadow-[#E8793A]/10"
                      : "bg-transparent border-transparent text-[#B8ADA3] hover:bg-white/[0.04] hover:text-white"
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                      isActive
                        ? "bg-[#E8793A] text-[#1C1512]"
                        : "bg-white/5 text-[#FFA873]"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate">{sec.label}</div>
                    <div className="text-[10px] text-[#B8ADA3] truncate">
                      {sec.subtitle}
                    </div>
                  </div>
                </button>
              );
            })}
          </GlassPanel>

          <GlassPanel className="p-4 text-[11px] text-[#B8ADA3] space-y-2" intensity="low">
            <div className="font-bold text-white flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              Transparency Guarantee
            </div>
            <p className="leading-relaxed">
              This project ships public documentation files (<code className="text-[#FFA873]">PROMPT.md</code>,{" "}
              <code className="text-[#FFA873]">AILOG.md</code>,{" "}
              <code className="text-[#FFA873]">UIACK.md</code>, and{" "}
              <code className="text-[#FFA873]">VERSION.md</code>) so every change
              and release remains traceable over time.
            </p>
          </GlassPanel>
        </aside>

        {/* Content panel */}
        <section className="lg:col-span-8">
          <GlassPanel className="p-6 sm:p-8 space-y-6 text-sm text-[#D6CAC0] leading-relaxed" intensity="medium">
            {active === "privacy" && (
              <div className="space-y-4">
                <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
                  <Lock className="w-5 h-5 text-[#E8793A]" />
                  Privacy Policy
                </h2>
                <p className="text-xs text-[#B8ADA3]">
                  Applies to Cursor Animator Studio Web (
                  <span className="text-[#FFA873] break-all">anshu-kashyap-cmd.github.io/cursor-animator-studio/</span>),
                  PWA, and Windows Desktop (`.exe`) editions.
                </p>

                <div className="space-y-3 text-xs sm:text-sm">
                  <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-100">
                    <strong className="text-emerald-300">Client-Side Processing:</strong>{" "}
                    Images, videos, frames, chroma keying, and `.CUR` / `.ANI` / `.ZIP`
                    binary exports execute locally in your device RAM. Media is never
                    uploaded to our servers unless you explicitly click Cloud Save or
                    Publish to Community Gallery.
                  </div>

                  <h3 className="text-sm font-bold text-white pt-1">1. Guest Mode vs. Google Sign-In</h3>
                  <p>
                    You can upload, edit, and export cursors freely in Guest Mode without
                    creating an account. Signing in with Google (Firebase Auth OAuth 2.0)
                    is optional and only required if you want Cloud Save, cross-device
                    sync, or to publish/upvote inside the Community Gallery.
                  </p>

                  <h3 className="text-sm font-bold text-white pt-1">2. Data We Store When Signed In</h3>
                  <ul className="list-disc list-inside space-y-1 text-[#D6CAC0]">
                    <li>Basic Google profile identifier (UID, display name, email, avatar URL).</li>
                    <li>Project metadata, cursor tags, hotspot coordinates, and FPS settings in Cloud Firestore.</li>
                    <li>Compiled `.ani` blobs, previews, and frame bundles in Firebase Storage (strictly scoped to your UID when saved privately).</li>
                  </ul>

                  <h3 className="text-sm font-bold text-white pt-1">3. Zero Ads &amp; Data Deletion</h3>
                  <p>
                    We use zero third-party ad networks, behavioral tracking pixels, or
                    data brokers. You may delete any project from your dashboard at any
                    time, or clear local IndexedDB storage from your browser settings.
                  </p>
                </div>
              </div>
            )}

            {active === "terms" && (
              <div className="space-y-4">
                <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
                  <Scale className="w-5 h-5 text-[#E8793A]" />
                  Terms of Service
                </h2>
                <div className="space-y-3 text-xs sm:text-sm">
                  <h3 className="text-sm font-bold text-white">1. Open-Source Free License (MIT)</h3>
                  <p>
                    Cursor Animator Studio is free and open-source software licensed under
                    the MIT License (Copyright © 2026 Anshu Kashyap). You may use it for
                    personal, educational, streaming, or commercial cursor creation.
                  </p>

                  <h3 className="text-sm font-bold text-white">2. Ownership of Your Creations</h3>
                  <p>
                    You retain 100% copyright ownership over original artwork, cursors,
                    and animation packs you produce using this studio—provided you hold
                    the necessary rights to any source images or video clips you import.
                  </p>

                  <h3 className="text-sm font-bold text-white">3. Community Gallery Conduct</h3>
                  <p>
                    When publishing to the public Community Gallery, do not upload malware,
                    illegal content, hateful imagery, or copyrighted assets belonging to
                    third parties without permission.
                  </p>

                  <h3 className="text-sm font-bold text-white">4. Service Availability</h3>
                  <p>
                    Cloud sync and community features depend on Firebase infrastructure and
                    may be updated, throttled, or paused for maintenance. Local editing and
                    exports continue to work offline as a PWA or Windows `.exe` app.
                  </p>
                </div>
              </div>
            )}

            {active === "disclaimer" && (
              <div className="space-y-4">
                <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
                  <FileText className="w-5 h-5 text-[#E8793A]" />
                  Legal Disclaimer &amp; Trademarks
                </h2>
                <div className="space-y-3 text-xs sm:text-sm">
                  <div className="p-4 rounded-xl bg-white/[0.04] border border-white/10">
                    <strong className="text-white">&quot;AS IS&quot; Provision:</strong>{" "}
                    This application and its Windows installer are provided &quot;AS IS&quot;,
                    without warranty of any kind, express or implied, including fitness
                    for a particular purpose or uninterrupted operation.
                  </div>

                  <h3 className="text-sm font-bold text-white">1. Windows Registry / Theme Installer</h3>
                  <p>
                    Generated `install.inf` theme packages write exclusively to{" "}
                    <code className="text-[#FFA873]">HKCU\Control Panel\Cursors\Schemes</code>{" "}
                    so users can safely revert pointers anytime via Windows Mouse Settings
                    (<code className="text-white">main.cpl</code>).
                  </p>

                  <h3 className="text-sm font-bold text-white">2. Independent Project &amp; Trademarks</h3>
                  <p>
                    &quot;Microsoft&quot;, &quot;Windows&quot;, `.CUR`, and `.ANI` are referenced
                    strictly for file-format compatibility. Cursor Animator Studio is an
                    independent open-source project by Anshu Kashyap and is not affiliated
                    with or endorsed by Microsoft Corporation.
                  </p>
                </div>
              </div>
            )}

            {active === "security" && (
              <div className="space-y-4">
                <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-400" />
                  Security Policy &amp; Architecture
                </h2>
                <div className="space-y-3 text-xs sm:text-sm">
                  <ul className="space-y-2">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                      <span>
                        <strong className="text-white">Zero Hardcoded Secrets:</strong>{" "}
                        All API keys (such as `GROQ_API_KEY`) are read strictly from server-side
                        environment variables—never embedded in client JavaScript.
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                      <span>
                        <strong className="text-white">Electron Desktop Sandbox:</strong>{" "}
                        The Windows `.exe` runs with `contextIsolation: true`,
                        `nodeIntegration: false`, `sandbox: true`, strict external URL checks,
                        and isolated Google OAuth popups.
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                      <span>
                        <strong className="text-white">Firestore Access Rules:</strong>{" "}
                        Private projects are readable/writable only by their authenticated
                        owner UID; community upvotes are transaction-validated to 1 vote per user.
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                      <span>
                        <strong className="text-white">Release Verification:</strong>{" "}
                        Every official Windows `.exe` build publishes a{" "}
                        <code className="text-[#FFA873]">SHA256SUMS.txt</code> checksum file on
                        GitHub Releases so users can verify download integrity.
                      </span>
                    </li>
                  </ul>

                  <h3 className="text-sm font-bold text-white pt-2">Report a Vulnerability</h3>
                  <p>
                    If you discover a security bug, please report it responsibly via the
                    official GitHub repository or Creator Hub at{" "}
                    <a
                      href="https://aicreation2026.blogspot.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#FFA873] underline font-bold"
                    >
                      aicreation2026.blogspot.com
                    </a>{" "}
                    before public disclosure.
                  </p>
                </div>
              </div>
            )}

            {active === "dmca" && (
              <div className="space-y-4">
                <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-amber-400" />
                  DMCA, Copyright &amp; Safe Use Policy
                </h2>
                <div className="space-y-3 text-xs sm:text-sm">
                  <p>
                    Cursor Animator Studio respects intellectual property rights. If you
                    believe a cursor pack published in the public Community Gallery infringes
                    your copyright, please send a takedown notice containing:
                  </p>
                  <ul className="list-disc list-inside space-y-1 text-[#D6CAC0]">
                    <li>Identification of the copyrighted work you claim is infringed.</li>
                    <li>The exact cursor title/creator name inside the Community Gallery.</li>
                    <li>Your contact information and a good-faith ownership statement.</li>
                  </ul>
                  <p>
                    Submit requests through the contact form at{" "}
                    <a
                      href="https://aicreation2026.blogspot.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#FFA873] underline font-bold"
                    >
                      aicreation2026.blogspot.com
                    </a>
                    . Verified infringing submissions are removed promptly.
                  </p>
                </div>
              </div>
            )}

            {active === "about" && (
              <div className="space-y-4">
                <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
                  <UserCheck className="w-5 h-5 text-[#E8793A]" />
                  About Creator &amp; Windows Setup FAQ
                </h2>
                <div className="space-y-3 text-xs sm:text-sm">
                  <p>
                    Created by <strong className="text-white">Anshu Kashyap</strong> —
                    explore tutorials, updates, and custom cursor packs at{" "}
                    <a
                      href="https://aicreation2026.blogspot.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#FFA873] underline font-bold"
                    >
                      https://aicreation2026.blogspot.com
                    </a>
                    .
                  </p>

                  <div className="p-4 rounded-xl bg-sky-500/10 border border-sky-500/25 space-y-1.5">
                    <div className="font-bold text-sky-300 flex items-center gap-1.5">
                      <Monitor className="w-4 h-4" />
                      Why does Windows SmartScreen sometimes warn on unsigned .EXE files?
                    </div>
                    <p className="text-[#D6CAC0] text-xs leading-relaxed">
                      Windows Defender SmartScreen automatically flags newly built `.exe`
                      files that are not signed by a paid OV/EV Certificate Authority (such
                      as DigiCert, Sectigo, SSL.com, or Azure Trusted Signing). Official
                      signed releases remove this prompt. For unsigned community test builds,
                      always verify the SHA-256 hash against{" "}
                      <code className="text-[#FFA873]">SHA256SUMS.txt</code> from the
                      official GitHub Release before proceeding.
                    </p>
                  </div>

                  <h3 className="text-sm font-bold text-white pt-1">Video-to-Cursor Tips</h3>
                  <ul className="list-disc list-inside space-y-1 text-[#D6CAC0]">
                    <li>Use short MP4 (H.264) or WebM clips (0.5s–2.5s) for smooth, lightweight `.ani` files.</li>
                    <li>Enable Chroma Key / Black / White background removal and fine-tune tolerance.</li>
                    <li>Verify your click point (Hotspot X, Y) in the Live Playground before exporting.</li>
                  </ul>
                </div>
              </div>
            )}

            {active === "changelog" && (
              <div className="space-y-4">
                <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-[#E8793A]" />
                  Version History &amp; Documentation Files
                </h2>
                <div className="space-y-3 text-xs sm:text-sm">
                  <div className="p-4 rounded-xl bg-[#E8793A]/10 border border-[#E8793A]/30 space-y-1">
                    <div className="font-extrabold text-white">v1.2.0 — December 2026 (Current)</div>
                    <ul className="list-disc list-inside text-[#D6CAC0] space-y-0.5 text-xs">
                      <li>Gaming-console branded Windows NSIS Setup &amp; Portable `.EXE` installer assets (`build/icon.ico`, sidebar/header BMPs, custom `installer.nsh`).</li>
                      <li>Dedicated Legal, Safety &amp; Docs Center page (Privacy, Terms, Disclaimer, Security, DMCA, FAQ, Changelog).</li>
                      <li>Video-to-Cursor reliability upgrades: seek hang prevention, timeout fallback, inline errors (no `alert()`), live progress bar, saturation control, hotspot presets, preview play/pause.</li>
                      <li>SEO ranking suite (`robots.txt`, `sitemap.xml`, JSON-LD `SoftwareApplication`).</li>
                      <li>Added `PROMPT.md`, `AILOG.md`, `UIACK.md`, and `VERSION.md` project memory files.</li>
                    </ul>
                  </div>

                  <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 space-y-1">
                    <div className="font-bold text-white">v1.1.0 — Cloud Pipeline, Gallery &amp; Windows Themes</div>
                    <p className="text-xs text-[#B8ADA3]">
                      Guest Mode export unlocked, Firebase Storage upload pipeline, 1-click
                      Windows `.ZIP + install.inf` theme generator, Interactive Live
                      Playground, Community Gallery with atomic upvotes/forking, security
                      hardening, and Hero Typing Effect.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 space-y-1">
                    <div className="font-bold text-white">v1.0.0 — Initial Studio Release</div>
                    <p className="text-xs text-[#B8ADA3]">
                      Core `.CUR` / `.ANI` binary compiler, timeline editor, chroma-key
                      video extractor, PWA offline support, and GitHub Pages deployment.
                    </p>
                  </div>

                  <p className="text-xs text-[#B8ADA3] pt-1">
                    Full logs are maintained in the repository root:{" "}
                    <code className="text-[#FFA873]">PROMPT.md</code>,{" "}
                    <code className="text-[#FFA873]">AILOG.md</code>,{" "}
                    <code className="text-[#FFA873]">UIACK.md</code>, and{" "}
                    <code className="text-[#FFA873]">VERSION.md</code>.
                  </p>
                </div>
              </div>
            )}
          </GlassPanel>
        </section>
      </main>

      <div className="max-w-6xl mx-auto w-full mt-8">
        <CreatorBanner variant="compact" />
      </div>
    </div>
  );
};
