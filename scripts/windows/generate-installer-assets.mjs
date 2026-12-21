import fs from "fs";
import path from "path";

const rootDir = process.cwd();
const buildDir = path.join(rootDir, "build");
const publicDir = path.join(rootDir, "public");

fs.mkdirSync(buildDir, { recursive: true });

/**
 * Write a standard uncompressed 24-bit BMP file (bottom-up rows, BGR pixels).
 */
function writeBmp24(filePath, width, height, getPixel) {
  const rowSize = Math.ceil((width * 3) / 4) * 4;
  const pixelDataSize = rowSize * height;
  const fileSize = 54 + pixelDataSize;
  const buf = Buffer.alloc(fileSize);

  // BITMAPFILEHEADER (14 bytes)
  buf.write("BM", 0, "ascii");
  buf.writeUInt32LE(fileSize, 2);
  buf.writeUInt32LE(0, 6);
  buf.writeUInt32LE(54, 10);

  // BITMAPINFOHEADER (40 bytes)
  buf.writeUInt32LE(40, 14);
  buf.writeInt32LE(width, 18);
  buf.writeInt32LE(height, 22);
  buf.writeUInt16LE(1, 26); // planes
  buf.writeUInt16LE(24, 28); // bpp
  buf.writeUInt32LE(0, 30); // BI_RGB
  buf.writeUInt32LE(pixelDataSize, 34);
  buf.writeInt32LE(2835, 38); // 72 DPI
  buf.writeInt32LE(2835, 42);
  buf.writeUInt32LE(0, 46);
  buf.writeUInt32LE(0, 50);

  for (let y = 0; y < height; y++) {
    const bmpRow = height - 1 - y;
    const rowOffset = 54 + bmpRow * rowSize;
    for (let x = 0; x < width; x++) {
      const [r, g, b] = getPixel(x, y, width, height);
      const px = rowOffset + x * 3;
      buf[px] = Math.max(0, Math.min(255, Math.round(b)));
      buf[px + 1] = Math.max(0, Math.min(255, Math.round(g)));
      buf[px + 2] = Math.max(0, Math.min(255, Math.round(r)));
    }
  }

  fs.writeFileSync(filePath, buf);
}

function mix(a, b, t) {
  return a + (b - a) * t;
}

function mixColor(c1, c2, t) {
  const k = Math.max(0, Math.min(1, t));
  return [mix(c1[0], c2[0], k), mix(c1[1], c2[1], k), mix(c1[2], c2[2], k)];
}

/**
 * Simple signed distance check for a crisp gaming-style cursor arrow icon.
 */
