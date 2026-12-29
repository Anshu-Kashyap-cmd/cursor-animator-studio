import React, { useState, useMemo } from "react";
import {
  ArrowLeft,
  Search,
  ChevronDown,
  BookOpen,
  Monitor,
  Code2,
  Film,
  Sparkles,
  ShieldCheck,
  ExternalLink,
  CheckCircle2,
  HelpCircle,
  Zap,
} from "lucide-react";
import logoAsset from "../assets/logo.png";
import { ThemeDialButton } from "../components/ThemeDialButton.tsx";

type FaqCategory = "all" | "getting-started" | "video-fx" | "windows" | "web-dev" | "privacy";

interface FaqItem {
  id: string;
  category: Exclude<FaqCategory, "all">;
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    id: "problem-solved",
    category: "getting-started",
    question: "What problem does Cursor Animator Studio solve compared to old Windows cursor software?",
    answer:
      "Traditional Windows cursor editors require complicated installations, outdated menus, manual frame-by-frame pixel drawing, separate background removers, and confusing binary timing settings. Cursor Animator Studio replaces all of those tools with one clean, modern workspace where even a beginner can drop in a video, GIF, PNG, or .CUR file, apply 1-click effects, set the exact click hotspot, and export crisp Windows .ANI/.CUR files or web CSS/JS code in minutes — saving hours of effort.",
  },
  {
    id: "free-signin",
    category: "getting-started",
    question: "Is Cursor Animator Studio really free to use?",
    answer:
      "Yes. Cursor Animator Studio is 100% free to use under the MIT License. No sign-in is required for local cursor creation and exports — Google Sign-In is optional if you want Cloud Sync and Community Gallery publishing.",
  },
  {
    id: "beginner-friendly",
    category: "getting-started",
    question: "Can a beginner with zero design or coding skills create custom animated cursors?",
    answer:
      "Yes! Upload any pointer image or short clip, pick one of 80+ built-in animated presets (including Rainbow Comet, Neon Pulse Ribbon, Christmas Aurora, and Starlight Glitter), click the tip of the pointer to set your hotspot, and hit Export. No coding, Photoshop, or FFmpeg commands are needed.",
  },
  {
    id: "formats",
    category: "getting-started",
    question: "Which file formats can I import and export?",
    answer:
      "Import PNG, JPEG, GIF, .CUR, .ICO, .ANI, and short MP4, WebM, or MOV videos. Export Windows Animated Cursors (.ANI), Static Cursors (.CUR), 1-click install.inf theme .ZIP packs, Animated GIFs, PNG frame sequences, Spritesheets with JSON atlas, and Web Dev code (Static CSS, Animated CSS, Animated JS Player, and Standalone HTML Demo).",
  },
  {
    id: "video-tiny",
    category: "video-fx",
    question: "Why did my cursor look tiny after converting a video in other tools — and how does this fix it?",
    answer:
      "Wide MP4 or WebM videos usually contain lots of empty background margin around the cursor. Cursor Animator Studio automatically detects the opaque bounding box across all frames (Auto-Fit Cursor), defaults to sharp 64×64 HD resolution (with 96×96 and 128×128 options), and gives you a manual 1.0×–4.0× Zoom slider so your exported cursor fills the canvas cleanly.",
  },
  {
    id: "chroma-key",
    category: "video-fx",
    question: "How do I remove a green, black, or white background from a video cursor?",
    answer:
      "Open the Video-to-Cursor Extractor, toggle Chroma Key / Background Removal, choose Green Screen, Blue Screen, Black, White, or a Custom Color picker, and adjust the tolerance slider until the checkered transparent preview looks crisp with zero leftover halo.",
  },
  {
    id: "cur-diagonal-lines",
    category: "video-fx",
    question: "Why do some .CUR uploads show broken diagonal lines in other web editors?",
    answer:
      "Many converters mistakenly read the top half (the 1-bit AND transparency mask) of a doubled-height Windows DIB bitmap instead of the color XOR pixels in the bottom half. Cursor Animator Studio uses a direct binary DIB decoder supporting 1/4/8/16/24/32bpp icons so uploaded .CUR and .ICO files render cleanly.",
  },
  {
    id: "hotspot-accuracy",
    category: "video-fx",
    question: "How do I make sure clicks register at the exact tip of my custom cursor?",
    answer:
      "Select the Hotspot tool and click directly on the arrow tip pixel (or use quick Top-Left / Center presets). Always test your cursor over buttons and text inputs inside the Live Playground before downloading your final .ANI or .CUR.",
  },
  {
    id: "install-win11",
    category: "windows",
    question: "How do I install a custom .ANI or .CUR cursor on Windows 11 or Windows 10?",
    answer:
      "The fastest way is exporting a Windows Theme (.ZIP + install.inf), extracting the folder, right-clicking install.inf → Install (on Windows 11 click 'Show more options' first). You can also apply single files manually via Settings → Bluetooth & devices → Mouse → Additional mouse settings → Pointers → Browse → Apply.",
  },
  {
    id: "revert-windows",
    category: "windows",
    question: "How do I switch back to the default Windows mouse cursor anytime?",
    answer:
      "Open Mouse Properties (press Win + R, type main.cpl, hit Enter), go to the Pointers tab, choose 'Windows Default (system scheme)', and click Apply. Generated install.inf packs only write to your user-level cursor schemes and never alter system files.",
  },
  {
    id: "smartscreen",
    category: "windows",
    question: "Why does Windows Defender SmartScreen show a warning on the .EXE installer?",
    answer:
      "Windows SmartScreen flags newly published indie executables that do not yet carry a paid OV/EV code signing certificate or established download reputation. You can verify the downloaded installer against SHA256SUMS.txt on GitHub Releases, or run Cursor Animator Studio directly in your web browser without installing an .EXE.",
  },
  {
    id: "css-js-export",
    category: "web-dev",
    question: "Can web developers add these animated cursors to React, Vite, WordPress, or Blogger sites?",
    answer:
      "Yes! Browsers do not play Windows .ANI files directly, so our Export → Web Code (CSS / JS / HTML) generator creates Static CSS, @keyframes Animated CSS, a zero-dependency Animated JS Player (touch-screen safe, respects prefers-reduced-motion, and supports window.CASCursor.destroy()), and a standalone HTML Demo you can test locally.",
  },
  {
    id: "privacy-uploads",
    category: "privacy",
    question: "Are my uploaded videos, images, or cursor packs sent to a remote server?",
    answer:
      "No. Video decoding, frame extraction, chroma keying, pixel filters, and binary .ANI/.CUR generation run 100% locally inside your device's RAM. Optional Google Sign-In only stores workspace metadata and synced projects under your private account.",
  },
  {
    id: "support-sla",
    category: "privacy",
    question: "Where can I report a bug, ask a question, or request a new feature?",
    answer:
      "Use the built-in Support & Updates page inside the app (48–72 hour email reply SLA) or visit the official Support Portal at https://anshukashyapdev.blogspot.com/p/support.html.",
  },
];

