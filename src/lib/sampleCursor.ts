import type { CursorFrame } from "../engine/curParser.ts";

function drawStudioArrow(
  ctx: CanvasRenderingContext2D,
  options?: { glowPhase?: number; includeSparkles?: boolean }
) {
  const glowPhase = options?.glowPhase ?? 0;

  if (options?.includeSparkles) {
    const pulse = 0.55 + 0.45 * Math.sin(glowPhase);
    const radial = ctx.createRadialGradient(22, 26, 4, 22, 26, 26);
    radial.addColorStop(0, `rgba(232, 121, 58, ${(0.42 * pulse).toFixed(2)})`);
    radial.addColorStop(0.55, `rgba(168, 85, 247, ${(0.22 * pulse).toFixed(2)})`);
    radial.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = radial;
    ctx.fillRect(0, 0, 64, 64);

    // Subtle orbiting sparkles
    const sparkles = [
      { angle: glowPhase, radius: 19, size: 3.4, color: "#FFD1A4" },
      { angle: glowPhase + (Math.PI * 2) / 3, radius: 22, size: 2.6, color: "#E8793A" },
      { angle: glowPhase + (Math.PI * 4) / 3, radius: 17, size: 2.2, color: "#C084FC" },
    ];
    for (const sp of sparkles) {
      const sx = 24 + Math.cos(sp.angle) * sp.radius;
      const sy = 26 + Math.sin(sp.angle) * sp.radius;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.fillStyle = sp.color;
      ctx.beginPath();
      ctx.moveTo(0, -sp.size);
      ctx.lineTo(sp.size * 0.35, -sp.size * 0.35);
      ctx.lineTo(sp.size, 0);
      ctx.lineTo(sp.size * 0.35, sp.size * 0.35);
      ctx.lineTo(0, sp.size);
      ctx.lineTo(-sp.size * 0.35, sp.size * 0.35);
      ctx.lineTo(-sp.size, 0);
      ctx.lineTo(-sp.size * 0.35, -sp.size * 0.35);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  // Main crisp studio pointer arrow (hotspot at tip 6, 4)
  ctx.beginPath();
  ctx.moveTo(6, 4);
  ctx.lineTo(42, 33);
  ctx.lineTo(26, 35);
  ctx.lineTo(35, 55);
  ctx.lineTo(26, 59);
  ctx.lineTo(17, 39);
  ctx.lineTo(6, 47);
  ctx.closePath();

  const bodyGrad = ctx.createLinearGradient(6, 4, 42, 55);
  bodyGrad.addColorStop(0, "#FFFDF9");
  bodyGrad.addColorStop(0.65, "#F3E8D9");
  bodyGrad.addColorStop(1, "#E4CEB5");
  ctx.fillStyle = bodyGrad;
  ctx.fill();

  ctx.lineWidth = 2.6;
  ctx.lineJoin = "round";
  ctx.strokeStyle = "#1C1512";
  ctx.stroke();

  // Amber inner highlight bevel
  ctx.beginPath();
  ctx.moveTo(10, 11);
  ctx.lineTo(32, 29);
  ctx.lineTo(22, 30.5);
  ctx.closePath();
  ctx.fillStyle = "#E8793A";
  ctx.globalAlpha = options?.includeSparkles ? 0.45 : 0.3;
  ctx.fill();
  ctx.globalAlpha = 1;
}

/**
 * Generates a single crisp 64×64 static studio pointer frame procedurally via Canvas.
 */
export function createSampleStaticCursor(): CursorFrame[] {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.clearRect(0, 0, size, size);
    drawStudioArrow(ctx);
  }

  const imageData = ctx ? ctx.getImageData(0, 0, size, size) : new ImageData(size, size);
  return [
    {
      width: size,
      height: size,
      hotspotX: 6,
      hotspotY: 4,
      imageData,
      dataUrl: canvas.toDataURL("image/png"),
      durationMs: 120,
    },
  ];
}

/**
 * Generates a 4-frame animated 64×64 studio cursor sequence procedurally via Canvas
 * so Manual Frames users can preview the timeline, playback, and export immediately.
 */
export function createSampleManualFrames(): CursorFrame[] {
  const size = 64;
  const frameCount = 4;
  const frames: CursorFrame[] = [];

  for (let i = 0; i < frameCount; i++) {
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");

    if (ctx) {
      ctx.clearRect(0, 0, size, size);
      drawStudioArrow(ctx, {
        glowPhase: (i / frameCount) * Math.PI * 2,
        includeSparkles: true,
      });
    }

    const imageData = ctx ? ctx.getImageData(0, 0, size, size) : new ImageData(size, size);
    frames.push({
      width: size,
      height: size,
      hotspotX: 6,
      hotspotY: 4,
      imageData,
      dataUrl: canvas.toDataURL("image/png"),
      durationMs: 140,
    });
  }

  return frames;
}