function pointInCursorArrow(nx, ny) {
  // Normalized coords inside icon box [0..1]
  // Classic sharp pointer arrow silhouette
  const pts = [
    [0.24, 0.14],
    [0.24, 0.80],
    [0.41, 0.65],
    [0.54, 0.90],
    [0.65, 0.85],
    [0.52, 0.60],
    [0.74, 0.58],
  ];
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const xi = pts[i][0];
    const yi = pts[i][1];
    const xj = pts[j][0];
    const yj = pts[j][1];
    const intersect =
      yi > ny !== yj > ny && nx < ((xj - xi) * (ny - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function drawSidebar() {
  const bgTop = [18, 12, 11];
  const bgMid = [34, 21, 28];
  const bgBot = [16, 12, 18];
  const amber = [232, 121, 58];
  const peach = [255, 168, 115];
  const violet = [138, 79, 255];

  writeBmp24(path.join(buildDir, "installerSidebar.bmp"), 164, 314, (x, y, w, h) => {
    const ty = y / h;
    let color =
      ty < 0.55
        ? mixColor(bgTop, bgMid, ty / 0.55)
        : mixColor(bgMid, bgBot, (ty - 0.55) / 0.45);

    // Subtle gaming grid dots
    if (x % 16 === 8 && y % 16 === 8) {
      color = mixColor(color, amber, 0.16);
    }

    // Left neon accent rail
    if (x < 4) {
      color = mixColor(amber, violet, ty);
    } else if (x < 8) {
      color = mixColor(color, amber, (1 - (x - 4) / 4) * 0.25);
    }

    // Diagonal cyber stripe near bottom
    const diag = Math.abs(x + y * 0.55 - 230);
    if (diag < 10) {
      color = mixColor(color, violet, 0.14 * (1 - diag / 10));
    }

    // Ambient radial glow behind the centered cursor emblem
    const cx = w * 0.5;
    const cy = h * 0.37;
    const dist = Math.hypot(x - cx, y - cy);
    if (dist < 72) {
      const glow = Math.pow(1 - dist / 72, 2);
      color = mixColor(color, amber, glow * 0.45);
    }

    // Emblem rounded frame
    const boxSize = 72;
    const bx = x - (cx - boxSize / 2);
    const by = y - (cy - boxSize / 2);
    if (bx >= 0 && bx <= boxSize && by >= 0 && by <= boxSize) {
      const border = bx < 2 || bx > boxSize - 2 || by < 2 || by > boxSize - 2;
      if (border) {
        color = mixColor(amber, peach, by / boxSize);
      } else {
        color = mixColor([24, 16, 14], [46, 26, 42], by / boxSize);
      }
      const nx = bx / boxSize;
      const ny = by / boxSize;
      if (pointInCursorArrow(nx, ny)) {
        color = mixColor(peach, amber, ny);
      }
    }

    // Decorative bottom console bars
    const barY = h - 38;
    if (y >= barY && y <= barY + 4 && x >= 22 && x <= 142) {
      const progress = (x - 22) / 120;
      color = mixColor(amber, violet, progress);
    }
    if (y >= barY + 12 && y <= barY + 14 && x >= 22 && x <= 96) {
      color = mixColor(color, peach, 0.55);
    }
    if (y >= barY + 20 && y <= barY + 22 && x >= 22 && x <= 122) {
      color = mixColor(color, violet, 0.45);
    }

    return color;
  });
}

function drawHeader() {
  const bgLeft = [22, 14, 13];
  const bgRight = [42, 24, 38];
  const amber = [232, 121, 58];
  const peach = [255, 168, 115];

  writeBmp24(path.join(buildDir, "installerHeader.bmp"), 150, 57, (x, y, w, h) => {
    const tx = x / w;
    let color = mixColor(bgLeft, bgRight, tx);

    // Top thin amber highlight
    if (y < 2) {
      color = mixColor(amber, peach, tx);
    }
    // Bottom separator line
    if (y >= h - 2) {
      color = mixColor(amber, [138, 79, 255], tx);
    }

    // Subtle right-side badge glow
    const bx = x - 118;
    const by = y - 28;
    const dist = Math.hypot(bx, by);
    if (dist < 28) {
      color = mixColor(color, amber, Math.pow(1 - dist / 28, 2) * 0.4);
    }

    // Mini cursor icon inside header right slot
    const ix = (x - 102) / 34;
    const iy = (y - 11) / 34;
    if (ix >= 0 && ix <= 1 && iy >= 0 && iy <= 1 && pointInCursorArrow(ix, iy)) {
      color = mixColor(peach, amber, iy);
    }

    return color;
  });
}

/**
 * Wrap a PNG file (such as public/icon-512.png) inside a valid Windows .ICO container.
 * Windows Vista/7/8/10/11 and NSIS natively support PNG-compressed ICO frames.
 */
function buildIcoFromPng(pngPath, icoPath) {
  const pngBytes = fs.readFileSync(pngPath);
  const header = Buffer.alloc(6 + 16);

  // ICONDIR
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type = 1 (ICO)
  header.writeUInt16LE(1, 4); // count = 1 image

  // ICONDIRENTRY (0 = 256px max marker for PNG-based ICO)
  header.writeUInt8(0, 6); // width (256+)
  header.writeUInt8(0, 7); // height (256+)
  header.writeUInt8(0, 8); // color count
  header.writeUInt8(0, 9); // reserved
  header.writeUInt16LE(1, 10); // planes
  header.writeUInt16LE(32, 12); // bpp
  header.writeUInt32LE(pngBytes.length, 14); // bytes in resource
  header.writeUInt32LE(22, 18); // offset to image data

  fs.writeFileSync(icoPath, Buffer.concat([header, pngBytes]));
}

drawSidebar();
drawHeader();

const preferredPng = fs.existsSync(path.join(publicDir, "icon-512.png"))
  ? path.join(publicDir, "icon-512.png")
  : path.join(publicDir, "logo.png");

if (fs.existsSync(preferredPng)) {
  buildIcoFromPng(preferredPng, path.join(buildDir, "icon.ico"));
}

console.log("Generated Windows installer branding assets in ./build/");
