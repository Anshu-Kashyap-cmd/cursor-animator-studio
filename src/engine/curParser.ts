export interface CursorFrame {
  width: number;
  height: number;
  hotspotX: number;
  hotspotY: number;
  imageData: ImageData;
  dataUrl: string; // PNG representation
  durationMs: number;
}

/**
 * Loads an image URL into a Promise of HTMLImageElement
 */
function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = (e) => reject(new Error("Failed to load image: " + e));
    img.src = url;
  });
}

function getMaskShiftAndScale(mask: number): { shift: number; scale: number } {
  if (mask === 0) return { shift: 0, scale: 0 };
  let m = mask >>> 0;
  let shift = 0;
  while ((m & 1) === 0 && shift < 32) {
    m >>>= 1;
    shift++;
  }
  const maxVal = m;
  return { shift, scale: maxVal > 0 ? 255 / maxVal : 0 };
}

/**
 * Direct binary Windows DIB (BMP inside .CUR / .ICO) decoder.
 * Avoids browser BMP decoder bugs where:
 *  - doubled biHeight causes the 1-bit AND mask (top half) to be cropped instead of the color XOR bitmap (bottom half),
 *  - 32-bit BGRA alpha channels are dropped or inverted,
 *  - 1/4/8/24-bit AND transparency masks are ignored.
 */
