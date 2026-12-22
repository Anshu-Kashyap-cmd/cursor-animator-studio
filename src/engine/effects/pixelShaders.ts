export interface ContourPoint {
  x: number;
  y: number;
}

export function extractAlphaContour(imageData: ImageData, threshold = 8): ContourPoint[] {
  const { data, width, height } = imageData;
  const contour: ContourPoint[] = [];
  const isOpaque = (x: number, y: number) =>
    x >= 0 && x < width && y >= 0 && y < height && data[(y * width + x) * 4 + 3] >= threshold;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (
        isOpaque(x, y) &&
        (!isOpaque(x - 1, y) || !isOpaque(x + 1, y) || !isOpaque(x, y - 1) || !isOpaque(x, y + 1))
      ) {
        contour.push({ x: x + 0.5, y: y + 0.5 });
      }
    }
  }

  const center = contour.reduce(
    (sum, point) => ({ x: sum.x + point.x / Math.max(1, contour.length), y: sum.y + point.y / Math.max(1, contour.length) }),
    { x: 0, y: 0 },
  );
  contour.sort(
    (a, b) =>
      Math.atan2(a.y - center.y, a.x - center.x) - Math.atan2(b.y - center.y, b.x - center.x),
  );
  return contour;
}

export function applyContourRimGlow(
  ctx: CanvasRenderingContext2D,
  sourceCanvas: HTMLCanvasElement,
  colorA: string,
  colorB: string,
  phase: number,
  radiusPx: number,
): void {
  const sourceCtx = sourceCanvas.getContext("2d", { willReadFrequently: true });
  if (!sourceCtx) return;

  const contour = extractAlphaContour(sourceCtx.getImageData(0, 0, sourceCanvas.width, sourceCanvas.height));
  if (contour.length === 0) return;

  const phaseX = ((phase % 1) + 1) % 1;
  const angle = phaseX * Math.PI * 2;
  const centerX = sourceCanvas.width * (0.5 + Math.cos(angle) * 0.2);
  const centerY = sourceCanvas.height * (0.5 + Math.sin(angle) * 0.2);
  const gradient = ctx.createLinearGradient(
    centerX - sourceCanvas.width * 0.5,
    centerY - sourceCanvas.height * 0.5,
    centerX + sourceCanvas.width * 0.5,
    centerY + sourceCanvas.height * 0.5,
  );
  gradient.addColorStop(0, colorA);
  gradient.addColorStop(0.5, colorB);
  gradient.addColorStop(1, colorA);

  ctx.save();
  ctx.strokeStyle = gradient;
  ctx.fillStyle = gradient;
  ctx.lineWidth = Math.max(0.75, radiusPx * 0.45);
  ctx.shadowColor = colorB;
  ctx.shadowBlur = Math.max(1, radiusPx);
  ctx.lineJoin = "round";
  ctx.beginPath();
  contour.forEach((point, index) => {
    if (index === 0) ctx.moveTo(point.x, point.y);
    else {
      const previous = contour[index - 1];
      if (Math.hypot(point.x - previous.x, point.y - previous.y) <= Math.max(3, radiusPx * 2.5)) {
        ctx.lineTo(point.x, point.y);
      } else {
        ctx.moveTo(point.x, point.y);
      }
    }
  });
  ctx.stroke();
  for (const point of contour) {
    ctx.beginPath();
    ctx.arc(point.x, point.y, Math.max(0.5, radiusPx * 0.22), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function applyTrueChromaticSplit(
  imageData: ImageData,
  offsetX: number,
  offsetY: number,
): ImageData {
  const { data, width, height } = imageData;
  const source = new Uint8ClampedArray(data);
  const dx = Math.round(offsetX);
  const dy = Math.round(offsetY);
  const channel = (x: number, y: number, c: number) => {
    const sx = Math.max(0, Math.min(width - 1, x));
    const sy = Math.max(0, Math.min(height - 1, y));
    return source[(sy * width + sx) * 4 + c];
  };

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      data[i] = channel(x - dx, y - dy, 0);
      data[i + 1] = source[i + 1];
      data[i + 2] = channel(x + dx, y + dy, 2);
      data[i + 3] = source[i + 3];
    }
  }
  return imageData;
}

export function applySpecularFoilPass(
  ctx: CanvasRenderingContext2D,
  sourceCanvas: HTMLCanvasElement,
  phase: number,
  mode: "chrome" | "holo" | "gold" | "plasma",
): void {
  const palettes: Record<typeof mode, string[]> = {
    chrome: ["#263238", "#E2E8F0", "#64748B", "#FFFFFF", "#1E293B"],
    holo: ["#22D3EE", "#A78BFA", "#F0ABFC", "#FDE68A", "#22D3EE"],
    gold: ["#713F12", "#FDE68A", "#D97706", "#FFF7CC", "#92400E"],
    plasma: ["#4C1D95", "#C084FC", "#22D3EE", "#F0ABFC", "#4C1D95"],
  };
  const progress = ((phase % 1) + 1) % 1;
  const center = sourceCanvas.width * (0.5 + 0.34 * Math.sin(progress * Math.PI * 2));
  const gradient = ctx.createLinearGradient(center - sourceCanvas.width * 0.42, 0, center + sourceCanvas.width * 0.42, sourceCanvas.height);
  palettes[mode].forEach((color, index, colors) => {
    gradient.addColorStop(index / (colors.length - 1), color);
  });

  ctx.save();
  ctx.globalCompositeOperation = "source-atop";
  ctx.globalAlpha = 0.72;
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, sourceCanvas.width, sourceCanvas.height);
  const highlight = ctx.createLinearGradient(center - 2, 0, center + 2, sourceCanvas.height);
  highlight.addColorStop(0, "rgba(255,255,255,0)");
  highlight.addColorStop(0.48, "rgba(255,255,255,0.78)");
  highlight.addColorStop(0.52, "rgba(255,255,255,0.95)");
  highlight.addColorStop(1, "rgba(255,255,255,0)");
  ctx.globalAlpha = 0.62;
  ctx.fillStyle = highlight;
  ctx.fillRect(0, 0, sourceCanvas.width, sourceCanvas.height);
  ctx.restore();
}

