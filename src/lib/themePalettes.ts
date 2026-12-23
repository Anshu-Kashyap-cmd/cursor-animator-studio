export interface BgThemePalette {
  id: string;
  name: string;
  swatch: string;
  dark: [string, string, string];
  light: [string, string, string];
  deskDark: [string, string, string];
  deskLight: [string, string, string];
}

export const BG_THEME_PALETTES: BgThemePalette[] = [
  {
    id: "espresso",
    name: "Espresso Amber",
    swatch: "#E8793A",
    dark: ["#1C1512", "#20171B", "#241A22"],
    light: ["#F6EFE4", "#EFE5D6", "#E8DCCB"],
    deskDark: ["#2C211E", "#191315", "#100C0D"],
    deskLight: ["#FAF3E8", "#EFE5D5", "#E3D4BE"],
  },
  {
    id: "obsidian",
    name: "Obsidian Violet",
    swatch: "#8B5CF6",
    dark: ["#110E1A", "#181326", "#211834"],
    light: ["#F3EFFB", "#E8E1F6", "#DCD2F0"],
    deskDark: ["#231B36", "#141020", "#0C0914"],
    deskLight: ["#F7F3FD", "#EAE2F7", "#DCD1EF"],
  },
  {
    id: "ocean",
    name: "Midnight Ocean",
    swatch: "#38BDF8",
    dark: ["#0C1520", "#101E2F", "#15283E"],
    light: ["#EAF2FA", "#DCE8F4", "#CEE0F0"],
    deskDark: ["#182C42", "#0F1B29", "#09111B"],
    deskLight: ["#F0F6FC", "#E1ECF7", "#D1E2F1"],
  },
  {
    id: "forest",
    name: "Forest Slate",
    swatch: "#34D399",
    dark: ["#0E1713", "#13211B", "#182A22"],
    light: ["#ECF5F0", "#DFECE5", "#D1E2D8"],
    deskDark: ["#1B3026", "#101C16", "#09110D"],
    deskLight: ["#F1F8F4", "#E2EFE7", "#D3E4DA"],
  },
  {
    id: "crimson",
    name: "Crimson Velvet",
    swatch: "#F43F5E",
    dark: ["#1C0F14", "#26141C", "#301924"],
    light: ["#FAEDF1", "#F2DFE5", "#E8D1D9"],
    deskDark: ["#331924", "#1F1016", "#12090D"],
    deskLight: ["#FDF2F5", "#F4E2E8", "#EAD3DB"],
  },
  {
    id: "indigo",
    name: "Cyber Indigo",
    swatch: "#6366F1",
    dark: ["#0F1224", "#151A34", "#1C2344"],
    light: ["#ECEFFB", "#DFE4F6", "#D2D9F0"],
    deskDark: ["#1E2547", "#11152B", "#0A0D1B"],
    deskLight: ["#F2F4FC", "#E3E8F7", "#D4DCF1"],
  },
  {
    id: "teal",
    name: "Deep Lagoon",
    swatch: "#14B8A6",
    dark: ["#0C181B", "#102429", "#142F35"],
    light: ["#E8F5F7", "#D9ECEF", "#C9E1E5"],
    deskDark: ["#163238", "#0E1F23", "#081215"],
    deskLight: ["#EEF8F9", "#DCEEF0", "#CBE2E5"],
  },
  {
    id: "bronze",
    name: "Warm Bronze",
    swatch: "#D97706",
    dark: ["#1A1510", "#241D15", "#2F251B"],
    light: ["#F8F1E7", "#EFE5D6", "#E5D7C4"],
    deskDark: ["#30261C", "#1D1711", "#110D0A"],
    deskLight: ["#FBF5EC", "#F0E5D6", "#E5D6C1"],
  },
  {
    id: "rose",
    name: "Rosewood Dusk",
    swatch: "#EC4899",
    dark: ["#1D1219", "#281722", "#341D2C"],
    light: ["#FAF0F6", "#F2E2EC", "#E8D3E1"],
    deskDark: ["#361D2D", "#20111B", "#130A10"],
    deskLight: ["#FCF4F9", "#F3E4EE", "#E9D4E2"],
  },
  {
    id: "slate",
    name: "Graphite Steel",
    swatch: "#94A3B8",
    dark: ["#121417", "#181B20", "#1F232A"],
    light: ["#F0F2F5", "#E4E8EE", "#D8DDE6"],
    deskDark: ["#242931", "#15181D", "#0C0E12"],
    deskLight: ["#F5F7FA", "#E7EBF1", "#D9DFE8"],
  },
  {
    id: "emerald",
    name: "Aurora Mint",
    swatch: "#10B981",
    dark: ["#0A1916", "#0E2621", "#13322B"],
    light: ["#E8F7F3", "#D7EEE8", "#C6E5DD"],
    deskDark: ["#13332C", "#0B1F1B", "#071310"],
    deskLight: ["#EFF9F6", "#DCEFE9", "#C8E5DD"],
  },
  {
    id: "sunset",
    name: "Copper Sunset",
    swatch: "#FB7185",
    dark: ["#201210", "#2B1714", "#361E1D"],
    light: ["#FCF0EA", "#F4E2D9", "#EAD3C8"],
    deskDark: ["#381F1C", "#211211", "#140B0A"],
    deskLight: ["#FDF4EF", "#F5E4DC", "#ECD5CA"],
  },
];

