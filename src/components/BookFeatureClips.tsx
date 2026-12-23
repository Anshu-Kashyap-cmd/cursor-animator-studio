import React, { useEffect, useRef, useState, useCallback } from "react";
import { createPortal } from "react-dom";
import {
  Play,
  Pause,
  Maximize2,
  X,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
} from "lucide-react";

export type FeatureClipId =
  | "cur-import"
  | "video-extract"
  | "ultra-fx"
  | "hotspot-test"
  | "inf-export"
  | "win-setup"
  | "loopback-auth"
  | "cloud-sync"
  | "upload-cur-ui"
  | "hotspot-editor-ui"
  | "apply-effect-ui"
  | "timeline-fps-ui"
  | "export-zip-ui"
  | "video-trim-ui"
  | "win-inf-install-ui"
  | "win-mouse-props-ui";

export interface ClipMeta {
  id: FeatureClipId;
  pageLabel: string;
  title: string;
  shortLabel: string;
  durationSec: number;
  summary: string;
  steps: string[];
}

export const CLIP_LIST: ClipMeta[] = [
  {
    id: "cur-import",
    pageLabel: "Page 03",
    title: "Binary .CUR & .ICO Import",
    shortLabel: "Watch Import Demo",
    durationSec: 5.5,
    summary:
      "Drop any legacy or 256×256 .CUR/.ICO pointer. Our decoder reads HEADER → COLOR XOR → AND MASK cleanly in RAM with zero diagonal artifacts.",
    steps: [
      "Drag & drop .CUR / .ICO file",
      "Decode RGBA pixels & transparency mask",
      "Auto-clamp click hotspot safely",
    ],
  },
  {
    id: "video-extract",
    pageLabel: "Page 04",
    title: "Video-to-Cursor Frame Slicer",
    shortLabel: "Watch Extractor Demo",
    durationSec: 6.0,
    summary:
      "Trim any MP4/WebM/MOV clip, strip the background with chroma key, and slice crisp looping cursor frames directly in your browser memory.",
    steps: [
      "Drag start / end trim markers",
      "Remove solid background color",
      "Extract smooth looping frames",
    ],
  },
  {
    id: "ultra-fx",
    pageLabel: "Page 05",
    title: "Apply Ultra Contour Shaders",
    shortLabel: "Watch FX Pipeline",
    durationSec: 5.8,
    summary:
      "Choose an Ultra preset in the gallery to wrap glowing energy, gold foil, or radar pulses tightly around your cursor's exact alpha silhouette.",
    steps: [
      "Detect exact pointer contour edge",
      "Select Ultra shader preset",
      "Render seamless 24-frame loop",
    ],
  },
  {
    id: "hotspot-test",
    pageLabel: "Page 06",
    title: "Hotspot & Live Playground Test",
    shortLabel: "Watch Playground Demo",
    durationSec: 5.4,
    summary:
      "Move and click with your animated cursor over dark, bright, and high-motion test backgrounds to verify the exact click pixel before exporting.",
    steps: [
      "Align click hotspot marker",
      "Sweep across dark & light surfaces",
      "Confirm crisp target button clicks",
    ],
  },
  {
    id: "inf-export",
    pageLabel: "Page 07",
    title: "1-Click .ZIP & install.inf Export",
    shortLabel: "Watch Export Demo",
    durationSec: 5.8,
    summary:
      "Bundle your .CUR/.ANI frames with an auto-generated install.inf script, right-click Install in Windows, and activate your custom scheme.",
    steps: [
      "Pack .ANI files + install.inf into .ZIP",
      "Right-click install.inf → Install",
      "Select scheme in Mouse Properties",
    ],
  },
  {
    id: "win-setup",
    pageLabel: "Page 12",
    title: "Windows .EXE Setup & Checksum",
    shortLabel: "Watch Installer Demo",
    durationSec: 6.0,
    summary:
      "Download from /downloads/ or GitHub Releases, verify the SHA256SUMS.txt match, and run the branded Windows x64 Setup wizard offline.",
    steps: [
      "Verify SHA-256 checksum matches",
      "Choose folder & desktop shortcut",
      "Launch offline desktop studio",
    ],
  },
  {
    id: "loopback-auth",
    pageLabel: "Page 13",
    title: "Safe Loopback Desktop Login",
    shortLabel: "Watch Login Demo",
    durationSec: 5.6,
    summary:
      "The Windows desktop app runs over a private 127.0.0.1 loopback server so Firebase Google Sign-In popups work cleanly and shut down on exit.",
    steps: [
      "Start private 127.0.0.1 host",
      "Open secure Google Sign-In popup",
      "Unlock synced account session",
    ],
  },
  {
    id: "cloud-sync",
    pageLabel: "Page 14",
    title: "Guest Mode & Cross-Device Sync",
    shortLabel: "Watch Sync Demo",
    durationSec: 5.6,
    summary:
      "Design and export instantly as a Guest with zero login, or sign in with Google to save projects and share packs across Web and Desktop.",
    steps: [
      "Export locally anytime in Guest Mode",
      "Save projects to Firebase cloud",
      "Access seamlessly on Web & .EXE",
    ],
  },
  {
    id: "upload-cur-ui",
    pageLabel: "Page 08",
    title: "How to Upload a .CUR / PNG File",
    shortLabel: "1. Upload .CUR File",
    durationSec: 6.2,
    summary:
      "Open the Editor, click Upload Cursor, choose your .CUR, .ICO, .GIF, or .PNG file, and inspect the crisp pixel preview instantly loaded onto the canvas.",
    steps: [
      "Click Upload .CUR / PNG in Editor",
      "Pick neon_arrow.cur from your PC",
      "Canvas loads clean pixels automatically",
    ],
  },
  {
    id: "hotspot-editor-ui",
    pageLabel: "Page 08",
    title: "How to Set the Exact Click Hotspot",
    shortLabel: "2. Set Click Hotspot",
    durationSec: 6.0,
    summary:
      "Switch to the Hotspot Tool, tap the exact arrow tip pixel (0, 0), and verify your cursor clicks target buttons cleanly with zero offset.",
    steps: [
      "Select Hotspot tool (crosshair icon)",
      "Click the exact pointer tip pixel",
      "Confirm accurate button click test",
    ],
  },
  {
    id: "apply-effect-ui",
    pageLabel: "Page 09",
    title: "How to Apply an Animated Effect",
    shortLabel: "3. Apply Ultra Effect",
    durationSec: 6.4,
    summary:
      "Open the Effect Gallery, pick the Ultra tab, choose Contour Electric or Gold Foil, and click Apply to generate seamless looping animation frames.",
    steps: [
      "Browse Ultra / Pro effect presets",
      "Click Contour Electric preset card",
      "Auto-generate 24 seamless frames",
    ],
  },
  {
    id: "timeline-fps-ui",
    pageLabel: "Page 09",
    title: "How to Tune Speed & Frame Timeline",
    shortLabel: "4. Timeline & Speed",
    durationSec: 5.8,
    summary:
      "Slide the frame duration control between slow graceful loops (80ms) and snappy gaming pointers (35ms), preview live, and remove unwanted frames.",
    steps: [
      "Drag frame speed slider (ms/frame)",
      "Preview live FPS animation loop",
      "Lock smooth timing before export",
    ],
  },
  {
    id: "export-zip-ui",
    pageLabel: "Page 10",
    title: "How to Export .ZIP + install.inf Theme",
    shortLabel: "5. Export .ZIP Theme",
    durationSec: 6.2,
    summary:
      "Click Export in the top bar, choose the 1-Click Windows Theme (.ZIP) option containing .ANI files plus install.inf, and download instantly.",
    steps: [
      "Click Export button inside Editor",
      "Select Windows Theme (.ZIP + .INF)",
      "Download ready-to-install archive",
    ],
  },
  {
    id: "video-trim-ui",
    pageLabel: "Page 10",
    title: "How to Convert Video Clip to Cursor",
    shortLabel: "6. Video to Cursor",
    durationSec: 6.4,
    summary:
      "Open Video Extractor, drop an MP4/WebM clip, trim your favorite 1-second loop, strip the background with chroma key, and send frames to the Editor.",
    steps: [
      "Drop MP4 / WebM video clip",
      "Trim start/end & enable chroma key",
      "Send extracted frames to Editor",
    ],
  },
  {
    id: "win-inf-install-ui",
    pageLabel: "Page 11",
    title: "How to Install via install.inf (Windows)",
    shortLabel: "7. Right-Click Install",
    durationSec: 6.2,
    summary:
      "Unzip the downloaded theme archive in Windows File Explorer, right-click install.inf, and choose Install to register your animated scheme automatically.",
    steps: [
      "Extract my-cursor-theme.zip folder",
      "Right-click install.inf file",
      "Click Install to register scheme",
    ],
  },
  {
    id: "win-mouse-props-ui",
    pageLabel: "Page 11",
    title: "How to Activate in Mouse Properties",
    shortLabel: "8. Apply in Windows",
    durationSec: 6.2,
    summary:
      "Open Windows Mouse Properties → Pointers, pick your newly installed scheme from the dropdown menu, and click Apply & OK to see it live everywhere.",
    steps: [
      "Open Mouse Properties → Pointers",
      "Pick your custom scheme name",
      "Click Apply & OK to activate",
    ],
  },
];

const CLIP_MAP: Record<FeatureClipId, ClipMeta> = CLIP_LIST.reduce((acc, item) => {
  acc[item.id] = item;
  return acc;
}, {} as Record<FeatureClipId, ClipMeta>);

