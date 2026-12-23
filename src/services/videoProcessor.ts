import { CursorFrame } from "../engine/curParser.ts";

export type BgRemovalMode = "none" | "black" | "white" | "chroma_green" | "chroma_blue" | "custom";

export interface VideoExtractionOptions {
  videoUrl: string;
  startTime?: number; // seconds
  endTime?: number; // seconds
  frameCount?: number; // total frames to extract
  resolution?: number; // width & height in px (e.g. 32, 48, 64, 96, 128)
  frameDurationMs?: number; // duration per frame in ms
  hotspotX?: number;
  hotspotY?: number;
  bgMode?: BgRemovalMode;
  keyColor?: string; // hex format e.g. #00FF00
  keyTolerance?: number; // 0 - 100 percentage
  hueRotate?: number; // 0 - 360 deg
  brightness?: number; // 50 - 200 %
  contrast?: number; // 50 - 200 %
  saturation?: number; // 0 - 200 %
  invert?: boolean;
  neonGlow?: boolean;
  neonColor?: string;
  pixelate?: boolean;
  /** Automatically detects the non-transparent subject bounding box across frames so small cursors fill the output canvas cleanly */
  autoCropSubject?: boolean;
  /** Additional manual zoom factor (1.0 = normal, up to 4.0x) */
  zoomScale?: number;
  onProgress?: (progressPercentage: number, currentFrame: number, totalFrames: number) => void;
}

export interface VideoMetadata {
  duration: number;
  width: number;
  height: number;
}

/**
 * Loads video metadata (duration, width, height) from a video URL or Object URL.
 */
export async function getVideoMetadata(videoUrl: string): Promise<VideoMetadata> {
  return new Promise((resolve, reject) => {
    const video = document.createElement("video");
    video.crossOrigin = "anonymous";
    video.preload = "metadata";

    const onLoaded = () => {
      cleanup();
      resolve({
        duration: video.duration || 0,
        width: video.videoWidth || 320,
        height: video.videoHeight || 320,
      });
    };

    const onError = () => {
      cleanup();
      reject(new Error("Failed to load video metadata from URL"));
    };

    const cleanup = () => {
      video.removeEventListener("loadedmetadata", onLoaded);
      video.removeEventListener("error", onError);
      video.src = "";
      video.load();
    };

    video.addEventListener("loadedmetadata", onLoaded);
    video.addEventListener("error", onError);
    video.src = videoUrl;
  });
}

/**
 * Converts Hex color string to RGB object
 */
function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const cleanHex = hex.replace("#", "");
  const num = parseInt(cleanHex, 16);
  if (isNaN(num)) return { r: 0, g: 255, b: 0 };
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

/**
 * Applies pixel-level transparency and color filters to an HTML5 Canvas Context
 */
export function applyCanvasPixelEffects(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  opts: {
    bgMode?: BgRemovalMode;
    keyColor?: string;
    keyTolerance?: number;
    invert?: boolean;
    neonGlow?: boolean;
    neonColor?: string;
  }
) {
  const {
    bgMode = "none",
    keyColor = "#00FF00",
    keyTolerance = 35,
    invert = false,
    neonGlow = false,
    neonColor = "#E8793A",
  } = opts;

  if (bgMode === "none" && !invert && !neonGlow) {
    return;
  }

  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;
  const targetRgb = hexToRgb(keyColor);
  const tol = (keyTolerance / 100) * 255;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];

    let makeTransparent = false;

    if (bgMode === "black") {
      const brightnessVal = (r + g + b) / 3;
      if (brightnessVal < tol) {
        makeTransparent = true;
      }
    } else if (bgMode === "white") {
      const brightnessVal = (r + g + b) / 3;
      if (brightnessVal > 255 - tol) {
        makeTransparent = true;
      }
    } else if (bgMode === "chroma_green") {
      if (g > 100 && g > r * 1.2 && g > b * 1.2 && Math.abs(g - 255) < tol + 100) {
        makeTransparent = true;
      }
    } else if (bgMode === "chroma_blue") {
      if (b > 100 && b > r * 1.2 && b > g * 1.2 && Math.abs(b - 255) < tol + 100) {
        makeTransparent = true;
      }
    } else if (bgMode === "custom") {
      const dist = Math.sqrt(
        (r - targetRgb.r) ** 2 +
          (g - targetRgb.g) ** 2 +
          (b - targetRgb.b) ** 2
      );
      if (dist < tol * 1.7) {
        makeTransparent = true;
      }
    }

    if (makeTransparent) {
      data[i + 3] = 0;
      continue;
    }

    if (invert) {
      data[i] = 255 - r;
      data[i + 1] = 255 - g;
      data[i + 2] = 255 - b;
    }
  }

  ctx.putImageData(imageData, 0, 0);

  if (neonGlow) {
    const glowRgb = hexToRgb(neonColor);
    ctx.save();
    ctx.shadowColor = `rgba(${glowRgb.r}, ${glowRgb.g}, ${glowRgb.b}, 0.9)`;
    ctx.shadowBlur = Math.max(4, Math.round(width / 6));
    ctx.drawImage(ctx.canvas, 0, 0);
    ctx.restore();
  }
}