function decodeDibToImageData(raw: Uint8Array, entryW: number, entryH: number): { imageData: ImageData; width: number; height: number } | null {
  if (raw.length < 40) return null;

  const dv = new DataView(raw.buffer, raw.byteOffset, raw.byteLength);
  const biSize = dv.getUint32(0, true);
  if (biSize < 40 || biSize > raw.length) return null;

  const biWidth = dv.getInt32(4, true);
  const biHeight = dv.getInt32(8, true);
  const biBitCount = dv.getUint16(14, true);
  const biCompression = dv.getUint32(16, true);
  const biClrUsed = dv.getUint32(32, true);

  // Only handle uncompressed BI_RGB (0) and BI_BITFIELDS (3) directly
  if (biCompression !== 0 && biCompression !== 3) return null;
  if (![1, 4, 8, 16, 24, 32].includes(biBitCount)) return null;

  const isTopDown = biHeight < 0;
  const rawDibH = Math.abs(biHeight);
  const dibW = Math.abs(biWidth) || entryW;

  // In .CUR/.ICO, biHeight is normally doubled (XOR color bitmap + AND mask)
  let dibH = entryH;
  if (rawDibH === entryH * 2 || rawDibH === dibW * 2) {
    dibH = rawDibH / 2;
  } else if (rawDibH > 0) {
    dibH = rawDibH;
  }

  if (dibW <= 0 || dibH <= 0 || dibW > 1024 || dibH > 1024) return null;

  // Determine bitfield masks for BI_BITFIELDS if present
  let rMask = 0x00ff0000;
  let gMask = 0x0000ff00;
  let bMask = 0x000000ff;
  let aMask = 0xff000000;
  let bitfieldBytes = 0;

  if (biCompression === 3) {
    const maskBase = biSize === 40 ? 40 : 40;
    if (maskBase + 12 <= raw.length) {
      rMask = dv.getUint32(maskBase, true);
      gMask = dv.getUint32(maskBase + 4, true);
      bMask = dv.getUint32(maskBase + 8, true);
      aMask = maskBase + 16 <= raw.length && biSize >= 56 ? dv.getUint32(maskBase + 12, true) : 0;
    }
    if (biSize === 40) bitfieldBytes = 12;
  }

  const paletteOffset = biSize + bitfieldBytes;
  const paletteCount =
    biBitCount <= 8
      ? biClrUsed > 0
        ? Math.min(biClrUsed, 1 << biBitCount)
        : 1 << biBitCount
      : biClrUsed;
  const paletteSize = paletteCount * 4;
  const pixelOffset = paletteOffset + paletteSize;

  const xorStride = Math.floor((biBitCount * dibW + 31) / 32) * 4;
  const xorSize = xorStride * dibH;
  if (pixelOffset + xorSize > raw.length) {
    // Allow slightly truncated files only if we have enough bytes; otherwise fall back
    return null;
  }

  const andStride = Math.floor((dibW + 31) / 32) * 4;
  const andOffset = pixelOffset + xorSize;
  const hasAndMask = andOffset + andStride * dibH <= raw.length;

  const rgba = new Uint8ClampedArray(dibW * dibH * 4);
  let hasNonZeroAlpha = false;

  const rField = getMaskShiftAndScale(rMask);
  const gField = getMaskShiftAndScale(gMask);
  const bField = getMaskShiftAndScale(bMask);
  const aField = getMaskShiftAndScale(aMask);

  for (let y = 0; y < dibH; y++) {
    const srcRow = isTopDown ? y : dibH - 1 - y;
    const rowStart = pixelOffset + srcRow * xorStride;
    const andRowStart = andOffset + srcRow * andStride;

    for (let x = 0; x < dibW; x++) {
      const dst = (y * dibW + x) * 4;
      let r = 0;
      let g = 0;
      let b = 0;
      let a = 255;

      if (biBitCount === 32) {
        const px = rowStart + x * 4;
        if (biCompression === 3) {
          const val = dv.getUint32(px, true);
          r = Math.round(((val & rMask) >>> rField.shift) * rField.scale);
          g = Math.round(((val & gMask) >>> gField.shift) * gField.scale);
          b = Math.round(((val & bMask) >>> bField.shift) * bField.scale);
          a = aMask !== 0 ? Math.round(((val & aMask) >>> aField.shift) * aField.scale) : raw[px + 3];
        } else {
          b = raw[px];
          g = raw[px + 1];
          r = raw[px + 2];
          a = raw[px + 3];
        }
        if (a !== 0) hasNonZeroAlpha = true;
      } else if (biBitCount === 24) {
        const px = rowStart + x * 3;
        b = raw[px];
        g = raw[px + 1];
        r = raw[px + 2];
        a = 255;
      } else if (biBitCount === 16) {
        const px = rowStart + x * 2;
        const val = dv.getUint16(px, true);
        if (biCompression === 3) {
          r = Math.round(((val & rMask) >>> rField.shift) * rField.scale);
          g = Math.round(((val & gMask) >>> gField.shift) * gField.scale);
          b = Math.round(((val & bMask) >>> bField.shift) * bField.scale);
          a = aMask !== 0 ? Math.round(((val & aMask) >>> aField.shift) * aField.scale) : 255;
          if (aMask !== 0 && a !== 0) hasNonZeroAlpha = true;
        } else {
          // Standard BI_RGB 16bpp is 5-5-5
          r = Math.round(((val >> 10) & 0x1f) * (255 / 31));
          g = Math.round(((val >> 5) & 0x1f) * (255 / 31));
          b = Math.round((val & 0x1f) * (255 / 31));
          a = 255;
        }
      } else {
        // Indexed formats: 8, 4, or 1 bpp
        let idx = 0;
        if (biBitCount === 8) {
          idx = raw[rowStart + x];
        } else if (biBitCount === 4) {
          const byteVal = raw[rowStart + (x >> 1)];
          idx = (x & 1) === 0 ? (byteVal >> 4) & 0x0f : byteVal & 0x0f;
        } else if (biBitCount === 1) {
          const byteVal = raw[rowStart + (x >> 3)];
          idx = (byteVal >> (7 - (x & 7))) & 1;
        }

        const pOff = paletteOffset + Math.min(idx, Math.max(0, paletteCount - 1)) * 4;
        if (pOff + 3 < raw.length) {
          b = raw[pOff];
          g = raw[pOff + 1];
          r = raw[pOff + 2];
        }
        a = 255;
      }

      // Apply 1-bit AND mask for non-32bpp entries (and remember for 32bpp if alpha plane is empty)
      if (biBitCount !== 32 && hasAndMask) {
        const maskByte = raw[andRowStart + (x >> 3)];
        const maskBit = (maskByte >> (7 - (x & 7))) & 1;
        if (maskBit === 1) a = 0;
      }

      rgba[dst] = r;
      rgba[dst + 1] = g;
      rgba[dst + 2] = b;
      rgba[dst + 3] = a;
    }
  }

  // Legacy 32-bit cursors store all-zero alpha bytes and rely on the 1-bit AND mask
  if (biBitCount === 32 && !hasNonZeroAlpha) {
    for (let y = 0; y < dibH; y++) {
      const srcRow = isTopDown ? y : dibH - 1 - y;
      const andRowStart = andOffset + srcRow * andStride;
      for (let x = 0; x < dibW; x++) {
        const dst = (y * dibW + x) * 4;
        if (hasAndMask) {
          const maskByte = raw[andRowStart + (x >> 3)];
          const maskBit = (maskByte >> (7 - (x & 7))) & 1;
          rgba[dst + 3] = maskBit === 1 ? 0 : 255;
        } else {
          rgba[dst + 3] = 255;
        }
      }
    }
  }

  return {
    imageData: new ImageData(rgba, dibW, dibH),
    width: dibW,
    height: dibH,
  };
}