/* ---------- Drawing helpers ---------- */

function easeInOut(x: number): number {
  const c = Math.max(0, Math.min(1, x));
  return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
}

function seg(t: number, a: number, b: number): number {
  return Math.max(0, Math.min(1, (t - a) / (b - a)));
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function drawPointer(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale = 1,
  fill = "#FAF5EC",
  stroke = "#1C1512"
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 26);
  ctx.lineTo(7, 20);
  ctx.lineTo(12, 31);
  ctx.lineTo(17, 29);
  ctx.lineTo(12, 18);
  ctx.lineTo(20, 18);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

function drawWindowChrome(ctx: CanvasRenderingContext2D, w: number, h: number, title: string) {
  // Warm dark studio backdrop
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#1C1614");
  bg.addColorStop(1, "#110D0C");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle grid lines
  ctx.strokeStyle = "rgba(255,245,232,0.035)";
  ctx.lineWidth = 1;
  const step = Math.max(24, Math.round(w / 22));
  for (let gx = step; gx < w; gx += step) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, h);
    ctx.stroke();
  }
  for (let gy = step; gy < h; gy += step) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(w, gy);
    ctx.stroke();
  }

  // Top app bar
  const barH = h * 0.14;
  ctx.fillStyle = "rgba(255,255,255,0.04)";
  ctx.fillRect(0, 0, w, barH);
  ctx.strokeStyle = "rgba(255,255,255,0.08)";
  ctx.beginPath();
  ctx.moveTo(0, barH);
  ctx.lineTo(w, barH);
  ctx.stroke();

  const dotR = Math.max(2.6, h * 0.017);
  const dotY = barH * 0.5;
  ["#EF4444", "#F59E0B", "#10B981"].forEach((color, idx) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(w * 0.045 + idx * dotR * 3.1, dotY, dotR, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.fillStyle = "rgba(245,238,227,0.72)";
  ctx.font = `600 ${Math.max(10, Math.round(h * 0.06))}px Inter, sans-serif`;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(title, w * 0.15, dotY);
}

function drawClickRipple(ctx: CanvasRenderingContext2D, x: number, y: number, p: number, maxR: number) {
  if (p <= 0 || p >= 1) return;
  ctx.save();
  ctx.strokeStyle = `rgba(232,121,58,${(1 - p) * 0.9})`;
  ctx.lineWidth = Math.max(1.5, maxR * 0.08);
  ctx.beginPath();
  ctx.arc(x, y, maxR * p, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawClipFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  id: FeatureClipId,
  t: number
) {
  ctx.save();
  ctx.clearRect(0, 0, w, h);

  switch (id) {
    case "cur-import": {
      drawWindowChrome(ctx, w, h, "Binary .CUR / .ICO Decoder");
      const top = h * 0.22;
      const boxH = h * 0.62;

      // Left dropzone
      roundRect(ctx, w * 0.06, top, w * 0.34, boxH, 10);
      ctx.fillStyle = "rgba(232,121,58,0.06)";
      ctx.fill();
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = t > 0.25 ? "#E8793A" : "rgba(245,238,227,0.28)";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.setLineDash([]);

      // Moving .CUR file tile
      const dropP = easeInOut(seg(t, 0.04, 0.3));
      const fx = w * 0.11 + (1 - dropP) * (-w * 0.06);
      const fy = top + boxH * 0.18 + (1 - dropP) * (-h * 0.08);
      roundRect(ctx, fx, fy, w * 0.24, boxH * 0.48, 7);
      ctx.fillStyle = "#2A211D";
      ctx.fill();
      ctx.strokeStyle = "#E8793A";
      ctx.stroke();
      ctx.fillStyle = "#FFA873";
      ctx.font = `700 ${Math.max(10, Math.round(h * 0.065))}px monospace`;
      ctx.textAlign = "center";
      ctx.fillText(".CUR", fx + w * 0.12, fy + boxH * 0.2);
      ctx.fillStyle = "#D6C9B8";
      ctx.font = `500 ${Math.max(8, Math.round(h * 0.045))}px monospace`;
      ctx.fillText("256×256", fx + w * 0.12, fy + boxH * 0.35);

      // Middle binary decode pipeline bars
      const bars = ["HEADER", "COLOR XOR", "AND MASK"];
      bars.forEach((label, idx) => {
        const bp = easeInOut(seg(t, 0.28 + idx * 0.14, 0.44 + idx * 0.14));
        const by = top + idx * (boxH * 0.34);
        roundRect(ctx, w * 0.45, by, w * 0.26, boxH * 0.26, 5);
        ctx.fillStyle = "#241C19";
        ctx.fill();
        if (bp > 0) {
          roundRect(ctx, w * 0.45, by, w * 0.26 * bp, boxH * 0.26, 5);
          ctx.fillStyle = idx === 2 ? "rgba(16,185,129,0.28)" : "rgba(232,121,58,0.28)";
          ctx.fill();
        }
        ctx.strokeStyle = bp >= 0.99 ? (idx === 2 ? "#10B981" : "#E8793A") : "rgba(255,255,255,0.12)";
        ctx.lineWidth = 1;
        roundRect(ctx, w * 0.45, by, w * 0.26, boxH * 0.26, 5);
        ctx.stroke();

        ctx.fillStyle = "#F5EEE3";
        ctx.font = `600 ${Math.max(8, Math.round(h * 0.045))}px monospace`;
        ctx.textAlign = "center";
        ctx.fillText(label, w * 0.58, by + boxH * 0.13);
      });

      // Right decoded output preview
      const outP = easeInOut(seg(t, 0.65, 0.85));
      roundRect(ctx, w * 0.76, top, w * 0.18, boxH, 10);
      ctx.fillStyle = "#221C19";
      ctx.fill();
      ctx.strokeStyle = outP > 0.5 ? "#10B981" : "rgba(255,255,255,0.12)";
      ctx.stroke();

      ctx.globalAlpha = 0.2 + outP * 0.8;
      drawPointer(
        ctx,
        w * 0.815,
        top + boxH * 0.2,
        Math.max(0.8, h * 0.0068),
        "#FAF5EC",
        "#10B981"
      );
      ctx.globalAlpha = 1;

      if (outP > 0.7) {
        ctx.fillStyle = "#6EE7B7";
        ctx.font = `600 ${Math.max(8, Math.round(h * 0.044))}px Inter, sans-serif`;
        ctx.textAlign = "center";
        ctx.fillText("CLEAN OK", w * 0.85, top + boxH * 0.84);
      }
      break;
    }

    case "video-extract": {
      drawWindowChrome(ctx, w, h, "Video-to-Cursor Extractor");
      const vidY = h * 0.2;
      const vidH = h * 0.34;

      // Top mini video screen (green chroma transitions to clean transparent checkerboard)
      roundRect(ctx, w * 0.08, vidY, w * 0.42, vidH, 8);
      ctx.save();
      ctx.clip();
      const chromaP = easeInOut(seg(t, 0.25, 0.5));
      ctx.fillStyle = chromaP < 0.99 ? "#15803D" : "#1F1917";
      ctx.fillRect(w * 0.08, vidY, w * 0.42, vidH);
      if (chromaP > 0) {
        ctx.globalAlpha = chromaP;
        const cSz = Math.max(8, Math.round(h * 0.045));
        for (let cy = vidY; cy < vidY + vidH; cy += cSz) {
          for (let cx = w * 0.08; cx < w * 0.5; cx += cSz) {
            const alt = (Math.floor(cx / cSz) + Math.floor(cy / cSz)) % 2 === 0;
            ctx.fillStyle = alt ? "#2C2420" : "#1A1412";
            ctx.fillRect(cx, cy, cSz, cSz);
          }
        }
        ctx.globalAlpha = 1;
      }
      const bounce = Math.sin(t * Math.PI * 6) * h * 0.025;
      drawPointer(ctx, w * 0.26, vidY + vidH * 0.16 + bounce, Math.max(0.75, h * 0.0058), "#FAF5EC", "#1C1512");
      ctx.restore();
      roundRect(ctx, w * 0.08, vidY, w * 0.42, vidH, 8);
      ctx.strokeStyle = "rgba(255,255,255,0.16)";
      ctx.stroke();

      // Right status card
      roundRect(ctx, w * 0.54, vidY, w * 0.38, vidH, 8);
      ctx.fillStyle = "#231B18";
      ctx.fill();
      ctx.strokeStyle = "rgba(232,121,58,0.35)";
      ctx.stroke();
      ctx.fillStyle = "#FFA873";
      ctx.font = `600 ${Math.max(9, Math.round(h * 0.048))}px Inter, sans-serif`;
      ctx.textAlign = "left";
      ctx.fillText(chromaP > 0.5 ? "Chroma Key: Removed" : "Chroma Key: Active", w * 0.57, vidY + vidH * 0.36);
      // Extraction progress bar
      const extP = easeInOut(seg(t, 0.42, 0.85));
      roundRect(ctx, w * 0.57, vidY + vidH * 0.62, w * 0.32, Math.max(5, h * 0.03), 4);
      ctx.fillStyle = "rgba(255,255,255,0.1)";
      ctx.fill();
      roundRect(ctx, w * 0.57, vidY + vidH * 0.62, w * 0.32 * extP, Math.max(5, h * 0.03), 4);
      ctx.fillStyle = "#E8793A";
      ctx.fill();

      // Filmstrip tray
      const stripY = h * 0.63;
      const stripH = h * 0.25;
      const frames = 6;
      const gap = w * 0.015;
      const fw = (w * 0.84 - gap * (frames - 1)) / frames;
      for (let i = 0; i < frames; i++) {
        const fx = w * 0.08 + i * (fw + gap);
        const fp = easeInOut(seg(t, 0.45 + i * 0.06, 0.56 + i * 0.06));
        roundRect(ctx, fx, stripY, fw, stripH, 6);
        ctx.fillStyle = fp > 0.2 ? "#2B221D" : "rgba(255,255,255,0.03)";
        ctx.fill();
        ctx.strokeStyle = fp > 0.8 ? "#E8793A" : "rgba(255,255,255,0.1)";
        ctx.stroke();
        if (fp > 0.2) {
          ctx.globalAlpha = fp;
          const ang = (i / frames) * Math.PI * 2;
          drawPointer(
            ctx,
            fx + fw * 0.34,
            stripY + stripH * 0.14 + Math.sin(ang) * 2,
            Math.max(0.5, h * 0.004),
            "#FAF5EC",
            "#E8793A"
          );
          ctx.globalAlpha = 1;
        }
      }

      // Trim scrubber bar moving across bottom
      const trimX = w * 0.08 + w * 0.84 * t;
      ctx.strokeStyle = "#FFA873";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(trimX, stripY - 4);
      ctx.lineTo(trimX, stripY + stripH + 4);
      ctx.stroke();
      break;
    }

    case "ultra-fx": {
      drawWindowChrome(ctx, w, h, "Ultra Contour Effects Engine");
      const modeIdx = Math.floor(t * 3) % 3;
      const presets = [
        { name: "Contour Electric", accent: "#38BDF8" },
        { name: "Molten Gold Foil", accent: "#FBBF24" },
        { name: "Radar Signal", accent: "#E8793A" },
      ];

      // Preset list on left
      presets.forEach((p, idx) => {
        const py = h * 0.22 + idx * h * 0.21;
        const active = idx === modeIdx;
        roundRect(ctx, w * 0.06, py, w * 0.34, h * 0.16, 7);
        ctx.fillStyle = active ? "rgba(232,121,58,0.18)" : "rgba(255,255,255,0.035)";
        ctx.fill();
        ctx.strokeStyle = active ? p.accent : "rgba(255,255,255,0.08)";
        ctx.stroke();
        ctx.fillStyle = p.accent;
        ctx.beginPath();
        ctx.arc(w * 0.105, py + h * 0.08, Math.max(3, h * 0.018), 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = active ? "#FAF5EC" : "#B8ADA3";
        ctx.font = `600 ${Math.max(8, Math.round(h * 0.048))}px Inter, sans-serif`;
        ctx.textAlign = "left";
        ctx.fillText(p.name, w * 0.14, py + h * 0.08);
      });

      // Right live glowing preview plate
      roundRect(ctx, w * 0.45, h * 0.22, w * 0.49, h * 0.62, 10);
      ctx.fillStyle = "#161110";
      ctx.fill();
      ctx.strokeStyle = presets[modeIdx].accent;
      ctx.stroke();

      const cx = w * 0.695;
      const cy = h * 0.52;
      const sc = Math.max(0.95, h * 0.0085);
      if (modeIdx === 2) {
        for (let r = 0; r < 3; r++) {
          const rp = (t * 4 + r / 3) % 1;
          ctx.strokeStyle = `rgba(232,121,58,${1 - rp})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(cx - 8 * sc, cy - 14 * sc, 5 + rp * h * 0.24, 0, Math.PI * 2);
          ctx.stroke();
        }
        drawPointer(ctx, cx - 8 * sc, cy - 14 * sc, sc, "#FAF5EC", "#1C1512");
      } else if (modeIdx === 0) {
        ctx.save();
        ctx.shadowColor = "#38BDF8";
        ctx.shadowBlur = 18;
        drawPointer(ctx, cx - 8 * sc, cy - 14 * sc, sc, "#0F172A", "#38BDF8");
        ctx.restore();
        ctx.save();
        ctx.setLineDash([12, 26]);
        ctx.lineDashOffset = -t * 240;
        drawPointer(ctx, cx - 8 * sc, cy - 14 * sc, sc, "transparent", "#FFFFFF");
        ctx.restore();
      } else {
        ctx.save();
        ctx.shadowColor = "#FBBF24";
        ctx.shadowBlur = 14;
        drawPointer(ctx, cx - 8 * sc, cy - 14 * sc, sc, "#B45309", "#FDE68A");
        ctx.restore();
      }
      ctx.fillStyle = presets[modeIdx].accent;
      ctx.font = `600 ${Math.max(8, Math.round(h * 0.044))}px monospace`;
      ctx.textAlign = "center";
      ctx.fillText("24 FRAMES · SEAMLESS LOOP", cx, h * 0.78);
      break;
    }

    case "hotspot-test": {
      drawWindowChrome(ctx, w, h, "Hotspot & Live Playground");
      // Split light & dark test canvas
      roundRect(ctx, w * 0.06, h * 0.22, w * 0.44, h * 0.62, 8);
      ctx.fillStyle = "#F5EEE3";
      ctx.fill();
      roundRect(ctx, w * 0.5, h * 0.22, w * 0.44, h * 0.62, 8);
      ctx.fillStyle = "#1E1917";
      ctx.fill();

      // Target buttons
      const b1x = w * 0.28;
      const b1y = h * 0.54;
      const b2x = w * 0.72;
      const b2y = h * 0.54;
      const hit1 = t > 0.26 && t < 0.42;
      const hit2 = t > 0.74 && t < 0.9;

      roundRect(ctx, b1x - w * 0.1, b1y - h * 0.09, w * 0.2, h * 0.18, 6);
      ctx.fillStyle = hit1 ? "#E8793A" : "#1C1917";
      ctx.fill();
      ctx.fillStyle = "#FAF5EC";
      ctx.font = `600 ${Math.max(8, Math.round(h * 0.045))}px Inter, sans-serif`;
      ctx.textAlign = "center";
      ctx.fillText("Light Test", b1x, b1y);

      roundRect(ctx, b2x - w * 0.1, b2y - h * 0.09, w * 0.2, h * 0.18, 6);
      ctx.fillStyle = hit2 ? "#E8793A" : "#F5EEE3";
      ctx.fill();
      ctx.fillStyle = hit2 ? "#1C1512" : "#1C1917";
      ctx.fillText("Dark Test", b2x, b2y);

      // Moving pointer gliding between targets
      let px = b1x;
      let py = b1y;
      if (t < 0.26) {
        const p = easeInOut(seg(t, 0, 0.26));
        px = w * 0.14 + (b1x - w * 0.14) * p;
        py = h * 0.34 + (b1y - h * 0.34) * p;
      } else if (t < 0.44) {
        px = b1x;
        py = b1y;
      } else if (t < 0.74) {
        const p = easeInOut(seg(t, 0.44, 0.74));
        px = b1x + (b2x - b1x) * p;
        py = b1y + Math.sin(p * Math.PI) * (-h * 0.14);
      } else {
        px = b2x;
        py = b2y;
      }

      drawClickRipple(ctx, b1x, b1y, seg(t, 0.27, 0.46), h * 0.16);
      drawClickRipple(ctx, b2x, b2y, seg(t, 0.75, 0.94), h * 0.16);

      // Red crosshair hotspot dot at exact tip
      drawPointer(ctx, px, py, Math.max(0.75, h * 0.0058), "#FAF5EC", "#1C1512");
      ctx.fillStyle = "#EF4444";
      ctx.beginPath();
      ctx.arc(px, py, Math.max(2.5, h * 0.014), 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case "inf-export": {
      drawWindowChrome(ctx, w, h, "1-Click .ZIP & install.inf Theme");
      // 3-step horizontal flow cards
      const steps = [
        { code: ".ZIP", label: "Bundle .ANI + .INF", p0: 0.05, p1: 0.28 },
        { code: "INF", label: "Right-Click Install", p0: 0.34, p1: 0.6 },
        { code: "WIN", label: "Scheme Applied!", p0: 0.66, p1: 0.92 },
      ];
      steps.forEach((st, idx) => {
        const active = t >= st.p0;
        const done = t >= st.p1;
        const cx = w * (0.19 + idx * 0.31);
        const cy = h * 0.52;
        roundRect(ctx, cx - w * 0.12, cy - h * 0.22, w * 0.24, h * 0.44, 9);
        ctx.fillStyle = done ? "rgba(16,185,129,0.16)" : active ? "rgba(232,121,58,0.16)" : "#211B18";
        ctx.fill();
        ctx.strokeStyle = done ? "#10B981" : active ? "#E8793A" : "rgba(255,255,255,0.1)";
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.fillStyle = done ? "#6EE7B7" : active ? "#FFA873" : "#9E9185";
        ctx.font = `700 ${Math.max(10, Math.round(h * 0.08))}px monospace`;
        ctx.textAlign = "center";
        ctx.fillText(st.code, cx, cy - h * 0.03);

        ctx.fillStyle = "#E7DDD1";
        ctx.font = `500 ${Math.max(7.5, Math.round(h * 0.042))}px Inter, sans-serif`;
        ctx.fillText(st.label, cx, cy + h * 0.13);

        if (idx < 2) {
          ctx.strokeStyle = done ? "#10B981" : "rgba(255,255,255,0.2)";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(cx + w * 0.125, cy);
          ctx.lineTo(cx + w * 0.185, cy);
          ctx.stroke();
        }
      });

      // Small gliding pointer clicking step 2
      const clickP = easeInOut(seg(t, 0.26, 0.45));
      const cpx = w * 0.19 + clickP * w * 0.31;
      const cpy = h * 0.68 - Math.sin(clickP * Math.PI) * h * 0.12;
      drawClickRipple(ctx, w * 0.5, h * 0.56, seg(t, 0.44, 0.62), h * 0.13);
      drawPointer(ctx, cpx, cpy, Math.max(0.65, h * 0.005), "#FAF5EC", "#1C1512");
      break;
    }

    case "win-setup": {
      drawWindowChrome(ctx, w, h, "Windows x64 Setup & SHA-256");
      // Installer modal card
      roundRect(ctx, w * 0.1, h * 0.22, w * 0.8, h * 0.62, 10);
      ctx.fillStyle = "#201916";
      ctx.fill();
      ctx.strokeStyle = "rgba(232,121,58,0.35)";
      ctx.stroke();

      ctx.fillStyle = "#FAF5EC";
      ctx.font = `700 ${Math.max(9, Math.round(h * 0.056))}px Inter, sans-serif`;
      ctx.textAlign = "left";
      ctx.fillText("Cursor Animator Studio Setup v1.1.6", w * 0.15, h * 0.35);

      const checkP = seg(t, 0.15, 0.38);
      ctx.fillStyle = checkP >= 1 ? "#6EE7B7" : "#D6C9B8";
      ctx.font = `600 ${Math.max(8, Math.round(h * 0.044))}px monospace`;
      ctx.fillText(
        checkP >= 1 ? "SHA-256 VERIFIED ✓  [MATCH]" : "Checking SHA256SUMS.txt...",
        w * 0.15,
        h * 0.48
      );

      // Setup progress bar
      const instP = easeInOut(seg(t, 0.38, 0.86));
      roundRect(ctx, w * 0.15, h * 0.58, w * 0.7, Math.max(8, h * 0.06), 6);
      ctx.fillStyle = "rgba(255,255,255,0.08)";
      ctx.fill();
      if (instP > 0) {
        roundRect(ctx, w * 0.15, h * 0.58, w * 0.7 * instP, Math.max(8, h * 0.06), 6);
        const pg = ctx.createLinearGradient(w * 0.15, 0, w * 0.85, 0);
        pg.addColorStop(0, "#E8793A");
        pg.addColorStop(1, instP >= 0.99 ? "#10B981" : "#F59E0B");
        ctx.fillStyle = pg;
        ctx.fill();
      }
      ctx.fillStyle = "#B8ADA3";
      ctx.font = `600 ${Math.max(8, Math.round(h * 0.044))}px monospace`;
      ctx.textAlign = "right";
      ctx.fillText(`${Math.round(instP * 100)}%`, w * 0.85, h * 0.74);
      ctx.textAlign = "left";
      ctx.fillText(
        instP >= 0.99 ? "Shortcut created · Ready to launch" : "Installing offline desktop app...",
        w * 0.15,
        h * 0.74
      );
      break;
    }

    case "loopback-auth": {
      drawWindowChrome(ctx, w, h, "Sandboxed Loopback Google Sign-In");
      // Left desktop app box
      roundRect(ctx, w * 0.07, h * 0.28, w * 0.3, h * 0.5, 9);
      ctx.fillStyle = "#221C19";
      ctx.fill();
      ctx.strokeStyle = "#E8793A";
      ctx.stroke();
      ctx.fillStyle = "#FAF5EC";
      ctx.font = `700 ${Math.max(9, Math.round(h * 0.05))}px Inter, sans-serif`;
      ctx.textAlign = "center";
      ctx.fillText("Desktop .EXE", w * 0.22, h * 0.45);
      ctx.fillStyle = "#FFA873";
      ctx.font = `500 ${Math.max(7.5, Math.round(h * 0.042))}px monospace`;
      ctx.fillText("127.0.0.1:0", w * 0.22, h * 0.58);
      ctx.fillStyle = "#94A3B8";
      ctx.fillText("Zero LAN exposure", w * 0.22, h * 0.7);

      // Right Firebase Auth popup box
      const authDone = t > 0.65;
      roundRect(ctx, w * 0.63, h * 0.28, w * 0.3, h * 0.5, 9);
      ctx.fillStyle = authDone ? "rgba(16,185,129,0.14)" : "#221C19";
      ctx.fill();
      ctx.strokeStyle = authDone ? "#10B981" : "#60A5FA";
      ctx.stroke();
      ctx.fillStyle = "#FAF5EC";
      ctx.font = `700 ${Math.max(9, Math.round(h * 0.05))}px Inter, sans-serif`;
      ctx.fillText(authDone ? "Signed In ✓" : "Google OAuth", w * 0.78, h * 0.45);
      ctx.fillStyle = authDone ? "#6EE7B7" : "#93C5FD";
      ctx.font = `500 ${Math.max(7.5, Math.round(h * 0.042))}px monospace`;
      ctx.fillText(authDone ? "Token verified" : "Popup active", w * 0.78, h * 0.58);
      ctx.fillStyle = "#B8ADA3";
      ctx.fillText("HTTPS localhost", w * 0.78, h * 0.7);

      // Animated data packet traveling along secure link
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = authDone ? "#10B981" : "rgba(255,255,255,0.28)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(w * 0.38, h * 0.53);
      ctx.lineTo(w * 0.62, h * 0.53);
      ctx.stroke();
      ctx.setLineDash([]);

      const pktP = (t * 2.2) % 1;
      const forward = Math.floor(t * 2.2) % 2 === 0;
      const px = forward ? w * 0.38 + w * 0.24 * pktP : w * 0.62 - w * 0.24 * pktP;
      ctx.fillStyle = forward ? "#FFA873" : "#6EE7B7";
      ctx.beginPath();
      ctx.arc(px, h * 0.53, Math.max(4, h * 0.025), 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case "cloud-sync": {
      drawWindowChrome(ctx, w, h, "Guest Mode & Cross-Device Sync");
      const synced = t > 0.36;

      // Web node
      roundRect(ctx, w * 0.07, h * 0.34, w * 0.24, h * 0.42, 8);
      ctx.fillStyle = "#221B18";
      ctx.fill();
      ctx.strokeStyle = "#E8793A";
      ctx.stroke();
      ctx.fillStyle = "#FAF5EC";
      ctx.font = `700 ${Math.max(8.5, Math.round(h * 0.048))}px Inter, sans-serif`;
      ctx.textAlign = "center";
      ctx.fillText("Web Studio", w * 0.19, h * 0.5);
      ctx.fillStyle = "#FFA873";
      ctx.font = `500 ${Math.max(7.5, Math.round(h * 0.04))}px monospace`;
      ctx.fillText("Guest / Sync", w * 0.19, h * 0.64);

      // Cloud hub center
      roundRect(ctx, w * 0.38, h * 0.26, w * 0.24, h * 0.56, 12);
      ctx.fillStyle = synced ? "rgba(16,185,129,0.16)" : "rgba(255,255,255,0.04)";
      ctx.fill();
      ctx.strokeStyle = synced ? "#10B981" : "rgba(255,255,255,0.18)";
      ctx.stroke();
      ctx.fillStyle = synced ? "#6EE7B7" : "#D6C9B8";
      ctx.font = `700 ${Math.max(8.5, Math.round(h * 0.05))}px Inter, sans-serif`;
      ctx.fillText("Cloud Hub", w * 0.5, h * 0.48);
      ctx.font = `500 ${Math.max(7, Math.round(h * 0.038))}px monospace`;
      ctx.fillText(synced ? "SYNCED ✓" : "LOCAL RAM", w * 0.5, h * 0.63);

      // Desktop node
      roundRect(ctx, w * 0.69, h * 0.34, w * 0.24, h * 0.42, 8);
      ctx.fillStyle = "#221B18";
      ctx.fill();
      ctx.strokeStyle = synced ? "#10B981" : "#60A5FA";
      ctx.stroke();
      ctx.fillStyle = "#FAF5EC";
      ctx.font = `700 ${Math.max(8.5, Math.round(h * 0.048))}px Inter, sans-serif`;
      ctx.fillText("Windows .EXE", w * 0.81, h * 0.5);
      ctx.fillStyle = synced ? "#6EE7B7" : "#93C5FD";
      ctx.font = `500 ${Math.max(7.5, Math.round(h * 0.04))}px monospace`;
      ctx.fillText(synced ? "Up to date" : "Waiting...", w * 0.81, h * 0.64);

      // Traveling sync dots
      const p1 = (t * 2) % 1;
      ctx.fillStyle = "#FFA873";
      ctx.beginPath();
      ctx.arc(w * 0.31 + w * 0.07 * p1, h * 0.55, Math.max(3, h * 0.02), 0, Math.PI * 2);
      ctx.fill();
      if (synced) {
        const p2 = ((t - 0.36) * 2.4) % 1;
        ctx.fillStyle = "#6EE7B7";
        ctx.beginPath();
        ctx.arc(w * 0.62 + w * 0.07 * p2, h * 0.55, Math.max(3, h * 0.02), 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case "upload-cur-ui": {
      drawWindowChrome(ctx, w, h, "Editor · Upload .CUR / PNG");
      const showPicker = t >= 0.2 && t < 0.62;
      const loaded = t >= 0.62;

      // Left toolbar buttons
      roundRect(ctx, w * 0.05, h * 0.2, w * 0.22, h * 0.16, 7);
      ctx.fillStyle = t < 0.22 ? "#E8793A" : "#2B221E";
      ctx.fill();
      ctx.fillStyle = t < 0.22 ? "#1C1512" : "#FAF5EC";
      ctx.font = `700 ${Math.max(8, Math.round(h * 0.044))}px Inter, sans-serif`;
      ctx.textAlign = "center";
      ctx.fillText("Upload .CUR", w * 0.16, h * 0.28);

      ["Resize", "Hotspot", "Effects"].forEach((lbl, idx) => {
        roundRect(ctx, w * 0.05, h * (0.4 + idx * 0.16), w * 0.22, h * 0.125, 6);
        ctx.fillStyle = "rgba(255,255,255,0.04)";
        ctx.fill();
        ctx.fillStyle = "#9E9185";
        ctx.font = `500 ${Math.max(7.5, Math.round(h * 0.04))}px Inter, sans-serif`;
        ctx.fillText(lbl, w * 0.16, h * (0.462 + idx * 0.16));
      });

      // Center canvas area
      roundRect(ctx, w * 0.31, h * 0.2, w * 0.63, h * 0.68, 9);
      ctx.fillStyle = "#191412";
      ctx.fill();
      ctx.strokeStyle = loaded ? "#10B981" : "rgba(255,255,255,0.1)";
      ctx.stroke();

      if (showPicker) {
        // Simulated OS file picker dialog
        roundRect(ctx, w * 0.38, h * 0.28, w * 0.49, h * 0.48, 8);
        ctx.fillStyle = "#26201D";
        ctx.fill();
        ctx.strokeStyle = "#E8793A";
        ctx.stroke();
        ctx.fillStyle = "#F5EEE3";
        ctx.font = `600 ${Math.max(8, Math.round(h * 0.044))}px Inter, sans-serif`;
        ctx.textAlign = "left";
        ctx.fillText("Select cursor file", w * 0.41, h * 0.36);

        const selNeon = t > 0.42;
        ["arrow_classic.ico", "neon_arrow.cur", "spin_ring.gif"].forEach((file, idx) => {
          const fy = h * (0.43 + idx * 0.105);
          roundRect(ctx, w * 0.4, fy, w * 0.45, h * 0.088, 5);
          ctx.fillStyle = idx === 1 && selNeon ? "rgba(232,121,58,0.28)" : "rgba(255,255,255,0.04)";
          ctx.fill();
          ctx.fillStyle = idx === 1 && selNeon ? "#FFA873" : "#D6C9B8";
          ctx.font = `500 ${Math.max(7.5, Math.round(h * 0.038))}px monospace`;
          ctx.fillText(file, w * 0.425, fy + h * 0.044);
        });
      } else if (loaded) {
        const pop = easeInOut(seg(t, 0.62, 0.78));
        drawPointer(
          ctx,
          w * 0.56,
          h * 0.3,
          Math.max(0.85, h * 0.0085) * (0.6 + pop * 0.4),
          "#FAF5EC",
          "#38BDF8"
        );
        ctx.fillStyle = "#6EE7B7";
        ctx.font = `600 ${Math.max(8, Math.round(h * 0.044))}px monospace`;
        ctx.textAlign = "center";
        ctx.fillText("neon_arrow.cur loaded · 256×256 ✓", w * 0.625, h * 0.78);
      } else {
        ctx.fillStyle = "#7D6F5E";
        ctx.font = `500 ${Math.max(8, Math.round(h * 0.044))}px Inter, sans-serif`;
        ctx.textAlign = "center";
        ctx.fillText("Click Upload .CUR to start", w * 0.625, h * 0.54);
      }

      // Gliding hand pointer
      let px = w * 0.16;
      let py = h * 0.28;
      if (t < 0.2) {
        const p = easeInOut(seg(t, 0, 0.18));
        px = w * 0.42 + (w * 0.16 - w * 0.42) * p;
        py = h * 0.58 + (h * 0.28 - h * 0.58) * p;
      } else if (t < 0.45) {
        const p = easeInOut(seg(t, 0.24, 0.42));
        px = w * 0.16 + (w * 0.58 - w * 0.16) * p;
        py = h * 0.28 + (h * 0.57 - h * 0.28) * p;
      } else {
        px = w * 0.58;
        py = h * 0.57;
      }
      drawClickRipple(ctx, w * 0.16, h * 0.28, seg(t, 0.16, 0.3), h * 0.1);
      drawClickRipple(ctx, w * 0.58, h * 0.57, seg(t, 0.46, 0.62), h * 0.1);
      drawPointer(ctx, px, py, Math.max(0.65, h * 0.0048), "#FAF5EC", "#1C1512");
      break;
    }

    case "hotspot-editor-ui": {
      drawWindowChrome(ctx, w, h, "Editor · Hotspot Tool (Exact Click Tip)");
      // 6x6 Pixel grid on left
      const gSize = 6;
      const cell = Math.min(h * 0.095, w * 0.058);
      const gx0 = w * 0.09;
      const gy0 = h * 0.26;
      const locked = t >= 0.46;

      for (let gy = 0; gy < gSize; gy++) {
        for (let gx = 0; gx < gSize; gx++) {
          const isBody =
            (gx === 0 && gy <= 4) ||
            (gx === 1 && gy >= 1 && gy <= 3) ||
            (gx === 2 && gy >= 2 && gy <= 4) ||
            (gx === 3 && gy >= 3 && gy <= 4);
          const isTip = gx === 0 && gy === 0;
          const x = gx0 + gx * (cell + 2);
          const y = gy0 + gy * (cell + 2);
          ctx.fillStyle =
            isTip && locked
              ? "#EF4444"
              : isBody
              ? "#FAF5EC"
              : "rgba(255,255,255,0.06)";
          roundRect(ctx, x, y, cell, cell, 3);
          ctx.fill();
          if (isTip && locked) {
            ctx.strokeStyle = "#FFFFFF";
            ctx.lineWidth = 1.5;
            ctx.stroke();
          }
        }
      }
      ctx.fillStyle = locked ? "#6EE7B7" : "#FFA873";
      ctx.font = `600 ${Math.max(8, Math.round(h * 0.044))}px monospace`;
      ctx.textAlign = "left";
      ctx.fillText(locked ? "Hotspot: (0, 0) LOCKED ✓" : "Tap tip pixel (0, 0)", gx0, h * 0.9);

      // Live target button test on right
      roundRect(ctx, w * 0.54, h * 0.24, w * 0.39, h * 0.62, 10);
      ctx.fillStyle = "#221C19";
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.1)";
      ctx.stroke();

      const btnHit = t > 0.72 && t < 0.88;
      roundRect(ctx, w * 0.62, h * 0.48, w * 0.23, h * 0.16, 7);
      ctx.fillStyle = btnHit ? "#10B981" : "#E8793A";
      ctx.fill();
      ctx.fillStyle = "#1C1512";
      ctx.font = `700 ${Math.max(8, Math.round(h * 0.044))}px Inter, sans-serif`;
      ctx.textAlign = "center";
      ctx.fillText(btnHit ? "Exact Hit ✓" : "Click Me", w * 0.735, h * 0.56);

      // Simulated pointer moving from tip pixel to test button
      let px = gx0 + cell * 0.5;
      let py = gy0 + cell * 0.5;
      if (t < 0.46) {
        const p = easeInOut(seg(t, 0.08, 0.42));
        px = gx0 + cell * 3 * (1 - p) + cell * 0.5;
        py = gy0 + cell * 3 * (1 - p) + cell * 0.5;
      } else {
        const p = easeInOut(seg(t, 0.5, 0.72));
        px = gx0 + cell * 0.5 + (w * 0.735 - (gx0 + cell * 0.5)) * p;
        py = gy0 + cell * 0.5 + (h * 0.56 - (gy0 + cell * 0.5)) * p;
      }
      drawClickRipple(ctx, gx0 + cell * 0.5, gy0 + cell * 0.5, seg(t, 0.42, 0.58), h * 0.1);
      drawClickRipple(ctx, w * 0.735, h * 0.56, seg(t, 0.72, 0.9), h * 0.14);
      drawPointer(ctx, px, py, Math.max(0.65, h * 0.0048), "#FAF5EC", "#1C1512");
      ctx.fillStyle = "#EF4444";
      ctx.beginPath();
      ctx.arc(px, py, Math.max(2.5, h * 0.012), 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case "apply-effect-ui": {
      drawWindowChrome(ctx, w, h, "Effect Gallery · Apply Ultra FX");
      const applied = t >= 0.48;
      const cards = [
        { name: "Neon Rim", c: "#38BDF8" },
        { name: "Electric", c: "#0EA5E9" },
        { name: "Gold Foil", c: "#FBBF24" },
      ];
      cards.forEach((cd, idx) => {
        const active = idx === 1 && t > 0.22;
        const cx = w * 0.06 + idx * w * 0.165;
        roundRect(ctx, cx, h * 0.24, w * 0.15, h * 0.34, 8);
        ctx.fillStyle = active ? "rgba(56,189,248,0.18)" : "rgba(255,255,255,0.04)";
        ctx.fill();
        ctx.strokeStyle = active ? cd.c : "rgba(255,255,255,0.1)";
        ctx.lineWidth = active ? 2 : 1;
        ctx.stroke();
        drawPointer(ctx, cx + w * 0.05, h * 0.3, Math.max(0.55, h * 0.0046), "#1E293B", cd.c);
        ctx.fillStyle = active ? "#FAF5EC" : "#9E9185";
        ctx.font = `600 ${Math.max(7, Math.round(h * 0.037))}px Inter, sans-serif`;
        ctx.textAlign = "center";
        ctx.fillText(cd.name, cx + w * 0.075, h * 0.53);
      });

      // Apply button
      roundRect(ctx, w * 0.06, h * 0.65, w * 0.48, h * 0.16, 7);
      ctx.fillStyle = applied ? "#10B981" : "#E8793A";
      ctx.fill();
      ctx.fillStyle = "#1C1512";
      ctx.font = `700 ${Math.max(8, Math.round(h * 0.044))}px Inter, sans-serif`;
      ctx.textAlign = "center";
      ctx.fillText(applied ? "24 Frames Generated ✓" : "Apply Selected Effect", w * 0.3, h * 0.73);

      // Right live preview box
      roundRect(ctx, w * 0.59, h * 0.24, w * 0.35, h * 0.57, 10);
      ctx.fillStyle = "#14100E";
      ctx.fill();
      ctx.strokeStyle = applied ? "#38BDF8" : "rgba(255,255,255,0.1)";
      ctx.stroke();

      if (applied) {
        ctx.save();
        ctx.shadowColor = "#38BDF8";
        ctx.shadowBlur = 16;
        drawPointer(ctx, w * 0.73, h * 0.34, Math.max(0.85, h * 0.0078), "#0F172A", "#38BDF8");
        ctx.restore();
        ctx.save();
        ctx.setLineDash([12, 24]);
        ctx.lineDashOffset = -t * 280;
        drawPointer(ctx, w * 0.73, h * 0.34, Math.max(0.85, h * 0.0078), "transparent", "#FFFFFF");
        ctx.restore();
      } else {
        drawPointer(ctx, w * 0.73, h * 0.34, Math.max(0.85, h * 0.0078), "#FAF5EC", "#1C1512");
      }

      // Pointer clicking preset then Apply button
      let px = w * 0.3;
      let py = h * 0.4;
      if (t < 0.24) {
        const p = easeInOut(seg(t, 0, 0.2));
        px = w * 0.12 + (w * 0.3 - w * 0.12) * p;
        py = h * 0.4;
      } else if (t < 0.48) {
        const p = easeInOut(seg(t, 0.28, 0.45));
        px = w * 0.3;
        py = h * 0.4 + (h * 0.73 - h * 0.4) * p;
      } else {
        px = w * 0.3;
        py = h * 0.73;
      }
      drawClickRipple(ctx, w * 0.3, h * 0.4, seg(t, 0.2, 0.34), h * 0.1);
      drawClickRipple(ctx, w * 0.3, h * 0.73, seg(t, 0.46, 0.62), h * 0.12);
      drawPointer(ctx, px, py, Math.max(0.6, h * 0.0046), "#FAF5EC", "#1C1512");
      break;
    }

    case "timeline-fps-ui": {
      drawWindowChrome(ctx, w, h, "Timeline · Tune Speed & Loop FPS");
      const speedP = easeInOut(seg(t, 0.15, 0.65));
      const ms = Math.round(90 - speedP * 50); // 90ms -> 40ms
      const fps = Math.round(1000 / ms);

      // Top live preview + speed readout
      roundRect(ctx, w * 0.06, h * 0.22, w * 0.28, h * 0.38, 8);
      ctx.fillStyle = "#161110";
      ctx.fill();
      ctx.strokeStyle = "#E8793A";
      ctx.stroke();
      const wobble = Math.sin(t * Math.PI * (6 + speedP * 10)) * h * 0.035;
      drawPointer(ctx, w * 0.17, h * 0.31 + wobble, Math.max(0.68, h * 0.0058), "#FAF5EC", "#E8793A");

      ctx.fillStyle = "#FAF5EC";
      ctx.font = `700 ${Math.max(10, Math.round(h * 0.075))}px monospace`;
      ctx.textAlign = "left";
      ctx.fillText(`${ms} ms / frame  ·  ${fps} FPS`, w * 0.38, h * 0.34);

      // Speed slider bar
      const sx = w * 0.38;
      const sw = w * 0.54;
      const sy = h * 0.48;
      roundRect(ctx, sx, sy, sw, Math.max(6, h * 0.04), 4);
      ctx.fillStyle = "rgba(255,255,255,0.1)";
      ctx.fill();
      roundRect(ctx, sx, sy, sw * speedP, Math.max(6, h * 0.04), 4);
      ctx.fillStyle = "#E8793A";
      ctx.fill();
      ctx.fillStyle = "#FAF5EC";
      ctx.beginPath();
      ctx.arc(sx + sw * speedP, sy + Math.max(3, h * 0.02), Math.max(6, h * 0.038), 0, Math.PI * 2);
      ctx.fill();

      // Frame strip along bottom
      const frames = 8;
      const gap = w * 0.012;
      const fw = (w * 0.88 - gap * (frames - 1)) / frames;
      const activeIdx = Math.floor(t * (10 + speedP * 10)) % frames;
      for (let i = 0; i < frames; i++) {
        const fx = w * 0.06 + i * (fw + gap);
        const active = i === activeIdx;
        roundRect(ctx, fx, h * 0.66, fw, h * 0.22, 5);
        ctx.fillStyle = active ? "rgba(232,121,58,0.3)" : "#241D1A";
        ctx.fill();
        ctx.strokeStyle = active ? "#E8793A" : "rgba(255,255,255,0.08)";
        ctx.stroke();
        ctx.fillStyle = active ? "#FFA873" : "#7D6F5E";
        ctx.font = `600 ${Math.max(7, Math.round(h * 0.036))}px monospace`;
        ctx.textAlign = "center";
        ctx.fillText(`F${i + 1}`, fx + fw / 2, h * 0.77);
      }
      break;
    }

    case "export-zip-ui": {
      drawWindowChrome(ctx, w, h, "Export Modal · .ZIP + install.inf");
      const chosen = t >= 0.28;
      const dlDone = t >= 0.78;
      const dlP = easeInOut(seg(t, 0.44, 0.78));

      // Format choices
      [".CUR Static", ".ANI Loop", "Theme .ZIP + .INF"].forEach((lbl, idx) => {
        const bx = w * 0.07 + idx * w * 0.295;
        const active = idx === 2 && chosen;
        roundRect(ctx, bx, h * 0.26, w * 0.27, h * 0.22, 8);
        ctx.fillStyle = active ? "rgba(232,121,58,0.2)" : "rgba(255,255,255,0.04)";
        ctx.fill();
        ctx.strokeStyle = active ? "#E8793A" : "rgba(255,255,255,0.12)";
        ctx.lineWidth = active ? 2 : 1;
        ctx.stroke();
        ctx.fillStyle = active ? "#FFA873" : "#D6C9B8";
        ctx.font = `600 ${Math.max(7.5, Math.round(h * 0.042))}px Inter, sans-serif`;
        ctx.textAlign = "center";
        ctx.fillText(lbl, bx + w * 0.135, h * 0.37);
      });

      // Download progress button
      roundRect(ctx, w * 0.07, h * 0.56, w * 0.86, h * 0.18, 8);
      ctx.fillStyle = "#221C19";
      ctx.fill();
      if (dlP > 0) {
        roundRect(ctx, w * 0.07, h * 0.56, w * 0.86 * dlP, h * 0.18, 8);
        ctx.fillStyle = dlDone ? "#10B981" : "#E8793A";
        ctx.fill();
      }
      ctx.fillStyle = dlP > 0.4 ? "#1C1512" : "#FAF5EC";
      ctx.font = `700 ${Math.max(8, Math.round(h * 0.048))}px Inter, sans-serif`;
      ctx.textAlign = "center";
      ctx.fillText(
        dlDone
          ? "Downloaded: my-cursor-theme.zip ✓"
          : dlP > 0
          ? `Packing .ANI + install.inf... ${Math.round(dlP * 100)}%`
          : "Download Windows Theme (.ZIP)",
        w * 0.5,
        h * 0.65
      );

      // Helper toast
      if (dlDone) {
        ctx.fillStyle = "#6EE7B7";
        ctx.font = `500 ${Math.max(7.5, Math.round(h * 0.04))}px monospace`;
        ctx.fillText("Contains: normal.ani · busy.ani · install.inf", w * 0.5, h * 0.84);
      }

      drawClickRipple(ctx, w * 0.795, h * 0.37, seg(t, 0.24, 0.38), h * 0.11);
      drawClickRipple(ctx, w * 0.5, h * 0.65, seg(t, 0.42, 0.56), h * 0.12);
      break;
    }

    case "video-trim-ui": {
      drawWindowChrome(ctx, w, h, "Video Extractor · Trim & Chroma Key");
      const trimmed = t >= 0.35;
      const done = t >= 0.8;
      const p = easeInOut(seg(t, 0.48, 0.8));

      // Timeline track
      roundRect(ctx, w * 0.08, h * 0.28, w * 0.84, h * 0.2, 6);
      ctx.fillStyle = "#251E1B";
      ctx.fill();
      const sOff = trimmed ? 0.18 : 0.02;
      const eOff = trimmed ? 0.78 : 0.98;
      roundRect(ctx, w * (0.08 + 0.84 * sOff), h * 0.28, w * 0.84 * (eOff - sOff), h * 0.2, 6);
      ctx.fillStyle = "rgba(232,121,58,0.28)";
      ctx.fill();
      ctx.strokeStyle = "#E8793A";
      ctx.lineWidth = 2;
      ctx.stroke();

      // Handles
      ctx.fillStyle = "#FFA873";
      roundRect(ctx, w * (0.08 + 0.84 * sOff) - 4, h * 0.25, 8, h * 0.26, 3);
      ctx.fill();
      roundRect(ctx, w * (0.08 + 0.84 * eOff) - 4, h * 0.25, 8, h * 0.26, 3);
      ctx.fill();

      // Chroma toggle + Extract progress
      roundRect(ctx, w * 0.08, h * 0.58, w * 0.38, h * 0.18, 7);
      ctx.fillStyle = trimmed ? "rgba(16,185,129,0.18)" : "rgba(255,255,255,0.05)";
      ctx.fill();
      ctx.strokeStyle = trimmed ? "#10B981" : "rgba(255,255,255,0.12)";
      ctx.stroke();
      ctx.fillStyle = trimmed ? "#6EE7B7" : "#D6C9B8";
      ctx.font = `600 ${Math.max(8, Math.round(h * 0.042))}px Inter, sans-serif`;
      ctx.textAlign = "center";
      ctx.fillText(trimmed ? "Chroma Key: ON ✓" : "Chroma Key: OFF", w * 0.27, h * 0.67);

      roundRect(ctx, w * 0.5, h * 0.58, w * 0.42, h * 0.18, 7);
      ctx.fillStyle = "#221C19";
      ctx.fill();
      if (p > 0) {
        roundRect(ctx, w * 0.5, h * 0.58, w * 0.42 * p, h * 0.18, 7);
        ctx.fillStyle = done ? "#10B981" : "#E8793A";
        ctx.fill();
      }
      ctx.fillStyle = p > 0.45 ? "#1C1512" : "#FAF5EC";
      ctx.fillText(done ? "Sent to Editor ✓" : "Extract 24 Frames", w * 0.71, h * 0.67);
      break;
    }

    case "win-inf-install-ui": {
      drawWindowChrome(ctx, w, h, "Windows Explorer · Right-Click install.inf");
      const menuOpen = t >= 0.32 && t < 0.72;
      const installed = t >= 0.72;

      // File rows
      ["normal.ani", "install.inf", "busy.ani"].forEach((name, idx) => {
        const fy = h * (0.24 + idx * 0.16);
        const sel = idx === 1;
        roundRect(ctx, w * 0.07, fy, w * 0.44, h * 0.13, 6);
        ctx.fillStyle = sel ? "rgba(232,121,58,0.22)" : "rgba(255,255,255,0.035)";
        ctx.fill();
        ctx.strokeStyle = sel ? "#E8793A" : "rgba(255,255,255,0.08)";
        ctx.stroke();
        ctx.fillStyle = sel ? "#FFA873" : "#D6C9B8";
        ctx.font = `600 ${Math.max(8, Math.round(h * 0.044))}px monospace`;
        ctx.textAlign = "left";
        ctx.fillText(name, w * 0.1, fy + h * 0.065);
      });

      if (menuOpen) {
        roundRect(ctx, w * 0.44, h * 0.34, w * 0.32, h * 0.4, 8);
        ctx.fillStyle = "#29221F";
        ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,0.18)";
        ctx.stroke();
        ["Open", "Install", "Properties"].forEach((cmd, idx) => {
          const cy = h * (0.37 + idx * 0.115);
          if (idx === 1 && t > 0.5) {
            roundRect(ctx, w * 0.455, cy, w * 0.29, h * 0.095, 5);
            ctx.fillStyle = "#E8793A";
            ctx.fill();
          }
          ctx.fillStyle = idx === 1 && t > 0.5 ? "#1C1512" : "#FAF5EC";
          ctx.font = `${idx === 1 ? "700" : "500"} ${Math.max(8, Math.round(h * 0.042))}px Inter, sans-serif`;
          ctx.textAlign = "left";
          ctx.fillText(cmd, w * 0.485, cy + h * 0.048);
        });
      }

      if (installed) {
        roundRect(ctx, w * 0.56, h * 0.34, w * 0.36, h * 0.32, 9);
        ctx.fillStyle = "rgba(16,185,129,0.16)";
        ctx.fill();
        ctx.strokeStyle = "#10B981";
        ctx.stroke();
        ctx.fillStyle = "#6EE7B7";
        ctx.font = `700 ${Math.max(8.5, Math.round(h * 0.048))}px Inter, sans-serif`;
        ctx.textAlign = "center";
        ctx.fillText("Scheme Installed ✓", w * 0.74, h * 0.47);
        ctx.fillStyle = "#D6C9B8";
        ctx.font = `500 ${Math.max(7, Math.round(h * 0.036))}px Inter, sans-serif`;
        ctx.fillText("Added to Mouse Properties", w * 0.74, h * 0.58);
      }

      drawClickRipple(ctx, w * 0.58, h * 0.53, seg(t, 0.52, 0.68), h * 0.1);
      break;
    }

    case "win-mouse-props-ui": {
      drawWindowChrome(ctx, w, h, "Windows · Mouse Properties → Pointers");
      const picked = t >= 0.36;
      const applied = t >= 0.74;

      roundRect(ctx, w * 0.12, h * 0.22, w * 0.76, h * 0.64, 9);
      ctx.fillStyle = "#221C19";
      ctx.fill();
      ctx.strokeStyle = applied ? "#10B981" : "rgba(255,255,255,0.14)";
      ctx.stroke();

      ctx.fillStyle = "#B8ADA3";
      ctx.font = `500 ${Math.max(7.5, Math.round(h * 0.04))}px Inter, sans-serif`;
      ctx.textAlign = "left";
      ctx.fillText("Scheme:", w * 0.17, h * 0.32);

      // Dropdown box
      roundRect(ctx, w * 0.17, h * 0.37, w * 0.46, h * 0.14, 6);
      ctx.fillStyle = "#181311";
      ctx.fill();
      ctx.strokeStyle = picked ? "#E8793A" : "rgba(255,255,255,0.16)";
      ctx.stroke();
      ctx.fillStyle = picked ? "#FFA873" : "#D6C9B8";
      ctx.font = `600 ${Math.max(7.5, Math.round(h * 0.04))}px Inter, sans-serif`;
      ctx.fillText(picked ? "Cursor Animator Custom ▾" : "Windows Default ▾", w * 0.195, h * 0.44);

      // Right live preview box
      roundRect(ctx, w * 0.68, h * 0.3, w * 0.15, h * 0.28, 7);
      ctx.fillStyle = "#14100E";
      ctx.fill();
      ctx.strokeStyle = applied ? "#10B981" : "rgba(255,255,255,0.1)";
      ctx.stroke();
      drawPointer(
        ctx,
        w * 0.725,
        h * 0.34,
        Math.max(0.65, h * 0.0056),
        picked ? "#0F172A" : "#FAF5EC",
        picked ? "#38BDF8" : "#1C1512"
      );

      // Apply & OK buttons
      roundRect(ctx, w * 0.56, h * 0.65, w * 0.14, h * 0.13, 6);
      ctx.fillStyle = applied ? "#10B981" : "#E8793A";
      ctx.fill();
      ctx.fillStyle = "#1C1512";
      ctx.font = `700 ${Math.max(8, Math.round(h * 0.042))}px Inter, sans-serif`;
      ctx.textAlign = "center";
      ctx.fillText(applied ? "Done ✓" : "Apply", w * 0.63, h * 0.715);

      roundRect(ctx, w * 0.72, h * 0.65, w * 0.11, h * 0.13, 6);
      ctx.fillStyle = "rgba(255,255,255,0.08)";
      ctx.fill();
      ctx.fillStyle = "#FAF5EC";
      ctx.fillText("OK", w * 0.775, h * 0.715);

      if (applied) {
        ctx.fillStyle = "#6EE7B7";
        ctx.font = `600 ${Math.max(8, Math.round(h * 0.04))}px Inter, sans-serif`;
        ctx.textAlign = "left";
        ctx.fillText("New animated cursor is now active!", w * 0.17, h * 0.715);
      }

      drawClickRipple(ctx, w * 0.63, h * 0.715, seg(t, 0.7, 0.86), h * 0.11);
      break;
    }
  }

  ctx.restore();
}

/* ---------- Inline Thumbnail GIF Card (inside Flipbook Pages) ---------- */

interface BookClipCardProps {
  clipId: FeatureClipId;
  onOpen: (id: FeatureClipId) => void;
  compact?: boolean;
  size?: "compact" | "default" | "tall";
}

export const BookClipCard: React.FC<BookClipCardProps> = ({
  clipId,
  onOpen,
  compact = false,
  size,
}) => {
  const meta = CLIP_MAP[clipId];
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const resolvedSize = size ?? (compact ? "compact" : "default");

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    let rafId = 0;
    const start = performance.now();

    const render = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const cw = Math.max(240, canvas.clientWidth || 320);
      const ch = Math.max(72, canvas.clientHeight || 96);
      if (canvas.width !== Math.round(cw * dpr) || canvas.height !== Math.round(ch * dpr)) {
        canvas.width = Math.round(cw * dpr);
        canvas.height = Math.round(ch * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const elapsedSec = prefersReduced ? meta.durationSec * 0.65 : (performance.now() - start) / 1000;
      const t = (elapsedSec % meta.durationSec) / meta.durationSec;
      drawClipFrame(ctx, cw, ch, clipId, t);

      if (!prefersReduced) {
        rafId = requestAnimationFrame(render);
      }
    };

    render();
    return () => cancelAnimationFrame(rafId);
  }, [clipId, meta.durationSec]);

  return (
    <button
      type="button"
      data-no-flip="true"
      onClick={(e) => {
        e.stopPropagation();
        onOpen(clipId);
      }}
      className={`group relative w-full rounded-lg overflow-hidden border border-[#CBBDA7] bg-[#14100E] text-left cursor-pointer transition-all hover:border-[#E8793A] hover:shadow-md focus:outline-none focus:ring-2 focus:ring-[#E8793A]/60 ${
        resolvedSize === "tall"
          ? "h-[144px]"
          : resolvedSize === "compact"
          ? "h-[74px]"
          : "h-[92px]"
      }`}
      title={`Open "${meta.title}" in fullscreen`}
      aria-label={`Play fullscreen demo: ${meta.title}`}
    >
      <canvas ref={canvasRef} className="w-full h-full block" />

      {/* Subtle bottom overlay bar */}
      <div className="absolute inset-x-0 bottom-0 px-2 py-1 flex items-center justify-between gap-2 bg-gradient-to-t from-black/85 via-black/55 to-transparent">
        <span className="inline-flex items-center gap-1.5 text-[9.5px] font-semibold text-[#FAF5EC] truncate">
          <span className="px-1 py-[1px] rounded bg-[#E8793A] text-[#1C1512] text-[8px] font-bold tracking-wider">
            GIF
          </span>
          <span className="truncate">{meta.shortLabel}</span>
        </span>
        <span className="inline-flex items-center gap-1 text-[9px] font-medium text-[#FFA873] shrink-0 group-hover:text-white transition-colors">
          <Maximize2 className="w-3 h-3" />
          <span className="hidden sm:inline">Fullscreen</span>
        </span>
      </div>
    </button>
  );
};

/* ---------- Fullscreen Cinema GIF Player (Portal above 3D Flipbook) ---------- */

interface BookClipLightboxProps {
  activeClip: FeatureClipId | null;
  onSelect: (id: FeatureClipId) => void;
  onClose: () => void;
}

export const BookClipLightbox: React.FC<BookClipLightboxProps> = ({
  activeClip,
  onSelect,
  onClose,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<0.5 | 1 | 1.5>(1);
  const [progress, setProgress] = useState(0);
  const progressRef = useRef(0);
  const lastFrameRef = useRef<number>(performance.now());

  const currentIdx = activeClip ? CLIP_LIST.findIndex((c) => c.id === activeClip) : -1;
  const meta = activeClip ? CLIP_MAP[activeClip] : null;

  const goPrevClip = useCallback(() => {
    if (currentIdx < 0) return;
    const prev = CLIP_LIST[(currentIdx - 1 + CLIP_LIST.length) % CLIP_LIST.length];
    progressRef.current = 0;
    setProgress(0);
    setPlaying(true);
    onSelect(prev.id);
  }, [currentIdx, onSelect]);

  const goNextClip = useCallback(() => {
    if (currentIdx < 0) return;
    const next = CLIP_LIST[(currentIdx + 1) % CLIP_LIST.length];
    progressRef.current = 0;
    setProgress(0);
    setPlaying(true);
    onSelect(next.id);
  }, [currentIdx, onSelect]);

  // Reset timeline on clip open/change
  useEffect(() => {
    if (activeClip) {
      progressRef.current = 0;
      setProgress(0);
      setPlaying(true);
      lastFrameRef.current = performance.now();
      document.body.dataset.clipLightboxOpen = "true";
    } else {
      delete document.body.dataset.clipLightboxOpen;
    }
    return () => {
      delete document.body.dataset.clipLightboxOpen;
    };
  }, [activeClip]);

  // Keyboard shortcuts while lightbox is open (prevent flipbook behind from turning)
  useEffect(() => {
    if (!activeClip) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      } else if (e.key === " ") {
        e.preventDefault();
        e.stopPropagation();
        setPlaying((p) => !p);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        e.stopPropagation();
        goPrevClip();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        e.stopPropagation();
        goNextClip();
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [activeClip, onClose, goPrevClip, goNextClip]);

  // High-resolution fullscreen canvas playback loop
  useEffect(() => {
    if (!activeClip || !meta) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    lastFrameRef.current = performance.now();

    const tick = () => {
      const now = performance.now();
      const dt = Math.min(0.1, (now - lastFrameRef.current) / 1000);
      lastFrameRef.current = now;

      if (playing) {
        progressRef.current = (progressRef.current + (dt * speed) / meta.durationSec) % 1;
        setProgress(progressRef.current);
      }

      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const cw = Math.max(320, canvas.clientWidth || 860);
      const ch = Math.max(180, canvas.clientHeight || 480);
      if (canvas.width !== Math.round(cw * dpr) || canvas.height !== Math.round(ch * dpr)) {
        canvas.width = Math.round(cw * dpr);
        canvas.height = Math.round(ch * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawClipFrame(ctx, cw, ch, activeClip, progressRef.current);

      rafId = requestAnimationFrame(tick);
    };

    tick();
    return () => cancelAnimationFrame(rafId);
  }, [activeClip, meta, playing, speed]);

  if (!activeClip || !meta || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 bg-black/88 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={meta.title}
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl rounded-2xl border border-white/12 bg-[#171211] shadow-[0_32px_90px_-10px_rgba(0,0,0,0.92)] overflow-hidden flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-white/[0.08] flex items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-[11px] text-[#FFA873] font-medium">
              <span className="px-1.5 py-0.5 rounded bg-[#E8793A] text-[#1C1512] text-[9px] font-bold tracking-wider">
                LOOPING GIF DEMO
              </span>
              <span>{meta.pageLabel}</span>
              <span className="text-white/25">·</span>
              <span className="text-[#B8ADA3]">
                {currentIdx + 1} / {CLIP_LIST.length}
              </span>
            </div>
            <h3 className="font-book-serif text-lg sm:text-xl font-semibold text-[#FAF5EC] truncate mt-0.5">
              {meta.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg bg-white/[0.06] hover:bg-white/[0.14] text-[#D6CAC0] hover:text-white transition-colors cursor-pointer shrink-0"
            aria-label="Close fullscreen demo"
            title="Close (Esc)"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cinema 16:9 Canvas Stage */}
        <div className="relative w-full aspect-[16/9] bg-[#100C0B] overflow-hidden">
          <canvas
            ref={canvasRef}
            onClick={() => setPlaying((p) => !p)}
            className="w-full h-full block cursor-pointer"
            title={playing ? "Click to pause" : "Click to play"}
          />
          {!playing && (
            <button
              type="button"
              onClick={() => setPlaying(true)}
              className="absolute inset-0 m-auto w-14 h-14 rounded-full bg-[#E8793A]/90 hover:bg-[#F2925C] text-[#1C1512] flex items-center justify-center shadow-2xl cursor-pointer transition-transform hover:scale-105"
              aria-label="Resume playback"
            >
              <Play className="w-6 h-6 ml-0.5 fill-current" />
            </button>
          )}
        </div>

        {/* Transport Controls & Scrubber */}
        <div className="px-5 py-3.5 border-t border-white/[0.08] bg-[#140F0E] flex flex-col gap-3">
          <input
            type="range"
            min={0}
            max={1000}
            value={Math.round(progress * 1000)}
            onChange={(e) => {
              const val = Number(e.target.value) / 1000;
              progressRef.current = val;
              setProgress(val);
            }}
            aria-label="Seek demo animation"
            className="w-full accent-[#E8793A] h-1.5 cursor-pointer"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={goPrevClip}
                className="p-2 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-[#F3EDE7] transition-colors cursor-pointer"
                title="Previous feature demo"
                aria-label="Previous demo"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#E8793A] hover:bg-[#F2925C] text-[#1C1512] text-xs font-bold transition-colors cursor-pointer"
              >
                {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                <span>{playing ? "Pause" : "Play"}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  progressRef.current = 0;
                  setProgress(0);
                  setPlaying(true);
                }}
                className="p-2 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-[#D6CAC0] hover:text-white transition-colors cursor-pointer"
                title="Replay from start"
                aria-label="Replay"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={goNextClip}
                className="p-2 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-[#F3EDE7] transition-colors cursor-pointer"
                title="Next feature demo"
                aria-label="Next demo"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Playback Speed */}
            <div className="flex items-center gap-1.5 text-xs">
              <span className="text-[#9E9185] mr-1">Speed:</span>
              {([0.5, 1, 1.5] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSpeed(s)}
                  className={`px-2 py-1 rounded text-[11px] font-semibold transition-colors cursor-pointer tabular-nums ${
                    speed === s
                      ? "bg-[#E8793A]/20 text-[#FFA873] border border-[#E8793A]/40"
                      : "bg-white/[0.04] text-[#B8ADA3] hover:text-white border border-white/10"
                  }`}
                >
                  {s}×
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2 border-t border-white/[0.06] space-y-1.5">
            <p className="text-xs text-[#D6CAC0] leading-relaxed">{meta.summary}</p>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-[#A89A8C]">
              {meta.steps.map((step, i) => (
                <span key={step}>
                  <strong className="text-[#FFA873] font-mono mr-1">0{i + 1}</strong>
                  {step}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
