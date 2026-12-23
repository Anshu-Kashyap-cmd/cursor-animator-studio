import type { EffectGeneratorConfig, EffectPreset } from "./index.ts";
import {
  applyContourRimGlow,
  applyPixelBloom,
  applyScanlineDistort,
  applySpecularFoilPass,
  applyTrueChromaticSplit,
  extractAlphaContour,
  hash2D,
} from "./pixelShaders.ts";

type AdvancedPreset = Extract<
  EffectPreset,
  | "contourElectric"
  | "moltenGoldFoil"
  | "prismGlassRefract"
  | "cyberOutlineScan"
  | "plasmaEdgeBurn"
  | "glitchVHSPro"
  | "velvetShadowLift"
  | "magneticParticles"
  | "waterCaustics"
  | "radarPulseLock"
  | "frostCrystalGrow"
  | "obsidianPulse"
  | "christmasAurora"
  | "spiralizedVortex"
  | "starlightGlitter"
  | "rainbowComet"
  | "neonPulseRibbon"
>;

const advancedPresetIds: readonly AdvancedPreset[] = [
  "contourElectric",
  "moltenGoldFoil",
  "prismGlassRefract",
  "cyberOutlineScan",
  "plasmaEdgeBurn",
  "glitchVHSPro",
  "velvetShadowLift",
  "magneticParticles",
  "waterCaustics",
  "radarPulseLock",
  "frostCrystalGrow",
  "obsidianPulse",
  "christmasAurora",
  "spiralizedVortex",
  "starlightGlitter",
  "rainbowComet",
  "neonPulseRibbon",
];

export function isAdvancedPreset(preset: EffectPreset): preset is AdvancedPreset {
  return advancedPresetIds.includes(preset as AdvancedPreset);
}

function frameFromImageData(source: HTMLCanvasElement, imageData: ImageData): HTMLCanvasElement {
  const canvas = source.ownerDocument.createElement("canvas");
  canvas.width = source.width;
  canvas.height = source.height;
  const ctx = canvas.getContext("2d");
  if (ctx) ctx.putImageData(imageData, 0, 0);
  return canvas;
}