export function applyPixelBloom(
  sourceCanvas: HTMLCanvasElement,
  blurPx: number,
  intensity: number,
  tintHex = "#FFFFFF",
): HTMLCanvasElement {
  const bloom = sourceCanvas.ownerDocument.createElement("canvas");
  bloom.width = sourceCanvas.width;
  bloom.height = sourceCanvas.height;
  const ctx = bloom.getContext("2d");
  if (!ctx) return bloom;

  const amount = Math.max(0, Math.min(1, intensity));
  ctx.save();
  ctx.globalAlpha = amount * 0.8;
  ctx.shadowColor = tintHex;
  ctx.shadowBlur = Math.max(0, blurPx);
  ctx.drawImage(sourceCanvas, 0, 0);
  ctx.restore();

  ctx.save();
  ctx.globalAlpha = amount * 0.28;
  ctx.filter = `blur(${Math.max(0, blurPx * 0.55)}px)`;
  ctx.drawImage(sourceCanvas, 0, 0);
  ctx.restore();
  return bloom;
}

export function applyScanlineDistort(
  imageData: ImageData,
  phase: number,
  bandCount: number,
  maxShiftPx: number,
): ImageData {
  const { data, width, height } = imageData;
  const source = new Uint8ClampedArray(data);
  const bands = Math.max(1, Math.floor(bandCount));
  const shiftMax = Math.max(0, Math.floor(maxShiftPx));

  for (let y = 0; y < height; y++) {
    const bandPhase = (y / Math.max(1, height) * bands + phase) * Math.PI * 2;
    const shift = Math.round(Math.sin(bandPhase) * shiftMax);
    for (let x = 0; x < width; x++) {
      const sourceX = (x - shift + width) % width;
      const from = (y * width + sourceX) * 4;
      const to = (y * width + x) * 4;
      data[to] = source[from];
      data[to + 1] = source[from + 1];
      data[to + 2] = source[from + 2];
      data[to + 3] = source[from + 3];
    }
  }
  return imageData;
}

export function hash2D(seed: number, x: number, y: number): number {
  let value = Math.imul(Math.floor(seed) ^ 0x9e3779b9, 0x85ebca6b);
  value ^= Math.imul(Math.floor(x) ^ 0xc2b2ae35, 0x27d4eb2f);
  value ^= Math.imul(Math.floor(y) ^ 0x165667b1, 0x9e3779b1);
  value = Math.imul(value ^ (value >>> 15), 0x2c1b3c6d);
  value = Math.imul(value ^ (value >>> 12), 0x297a2d39);
  return ((value ^ (value >>> 15)) >>> 0) / 4294967296;
}
