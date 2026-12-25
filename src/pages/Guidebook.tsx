import React, { useState, useEffect, useRef } from "react";
import { ArrowLeft, ArrowUpRight, ExternalLink, Download, BookOpen, ShieldCheck, Play } from "lucide-react";
import { Flipbook3D, FlipbookSheet, FlipbookSearchItem } from "../components/Flipbook3D.tsx";
import { BookClipCard, BookClipLightbox, FeatureClipId } from "../components/BookFeatureClips.tsx";
import { ThemeDialButton } from "../components/ThemeDialButton.tsx";
import { readCookieConsent, openCookieSettings } from "../components/CookieConsentModal.tsx";
import coverArt from "../assets/images/guidebook_cover_art_1798043763721.jpg";
import deskPhoto from "../assets/images/guidebook_studio_desk_1798043763206.jpg";
import logoAsset from "../assets/logo.png";
import { buildDeskGradient, resolveBgPalette } from "../lib/themePalettes.ts";

interface GuidebookProps {
  themeMode?: "dark" | "light";
  daylightProgress?: number;
  onThemeModeChange?: (next: "dark" | "light") => void;
  onDaylightProgress?: (p: number) => void;
  bgThemeId?: string;
  customBgHex?: string;
  onBgThemeChange?: (id: string) => void;
  onCustomBgHexChange?: (hex: string) => void;
  onTryInEditor?: (target?: "editor" | "upload") => void;
  onNavigateHome: () => void;
  onNavigateTo: (page: "landing" | "gallery" | "dashboard" | "settings" | "legal" | "support", section?: string) => void;
}

const WINDOWS_DOWNLOADS_URL = "https://anshu-kashyap-cmd.github.io/cursor-animator-studio/downloads/";
const PROJECT_PAGE_URL = "https://anshukashyapdev.blogspot.com/p/cursor-animator-studio.html";
const OFFICIAL_HUB_URL = "https://anshukashyapdev.blogspot.com";
const LIVE_APP_URL = "https://anshu-kashyap-cmd.github.io/cursor-animator-studio/";
const RELEASES_URL = "https://github.com/anshu-kashyap-cmd/cursor-animator-studio/releases";

