import { ProjectFrame } from "../types.ts";
import { writeCurFile } from "../engine/curWriter.ts";

export type WebExportMode = "static-css" | "animated-css" | "animated-js" | "html-demo";

export function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function escapeHtmlText(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getSafeImageDataUrl(frame: ProjectFrame): string {
  if (typeof frame.image_data === "string" && frame.image_data.startsWith("data:image/")) {
    return frame.image_data;
  }
  return "";
}

function getNormalizedFrames(frames: ProjectFrame[], customDelayMs: number | null) {
  return frames
    .filter((f) => f && getSafeImageDataUrl(f))
    .map((f) => ({
      dataUrl: getSafeImageDataUrl(f),
      delayMs: Math.max(16, Math.round(customDelayMs ?? (f.duration_ms || 100))),
      hotspotX: Math.round(f.hotspot_x ?? 0),
      hotspotY: Math.round(f.hotspot_y ?? 0),
      width: Math.max(8, Math.round(f.width || 32)),
      height: Math.max(8, Math.round(f.height || 32)),
    }));
}

export function buildStaticCurDataUrl(frame: ProjectFrame): string {
  const curBytes = writeCurFile(
    frame.width,
    frame.height,
    frame.hotspot_x,
    frame.hotspot_y,
    frame.image_data
  );
  return `data:image/x-icon;base64,${bytesToBase64(curBytes)}`;
}

export function buildStaticCssSnippet(frame: ProjectFrame | undefined, globalScope: boolean): string {
  if (!frame) return "/* No frame selected */";
  try {
    const dataUrl = buildStaticCurDataUrl(frame);
    const hx = Math.round(frame.hotspot_x ?? 0);
    const hy = Math.round(frame.hotspot_y ?? 0);
    if (globalScope) {
      return `/* Cursor Animator Studio — Global Static Cursor */
html, body {
  cursor: url('${dataUrl}') ${hx} ${hy}, auto;
}

/* Keep pointer feedback on interactive controls */
a, button, [role="button"], input[type="submit"] {
  cursor: url('${dataUrl}') ${hx} ${hy}, pointer;
}`;
    }
    return `/* Cursor Animator Studio — Class Static Cursor */
.custom-cursor {
  cursor: url('${dataUrl}') ${hx} ${hy}, auto;
}`;
  } catch {
    return "/* Error compiling frame into CUR base64 */";
  }
}

export function buildAnimatedCssSnippet(
  frames: ProjectFrame[],
  globalScope: boolean,
  customDelayMs: number | null
): string {
  const list = getNormalizedFrames(frames, customDelayMs);
  if (list.length === 0) return "/* Select at least one frame to generate animated CSS */";
  if (list.length === 1) return buildStaticCssSnippet(frames[0], globalScope);

  const totalMs = list.reduce((sum, f) => sum + f.delayMs, 0);
  const first = list[0];
  let elapsed = 0;
  const stops: string[] = [];

  for (const f of list) {
    const pct = Number(((elapsed / totalMs) * 100).toFixed(2));
    stops.push(`  ${pct}% {\n    cursor: url('${f.dataUrl}') ${f.hotspotX} ${f.hotspotY}, auto;\n  }`);
    elapsed += f.delayMs;
  }
  stops.push(`  100% {\n    cursor: url('${first.dataUrl}') ${first.hotspotX} ${first.hotspotY}, auto;\n  }`);

  const selector = globalScope ? "html, body" : ".custom-cursor-animated";
  return `/* Cursor Animator Studio — Animated CSS (@keyframes)
 * Frames: ${list.length} | Loop: ${totalMs}ms | Hotspot: (${first.hotspotX}, ${first.hotspotY})
 * Note: Works best on desktop Chromium & Firefox. Respects reduced-motion settings.
 */
@keyframes cas-cursor-loop {
${stops.join("\n")}
}

${selector} {
  cursor: url('${first.dataUrl}') ${first.hotspotX} ${first.hotspotY}, auto;
  animation: cas-cursor-loop ${totalMs}ms steps(1, end) infinite;
}

@media (prefers-reduced-motion: reduce) {
  ${selector} {
    animation: none;
    cursor: url('${first.dataUrl}') ${first.hotspotX} ${first.hotspotY}, auto;
  }
}`;
}

export function buildAnimatedJsSnippet(
  frames: ProjectFrame[],
  customDelayMs: number | null
): string {
  const list = getNormalizedFrames(frames, customDelayMs);
  if (list.length === 0) return "/* Select at least one frame to generate animated JS */";

  const first = list[0];
  const serializedFrames = JSON.stringify(
    list.map((f) => ({
      src: f.dataUrl,
      d: f.delayMs,
    })),
    null,
    2
  );

  return `/* Cursor Animator Studio — Zero-Dependency Animated Cursor Player
 * Frames: ${list.length} | Size: ${first.width}x${first.height}px | Hotspot: (${first.hotspotX}, ${first.hotspotY})
 * Features: Touch-device safe, prefers-reduced-motion safe, exact hotspot alignment
 * Cleanup: Call window.CASCursor.destroy() anytime to restore the native cursor.
 */
(function () {
  "use strict";
  if (typeof window === "undefined" || typeof document === "undefined") return;
  if (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) return;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (window.CASCursor && typeof window.CASCursor.destroy === "function") {
    window.CASCursor.destroy();
  }

  var FRAMES = ${serializedFrames};
  var HOTSPOT_X = ${first.hotspotX};
  var HOTSPOT_Y = ${first.hotspotY};
  var WIDTH = ${first.width};
  var HEIGHT = ${first.height};

  // Preload all frame images for flicker-free switching
  FRAMES.forEach(function (f) {
    var preload = new Image();
    preload.src = f.src;
  });

  var styleEl = document.createElement("style");
  styleEl.setAttribute("data-cas-cursor", "true");
  styleEl.textContent = "html, body, * { cursor: none !important; }";
  document.head.appendChild(styleEl);

  var img = document.createElement("img");
  img.alt = "";
  img.setAttribute("aria-hidden", "true");
  img.src = FRAMES[0].src;
  img.style.position = "fixed";
  img.style.left = "0px";
  img.style.top = "0px";
  img.style.width = WIDTH + "px";
  img.style.height = HEIGHT + "px";
  img.style.pointerEvents = "none";
  img.style.userSelect = "none";
  img.style.zIndex = "2147483647";
  img.style.imageRendering = "pixelated";
  img.style.transform = "translate3d(-9999px, -9999px, 0)";
  img.style.willChange = "transform";
  document.body.appendChild(img);

  var lastX = -9999;
  var lastY = -9999;
  var frameIdx = 0;
  var lastSwitch = performance.now();
  var rafId = 0;

  function onMove(e) {
    lastX = e.clientX - HOTSPOT_X;
    lastY = e.clientY - HOTSPOT_Y;
    img.style.transform = "translate3d(" + lastX + "px, " + lastY + "px, 0)";
  }

  function onLeave() {
    img.style.transform = "translate3d(-9999px, -9999px, 0)";
  }

  function tick(now) {
    if (FRAMES.length > 1) {
      var currentDelay = FRAMES[frameIdx].d || 100;
      if (now - lastSwitch >= currentDelay) {
        frameIdx = (frameIdx + 1) % FRAMES.length;
        img.src = FRAMES[frameIdx].src;
        lastSwitch = now;
      }
    }
    rafId = requestAnimationFrame(tick);
  }

  window.addEventListener("pointermove", onMove, { passive: true });
  document.addEventListener("pointerleave", onLeave, { passive: true });
  rafId = requestAnimationFrame(tick);

  window.CASCursor = {
    destroy: function () {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      if (img.parentNode) img.parentNode.removeChild(img);
      if (styleEl.parentNode) styleEl.parentNode.removeChild(styleEl);
      delete window.CASCursor;
    }
  };
})();`;
}

export function buildStandaloneHtmlDemo(
  frames: ProjectFrame[],
  customDelayMs: number | null,
  title: string = "Custom Animated Cursor Demo"
): string {
  const safeTitle = escapeHtmlText(title);
  const jsCode = buildAnimatedJsSnippet(frames, customDelayMs);
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeTitle}</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      display: grid;
      place-items: center;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      background: radial-gradient(circle at top, #2c2019, #120d0a 65%);
      color: #f3ede7;
      padding: 24px;
    }
    .card {
      max-width: 520px;
      width: 100%;
      padding: 36px;
      border-radius: 20px;
      background: rgba(255, 255, 255, 0.04);
      border: 1px solid rgba(255, 255, 255, 0.12);
      text-align: center;
      box-shadow: 0 24px 60px rgba(0, 0, 0, 0.45);
    }
    h1 { margin: 0 0 10px; font-size: 24px; }
    p { margin: 0 0 22px; color: #b8ada3; font-size: 14px; line-height: 1.6; }
    .btn {
      display: inline-block;
      padding: 12px 22px;
      border-radius: 12px;
      border: none;
      background: #e8793a;
      color: #1c1512;
      font-weight: 700;
      font-size: 14px;
      margin: 4px;
    }
    .btn-ghost {
      background: rgba(255, 255, 255, 0.08);
      color: #f3ede7;
      border: 1px solid rgba(255, 255, 255, 0.16);
    }
  </style>
</head>
<body>
  <main class="card">
    <h1>${safeTitle}</h1>
    <p>Move your mouse anywhere across this page to preview your animated web cursor. Hover over buttons or click Restore Native Cursor anytime.</p>
    <button class="btn" id="cas-test-btn" type="button" onclick="this.textContent = window.CASCursor ? 'Animated cursor active!' : 'Reload to start cursor'">Test Hover</button>
    <button class="btn btn-ghost" type="button" onclick="if (window.CASCursor) { window.CASCursor.destroy(); document.getElementById('cas-test-btn').textContent = 'Native cursor restored'; }">Restore Native Cursor</button>
  </main>
  <script>
${jsCode}
  </script>
</body>
</html>`;
}

export function getWebExportMeta(mode: WebExportMode): {
  ext: "css" | "js" | "html";
  mime: string;
  buttonLabel: string;
  fileName: string;
} {
  switch (mode) {
    case "animated-css":
      return {
        ext: "css",
        mime: "text/css;charset=utf-8",
        buttonLabel: "Animated .CSS",
        fileName: "custom_cursor_animated",
      };
    case "animated-js":
      return {
        ext: "js",
        mime: "text/javascript;charset=utf-8",
        buttonLabel: "Animated .JS",
        fileName: "custom_cursor_player",
      };
    case "html-demo":
      return {
        ext: "html",
        mime: "text/html;charset=utf-8",
        buttonLabel: "HTML Demo Page",
        fileName: "custom_cursor_demo",
      };
    default:
      return {
        ext: "css",
        mime: "text/css;charset=utf-8",
        buttonLabel: "Static .CSS",
        fileName: "custom_cursor",
      };
  }
}