function parseHex(hex: string): [number, number, number] {
  const clean = hex.replace("#", "").trim();
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return [28, 21, 18];
  const n = parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function toHex(r: number, g: number, b: number): string {
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0");
  return `#${c(r)}${c(g)}${c(b)}`;
}

function tintToward(hex: string, target: [number, number, number], amount: number): string {
  const [r, g, b] = parseHex(hex);
  return toHex(
    r + (target[0] - r) * amount,
    g + (target[1] - g) * amount,
    b + (target[2] - b) * amount
  );
}

export function mixHex(darkHex: string, lightHex: string, t: number): string {
  const c = Math.max(0, Math.min(1, t));
  const [dr, dg, db] = parseHex(darkHex);
  const [lr, lg, lb] = parseHex(lightHex);
  return `rgb(${Math.round(dr + (lr - dr) * c)}, ${Math.round(dg + (lg - dg) * c)}, ${Math.round(
    db + (lb - db) * c
  )})`;
}

export function resolveBgPalette(themeId: string, customHex?: string): BgThemePalette {
  if (themeId === "custom" && customHex && /^#[0-9a-fA-F]{6}$/.test(customHex)) {
    const dark0 = tintToward(customHex, [8, 8, 12], 0.78);
    const dark1 = tintToward(customHex, [10, 10, 14], 0.68);
    const dark2 = tintToward(customHex, [14, 12, 18], 0.58);
    const light0 = tintToward(customHex, [252, 249, 245], 0.88);
    const light1 = tintToward(customHex, [244, 240, 234], 0.82);
    const light2 = tintToward(customHex, [235, 229, 221], 0.76);
    return {
      id: "custom",
      name: "Custom",
      swatch: customHex,
      dark: [dark0, dark1, dark2],
      light: [light0, light1, light2],
      deskDark: [dark2, dark1, tintToward(customHex, [6, 6, 8], 0.88)],
      deskLight: [light0, light1, light2],
    };
  }
  return BG_THEME_PALETTES.find((p) => p.id === themeId) || BG_THEME_PALETTES[0];
}

export function buildShellGradient(palette: BgThemePalette, daylightProgress: number): string {
  const c0 = mixHex(palette.dark[0], palette.light[0], daylightProgress);
  const c1 = mixHex(palette.dark[1], palette.light[1], daylightProgress);
  const c2 = mixHex(palette.dark[2], palette.light[2], daylightProgress);
  return `linear-gradient(135deg, ${c0} 0%, ${c1} 52%, ${c2} 100%)`;
}

export function buildDeskGradient(palette: BgThemePalette, daylightProgress: number): string {
  const c0 = mixHex(palette.deskDark[0], palette.deskLight[0], daylightProgress);
  const c1 = mixHex(palette.deskDark[1], palette.deskLight[1], daylightProgress);
  const c2 = mixHex(palette.deskDark[2], palette.deskLight[2], daylightProgress);
  return `radial-gradient(ellipse 75% 55% at 50% 36%, ${c0} 0%, ${c1} 58%, ${c2} 100%)`;
}