const CATEGORIES: { id: FaqCategory; label: string }[] = [
  { id: "all", label: "All Questions" },
  { id: "getting-started", label: "Getting Started" },
  { id: "video-fx", label: "Video & Effects" },
  { id: "windows", label: "Windows .EXE & Install" },
  { id: "web-dev", label: "Web CSS / JS" },
  { id: "privacy", label: "Privacy & Support" },
];

const PROBLEM_COMPARISONS = [
  {
    title: "Complex Legacy Software",
    legacy: "Heavy desktop installs, outdated menus, confusing RIFF/ACON headers.",
    modern: "Modern Web + Windows .EXE studio any beginner can learn in minutes.",
  },
  {
    title: "Hours of Manual Frame Prep",
    legacy: "Run FFmpeg CLI, cut frames, erase backgrounds separately, then pack.",
    modern: "1-step Video Extractor with trim sliders, Chroma Key & Auto-Fit Zoom.",
  },
  {
    title: "Tiny or Glitchy Pointers",
    legacy: "Un-cropped video borders shrink cursors; broken AND-mask lines.",
    modern: "Bounding-box auto-crop, 64–128px HD sizing & direct binary DIB parser.",
  },
  {
    title: "No Web Developer Output",
    legacy: "Windows-only files — devs have to rebuild CSS/JS cursors manually.",
    modern: "1-click Static CSS, @keyframes CSS, JS Player & HTML Demo export.",
  },
];