interface Bounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

function findOpaqueBounds(img: ImageData): Bounds | null {
  const { width, height, data } = img;
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const alpha = data[(y * width + x) * 4 + 3];
      if (alpha > 24) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX < minX || maxY < minY) return null;
  return { minX, minY, maxX, maxY };
}

/**
 * Extracts frames from a video URL using HTML5 Video element and Canvas API.
 * Uses a high-res working canvas + union bounding-box auto-crop so small cursors inside
 * wide videos fill the target cursor canvas cleanly at crisp resolution.
 */
export async function extractFramesFromVideoUrl(options: VideoExtractionOptions): Promise<CursorFrame[]> {
  const {
    videoUrl,
    startTime = 0,
    endTime,
    frameCount = 16,
    resolution = 64,
    frameDurationMs = 80,
    hotspotX = 0,
    hotspotY = 0,
    bgMode = "none",
    keyColor = "#00FF00",
    keyTolerance = 35,
    hueRotate = 0,
    brightness = 100,
    contrast = 100,
    saturation = 100,
    invert = false,
    neonGlow = false,
    neonColor = "#E8793A",
    pixelate = false,
    autoCropSubject = true,
    zoomScale = 1,
    onProgress,
  } = options;

  return new Promise((resolve, reject) => {
    const video = document.createElement("video");
    video.crossOrigin = "anonymous";
    video.muted = true;
    video.playsInline = true;

    const cleanupVideo = () => {
      video.src = "";
      video.load();
    };

    video.addEventListener("loadedmetadata", async () => {
      const workCanvases: HTMLCanvasElement[] = [];
      try {
        const vDuration = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 1;
        const actualEndTime = endTime !== undefined ? Math.min(endTime, vDuration) : Math.min(3, vDuration);
        const actualStartTime = Math.max(0, Math.min(startTime, Math.max(0, actualEndTime - 0.05)));
        const totalDuration = Math.max(0.05, actualEndTime - actualStartTime);
        const safeCount = Math.max(1, Math.min(64, frameCount));
        const timeStep = safeCount === 1 ? 0 : totalDuration / safeCount;
        const safeZoom = Math.max(1, Math.min(4, zoomScale));

        const vWidth = video.videoWidth || resolution;
        const vHeight = video.videoHeight || resolution;
        const minDim = Math.min(vWidth, vHeight);

        // High-res square crop working size so auto-crop zooming stays razor sharp
        const maxWorkSize = safeCount > 32 ? 256 : 384;
        const workSize = Math.max(resolution, Math.min(minDim, maxWorkSize));

        // Base square crop centered on video frame (zoomed by manual zoomScale first)
        const cropDim = minDim / safeZoom;
        const sx = (vWidth - cropDim) / 2;
        const sy = (vHeight - cropDim) / 2;

        // Track union bounding box across all sampled frames for jitter-free auto-fit
        let unionBounds: Bounds | null = null;
        const shouldAutoCrop = autoCropSubject && bgMode !== "none";

        for (let i = 0; i < safeCount; i++) {
          const targetTime = Math.min(
            Math.max(0, actualStartTime + i * timeStep),
            Math.max(0, vDuration - 0.01)
          );

          // Seek safely with already-at-position guard + timeout fallback
          await new Promise<void>((seekResolve) => {
            if (video.readyState >= 2 && Math.abs(video.currentTime - targetTime) < 0.002) {
              seekResolve();
              return;
            }
            let settled = false;
            const finish = () => {
              if (settled) return;
              settled = true;
              clearTimeout(timer);
              video.removeEventListener("seeked", finish);
              seekResolve();
            };
            const timer = setTimeout(finish, 1500);
            video.addEventListener("seeked", finish);
            try {
              video.currentTime = targetTime;
            } catch {
              finish();
            }
          });

          const wCanvas = document.createElement("canvas");
          wCanvas.width = workSize;
          wCanvas.height = workSize;
          const wCtx = wCanvas.getContext("2d", { willReadFrequently: true });
          if (!wCtx) {
            continue;
          }

          wCtx.clearRect(0, 0, workSize, workSize);
          wCtx.filter = `hue-rotate(${hueRotate}deg) brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%)`;
          wCtx.drawImage(video, sx, sy, cropDim, cropDim, 0, 0, workSize, workSize);
          wCtx.filter = "none";

          // Remove background & invert at high-res BEFORE cropping/scaling so edges stay crisp
          applyCanvasPixelEffects(wCtx, workSize, workSize, {
            bgMode,
            keyColor,
            keyTolerance,
            invert,
            neonGlow: false, // applied after final scaling so halo is crisp and doesn't bloat crop bounds
            neonColor,
          });

          if (shouldAutoCrop) {
            const imgData = wCtx.getImageData(0, 0, workSize, workSize);
            const b = findOpaqueBounds(imgData);
            if (b) {
              if (!unionBounds) {
                unionBounds = { ...b };
              } else {
                unionBounds.minX = Math.min(unionBounds.minX, b.minX);
                unionBounds.minY = Math.min(unionBounds.minY, b.minY);
                unionBounds.maxX = Math.max(unionBounds.maxX, b.maxX);
                unionBounds.maxY = Math.max(unionBounds.maxY, b.maxY);
              }
            }
          }

          workCanvases.push(wCanvas);

          if (onProgress) {
            // Pass 1 accounts for 75% of progress
            const progress = Math.round(((i + 1) / safeCount) * 75);
            onProgress(progress, i + 1, safeCount);
          }
        }

        // Compute stable square crop box from union bounding box with subtle 6% breathing room
        let fitX = 0;
        let fitY = 0;
        let fitSize = workSize;

        if (shouldAutoCrop && unionBounds) {
          const bw = unionBounds.maxX - unionBounds.minX + 1;
          const bh = unionBounds.maxY - unionBounds.minY + 1;
          const maxSide = Math.max(bw, bh);

          // Only auto-crop if the subject occupies less than 88% of the frame (avoids pointless resampling)
          if (maxSide >= 6 && maxSide < workSize * 0.88) {
            const padded = Math.min(workSize, Math.ceil(maxSide * 1.12));
            const cx = (unionBounds.minX + unionBounds.maxX) / 2;
            const cy = (unionBounds.minY + unionBounds.maxY) / 2;
            fitSize = padded;
            fitX = Math.max(0, Math.min(workSize - fitSize, cx - fitSize / 2));
            fitY = Math.max(0, Math.min(workSize - fitSize, cy - fitSize / 2));
          }
        }

        // Pass 2: Render every high-res frame cleanly into target cursor resolution
        const outCanvas = document.createElement("canvas");
        outCanvas.width = resolution;
        outCanvas.height = resolution;
        const outCtx = outCanvas.getContext("2d", { willReadFrequently: true });

        if (!outCtx) {
          cleanupVideo();
          reject(new Error("Failed to get 2D output canvas context"));
          return;
        }

        const extractedFrames: CursorFrame[] = [];

        for (let i = 0; i < workCanvases.length; i++) {
          const srcCanvas = workCanvases[i];
          outCtx.clearRect(0, 0, resolution, resolution);

          if (pixelate) {
            const pixSize = Math.max(16, Math.round(resolution / 2));
            const tempCanvas = document.createElement("canvas");
            tempCanvas.width = pixSize;
            tempCanvas.height = pixSize;
            const tempCtx = tempCanvas.getContext("2d");
            if (tempCtx) {
              tempCtx.drawImage(srcCanvas, fitX, fitY, fitSize, fitSize, 0, 0, pixSize, pixSize);
              outCtx.imageSmoothingEnabled = false;
              outCtx.drawImage(tempCanvas, 0, 0, pixSize, pixSize, 0, 0, resolution, resolution);
            }
          } else {
            outCtx.imageSmoothingEnabled = true;
            outCtx.imageSmoothingQuality = "high";
            outCtx.drawImage(srcCanvas, fitX, fitY, fitSize, fitSize, 0, 0, resolution, resolution);
          }

          if (neonGlow) {
            const glowRgb = hexToRgb(neonColor);
            const snapCanvas = document.createElement("canvas");
            snapCanvas.width = resolution;
            snapCanvas.height = resolution;
            const snapCtx = snapCanvas.getContext("2d");
            if (snapCtx) {
              snapCtx.drawImage(outCanvas, 0, 0);
              outCtx.clearRect(0, 0, resolution, resolution);
              outCtx.save();
              outCtx.shadowColor = `rgba(${glowRgb.r}, ${glowRgb.g}, ${glowRgb.b}, 0.9)`;
              outCtx.shadowBlur = Math.max(4, Math.round(resolution / 6));
              outCtx.drawImage(snapCanvas, 0, 0);
              outCtx.restore();
            }
          }

          const imgData = outCtx.getImageData(0, 0, resolution, resolution);
          const dataUrl = outCanvas.toDataURL("image/png");

          extractedFrames.push({
            width: resolution,
            height: resolution,
            hotspotX: Math.max(0, Math.min(hotspotX, resolution - 1)),
            hotspotY: Math.max(0, Math.min(hotspotY, resolution - 1)),
            imageData: imgData,
            dataUrl,
            durationMs: frameDurationMs,
          });

          // Release intermediate working buffer eagerly
          srcCanvas.width = 0;
          srcCanvas.height = 0;

          if (onProgress) {
            const progress = 75 + Math.round(((i + 1) / workCanvases.length) * 25);
            onProgress(progress, i + 1, workCanvases.length);
          }
        }

        cleanupVideo();
        resolve(extractedFrames);
      } catch (err) {
        workCanvases.forEach((c) => {
          c.width = 0;
          c.height = 0;
        });
        cleanupVideo();
        reject(err);
      }
    });

    video.addEventListener("error", () => {
      cleanupVideo();
      reject(new Error("Error decoding video file. Try MP4 (H.264) or WebM format."));
    });

    video.src = videoUrl;
  });
}