/** Tiny live animated canvas preview rendered directly on Page 05 */
const BookFxDemo: React.FC = () => {
  const [mode, setMode] = useState<"electric" | "gold" | "radar">("electric");
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    const drawPointerPath = (c: CanvasRenderingContext2D) => {
      c.beginPath();
      c.moveTo(32, 18);
      c.lineTo(74, 48);
      c.lineTo(54, 52);
      c.lineTo(66, 78);
      c.lineTo(54, 83);
      c.lineTo(42, 57);
      c.lineTo(32, 66);
      c.closePath();
    };

    const render = () => {
      const now = performance.now() / 1000;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Subtle warm slate plate background
      ctx.fillStyle = "#191412";
      ctx.fillRect(0, 0, w, h);

      if (mode === "radar") {
        for (let i = 0; i < 3; i++) {
          const p = (now * 0.65 + i / 3) % 1;
          ctx.save();
          ctx.strokeStyle = `rgba(232,121,58,${(1 - p) * 0.85})`;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(32, 18, 4 + p * 60, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        drawPointerPath(ctx);
        ctx.fillStyle = "#F5EFE4";
        ctx.fill();
        ctx.strokeStyle = "#1C1917";
        ctx.lineWidth = 2;
        ctx.stroke();
      } else if (mode === "electric") {
        const a = now * 2.6;
        ctx.save();
        ctx.shadowColor = "#38BDF8";
        ctx.shadowBlur = 12;
        ctx.strokeStyle = "#38BDF8";
        ctx.lineWidth = 3;
        drawPointerPath(ctx);
        ctx.stroke();

        // Moving energy pulse highlight
        ctx.setLineDash([18, 60]);
        ctx.lineDashOffset = -a * 28;
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 2;
        drawPointerPath(ctx);
        ctx.stroke();
        ctx.restore();

        drawPointerPath(ctx);
        ctx.fillStyle = "#1E293B";
        ctx.fill();
      } else {
        drawPointerPath(ctx);
        ctx.fillStyle = "#B45309";
        ctx.fill();

        const p = (now * 0.75) % 1;
        const sx = -20 + p * 150;
        ctx.save();
        drawPointerPath(ctx);
        ctx.clip();
        const grad = ctx.createLinearGradient(sx - 24, 0, sx + 24, h);
        grad.addColorStop(0, "rgba(255,248,210,0)");
        grad.addColorStop(0.5, "rgba(254,240,138,0.95)");
        grad.addColorStop(1, "rgba(255,248,210,0)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();

        drawPointerPath(ctx);
        ctx.strokeStyle = "#FDE68A";
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      rafId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(rafId);
  }, [mode]);

  return (
    <div
      data-no-flip="true"
      className="mt-2 rounded-lg border border-[#D8CCBA] bg-[#F2EADE] p-2.5 flex items-center gap-3"
    >
      <canvas
        ref={canvasRef}
        width={110}
        height={100}
        className="w-[92px] h-[84px] rounded-md shrink-0 border border-[#2C2420]/20"
      />
      <div className="flex flex-col gap-1.5 min-w-0 flex-1">
        <span className="text-[10px] font-medium text-[#6B5E50] uppercase tracking-wider">
          Fig. 3 — Live Silhouette Preview
        </span>
        <div className="flex flex-wrap gap-1">
          {[
            { id: "electric", label: "Electric" },
            { id: "gold", label: "Gold Foil" },
            { id: "radar", label: "Radar" },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setMode(item.id as "electric" | "gold" | "radar")}
              className={`px-2 py-1 rounded text-[10px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                mode === item.id
                  ? "bg-[#1C1917] text-[#FAF5EC]"
                  : "bg-[#E6DCCB] text-[#4A4036] hover:bg-[#DBD0BC]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
        <p className="text-[10px] text-[#6B5E50] leading-snug">
          Real alpha-contour effects wrap any uploaded shape.
        </p>
      </div>
    </div>
  );
};

/** Interactive clickable Hotspot Coordinate Demo on Page 06 */
const BookHotspotDemo: React.FC = () => {
  const [spot, setSpot] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const size = 6;

  return (
    <div
      data-no-flip="true"
      className="mt-2 rounded-lg border border-[#D8CCBA] bg-[#F2EADE] p-2.5 flex items-center gap-3"
    >
      <div className="grid grid-cols-6 gap-[2px] shrink-0 p-1 rounded bg-[#E4D9C7] border border-[#CBBDA7]">
        {Array.from({ length: size * size }).map((_, idx) => {
          const x = idx % size;
          const y = Math.floor(idx / size);
          const isPointerBody =
            (x === 0 && y <= 4) ||
            (x === 1 && y >= 1 && y <= 3) ||
            (x === 2 && y >= 2 && y <= 4) ||
            (x === 3 && y >= 3 && y <= 4);
          const isActive = spot.x === x && spot.y === y;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => setSpot({ x, y })}
              className={`w-3.5 h-3.5 rounded-[2px] relative transition-colors cursor-pointer ${
                isActive
                  ? "bg-[#B45309] ring-1 ring-[#1C1917]"
                  : isPointerBody
                  ? "bg-[#2C2420]"
                  : "bg-[#FAF5EC] hover:bg-[#E7D8BF]"
              }`}
              title={`Set hotspot (${x}, ${y})`}
              aria-label={`Set hotspot to ${x}, ${y}`}
            />
          );
        })}
      </div>
      <div className="min-w-0 flex-1 space-y-1">
        <div className="text-[10px] font-medium text-[#6B5E50] uppercase tracking-wider">
          Fig. 4 — Tap a Pixel
        </div>
        <div className="text-xs font-mono font-semibold text-[#1C1917] tabular-nums">
          Hotspot ({spot.x * 4}, {spot.y * 4}) px
        </div>
        <p className="text-[10px] text-[#5B5044] leading-snug">
          Arrows click at tip <span className="font-mono">(0, 0)</span>; crosshairs click at center.
        </p>
      </div>
    </div>
  );
};

/** Consistent printed page header & folio footer */
const PageShell: React.FC<{
  section: string;
  pageNumber: string;
  align?: "left" | "right";
  children: React.ReactNode;
}> = ({ section, pageNumber, align = "left", children }) => (
  <div className="h-full flex flex-col justify-between px-6 py-5 lg:px-8 lg:py-6 text-[#1C1917]">
    <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#DDD2C0] text-[10px] tracking-[0.14em] uppercase text-[#786A5A]">
      <span className="truncate">{section}</span>
      <span className="shrink-0 font-medium tabular-nums">Ch. {pageNumber}</span>
    </div>

    <div className="flex-1 min-h-0 flex flex-col justify-center py-3 overflow-y-auto">
      {children}
    </div>

    <div
      className={`pt-2 border-t border-[#E6DCCB] flex items-center text-[10px] text-[#7D6F5E] tabular-nums ${
        align === "right" ? "justify-between flex-row-reverse" : "justify-between"
      }`}
    >
      <span>Cursor Animator Studio</span>
      <span className="font-book-serif italic text-[11px]">{pageNumber}</span>
    </div>
  </div>
);

export const Guidebook: React.FC<GuidebookProps> = ({
  themeMode = "dark",
  daylightProgress = 0,
  onThemeModeChange,
  onDaylightProgress,
  bgThemeId = "espresso",
  customBgHex = "#6366F1",
  onBgThemeChange,
  onCustomBgHexChange,
  onTryInEditor,
  onNavigateHome,
  onNavigateTo,
}) => {
  const isLight = daylightProgress > 0.55;
  const [flippedCount, setFlippedCount] = useState<number>(() => {
    try {
      const sessionSaved = sessionStorage.getItem("cas_session_spread");
      if (sessionSaved !== null) {
        const parsed = Number(sessionSaved);
        if (Number.isFinite(parsed) && parsed >= 0 && parsed <= 8) return parsed;
      }
      const consent = readCookieConsent();
      if (!consent?.preferences) return 0;
      const saved = Number(localStorage.getItem("cas_guidebook_last_spread"));
      return Number.isFinite(saved) && saved >= 0 && saved <= 8 ? saved : 0;
    } catch {
      return 0;
    }
  });
  const [mobilePage, setMobilePage] = useState<number>(() => {
    try {
      const saved = Number(sessionStorage.getItem("cas_session_mobile_page"));
      return Number.isFinite(saved) && saved >= 0 && saved <= 16 ? saved : 0;
    } catch {
      return 0;
    }
  });
  const [activeClip, setActiveClip] = useState<FeatureClipId | null>(null);

  useEffect(() => {
    try {
      sessionStorage.setItem("cas_session_spread", String(flippedCount));
      sessionStorage.setItem("cas_session_mobile_page", String(mobilePage));
      if (readCookieConsent()?.preferences) {
        localStorage.setItem("cas_guidebook_last_spread", String(flippedCount));
      }
    } catch {
      // Ignore storage errors
    }
  }, [flippedCount, mobilePage]);

  const jumpTo = (spread: number, mPage: number) => {
    setFlippedCount(spread);
    setMobilePage(mPage);
  };

  const searchItems: FlipbookSearchItem[] = [
    {
      id: "cover",
      title: "Cover & Preface",
      pageRange: "Cover · 01",
      keywords: "welcome field manual intro start ram local",
      spread: 0,
      mobilePage: 0,
      accentColor: "#2C221E",
    },
    {
      id: "toc",
      title: "Chapter Index",
      pageRange: "Page 02",
      keywords: "contents index chapters guide overview",
      spread: 1,
      mobilePage: 2,
      accentColor: "#6B4423",
    },
    {
      id: "cur-import",
      title: ".CUR & .ICO Imports",
      pageRange: "Page 03",
      keywords: "upload cur ico png webp gif binary dib mask import",
      spread: 2,
      mobilePage: 3,
      accentColor: "#6B4423",
    },
    {
      id: "video-lab",
      title: "Video-to-Cursor Extractor",
      pageRange: "Page 04",
      keywords: "video mp4 webm mov chroma key extract frames trim color",
      spread: 2,
      mobilePage: 4,
      accentColor: "#8A4F2D",
    },
    {
      id: "effects",
      title: "80+ Effects & Ultra Shaders",
      pageRange: "Page 05",
      keywords: "effects ultra shader electric gold foil radar glitch contour animation",
      spread: 3,
      mobilePage: 5,
      accentColor: "#8A4F2D",
    },
    {
      id: "hotspot",
      title: "Hotspot & Live Playground",
      pageRange: "Page 06",
      keywords: "hotspot click pixel tip coordinate playground test preview",
      spread: 3,
      mobilePage: 6,
      accentColor: "#4E5F52",
    },
    {
      id: "export",
      title: "1-Click .INF Theme Export",
      pageRange: "Page 07",
      keywords: "export ani cur zip install.inf theme scheme registry windows",
      spread: 4,
      mobilePage: 7,
      accentColor: "#4E5F52",
    },
    {
      id: "gifs-1",
      title: "GIF Lab: Upload & Hotspot",
      pageRange: "Page 08",
      keywords: "gif demo tutorial upload cur hotspot step 1 step 2",
      spread: 4,
      mobilePage: 8,
      accentColor: "#9A4319",
    },
    {
      id: "gifs-2",
      title: "GIF Lab: Effects & FPS",
      pageRange: "Page 09",
      keywords: "gif demo tutorial effect ultra timeline fps speed step 3 step 4",
      spread: 5,
      mobilePage: 9,
      accentColor: "#9A4319",
    },
    {
      id: "gifs-3",
      title: "GIF Lab: Export & Video",
      pageRange: "Page 10",
      keywords: "gif demo tutorial export zip video trim step 5 step 6",
      spread: 5,
      mobilePage: 10,
      accentColor: "#9A4319",
    },
    {
      id: "gifs-4",
      title: "GIF Lab: Windows Install",
      pageRange: "Page 11",
      keywords: "gif demo tutorial install inf mouse properties pointers step 7 step 8",
      spread: 6,
      mobilePage: 11,
      accentColor: "#354F6B",
    },
    {
      id: "win-exe",
      title: "Windows .EXE Installer",
      pageRange: "Page 12",
      keywords: "windows exe desktop setup portable sha256 smartscreen download",
      spread: 6,
      mobilePage: 12,
      accentColor: "#354F6B",
    },
    {
      id: "loopback",
      title: "Loopback Login & Safety",
      pageRange: "Page 13",
      keywords: "google login auth loopback 127.0.0.1 electron sandbox security",
      spread: 7,
      mobilePage: 13,
      accentColor: "#354F6B",
    },
    {
      id: "colophon",
      title: "Guest Sync & Colophon",
      pageRange: "Page 14 · Back",
      keywords: "guest cloud sync firebase gallery legal privacy mit anshu",
      spread: 7,
      mobilePage: 14,
      accentColor: "#533A4B",
    },
  ];

  const sheets: FlipbookSheet[] = [
    // SHEET 0: Front Cover | Page 01 (Welcome)
    {
      id: "cover",
      isFrontCover: true,
      tabLabel: "Cover",
      tabColor: "#2C221E",
      targetSpread: 0,
      front: (
        <div className="relative h-full w-full flex flex-col justify-between p-7 lg:p-8 text-[#F5EEE3] overflow-hidden">
          <img
            src={coverArt}
            alt="Embossed linen book cover artwork"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#120D0B]/92 via-[#120D0B]/35 to-[#120D0B]/70"
          />

          <div className="relative z-10 flex items-center justify-between text-[10px] tracking-[0.18em] uppercase text-[#E2C8A8]">
            <span>Field Manual</span>
            <span>Web · Desktop</span>
          </div>

          <div className="relative z-10 mt-auto space-y-3">
            <h1 className="font-book-serif text-3xl lg:text-[2.25rem] font-semibold leading-[1.08] tracking-tight text-[#FAF5EC]">
              Cursor Animator
              <br />
              Studio
            </h1>
            <p className="text-xs text-[#DFD2C2] leading-relaxed max-w-[260px]">
              An interactive guide to designing animated Windows cursors on the web and desktop.
            </p>
            <div className="pt-2 flex items-center justify-between gap-2 border-t border-white/15">
              <span className="text-[11px] text-[#E6C79C]">By Anshu Kashyap</span>
              <button
                type="button"
                onClick={() => jumpTo(1, 1)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-[#E8793A] hover:bg-[#F2925C] text-[#1C1512] text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Open Book</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      ),
      back: (
        <PageShell section="Preface" pageNumber="01" align="left">
          <div className="space-y-3">
            <p className="text-[11px] uppercase tracking-[0.15em] text-[#9A3412] font-semibold">
              Welcome to the Manual
            </p>
            <h2 className="font-book-serif text-2xl font-semibold leading-tight text-[#1C1917]">
              Craft Every Pixel of Your Pointer
            </h2>
            <p className="text-[12.5px] leading-[1.68] text-[#3B332B] first-letter:font-book-serif first-letter:text-4xl first-letter:font-bold first-letter:float-left first-letter:mr-2 first-letter:leading-none first-letter:text-[#9A3412]">
              Cursor Animator Studio turns static artwork, GIFs, and short video clips into crisp
              Windows <span className="font-mono text-[11px]">.CUR</span> and animated{" "}
              <span className="font-mono text-[11px]">.ANI</span> pointer themes — entirely inside
              your browser or Windows desktop app.
            </p>
            <div className="relative rounded-md overflow-hidden border border-[#D8CCBA] h-28">
              <img
                src={deskPhoto}
                alt="Editorial drafting tools and amber prism on archival paper"
                className="w-full h-full object-cover"
              />
            </div>
            <p className="text-[11.5px] leading-relaxed text-[#574C40]">
              Every frame decode, chroma-key mask, and binary file export runs strictly in your
              device memory. Drag any page corner, click a right-edge tab, or press arrow keys to
              explore both Web and Windows Desktop workflows.
            </p>
          </div>
        </PageShell>
      ),
    },

    // SHEET 1: Page 02 (Contents) | Page 03 (Import & Binary .CUR)
    {
      id: "start",
      tabLabel: "Start",
      tabColor: "#6B4423",
      targetSpread: 1,
      front: (
        <PageShell section="Contents" pageNumber="02" align="right">
          <div className="space-y-3">
            <h2 className="font-book-serif text-xl font-semibold text-[#1C1917]">
              Chapter Index
            </h2>
            <div className="divide-y divide-[#DFD5C5] border-y border-[#DFD5C5]">
              {[
                { num: "01", title: "Welcome & Local RAM Engine", spread: 1, m: 1 },
                { num: "02", title: "Upload & .CUR / .ICO Decoder", spread: 2, m: 3 },
                { num: "03", title: "Video-to-Cursor Extractor", spread: 2, m: 4 },
                { num: "04", title: "80+ Effects & Ultra Shaders", spread: 3, m: 5 },
                { num: "05", title: "Hotspot & Live Playground", spread: 3, m: 6 },
                { num: "06", title: "1-Click .INF Theme Export", spread: 4, m: 7 },
                { num: "07", title: "GIF Demos: Upload, Hotspot & FX", spread: 4, m: 8 },
                { num: "08", title: "GIF Demos: Export & Win Install", spread: 5, m: 10 },
                { num: "09", title: "Windows .EXE & Cloud Sync", spread: 6, m: 12 },
              ].map((ch) => (
                <button
                  key={ch.num}
                  type="button"
                  onClick={() => jumpTo(ch.spread, ch.m)}
                  className="w-full py-1.5 flex items-center justify-between text-left hover:bg-[#EFE6D7] px-1.5 -mx-1.5 rounded transition-colors cursor-pointer group"
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span className="font-mono text-[10px] text-[#9A3412] tabular-nums">
                      {ch.num}
                    </span>
                    <span className="text-[12px] font-medium text-[#2A241E] truncate group-hover:text-[#9A3412] transition-colors">
                      {ch.title}
                    </span>
                  </span>
                  <span className="text-[10px] text-[#847563] shrink-0">Flip →</span>
                </button>
              ))}
            </div>
            <p className="text-[10.5px] text-[#6B5E50] italic font-book-serif pt-0.5">
              Three creation modes: Auto-Animate, Manual Frames, and Video Clip Extractor.
            </p>
          </div>
        </PageShell>
      ),
      back: (
        <PageShell section="Workflow" pageNumber="03" align="left">
          <div className="space-y-3">
            <h2 className="font-book-serif text-xl font-semibold text-[#1C1917]">
              Clean .CUR & .ICO Imports
            </h2>
            <p className="text-[12px] leading-relaxed text-[#3B332B]">
              Windows cursor files store pixels, transparency masks, and click hotspots inside a
              binary DIB container. Our built-in parser reads{" "}
              <span className="font-mono text-[11px]">1bpp–32bpp</span> cursors directly — from
              compact <span className="font-mono text-[11px]">16×16</span> icons up to crisp{" "}
              <span className="font-mono text-[11px]">256×256</span> HD pointers.
            </p>

            {/* Fig 1: Crisp Inline SVG Binary Structure */}
            <div className="rounded-md border border-[#D8CCBA] bg-[#F2EADE] p-3">
              <svg viewBox="0 0 280 86" className="w-full h-auto" aria-label="Binary CUR file structure diagram">
                <rect x="6" y="18" width="60" height="44" rx="4" fill="#1C1917" />
                <text x="36" y="38" textAnchor="middle" fill="#FAF5EC" fontSize="9" fontFamily="monospace">HEADER</text>
                <text x="36" y="51" textAnchor="middle" fill="#E8793A" fontSize="7.5" fontFamily="monospace">HOTSPOT</text>

                <path d="M68 40 L84 40" stroke="#9A3412" strokeWidth="1.5" />
                <rect x="86" y="18" width="84" height="44" rx="4" fill="#3B332B" />
                <text x="128" y="38" textAnchor="middle" fill="#FAF5EC" fontSize="9" fontFamily="monospace">COLOR XOR</text>
                <text x="128" y="51" textAnchor="middle" fill="#D6C7B2" fontSize="7.5" fontFamily="monospace">32-bit RGBA</text>

                <path d="M172 40 L188 40" stroke="#9A3412" strokeWidth="1.5" />
                <rect x="190" y="18" width="84" height="44" rx="4" fill="#E3D6C3" stroke="#A6957E" />
                <text x="232" y="38" textAnchor="middle" fill="#1C1917" fontSize="9" fontFamily="monospace">AND MASK</text>
                <text x="232" y="51" textAnchor="middle" fill="#6B5E50" fontSize="7.5" fontFamily="monospace">ALPHA CLEAN</text>

                <text x="140" y="79" textAnchor="middle" fill="#6B5E50" fontSize="8" fontFamily="Georgia, serif" fontStyle="italic">
                  Fig. 1 — Direct binary decoding prevents stretched bottom-edge artifacts.
                </text>
              </svg>
            </div>

            <BookClipCard clipId="cur-import" onOpen={setActiveClip} compact />

            <div className="flex items-center justify-between gap-2 text-[11px] text-[#453C33]">
              <div className="space-y-0.5 min-w-0">
                <p>· Supports PNG, JPEG, WebP, GIF, CUR, and multi-size ICO.</p>
                <p>· Auto hotspot clamping keeps click tips inside bounds.</p>
              </div>
              {onTryInEditor && (
                <button
                  type="button"
                  data-no-flip="true"
                  onClick={() => onTryInEditor("upload")}
                  className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[#1C1917] hover:bg-[#332B27] text-[#FAF5EC] text-[10px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Play className="w-2.5 h-2.5 fill-current text-[#E8793A]" />
                  <span>Try Upload</span>
                </button>
              )}
            </div>
          </div>
        </PageShell>
      ),
    },

    // SHEET 2: Page 04 (Video Extractor) | Page 05 (Effects Engine)
    {
      id: "effects",
      tabLabel: "FX Lab",
      tabColor: "#8A4F2D",
      targetSpread: 2,
      front: (
        <PageShell section="Video Lab" pageNumber="04" align="right">
          <div className="space-y-3">
            <h2 className="font-book-serif text-xl font-semibold text-[#1C1917]">
              Video-to-Cursor Extractor
            </h2>
            <p className="text-[12px] leading-relaxed text-[#3B332B]">
              Drop any MP4, WebM, or MOV clip to slice looping cursor frames directly in your
              browser RAM — complete with real-time progress feedback and frame-safe seeking.
            </p>

            {/* Fig 2: Filmstrip extraction timeline SVG */}
            <div className="rounded-md border border-[#D8CCBA] bg-[#F2EADE] p-3">
              <svg viewBox="0 0 280 76" className="w-full h-auto" aria-label="Video frame extraction timeline">
                <rect x="8" y="14" width="264" height="36" rx="4" fill="#1C1917" />
                {[20, 68, 116, 164, 212].map((x, idx) => (
                  <g key={x}>
                    <rect x={x} y="20" width="42" height="24" rx="2" fill={idx === 2 ? "#E8793A" : "#3F342D"} />
                    <polygon points={`${x + 17},25 ${x + 28},32 ${x + 22},33 ${x + 25},39 ${x + 22},40 ${x + 19},34 ${x + 17},36`} fill="#FAF5EC" />
                  </g>
                ))}
                <text x="140" y="67" textAnchor="middle" fill="#6B5E50" fontSize="8" fontFamily="Georgia, serif" fontStyle="italic">
                  Fig. 2 — Trim start/end timestamps, chroma key, and export 1–64 frames.
                </text>
              </svg>
            </div>

            <BookClipCard clipId="video-extract" onOpen={setActiveClip} compact />

            <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-[10.5px] text-[#3B332B]">
              <div className="border-t border-[#DFD5C5] pt-1.5">
                <strong className="block text-[#1C1917]">Chroma Key</strong>
                Remove black, white, green, or custom background colors.
              </div>
              <div className="border-t border-[#DFD5C5] pt-1.5">
                <strong className="block text-[#1C1917]">Color Grading</strong>
                Tune brightness, contrast, and saturation before export.
              </div>
              <div className="border-t border-[#DFD5C5] pt-1.5">
                <strong className="block text-[#1C1917]">Hotspot Presets</strong>
                Snap instantly to Top-Left or Center reticle points.
              </div>
              <div className="border-t border-[#DFD5C5] pt-1.5">
                <strong className="block text-[#1C1917]">Live Loop Preview</strong>
                Play or pause extracted frames before opening the editor.
              </div>
            </div>
          </div>
        </PageShell>
      ),
      back: (
        <PageShell section="Animation" pageNumber="05" align="left">
          <div className="space-y-2.5">
            <h2 className="font-book-serif text-xl font-semibold text-[#1C1917]">
              80+ Effects & Ultra Shaders
            </h2>
            <p className="text-[12px] leading-relaxed text-[#3B332B]">
              Instead of generic floating dots, the new <strong>Ultra</strong> engine scans your
              uploaded cursor’s true alpha silhouette using{" "}
              <span className="font-mono text-[11px]">pixelShaders.ts</span> — generating seamless
              loops at any resolution from <span className="font-mono text-[11px]">32px</span> to{" "}
              <span className="font-mono text-[11px]">256px</span>.
            </p>

            <BookFxDemo />

            <BookClipCard clipId="ultra-fx" onOpen={setActiveClip} compact />

            <div className="flex items-end justify-between gap-2 text-[10.5px] leading-snug text-[#453C33]">
              <div className="space-y-1 min-w-0">
                <p>
                  <strong>Signature Ultra Presets:</strong> Contour Electric, Molten Gold Foil,
                  Prism Glass Refract, Cyber Outline Scan, Glitch VHS Pro.
                </p>
              </div>
              {onTryInEditor && (
                <button
                  type="button"
                  data-no-flip="true"
                  onClick={() => onTryInEditor("editor")}
                  className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[#E8793A] hover:bg-[#F2925C] text-[#1C1512] text-[10px] font-bold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <ArrowUpRight className="w-3 h-3" />
                  <span>Try in Editor</span>
                </button>
              )}
            </div>
          </div>
        </PageShell>
      ),
    },

    // SHEET 3: Page 06 (Hotspot & Playground) | Page 07 (Export & INF)
    {
      id: "export",
      tabLabel: "Export",
      tabColor: "#4E5F52",
      targetSpread: 3,
      front: (
        <PageShell section="Precision" pageNumber="06" align="right">
          <div className="space-y-2.5">
            <h2 className="font-book-serif text-xl font-semibold text-[#1C1917]">
              Hotspot & Live Playground
            </h2>
            <p className="text-[12px] leading-relaxed text-[#3B332B]">
              The <strong>hotspot</strong> is the single exact pixel Windows registers when you
              click. Even a 4px mismatch makes buttons feel slippery. Test every frame over bright,
              dark, and high-motion scenes inside the Live Playground before downloading.
            </p>

            <BookHotspotDemo />

            <BookClipCard clipId="hotspot-test" onOpen={setActiveClip} compact />

            <div className="flex items-end justify-between gap-2 text-[10.5px] text-[#453C33]">
              <div className="space-y-1 min-w-0">
                <p>· Drag across canvas to reposition the click marker.</p>
                <p>· Verify outlines stay visible on bright pages.</p>
              </div>
              {onTryInEditor && (
                <button
                  type="button"
                  data-no-flip="true"
                  onClick={() => onTryInEditor("editor")}
                  className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[#1C1917] hover:bg-[#332B27] text-[#FAF5EC] text-[10px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <ArrowUpRight className="w-3 h-3 text-[#FFA873]" />
                  <span>Try Hotspot</span>
                </button>
              )}
            </div>
          </div>
        </PageShell>
      ),
      back: (
        <PageShell section="Distribution" pageNumber="07" align="left">
          <div className="space-y-3">
            <h2 className="font-book-serif text-xl font-semibold text-[#1C1917]">
              One-Click Windows Theme
            </h2>
            <p className="text-[12px] leading-relaxed text-[#3B332B]">
              Export individual <span className="font-mono text-[11px]">.CUR</span> /{" "}
              <span className="font-mono text-[11px]">.ANI</span> files, GIFs, or spritesheets —
              or package an entire Windows cursor scheme inside a{" "}
              <span className="font-mono text-[11px]">.ZIP</span> with an auto-generated{" "}
              <span className="font-mono text-[11px]">install.inf</span> script.
            </p>

            <ol className="space-y-2 text-[11.5px] text-[#3B332B] border-y border-[#DFD5C5] py-3">
              <li className="flex gap-2.5">
                <span className="font-mono text-[#9A3412] shrink-0">01</span>
                <span>Extract the exported <span className="font-mono">.ZIP</span> archive to a folder.</span>
              </li>
              <li className="flex gap-2.5">
                <span className="font-mono text-[#9A3412] shrink-0">02</span>
                <span>Right-click <span className="font-mono">install.inf</span> and choose <strong>Install</strong>.</span>
              </li>
              <li className="flex gap-2.5">
                <span className="font-mono text-[#9A3412] shrink-0">03</span>
                <span>Open Windows <strong>Mouse Properties → Pointers</strong> and pick your new scheme.</span>
              </li>
            </ol>

            <BookClipCard clipId="inf-export" onOpen={setActiveClip} compact />

            <p className="text-[10.5px] text-[#5B5044]">
              All generated <span className="font-mono">.INF</span> scripts register cleanly under{" "}
              <span className="font-mono text-[10px]">HKCU\Control Panel\Cursors\Schemes</span> —
              no manual registry edits required.
            </p>
          </div>
        </PageShell>
      ),
    },

    // SHEET 4 (EXTRA): Page 08 (Upload & Hotspot GIFs) | Page 09 (Effects & Timeline GIFs)
    {
      id: "demos",
      tabLabel: "Demos",
      tabColor: "#9A4319",
      targetSpread: 4,
      front: (
        <PageShell section="Visual Tutorials" pageNumber="08" align="right">
          <div className="space-y-2.5">
            <div className="flex items-end justify-between gap-2">
              <div>
                <p className="text-[9.5px] uppercase tracking-[0.14em] text-[#9A3412] font-semibold">
                  Practical GIF Lab · Part 1
                </p>
                <h2 className="font-book-serif text-lg font-semibold text-[#1C1917]">
                  Upload &amp; Set Hotspot
                </h2>
              </div>
              {onTryInEditor && (
                <button
                  type="button"
                  data-no-flip="true"
                  onClick={() => onTryInEditor("upload")}
                  className="shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded bg-[#E8793A] hover:bg-[#F2925C] text-[#1C1512] text-[9.5px] font-bold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Try Upload</span>
                  <ArrowUpRight className="w-2.5 h-2.5" />
                </button>
              )}
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between text-[10.5px] text-[#3B332B]">
                <strong className="font-semibold text-[#1C1917]">Step 1 · Upload .CUR / PNG</strong>
                <span className="text-[#847563]">Tap to enlarge</span>
              </div>
              <BookClipCard clipId="upload-cur-ui" onOpen={setActiveClip} size="tall" />
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between text-[10.5px] text-[#3B332B]">
                <strong className="font-semibold text-[#1C1917]">Step 2 · Lock Click Hotspot</strong>
                <span className="text-[#847563]">Tap to enlarge</span>
              </div>
              <BookClipCard clipId="hotspot-editor-ui" onOpen={setActiveClip} size="tall" />
            </div>
          </div>
        </PageShell>
      ),
      back: (
        <PageShell section="Visual Tutorials" pageNumber="09" align="left">
          <div className="space-y-2.5">
            <div className="flex items-end justify-between gap-2">
              <div>
                <p className="text-[9.5px] uppercase tracking-[0.14em] text-[#9A3412] font-semibold">
                  Practical GIF Lab · Part 2
                </p>
                <h2 className="font-book-serif text-lg font-semibold text-[#1C1917]">
                  Apply Effects &amp; Speed
                </h2>
              </div>
              {onTryInEditor && (
                <button
                  type="button"
                  data-no-flip="true"
                  onClick={() => onTryInEditor("editor")}
                  className="shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded bg-[#E8793A] hover:bg-[#F2925C] text-[#1C1512] text-[9.5px] font-bold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Try in Editor</span>
                  <ArrowUpRight className="w-2.5 h-2.5" />
                </button>
              )}
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between text-[10.5px] text-[#3B332B]">
                <strong className="font-semibold text-[#1C1917]">Step 3 · Apply Ultra Effect</strong>
                <span className="text-[#847563]">Tap to enlarge</span>
              </div>
              <BookClipCard clipId="apply-effect-ui" onOpen={setActiveClip} size="tall" />
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between text-[10.5px] text-[#3B332B]">
                <strong className="font-semibold text-[#1C1917]">Step 4 · Tune Timeline &amp; FPS</strong>
                <span className="text-[#847563]">Tap to enlarge</span>
              </div>
              <BookClipCard clipId="timeline-fps-ui" onOpen={setActiveClip} size="tall" />
            </div>
          </div>
        </PageShell>
      ),
    },

    // SHEET 5 (EXTRA): Page 10 (Export & Video GIFs) | Page 11 (Windows Install GIFs)
    {
      id: "demos-2",
      front: (
        <PageShell section="Visual Tutorials" pageNumber="10" align="right">
          <div className="space-y-2.5">
            <div className="flex items-end justify-between gap-2">
              <div>
                <p className="text-[9.5px] uppercase tracking-[0.14em] text-[#9A3412] font-semibold">
                  Practical GIF Lab · Part 3
                </p>
                <h2 className="font-book-serif text-lg font-semibold text-[#1C1917]">
                  Export &amp; Video Clips
                </h2>
              </div>
              {onTryInEditor && (
                <button
                  type="button"
                  data-no-flip="true"
                  onClick={() => onTryInEditor("editor")}
                  className="shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded bg-[#E8793A] hover:bg-[#F2925C] text-[#1C1512] text-[9.5px] font-bold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Try in Editor</span>
                  <ArrowUpRight className="w-2.5 h-2.5" />
                </button>
              )}
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between text-[10.5px] text-[#3B332B]">
                <strong className="font-semibold text-[#1C1917]">Step 5 · Export Theme (.ZIP)</strong>
                <span className="text-[#847563]">Tap to enlarge</span>
              </div>
              <BookClipCard clipId="export-zip-ui" onOpen={setActiveClip} size="tall" />
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between text-[10.5px] text-[#3B332B]">
                <strong className="font-semibold text-[#1C1917]">Step 6 · Video-to-Cursor Trim</strong>
                <span className="text-[#847563]">Tap to enlarge</span>
              </div>
              <BookClipCard clipId="video-trim-ui" onOpen={setActiveClip} size="tall" />
            </div>
          </div>
        </PageShell>
      ),
      back: (
        <PageShell section="Visual Tutorials" pageNumber="11" align="left">
          <div className="space-y-2.5">
            <div>
              <p className="text-[9.5px] uppercase tracking-[0.14em] text-[#9A3412] font-semibold">
                Practical GIF Lab · Part 4
              </p>
              <h2 className="font-book-serif text-lg font-semibold text-[#1C1917]">
                Install on Windows PC
              </h2>
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between text-[10.5px] text-[#3B332B]">
                <strong className="font-semibold text-[#1C1917]">Step 7 · Right-Click install.inf</strong>
                <span className="text-[#847563]">Tap to enlarge</span>
              </div>
              <BookClipCard clipId="win-inf-install-ui" onOpen={setActiveClip} size="tall" />
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between text-[10.5px] text-[#3B332B]">
                <strong className="font-semibold text-[#1C1917]">Step 8 · Apply in Mouse Settings</strong>
                <span className="text-[#847563]">Tap to enlarge</span>
              </div>
              <BookClipCard clipId="win-mouse-props-ui" onOpen={setActiveClip} size="tall" />
            </div>
          </div>
        </PageShell>
      ),
    },

    // SHEET 6: Page 12 (Windows EXE) | Page 13 (Desktop Auth & Security)
    {
      id: "desktop",
      tabLabel: "Desktop",
      tabColor: "#354F6B",
      targetSpread: 6,
      front: (
        <PageShell section="Windows App" pageNumber="12" align="right">
          <div className="space-y-3">
            <h2 className="font-book-serif text-xl font-semibold text-[#1C1917]">
              Windows .EXE Installer
            </h2>
            <p className="text-[12px] leading-relaxed text-[#3B332B]">
              Prefer an offline desktop studio? Download the official Windows x64{" "}
              <strong>Setup</strong> wizard (with custom install folder, Desktop shortcut, and MIT
              license) or the no-install <strong>Portable</strong> edition from the versioned
              archive.
            </p>

            {/* Fig 5: Simple Release Verification flow */}
            <div className="rounded-md border border-[#D8CCBA] bg-[#F2EADE] p-3 text-[11px] space-y-1.5 text-[#3B332B]">
              <div className="text-[10px] uppercase tracking-wider text-[#6B5E50] font-semibold">
                Fig. 5 — Verify Every Release
              </div>
              <p>· Always download from <span className="font-mono text-[10px]">/downloads/</span> or GitHub Releases.</p>
              <p>· Compare the executable against <span className="font-mono text-[10px]">SHA256SUMS.txt</span>.</p>
              <p>· Unsigned community builds may trigger Windows SmartScreen until code-signing is active.</p>
            </div>

            <BookClipCard clipId="win-setup" onOpen={setActiveClip} compact />

            <div className="pt-0.5 flex flex-wrap gap-2" data-no-flip="true">
              <a
                href={WINDOWS_DOWNLOADS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#1C1917] hover:bg-[#332B27] text-[#FAF5EC] text-[11px] font-semibold transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Windows Downloads</span>
              </a>
              <a
                href={RELEASES_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#C6B8A2] hover:bg-[#EFE6D7] text-[#1C1917] text-[11px] font-semibold transition-colors"
              >
                <span>GitHub Releases</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </PageShell>
      ),
      back: (
        <PageShell section="Architecture" pageNumber="13" align="left">
          <div className="space-y-3">
            <h2 className="font-book-serif text-xl font-semibold text-[#1C1917]">
              Loopback Login & Safety
            </h2>
            <p className="text-[12px] leading-relaxed text-[#3B332B]">
              Instead of running raw <span className="font-mono text-[11px]">file://</span> pages,
              the desktop app serves its bundled UI over a private loopback address (
              <span className="font-mono text-[10.5px]">127.0.0.1</span> /{" "}
              <span className="font-mono text-[10.5px]">http://localhost</span>) that shuts down
              automatically when you close the window.
            </p>
            <div className="space-y-2 text-[11.5px] text-[#3B332B] border-y border-[#DFD5C5] py-3">
              <p>
                <strong>Sandboxed Electron Shell:</strong> Context isolation enabled, Node
                integration disabled, and strict allowlisted external URLs.
              </p>
              <p>
                <strong>First-Launch Verification:</strong> A welcome dialog displays the official
                author, MIT license, version, and website links once after install (accessible
                anytime via <em>Help → About</em>).
              </p>
              <p>
                <strong>Zero LAN Exposure:</strong> Bound strictly to loopback — never accessible
                from outside your computer.
              </p>
            </div>
            <BookClipCard clipId="loopback-auth" onOpen={setActiveClip} compact />
            <p className="text-[10.5px] text-[#6B5E50] italic font-book-serif">
              Firebase Google Sign-In works seamlessly across both the web studio and installed
              Windows app.
            </p>
          </div>
        </PageShell>
      ),
    },

    // SHEET 7: Page 14 (Sync & Legal) | Back Cover (Colophon)
    {
      id: "colophon",
      isBackCover: true,
      tabLabel: "Colophon",
      tabColor: "#533A4B",
      targetSpread: 7,
      front: (
        <PageShell section="Cloud & Trust" pageNumber="14" align="right">
          <div className="space-y-3">
            <h2 className="font-book-serif text-xl font-semibold text-[#1C1917]">
              Guest Mode & Cloud Sync
            </h2>
            <p className="text-[12px] leading-relaxed text-[#3B332B]">
              You never need an account to design or export cursors. Sign in with Google only when
              you want cross-device project saving, export history, or to share packs in the
              Community Gallery.
            </p>
            <div className="space-y-1.5 text-[11.5px] text-[#3B332B] border-y border-[#DFD5C5] py-2.5">
              <p>· Private per-account data protected by Firebase Auth & Firestore rules.</p>
              <p>· Optional BYOK AI guide supporting Gemini, OpenAI, Claude, Groq & more.</p>
              <p>· Full Privacy Policy, Terms, Security Policy & DMCA pages built right in.</p>
            </div>
            <BookClipCard clipId="cloud-sync" onOpen={setActiveClip} compact />
            <div className="flex flex-wrap gap-2 pt-0.5" data-no-flip="true">
              <button
                type="button"
                onClick={() => onNavigateTo("gallery")}
                className="px-3 py-1.5 rounded-md bg-[#1C1917] hover:bg-[#332B27] text-[#FAF5EC] text-[11px] font-semibold transition-colors cursor-pointer"
              >
                Open Gallery
              </button>
              <button
                type="button"
                onClick={() => onNavigateTo("legal", "security")}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-[#C6B8A2] hover:bg-[#EFE6D7] text-[#1C1917] text-[11px] font-semibold transition-colors cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Legal & Security</span>
              </button>
            </div>
          </div>
        </PageShell>
      ),
      back: (
        <div className="relative h-full w-full flex flex-col justify-between p-7 lg:p-8 text-[#F5EEE3] bg-gradient-to-br from-[#1B1412] via-[#171110] to-[#21181C]">
          <div className="flex items-center justify-between text-[10px] tracking-[0.18em] uppercase text-[#CBB8A0]">
            <span>Colophon</span>
            <span>MIT License</span>
          </div>

          <div className="flex flex-col items-center text-center gap-4 my-auto">
            <div className="w-16 h-16 rounded-xl bg-[#2A201B] border border-[#E8793A]/40 p-2.5 flex items-center justify-center shadow-lg">
              <img src={logoAsset} alt="Cursor Animator Studio Emblem" className="w-full h-full object-contain" />
            </div>
            <div className="space-y-1.5">
              <h2 className="font-book-serif text-2xl font-semibold text-[#FAF5EC]">
                Anshu Kashyap
              </h2>
              <p className="text-[11px] text-[#CBB8A0]">
                Creator &amp; Lead Architect · Cursor Animator Studio
              </p>
            </div>
            <div className="w-16 h-px bg-[#E8793A]/45" />
            <p className="text-[11.5px] text-[#D8CBB8] leading-relaxed max-w-[260px]">
              Built for creators customizing Windows desktops worldwide. Free, open-source, and
              crafted for speed on both Web and Desktop.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1" data-no-flip="true">
              <button
                type="button"
                onClick={onNavigateHome}
                className="px-4 py-2 rounded-md bg-[#E8793A] hover:bg-[#F2925C] text-[#1C1512] text-xs font-bold transition-colors cursor-pointer"
              >
                Start Creating
              </button>
              <a
                href={PROJECT_PAGE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-md border border-white/20 hover:bg-white/10 text-xs font-medium text-[#FAF5EC] transition-colors"
              >
                <span>Project Page</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <a
                href={OFFICIAL_HUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-md border border-white/20 hover:bg-white/10 text-xs font-medium text-[#FAF5EC] transition-colors"
              >
                <span>More Projects</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 text-[10px] text-[#A89885] border-t border-white/10 pt-3">
            <a
              href={LIVE_APP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#FFA873] truncate transition-colors"
            >
              anshu-kashyap-cmd.github.io
            </a>
            <span className="shrink-0">© 2026</span>
          </div>
        </div>
      ),
    },
  ];

  const activePalette = resolveBgPalette(bgThemeId, customBgHex);
  const deskBackground = buildDeskGradient(activePalette, daylightProgress);

  return (
    <div
      className={`min-h-screen flex flex-col relative overflow-x-clip transition-colors duration-150 ${
        isLight ? "text-[#1C1917]" : "text-[#F3EDE7]"
      }`}
      style={{ background: deskBackground }}
    >
      {/* Top Bar (3-zone editorial header) */}
      <header
        className={`w-full max-w-6xl mx-auto px-4 sm:px-6 py-5 flex items-center justify-between gap-4 border-b transition-colors ${
          isLight ? "border-black/[0.08]" : "border-white/[0.08]"
        }`}
      >
        <button
          type="button"
          onClick={onNavigateHome}
          className={`inline-flex items-center gap-2 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            isLight ? "text-[#4A3E33] hover:text-[#1C1917]" : "text-[#D6CAC0] hover:text-white"
          }`}
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Studio</span>
        </button>

        <div
          className={`hidden sm:flex items-center gap-2 text-sm font-book-serif whitespace-nowrap shrink-0 ${
            isLight ? "text-[#1C1917]" : "text-[#F3EDE7]"
          }`}
        >
          <BookOpen className="w-4 h-4 text-[#E8793A]" />
          <span>Field Manual</span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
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
          <a
            href={WINDOWS_DOWNLOADS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              isLight
                ? "bg-black/[0.06] hover:bg-black/[0.11] border-black/15 text-[#1C1917]"
                : "bg-white/[0.06] hover:bg-white/[0.12] border-white/10 text-[#F3EDE7]"
            }`}
          >
            <Download className="w-3.5 h-3.5" />
            <span>Windows .EXE</span>
          </a>
        </div>
      </header>

      {/* Main Interactive Flipbook Stage */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 lg:py-8 flex flex-col items-center justify-center">
        <div className="text-center max-w-xl mb-3 space-y-1.5">
          <p className={`text-xs ${isLight ? "text-[#5D5043]" : "text-[#C7B8A8]"}`}>
            Web Studio · Windows Desktop · Interactive Edition
          </p>
          <h1
            className={`font-book-serif text-2xl sm:text-3xl font-semibold tracking-tight text-balance ${
              isLight ? "text-[#1C1512]" : "text-[#FAF5EC]"
            }`}
          >
            How Cursor Animator Studio Works
          </h1>
        </div>

        <Flipbook3D
          sheets={sheets}
          flippedCount={flippedCount}
          onFlippedCountChange={setFlippedCount}
          mobilePage={mobilePage}
          onMobilePageChange={setMobilePage}
          searchItems={searchItems}
          lightMode={isLight}
        />
      </main>

      {/* Quiet Footer */}
      <footer
        className={`w-full max-w-6xl mx-auto px-4 sm:px-6 py-4 border-t flex flex-wrap items-center justify-between gap-3 text-xs transition-colors ${
          isLight
            ? "border-black/[0.08] text-[#5D5043]"
            : "border-white/[0.07] text-[#A89A8C]"
        }`}
      >
        <span>© 2026 Cursor Animator Studio · Anshu Kashyap</span>
        <div className="flex items-center gap-4">
          <a
            href={OFFICIAL_HUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[#E8793A] transition-colors"
          >
            anshukashyapdev.blogspot.com
          </a>
          <button
            type="button"
            onClick={() => onNavigateTo("legal", "privacy")}
            className="hover:text-[#E8793A] transition-colors cursor-pointer"
          >
            Privacy &amp; Docs
          </button>
          <button
            type="button"
            onClick={() => onNavigateTo("support")}
            className="hover:text-[#E8793A] transition-colors cursor-pointer"
          >
            Support &amp; Updates
          </button>
          <button
            type="button"
            onClick={openCookieSettings}
            className="hover:text-[#E8793A] transition-colors cursor-pointer"
          >
            Cookie Settings
          </button>
        </div>
      </footer>

      <BookClipLightbox
        activeClip={activeClip}
        onSelect={setActiveClip}
        onClose={() => setActiveClip(null)}
      />
    </div>
  );
};