const STATIC_GUIDES = [
  {
    title: "Convert Video (MP4/WebM) to .ANI Cursor",
    desc: "Trim clips, remove solid backgrounds, enable Auto-Fit Zoom, set hotspot, and export crisp HD animated cursors.",
    href: "./guides/video-to-ani-cursor.html",
    icon: Film,
    tag: "3-Min Guide",
  },
  {
    title: "Install .ANI & .CUR on Windows 11 / 10",
    desc: "Apply 1-click install.inf theme packs or manual main.cpl pointers, revert safely, and verify SHA-256 checksums.",
    href: "./guides/how-to-install-ani-cursor-windows-11.html",
    icon: Monitor,
    tag: "Windows Guide",
  },
  {
    title: "Custom Animated Cursors in CSS, JS & HTML",
    desc: "Drop ready-to-use base64 CSS, @keyframes loops, and touch-safe JS players into React, WordPress, or Blogger.",
    href: "./guides/custom-animated-cursor-css-js.html",
    icon: Code2,
    tag: "Web Dev Guide",
  },
  {
    title: "Complete SEO Guides Hub (Static HTML)",
    desc: "Standalone crawlable guide hub covering comparisons, troubleshooting, and People Also Ask questions.",
    href: "./guides/",
    icon: BookOpen,
    tag: "Full Hub",
  },
];

interface GuidesFaqProps {
  themeMode?: "dark" | "light";
  daylightProgress?: number;
  onThemeModeChange?: (next: "dark" | "light") => void;
  onDaylightProgress?: (p: number) => void;
  bgThemeId?: string;
  customBgHex?: string;
  onBgThemeChange?: (id: string) => void;
  onCustomBgHexChange?: (hex: string) => void;
  onNavigateHome: () => void;
  onNavigateTo: (
    page: "landing" | "guidebook" | "support" | "legal",
    section?: string
  ) => void;
}