/**
 * Parses an ArrayBuffer containing a .cur or .ico file.
 * Returns an array of parsed CursorFrame objects.
 */
export async function parseCurFile(buffer: ArrayBuffer, defaultDurationMs = 300): Promise<CursorFrame[]> {
  const view = new DataView(buffer);
  const bytes = new Uint8Array(buffer);

  if (buffer.byteLength < 6) {
    throw new Error("File too small to contain a valid cursor header.");
  }

  // 1. Read ICONDIR Header
  const reserved = view.getUint16(0, true);
  const type = view.getUint16(2, true);
  const count = view.getUint16(4, true);

  if (reserved !== 0) {
    throw new Error("This doesn't look like a valid cursor/icon file (reserved field must be 0).");
  }
  if (type !== 1 && type !== 2) {
    throw new Error("Unsupported file type. Must be CUR (2) or ICO (1).");
  }

  const frames: CursorFrame[] = [];

  // 2. Read ICONDIRENTRY records
  let offset = 6;
  for (let i = 0; i < count; i++) {
    if (offset + 16 > buffer.byteLength) {
      break;
    }

    const rawWidth = view.getUint8(offset);
    const rawHeight = view.getUint8(offset + 1);
    const hotspotXRaw = view.getUint16(offset + 4, true); // Overlaps with color planes in ICO
    const hotspotYRaw = view.getUint16(offset + 6, true); // Overlaps with bits per pixel in ICO
    const bytesInRes = view.getUint32(offset + 8, true);
    const imageOffset = view.getUint32(offset + 12, true);

    const entryWidth = rawWidth === 0 ? 256 : rawWidth;
    const entryHeight = rawHeight === 0 ? 256 : rawHeight;

    offset += 16;

    if (bytesInRes === 0 || imageOffset + bytesInRes > buffer.byteLength) {
      continue; // Corrupt entry
    }

    const rawImageBytes = bytes.subarray(imageOffset, imageOffset + bytesInRes);

    // Detect if PNG-compressed entry (common in 256x256 Windows Vista+ .CUR/.ICO)
    const isPng =
      rawImageBytes.length >= 8 &&
      rawImageBytes[0] === 0x89 &&
      rawImageBytes[1] === 0x50 &&
      rawImageBytes[2] === 0x4e &&
      rawImageBytes[3] === 0x47 &&
      rawImageBytes[4] === 0x0d &&
      rawImageBytes[5] === 0x0a &&
      rawImageBytes[6] === 0x1a &&
      rawImageBytes[7] === 0x0a;

    try {
      if (!isPng) {
        // Primary path: direct binary DIB decoder (accurate XOR + AND mask handling)
        const decoded = decodeDibToImageData(rawImageBytes, entryWidth, entryHeight);
        if (decoded) {
          const canvas = document.createElement("canvas");
          canvas.width = decoded.width;
          canvas.height = decoded.height;
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            throw new Error("Could not create off-screen canvas context.");
          }
          ctx.putImageData(decoded.imageData, 0, 0);
          const dataUrl = canvas.toDataURL("image/png");

          const hsX = type === 2 ? Math.max(0, Math.min(hotspotXRaw, decoded.width - 1)) : Math.floor(decoded.width / 2);
          const hsY = type === 2 ? Math.max(0, Math.min(hotspotYRaw, decoded.height - 1)) : Math.floor(decoded.height / 2);

          frames.push({
            width: decoded.width,
            height: decoded.height,
            hotspotX: hsX,
            hotspotY: hsY,
            imageData: decoded.imageData,
            dataUrl,
            durationMs: defaultDurationMs,
          });
          continue;
        }
      }

      // PNG path or fallback BMP path
      let blob: Blob;
      if (isPng) {
        blob = new Blob([rawImageBytes], { type: "image/png" });
      } else {
        const bmpHeader = new Uint8Array(14);
        bmpHeader[0] = 0x42; // 'B'
        bmpHeader[1] = 0x4d; // 'M'
        const totalSize = 14 + rawImageBytes.length;
        bmpHeader[2] = totalSize & 0xff;
        bmpHeader[3] = (totalSize >> 8) & 0xff;
        bmpHeader[4] = (totalSize >> 16) & 0xff;
        bmpHeader[5] = (totalSize >> 24) & 0xff;

        const dvFallback = new DataView(rawImageBytes.buffer, rawImageBytes.byteOffset, rawImageBytes.byteLength);
        const biSize = rawImageBytes.length >= 4 ? dvFallback.getUint32(0, true) : 40;
        const biBitCount = rawImageBytes.length >= 16 ? dvFallback.getUint16(14, true) : 32;
        const biClrUsed = rawImageBytes.length >= 36 ? dvFallback.getUint32(32, true) : 0;
        const paletteCount = biBitCount <= 8 ? (biClrUsed > 0 ? biClrUsed : 1 << biBitCount) : biClrUsed;
        const pixelOffset = 14 + biSize + paletteCount * 4;

        bmpHeader[10] = pixelOffset & 0xff;
        bmpHeader[11] = (pixelOffset >> 8) & 0xff;
        bmpHeader[12] = (pixelOffset >> 16) & 0xff;
        bmpHeader[13] = (pixelOffset >> 24) & 0xff;

        const fullBmpBytes = new Uint8Array(totalSize);
        fullBmpBytes.set(bmpHeader, 0);
        fullBmpBytes.set(rawImageBytes, 14);
        blob = new Blob([fullBmpBytes], { type: "image/bmp" });
      }

      const blobUrl = URL.createObjectURL(blob);
      try {
        const img = await loadImage(blobUrl);
        const finalW = isPng ? img.naturalWidth || entryWidth : entryWidth;
        const finalH = isPng ? img.naturalHeight || entryHeight : entryHeight;

        const canvas = document.createElement("canvas");
        canvas.width = finalW;
        canvas.height = finalH;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          throw new Error("Could not create off-screen canvas context.");
        }

        // FIXED: For doubled biHeight bottom-up BMPs, the actual color XOR image is in the
        // BOTTOM half (sy = finalH). The top half (sy = 0) is the 1-bit AND transparency mask!
        if (!isPng && img.naturalHeight === finalH * 2) {
          ctx.drawImage(img, 0, finalH, finalW, finalH, 0, 0, finalW, finalH);
        } else {
          ctx.drawImage(img, 0, 0, finalW, finalH);
        }

        const imageData = ctx.getImageData(0, 0, finalW, finalH);
        const dataUrl = canvas.toDataURL("image/png");
        const hsX = type === 2 ? Math.max(0, Math.min(hotspotXRaw, finalW - 1)) : Math.floor(finalW / 2);
        const hsY = type === 2 ? Math.max(0, Math.min(hotspotYRaw, finalH - 1)) : Math.floor(finalH / 2);

        frames.push({
          width: finalW,
          height: finalH,
          hotspotX: hsX,
          hotspotY: hsY,
          imageData,
          dataUrl,
          durationMs: defaultDurationMs,
        });
      } finally {
        URL.revokeObjectURL(blobUrl);
      }
    } catch (err) {
      console.error("Error decoding frame:", err);
    }
  }

  if (frames.length === 0) {
    throw new Error("No valid image frames could be parsed from this file.");
  }

  return frames;
}