function drawCrystals(
  ctx: CanvasRenderingContext2D,
  points: ReturnType<typeof extractAlphaContour>,
  progress: number,
  sc: number,
): void {
  if (!points.length) return;
  ctx.save();
  ctx.strokeStyle = "#CFFAFE";
  ctx.fillStyle = "rgba(165,243,252,0.8)";
  ctx.lineWidth = Math.max(0.65, sc * 0.45);
  ctx.shadowColor = "#67E8F9";
  ctx.shadowBlur = 3 * sc;
  const step = Math.max(2, Math.floor(points.length / 10));
  for (let i = 0; i < points.length; i += step) {
    const point = points[(i + Math.floor(progress * points.length)) % points.length];
    const rotation = progress * Math.PI * 2 + i;
    const size = (1.3 + hash2D(i, point.x, point.y) * 1.8) * sc;
    ctx.save();
    ctx.translate(point.x, point.y);
    ctx.rotate(rotation);
    ctx.beginPath();
    ctx.moveTo(0, -size);
    ctx.lineTo(size * 0.55, 0);
    ctx.lineTo(0, size);
    ctx.lineTo(-size * 0.55, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

function drawElectricContour(
  ctx: CanvasRenderingContext2D,
  points: ReturnType<typeof extractAlphaContour>,
  progress: number,
  seed: number,
  sc: number,
): void {
  if (!points.length) return;
  const count = Math.max(8, Math.floor(points.length * 0.7));
  const start = Math.floor(progress * points.length);
  ctx.save();
  ctx.strokeStyle = "#CFFAFE";
  ctx.lineWidth = Math.max(0.7, sc * 0.6);
  ctx.shadowColor = "#22D3EE";
  ctx.shadowBlur = 4 * sc;
  ctx.lineCap = "round";
  for (let arc = 0; arc < 3; arc++) {
    ctx.beginPath();
    for (let i = 0; i < count; i++) {
      const pointIndex = (start + i + arc * Math.floor(points.length / 3)) % points.length;
      const point = points[pointIndex];
      const jitter = (hash2D(seed + arc, pointIndex, 0) - 0.5) * 1.5 * sc;
      if (i === 0) ctx.moveTo(point.x + jitter, point.y - jitter);
      else ctx.lineTo(point.x + jitter, point.y - jitter);
    }
    ctx.stroke();
  }
  ctx.restore();
}

export function renderAdvancedPresetFrame(
  ctx: CanvasRenderingContext2D,
  sourceCanvas: HTMLCanvasElement,
  sourceHotspotX: number,
  sourceHotspotY: number,
  progress: number,
  t: number,
  config: Pick<EffectGeneratorConfig, "seed" | "accentColor">,
  sc: number,
  preset: AdvancedPreset,
): void {
  const safeProgress = ((progress % 1) + 1) % 1;
  const sourceCtx = sourceCanvas.getContext("2d", { willReadFrequently: true });
  if (!sourceCtx) {
    ctx.drawImage(sourceCanvas, 0, 0);
    return;
  }

  const original = sourceCtx.getImageData(0, 0, sourceCanvas.width, sourceCanvas.height);
  const contour = extractAlphaContour(original);
  const width = sourceCanvas.width;
  const height = sourceCanvas.height;
  const centerX = sourceHotspotX;
  const centerY = sourceHotspotY;
  const phase = safeProgress;

  switch (preset) {
    case "contourElectric": {
      ctx.drawImage(applyPixelBloom(sourceCanvas, 5 * sc, 0.55, "#22D3EE"), 0, 0);
      ctx.drawImage(sourceCanvas, 0, 0);
      drawElectricContour(ctx, contour, phase, config.seed, sc);
      break;
    }
    case "moltenGoldFoil": {
      ctx.drawImage(sourceCanvas, 0, 0);
      applySpecularFoilPass(ctx, sourceCanvas, phase, "gold");
      applyContourRimGlow(ctx, sourceCanvas, "#F59E0B", "#FFF7CC", phase, 2.4 * sc);
      ctx.save();
      ctx.fillStyle = "#FFF7CC";
      ctx.shadowColor = "#FBBF24";
      ctx.shadowBlur = 4 * sc;
      for (let i = 0; i < Math.min(20, contour.length); i++) {
        const point = contour[Math.floor((i / Math.max(1, Math.min(20, contour.length))) * contour.length)];
        const twinkle = 0.5 + 0.5 * Math.sin(phase * Math.PI * 2 + i * 2.3);
        ctx.globalAlpha = twinkle;
        ctx.fillRect(point.x, point.y, Math.max(1, sc), Math.max(1, sc));
      }
      ctx.restore();
      break;
    }
    case "prismGlassRefract": {
      const shifted = applyTrueChromaticSplit(
        new ImageData(new Uint8ClampedArray(original.data), width, height),
        Math.sin(phase * Math.PI * 2) * sc,
        Math.cos(phase * Math.PI * 2) * sc * 0.45,
      );
      ctx.drawImage(frameFromImageData(sourceCanvas, shifted), 0, 0);
      applySpecularFoilPass(ctx, sourceCanvas, phase, "holo");
      applyContourRimGlow(ctx, sourceCanvas, "#22D3EE", "#F0ABFC", phase, 1.8 * sc);
      break;
    }
    case "cyberOutlineScan": {
      ctx.drawImage(sourceCanvas, 0, 0);
      applyContourRimGlow(ctx, sourceCanvas, "#22D3EE", "#A3E635", phase, 1.1 * sc);
      if (contour.length) {
        const start = Math.floor(phase * contour.length);
        const traceLength = Math.max(3, Math.floor(contour.length * 0.18));
        ctx.save();
        ctx.strokeStyle = "#F0FDFA";
        ctx.lineWidth = Math.max(0.8, sc * 0.7);
        ctx.shadowColor = "#22D3EE";
        ctx.shadowBlur = 3 * sc;
        ctx.beginPath();
        for (let i = 0; i < traceLength; i++) {
          const point = contour[(start + i) % contour.length];
          if (i === 0) ctx.moveTo(point.x, point.y);
          else ctx.lineTo(point.x, point.y);
        }
        ctx.stroke();
        ctx.restore();
      }
      break;
    }
    case "plasmaEdgeBurn": {
      ctx.drawImage(applyPixelBloom(sourceCanvas, 6 * sc, 0.48, "#A855F7"), 0, 0);
      ctx.drawImage(sourceCanvas, 0, 0);
      applyContourRimGlow(ctx, sourceCanvas, "#8B5CF6", "#22D3EE", phase, 2.1 * sc);
      ctx.save();
      ctx.fillStyle = "#FDE68A";
      ctx.shadowColor = "#F97316";
      ctx.shadowBlur = 3 * sc;
      for (let i = 0; i < 9; i++) {
        const seedX = hash2D(config.seed, i, 1);
        const seedY = hash2D(config.seed, i, 2);
        const x = seedX * width;
        const y = ((seedY * height - phase * height + height * 2) % height);
        ctx.globalAlpha = 0.35 + 0.65 * Math.sin(Math.PI * (y / Math.max(1, height)));
        ctx.fillRect(x, y, Math.max(1, sc * 0.7), Math.max(1, sc * 0.7));
      }
      ctx.restore();
      break;
    }
    case "glitchVHSPro": {
      const distorted = applyScanlineDistort(
        new ImageData(new Uint8ClampedArray(original.data), width, height),
        phase,
        5,
        Math.max(1, Math.round(2 * sc)),
      );
      const split = applyTrueChromaticSplit(distorted, Math.sin(phase * Math.PI * 2) * sc, 0);
      ctx.drawImage(frameFromImageData(sourceCanvas, split), 0, 0);
      ctx.save();
      ctx.globalCompositeOperation = "source-atop";
      ctx.fillStyle = "rgba(255,255,255,0.12)";
      for (let y = 0; y < height; y += Math.max(3, Math.round(5 * sc))) {
        ctx.globalAlpha = 0.08 + 0.08 * (0.5 + 0.5 * Math.sin(phase * Math.PI * 2 + y));
        ctx.fillRect(0, y, width, Math.max(0.5, sc * 0.35));
      }
      ctx.restore();
      break;
    }
    case "velvetShadowLift": {
      const lift = 1.5 + (0.5 + 0.5 * Math.sin(phase * Math.PI * 2)) * 2 * sc;
      ctx.save();
      ctx.shadowColor = "rgba(0,0,0,0.78)";
      ctx.shadowBlur = 5 * sc;
      ctx.translate(sourceHotspotX, sourceHotspotY + lift);
      ctx.rotate(Math.sin(phase * Math.PI * 2) * 0.035);
      ctx.scale(1 + Math.cos(phase * Math.PI * 2) * 0.025, 1 - Math.cos(phase * Math.PI * 2) * 0.025);
      ctx.translate(-sourceHotspotX, -sourceHotspotY);
      ctx.drawImage(sourceCanvas, 0, 0);
      ctx.restore();
      ctx.drawImage(sourceCanvas, 0, 0);
      applyContourRimGlow(ctx, sourceCanvas, "#F8FAFC", config.accentColor, phase, 0.8 * sc);
      break;
    }
    case "magneticParticles": {
      ctx.drawImage(sourceCanvas, 0, 0);
      applyContourRimGlow(ctx, sourceCanvas, "#F472B6", "#60A5FA", phase, 1.2 * sc);
      ctx.save();
      ctx.lineCap = "round";
      ctx.shadowBlur = 2 * sc;
      for (let i = 0; i < 24; i++) {
        const point = contour.length
          ? contour[Math.floor(hash2D(config.seed, i, 0) * contour.length)]
          : { x: centerX, y: centerY };
        const angle = phase * Math.PI * 2 + hash2D(config.seed, i, 1) * Math.PI * 2;
        const radius = (1.2 + hash2D(config.seed, i, 2) * 2.5) * sc;
        ctx.fillStyle = i % 3 === 0 ? "#FDE68A" : i % 3 === 1 ? "#67E8F9" : "#F0ABFC";
        ctx.shadowColor = ctx.fillStyle;
        ctx.globalAlpha = 0.45 + 0.55 * Math.sin(phase * Math.PI * 2 + i);
        ctx.beginPath();
        ctx.arc(point.x + Math.cos(angle) * radius, point.y + Math.sin(angle) * radius, Math.max(0.6, sc * 0.55), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      break;
    }
    case "waterCaustics": {
      ctx.drawImage(sourceCanvas, 0, 0);
      ctx.save();
      ctx.globalCompositeOperation = "source-atop";
      ctx.lineWidth = Math.max(0.5, sc * 0.45);
      ctx.shadowColor = "#67E8F9";
      ctx.shadowBlur = 2 * sc;
      for (let row = -2; row < height + 4; row += Math.max(3, Math.round(5 * sc))) {
        ctx.strokeStyle = row % 2 ? "rgba(224,251,252,0.62)" : "rgba(34,211,238,0.55)";
        ctx.beginPath();
        for (let x = -2; x <= width + 2; x += Math.max(2, Math.round(3 * sc))) {
          const waveY = row + Math.sin(x * 0.34 / sc + phase * Math.PI * 2) * sc;
          if (x === -2) ctx.moveTo(x, waveY);
          else ctx.lineTo(x, waveY);
        }
        ctx.stroke();
      }
      ctx.restore();
      break;
    }
    case "radarPulseLock": {
      ctx.save();
      ctx.globalCompositeOperation = "destination-over";
      const maxRadius = Math.hypot(width, height) * 0.58;
      for (let ring = 0; ring < 3; ring++) {
        const ringPhase = (phase + ring / 3) % 1;
        ctx.globalAlpha = Math.pow(1 - ringPhase, 1.5) * 0.72;
        ctx.strokeStyle = ring === 0 ? "#67E8F9" : "#22D3EE";
        ctx.lineWidth = Math.max(0.7, sc * 0.65);
        ctx.shadowColor = "#22D3EE";
        ctx.shadowBlur = 3 * sc;
        ctx.beginPath();
        ctx.arc(centerX, centerY, Math.max(0.2, ringPhase * maxRadius), 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
      ctx.drawImage(sourceCanvas, 0, 0);
      ctx.save();
      ctx.fillStyle = "#ECFEFF";
      ctx.shadowColor = "#22D3EE";
      ctx.shadowBlur = 4 * sc;
      ctx.beginPath();
      ctx.arc(centerX, centerY, Math.max(0.65, sc * 0.55), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      break;
    }
    case "frostCrystalGrow": {
      ctx.drawImage(applyPixelBloom(sourceCanvas, 4 * sc, 0.42, "#67E8F9"), 0, 0);
      ctx.drawImage(sourceCanvas, 0, 0);
      applyContourRimGlow(ctx, sourceCanvas, "#CFFAFE", "#67E8F9", phase, 1.7 * sc);
      drawCrystals(ctx, contour, phase, sc);
      break;
    }
    case "obsidianPulse": {
      ctx.drawImage(sourceCanvas, 0, 0);
      ctx.save();
      ctx.globalCompositeOperation = "source-atop";
      const sheen = ctx.createLinearGradient(0, 0, width, height);
      sheen.addColorStop(0, "rgba(9,9,11,0.66)");
      sheen.addColorStop(0.48 + 0.12 * Math.sin(phase * Math.PI * 2), "rgba(82,20,24,0.4)");
      sheen.addColorStop(1, "rgba(30,41,59,0.62)");
      ctx.fillStyle = sheen;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
      applySpecularFoilPass(ctx, sourceCanvas, phase, "chrome");
      applyContourRimGlow(ctx, sourceCanvas, "#7F1D1D", "#F59E0B", phase, (1.1 + 0.4 * Math.sin(phase * Math.PI * 2)) * sc);
      break;
    }
    case "christmasAurora": {
      // Soft Northern Lights emerald/cyan/violet bloom behind the cursor
      ctx.drawImage(applyPixelBloom(sourceCanvas, 6 * sc, 0.55, "#10B981"), 0, 0);
      ctx.drawImage(sourceCanvas, 0, 0);

      // Flowing aurora curtain shimmer clipped inside the pointer shape
      ctx.save();
      ctx.globalCompositeOperation = "source-atop";
      const shift = Math.sin(phase * Math.PI * 2) * width * 0.25;
      const aurora = ctx.createLinearGradient(-width * 0.2 + shift, 0, width * 1.2 + shift, height);
      aurora.addColorStop(0, "rgba(52, 211, 153, 0.62)");
      aurora.addColorStop(0.35, "rgba(103, 232, 249, 0.58)");
      aurora.addColorStop(0.7, "rgba(167, 139, 250, 0.62)");
      aurora.addColorStop(1, "rgba(52, 211, 153, 0.52)");
      ctx.fillStyle = aurora;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();

      applyContourRimGlow(ctx, sourceCanvas, "#34D399", "#A78BFA", phase, 1.9 * sc);

      // Twinkling festive 4-point starlight sparkles orbiting the silhouette
      ctx.save();
      for (let i = 0; i < 8; i++) {
        const pt = contour.length
          ? contour[Math.floor(hash2D(config.seed + 7, i, 0) * contour.length)]
          : { x: width * 0.5, y: height * 0.5 };
        const angle = hash2D(config.seed, i, 3) * Math.PI * 2 + phase * Math.PI * 2;
        const dist = (1.5 + hash2D(config.seed, i, 4) * 3.8) * sc;
        const sx = pt.x + Math.cos(angle) * dist;
        const sy = pt.y + Math.sin(angle) * dist;
        const twinkle = Math.max(0, Math.sin(phase * Math.PI * 2 + i * 1.35));
        const r = (1.1 + twinkle * 1.9) * sc;
        ctx.globalAlpha = 0.25 + twinkle * 0.75;
        ctx.fillStyle = i % 3 === 0 ? "#FEF9C3" : i % 3 === 1 ? "#A7F3D0" : "#E0E7FF";
        ctx.shadowColor = i % 2 === 0 ? "#34D399" : "#A78BFA";
        ctx.shadowBlur = 3 * sc;
        ctx.beginPath();
        ctx.moveTo(sx, sy - r);
        ctx.lineTo(sx + r * 0.3, sy - r * 0.3);
        ctx.lineTo(sx + r, sy);
        ctx.lineTo(sx + r * 0.3, sy + r * 0.3);
        ctx.lineTo(sx, sy + r);
        ctx.lineTo(sx - r * 0.3, sy + r * 0.3);
        ctx.lineTo(sx - r, sy);
        ctx.lineTo(sx - r * 0.3, sy - r * 0.3);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      break;
    }
    case "spiralizedVortex": {
      // Rotating hand-drawn monochrome + orange double-spiral ribbons behind cursor
      const cx = width * 0.5;
      const cy = height * 0.5;
      const maxR = Math.min(width, height) * 0.46;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(phase * Math.PI * 2);
      ctx.lineCap = "round";
      for (let arm = 0; arm < 2; arm++) {
        ctx.beginPath();
        ctx.strokeStyle = arm === 0 ? "#FB923C" : "#F5F5F4";
        ctx.shadowColor = arm === 0 ? "#EA580C" : "#18181B";
        ctx.shadowBlur = 3 * sc;
        ctx.lineWidth = Math.max(1.0, (arm === 0 ? 1.5 : 1.0) * sc);
        const steps = 42;
        for (let s = 0; s <= steps; s++) {
          const u = s / steps;
          const theta = arm * Math.PI + u * Math.PI * 3.4;
          const r = u * maxR;
          const px = Math.cos(theta) * r;
          const py = Math.sin(theta) * r;
          if (s === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
      ctx.restore();

      ctx.drawImage(sourceCanvas, 0, 0);
      applyContourRimGlow(ctx, sourceCanvas, "#FB923C", "#FAFAF9", phase, 1.5 * sc);
      break;
    }
    case "starlightGlitter": {
      // Classic animated pastel glitter dust cursor style (inspired by animated/p6)
      ctx.drawImage(applyPixelBloom(sourceCanvas, 4 * sc, 0.45, "#F9A8D4"), 0, 0);
      ctx.drawImage(sourceCanvas, 0, 0);
      applySpecularFoilPass(ctx, sourceCanvas, phase, "holo");
      applyContourRimGlow(ctx, sourceCanvas, "#F9A8D4", "#67E8F9", phase, 1.4 * sc);

      ctx.save();
      for (let i = 0; i < 14; i++) {
        const pt = contour.length
          ? contour[Math.floor(hash2D(config.seed + 19, i, 2) * contour.length)]
          : { x: width * 0.5, y: height * 0.5 };
        const phaseOffset = hash2D(config.seed, i, 5);
        const life = (phase + phaseOffset) % 1;
        const twinkle = Math.sin(life * Math.PI);
        const x = pt.x + (hash2D(config.seed, i, 6) - 0.5) * 4 * sc;
        const y = pt.y + (hash2D(config.seed, i, 7) - 0.5) * 4 * sc - life * 3 * sc;
        const sz = (0.7 + twinkle * 1.4) * sc;
        ctx.globalAlpha = Math.max(0, twinkle);
        ctx.fillStyle = i % 3 === 0 ? "#FFFFFF" : i % 3 === 1 ? "#FBCFE8" : "#BAE6FD";
        ctx.shadowColor = i % 2 === 0 ? "#F472B6" : "#38BDF8";
        ctx.shadowBlur = 3 * sc;
        ctx.beginPath();
        ctx.moveTo(x, y - sz);
        ctx.lineTo(x + sz * 0.65, y);
        ctx.lineTo(x, y + sz);
        ctx.lineTo(x - sz * 0.65, y);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      break;
    }
    case "rainbowComet": {
      // Flowing spectrum shimmer + dual orbiting pastel comet arcs (inspired by animated/p10)
      const cx = width * 0.5;
      const cy = height * 0.5;
      const orbitR = Math.min(width, height) * 0.38;
      ctx.save();
      ctx.lineCap = "round";
      for (let arc = 0; arc < 2; arc++) {
        const baseA = phase * Math.PI * 2 + arc * Math.PI;
        for (let seg = 0; seg < 10; seg++) {
          const tailT = seg / 10;
          const a0 = baseA - tailT * 1.25;
          const a1 = baseA - (tailT + 0.14) * 1.25;
          const hue = ((phase * 360 + arc * 180 + seg * 26) % 360 + 360) % 360;
          ctx.strokeStyle = `hsla(${hue}, 95%, 68%, ${(1 - tailT) * 0.9})`;
          ctx.shadowColor = `hsl(${hue}, 95%, 65%)`;
          ctx.shadowBlur = 3 * sc;
          ctx.lineWidth = Math.max(0.7, (1 - tailT * 0.65) * 1.8 * sc);
          ctx.beginPath();
          ctx.arc(cx, cy, orbitR, a1, a0);
          ctx.stroke();
        }
      }
      ctx.restore();

      ctx.drawImage(sourceCanvas, 0, 0);
      ctx.save();
      ctx.globalCompositeOperation = "source-atop";
      const specShift = phase * width;
      const rainbow = ctx.createLinearGradient(specShift - width, 0, specShift + width, height);
      rainbow.addColorStop(0, "rgba(244, 114, 182, 0.38)");
      rainbow.addColorStop(0.25, "rgba(251, 191, 36, 0.38)");
      rainbow.addColorStop(0.5, "rgba(52, 211, 153, 0.38)");
      rainbow.addColorStop(0.75, "rgba(56, 189, 248, 0.4)");
      rainbow.addColorStop(1, "rgba(192, 132, 252, 0.38)");
      ctx.fillStyle = rainbow;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
      break;
    }
    case "neonPulseRibbon": {
      // Energetic neon magenta-cyan contour trace + diamond hotspot pulse (inspired by animated/p11)
      ctx.save();
      const maxD = Math.min(width, height) * 0.46;
      for (let k = 0; k < 2; k++) {
        const rp = (phase + k * 0.5) % 1;
        const r = rp * maxD;
        ctx.globalAlpha = (1 - rp) * 0.85;
        ctx.strokeStyle = k === 0 ? "#E879F9" : "#22D3EE";
        ctx.shadowColor = ctx.strokeStyle;
        ctx.shadowBlur = 4 * sc;
        ctx.lineWidth = Math.max(0.7, sc * 0.8);
        ctx.beginPath();
        ctx.moveTo(centerX, centerY - r);
        ctx.lineTo(centerX + r, centerY);
        ctx.lineTo(centerX, centerY + r);
        ctx.lineTo(centerX - r, centerY);
        ctx.closePath();
        ctx.stroke();
      }
      ctx.restore();

      ctx.drawImage(applyPixelBloom(sourceCanvas, 5 * sc, 0.45, "#E879F9"), 0, 0);
      ctx.drawImage(sourceCanvas, 0, 0);
      applyContourRimGlow(ctx, sourceCanvas, "#E879F9", "#22D3EE", phase, 1.8 * sc);

      if (contour.length) {
        const start = Math.floor(phase * contour.length);
        const ribbonLen = Math.max(4, Math.floor(contour.length * 0.28));
        ctx.save();
        ctx.strokeStyle = "#FFFFFF";
        ctx.shadowColor = "#E879F9";
        ctx.shadowBlur = 4 * sc;
        ctx.lineWidth = Math.max(0.85, sc * 0.75);
        ctx.lineCap = "round";
        ctx.beginPath();
        for (let i = 0; i < ribbonLen; i++) {
          const p = contour[(start + i) % contour.length];
          if (i === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.stroke();
        ctx.restore();
      }
      break;
    }
  }

  void t;
}

export function buildSeamlessPreviewFrame(
  ctx: CanvasRenderingContext2D,
  sourceCanvas: HTMLCanvasElement,
  preset: EffectPreset,
  progress: number,
): void {
  if (!isAdvancedPreset(preset)) return;
  const sc = Math.max(1, Math.min(sourceCanvas.width, sourceCanvas.height) / 32);
  const frameCanvas = sourceCanvas.ownerDocument.createElement("canvas");
  frameCanvas.width = sourceCanvas.width;
  frameCanvas.height = sourceCanvas.height;
  const frameCtx = frameCanvas.getContext("2d");
  if (!frameCtx) return;
  renderAdvancedPresetFrame(
    frameCtx,
    sourceCanvas,
    Math.floor(sourceCanvas.width * 0.28),
    Math.floor(sourceCanvas.height * 0.22),
    progress,
    progress,
    { seed: 42, accentColor: "#E8793A" },
    sc,
    preset,
  );
  ctx.drawImage(frameCanvas, 0, 0);
}