export const GuidesFaq: React.FC<GuidesFaqProps> = ({
  themeMode = "dark",
  daylightProgress = 0,
  onThemeModeChange,
  onDaylightProgress,
  bgThemeId,
  customBgHex,
  onBgThemeChange,
  onCustomBgHexChange,
  onNavigateHome,
  onNavigateTo,
}) => {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<FaqCategory>("all");
  const [openId, setOpenId] = useState<string>(FAQ_ITEMS[0].id);

  const isLight = daylightProgress > 0.55;

  const filteredFaqs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FAQ_ITEMS.filter((item) => {
      const catMatch = activeCategory === "all" || item.category === activeCategory;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q)
      );
    });
  }, [query, activeCategory]);

  const cardSurface = isLight
    ? "bg-white/75 border-black/10 text-[#1C1917]"
    : "bg-white/[0.03] border-white/10 text-[#F3EDE7]";

  const mutedText = isLight ? "text-[#5E5042]" : "text-[#B8ADA3]";

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header
        className={`w-full border-b px-4 sm:px-6 py-4 backdrop-blur-md sticky top-0 z-30 ${
          isLight
            ? "border-black/10 bg-[#FAF5EC]/85"
            : "border-white/10 bg-[#181211]/85"
        }`}
      >
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onNavigateHome}
              className={`p-2 rounded-lg border transition-colors cursor-pointer ${
                isLight
                  ? "bg-black/[0.04] hover:bg-black/[0.09] border-black/10 text-[#1C1917]"
                  : "bg-white/[0.05] hover:bg-white/[0.1] border-white/10 text-[#D6CAC0]"
              }`}
              aria-label="Back to Studio"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <img src={logoAsset} alt="Cursor Animator Studio" className="w-8 h-8 object-contain" />
            <div>
              <h1 className={`text-sm sm:text-base font-extrabold tracking-tight ${isLight ? "text-[#1C1917]" : "text-white"}`}>
                Guides, Solutions &amp; Detailed FAQ
              </h1>
              <p className={`text-[11px] ${mutedText}`}>
                Simple answers for Windows cursors, Video-to-.ANI &amp; Web CSS/JS
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {onThemeModeChange && onDaylightProgress && (
              <ThemeDialButton
                theme={themeMode}
                progress={daylightProgress}
                onThemeChange={onThemeModeChange}
                onProgressChange={onDaylightProgress}
                bgThemeId={bgThemeId}
                customBgHex={customBgHex}
                onBgThemeChange={onBgThemeChange}
                onCustomBgHexChange={onCustomBgHexChange}
                lightSurface={isLight}
              />
            )}
            <button
              type="button"
              onClick={() => onNavigateTo("guidebook")}
              className="px-3 py-1.5 rounded-lg bg-[#E8793A]/15 hover:bg-[#E8793A]/25 border border-[#E8793A]/40 text-xs font-bold text-[#FFA873] cursor-pointer flex items-center gap-1.5"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>3D Manual</span>
            </button>
            <button
              type="button"
              onClick={onNavigateHome}
              className="px-3 py-1.5 rounded-lg bg-[#E8793A] hover:bg-[#F2925C] text-[#1C1512] text-xs font-extrabold cursor-pointer"
            >
              Open Studio
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-10 space-y-12 flex-1">
        {/* Hero */}
        <section className="space-y-4 max-w-3xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#E8793A]/40 bg-[#E8793A]/10 text-[#FFA873] text-[11px] font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Built to Replace Clunky Legacy Cursor Tools</span>
          </div>
          <h2 className={`text-3xl sm:text-4xl font-black tracking-tight leading-tight ${isLight ? "text-[#1C1917]" : "text-white"}`}>
            Why normal creators &amp; developers switch to{" "}
            <span className="text-[#E8793A]">Cursor Animator Studio</span>
          </h2>
          <p className={`text-sm sm:text-base leading-relaxed ${mutedText}`}>
            Previously, making custom Windows mouse cursors required installing complex desktop utilities,
            cutting frames by hand, removing backgrounds in separate apps, and guessing timing headers.
            Here, anyone can create, preview, and export animated <strong>.ANI</strong>, static{" "}
            <strong>.CUR</strong>, 1-click <strong>install.inf</strong> packs, and web-ready{" "}
            <strong>CSS / JS / HTML</strong> code in minutes — free to use with a quick sign-in.
          </p>
        </section>

        {/* Problem vs Solution Grid */}
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-[#E8793A]" />
            <h3 className={`text-xl font-extrabold ${isLight ? "text-[#1C1917]" : "text-white"}`}>
              Problems Solved (Old Tools vs. Modern Studio)
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {PROBLEM_COMPARISONS.map((item) => (
              <div key={item.title} className={`p-5 rounded-2xl border space-y-2.5 ${cardSurface}`}>
                <div className={`font-bold text-sm ${isLight ? "text-[#1C1917]" : "text-white"}`}>
                  {item.title}
                </div>
                <p className={`text-xs leading-relaxed ${mutedText}`}>
                  <span className="font-semibold text-red-400">Before:</span> {item.legacy}
                </p>
                <p className={`text-xs leading-relaxed flex items-start gap-1.5 ${isLight ? "text-emerald-900" : "text-emerald-300"}`}>
                  <CheckCircle2 className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                  <span><strong>Now:</strong> {item.modern}</span>
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Step-by-Step Crawlable Guides */}
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#E8793A]" />
            <h3 className={`text-xl font-extrabold ${isLight ? "text-[#1C1917]" : "text-white"}`}>
              Step-by-Step Guides
            </h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {STATIC_GUIDES.map((g) => {
              const Icon = g.icon;
              return (
                <a
                  key={g.href}
                  href={g.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`p-5 rounded-2xl border transition-all hover:border-[#E8793A]/55 group flex flex-col gap-2 ${cardSurface}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#E8793A]">
                      <Icon className="w-3.5 h-3.5" />
                      {g.tag}
                    </span>
                    <ExternalLink className={`w-3.5 h-3.5 opacity-60 group-hover:opacity-100 ${mutedText}`} />
                  </div>
                  <div className={`font-bold text-sm sm:text-base ${isLight ? "text-[#1C1917]" : "text-white"}`}>
                    {g.title}
                  </div>
                  <p className={`text-xs leading-relaxed ${mutedText}`}>{g.desc}</p>
                </a>
              );
            })}
          </div>
        </section>

        {/* Searchable Detailed FAQ */}
        <section className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-[#E8793A]" />
              <h3 className={`text-xl font-extrabold ${isLight ? "text-[#1C1917]" : "text-white"}`}>
                People Also Ask — Detailed Answers
              </h3>
            </div>
            <div className="relative w-full sm:w-72">
              <Search className={`w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 ${mutedText}`} />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search questions..."
                className={`w-full pl-9 pr-3 py-2 rounded-xl border text-xs outline-none focus:border-[#E8793A] ${
                  isLight
                    ? "bg-white border-black/15 text-[#1C1917]"
                    : "bg-black/30 border-white/15 text-white placeholder:text-white/40"
                }`}
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => {
              const active = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                    active
                      ? "bg-[#E8793A] text-[#1C1512] border-[#E8793A]"
                      : isLight
                      ? "bg-black/[0.04] hover:bg-black/[0.08] text-[#4A3D31] border-black/10"
                      : "bg-white/[0.04] hover:bg-white/[0.09] text-[#D6CAC0] border-white/10"
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          <div className="space-y-2.5">
            {filteredFaqs.map((item) => {
              const isOpen = openId === item.id;
              return (
                <div key={item.id} className={`rounded-2xl border overflow-hidden ${cardSurface}`}>
                  <button
                    type="button"
                    onClick={() => setOpenId(isOpen ? "" : item.id)}
                    className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left cursor-pointer"
                    aria-expanded={isOpen}
                  >
                    <span className={`font-bold text-sm leading-snug ${isLight ? "text-[#1C1917]" : "text-white"}`}>
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 shrink-0 text-[#E8793A] transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className={`px-5 pb-4 text-xs sm:text-sm leading-relaxed border-t pt-3 ${
                      isLight ? "border-black/10 text-[#4A3D31]" : "border-white/10 text-[#D0C4BA]"
                    }`}>
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
            {filteredFaqs.length === 0 && (
              <div className={`p-6 text-center rounded-2xl border text-xs ${cardSurface} ${mutedText}`}>
                No matching questions found for &ldquo;{query}&rdquo;. Try another keyword or ask on our Support page.
              </div>
            )}
          </div>
        </section>

        {/* Help CTA */}
        <section className={`p-6 rounded-2xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${cardSurface}`}>
          <div className="space-y-1">
            <div className="flex items-center gap-2 font-bold text-sm">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span className={isLight ? "text-[#1C1917]" : "text-white"}>Still have a question?</span>
            </div>
            <p className={`text-xs ${mutedText}`}>
              Send us a message on the Support page (48–72 hour email reply SLA) or check the interactive 3D Field Manual.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onNavigateTo("support")}
              className="px-4 py-2 rounded-xl bg-[#E8793A] hover:bg-[#F2925C] text-[#1C1512] text-xs font-extrabold cursor-pointer"
            >
              Contact Support
            </button>
            <a
              href="https://anshu-kashyap-cmd.github.io/cursor-animator-studio/downloads/"
              target="_blank"
              rel="noopener noreferrer"
              className={`px-4 py-2 rounded-xl border text-xs font-bold ${
                isLight ? "border-black/15 text-[#1C1917]" : "border-white/15 text-[#F3EDE7]"
              }`}
            >
              Windows .EXE →
            </a>
          </div>
        </section>
      </main>
    </div>
  );
};
