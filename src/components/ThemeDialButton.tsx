import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { Moon, Palette, RotateCcw, Sun, X } from "lucide-react";
import { DaylightDial, DaylightDialValue } from "./ui/daylight-dial.tsx";
import {
  BG_THEME_PALETTES,
  mixHex,
  resolveBgPalette,
} from "../lib/themePalettes.ts";

interface ThemeDialButtonProps {
  theme: DaylightDialValue;
  progress: number;
  onThemeChange: (next: DaylightDialValue) => void;
  onProgressChange: (p: number) => void;
  bgThemeId?: string;
  customBgHex?: string;
  onBgThemeChange?: (id: string) => void;
  onCustomBgHexChange?: (hex: string) => void;
  /** Render a slightly warmer light-mode pill when sitting on a sunlit header */
  lightSurface?: boolean;
}

export const ThemeDialButton: React.FC<ThemeDialButtonProps> = ({
  theme,
  progress,
  onThemeChange,
  onProgressChange,
  bgThemeId = "espresso",
  customBgHex = "#6366F1",
  onBgThemeChange,
  onCustomBgHexChange,
  lightSurface = false,
}) => {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const clamped = Math.max(0, Math.min(1, progress));
  const pct = Math.round(clamped * 100);
  const isLightModal = clamped > 0.55;
  const moodLabel =
    pct === 0
      ? "Night Studio"
      : pct === 100
      ? "Daylight"
      : pct < 35
      ? "Deep Dusk"
      : pct > 70
      ? "Warm Morning"
      : "Twilight";

  const activePalette = resolveBgPalette(bgThemeId, customBgHex);
  const modalBg = mixHex(activePalette.dark[0], activePalette.light[0], clamped);

  const applyExactProgress = (rawP: number) => {
    const nextP = Math.max(0, Math.min(1, rawP));
    onProgressChange(nextP);
    const nextMode: DaylightDialValue = nextP > 0.55 ? "light" : "dark";
    if (nextMode !== theme) {
      onThemeChange(nextMode);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
          lightSurface
            ? "bg-black/[0.06] hover:bg-black/[0.11] border-black/15 text-[#1C1917]"
            : "bg-white/[0.06] hover:bg-white/[0.12] border-white/12 text-[#F3EDE7]"
        }`}
        title="Open Daylight Dial & background theme palette"
        aria-label="Open theme Daylight Dial and color palette"
      >
        <span
          className="w-2.5 h-2.5 rounded-full shrink-0 border border-white/30"
          style={{ backgroundColor: activePalette.swatch }}
          aria-hidden="true"
        />
        {isLightModal ? (
          <Sun className="w-3.5 h-3.5 text-[#D97706]" />
        ) : (
          <Moon className="w-3.5 h-3.5 text-[#A5B4FC]" />
        )}
        <span className="hidden sm:inline tabular-nums">{pct}%</span>
      </button>

      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[9990] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-label="Daylight Dial & Theme Palette Control"
            onClick={() => setOpen(false)}
          >
            <div
              className="w-full max-w-sm max-h-[90vh] overflow-y-auto rounded-2xl border shadow-[0_30px_90px_-10px_rgba(0,0,0,0.82)] transition-colors duration-150"
              style={{
                backgroundColor: modalBg,
                borderColor: isLightModal
                  ? "rgba(28,25,23,0.16)"
                  : "rgba(255,255,255,0.12)",
                color: isLightModal ? "#1C1917" : "#F3EDE7",
              }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="px-4 py-3 flex items-center justify-between border-b border-current/10 sticky top-0 backdrop-blur-md z-10"
                style={{ backgroundColor: modalBg }}
              >
                <div>
                  <h3 className="text-sm font-bold tracking-tight">Daylight &amp; Theme Palette</h3>
                  <p className="text-[11px] opacity-70">
                    Locks at any exact % · updates &amp; saves automatically
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="p-1.5 rounded-lg hover:bg-current/10 transition-colors cursor-pointer"
                  aria-label="Close Daylight Dial"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Rotary Daylight Dial (freePosition locks at any exact %) */}
              <div className="flex items-center justify-center pt-1 px-2">
                <DaylightDial
                  value={theme}
                  freePosition={true}
                  initialProgress={clamped}
                  onChange={onThemeChange}
                  onProgress={applyExactProgress}
                  size={250}
                  nightColor="#9499f0"
                  dayColor={activePalette.swatch}
                  nightBackground={activePalette.dark[0]}
                  dayBackground={activePalette.light[0]}
                  label="Adjust theme between Night and Daylight"
                />
              </div>

              {/* Exact Percentage Slider + Quick Presets */}
              <div className="px-4 pb-3.5 space-y-2.5 border-b border-current/10">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold tabular-nums">
                    {moodLabel} · {pct}%
                  </span>
                  <div className="flex items-center gap-1">
                    {[
                      { label: "Night", p: 0 },
                      { label: "50%", p: 0.5 },
                      { label: "Daylight", p: 1 },
                    ].map((preset) => {
                      const active = Math.abs(pct - Math.round(preset.p * 100)) <= 1;
                      return (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => applyExactProgress(preset.p)}
                          className={`px-2 py-1 rounded-md text-[10.5px] font-semibold transition-colors cursor-pointer ${
                            active
                              ? preset.p >= 0.5
                                ? "bg-[#E8793A] text-[#1C1512]"
                                : "bg-[#9499f0]/30 text-[#e0e2ff]"
                              : "hover:bg-current/10 opacity-75"
                          }`}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <Moon className="w-3.5 h-3.5 opacity-65 shrink-0" />
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={1}
                    value={pct}
                    onChange={(e) => applyExactProgress(Number(e.target.value) / 100)}
                    aria-label="Fine-tune Day and Night blend percentage"
                    className="w-full h-1.5 rounded-full accent-[#E8793A] cursor-pointer"
                  />
                  <Sun className="w-3.5 h-3.5 opacity-65 shrink-0" />
                </div>
              </div>

              {/* Background Theme Color Palette */}
              {onBgThemeChange && (
                <div className="px-4 py-3.5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-xs font-semibold min-w-0">
                      <Palette className="w-3.5 h-3.5 text-[#E8793A] shrink-0" />
                      <span className="truncate">Background: {activePalette.name}</span>
                    </div>
                    {bgThemeId !== "espresso" && (
                      <button
                        type="button"
                        onClick={() => onBgThemeChange("espresso")}
                        className="inline-flex items-center gap-1 text-[10.5px] font-semibold opacity-75 hover:opacity-100 cursor-pointer shrink-0"
                        title="Reset to default Espresso Amber"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Reset</span>
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-6 gap-2">
                    {BG_THEME_PALETTES.map((palette) => {
                      const isSelected = bgThemeId === palette.id;
                      const previewBg = isLightModal ? palette.light[1] : palette.dark[1];
                      return (
                        <button
                          key={palette.id}
                          type="button"
                          onClick={() => onBgThemeChange(palette.id)}
                          title={palette.name}
                          aria-label={`Select ${palette.name} background theme`}
                          aria-pressed={isSelected}
                          className={`group relative h-9 rounded-lg border transition-all cursor-pointer overflow-hidden ${
                            isSelected
                              ? "ring-2 ring-[#E8793A] ring-offset-1 ring-offset-transparent scale-[1.04] border-white/60"
                              : isLightModal
                              ? "border-black/15 hover:scale-[1.04]"
                              : "border-white/15 hover:scale-[1.04]"
                          }`}
                          style={{
                            background: `linear-gradient(135deg, ${previewBg} 0%, ${palette.swatch} 150%)`,
                          }}
                        >
                          <span
                            className="absolute bottom-1 right-1 w-2.5 h-2.5 rounded-full border border-black/20 shadow-sm"
                            style={{ backgroundColor: palette.swatch }}
                          />
                        </button>
                      );
                    })}
                  </div>

                  {/* Custom Color Picker */}
                  {onCustomBgHexChange && (
                    <label
                      className={`flex items-center justify-between gap-3 px-3 py-2 rounded-xl border text-xs cursor-pointer transition-colors ${
                        bgThemeId === "custom"
                          ? "border-[#E8793A]/70 bg-[#E8793A]/10"
                          : isLightModal
                          ? "border-black/12 hover:bg-black/[0.04]"
                          : "border-white/12 hover:bg-white/[0.04]"
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <input
                          type="color"
                          value={customBgHex}
                          onChange={(e) => {
                            onCustomBgHexChange(e.target.value);
                            onBgThemeChange("custom");
                          }}
                          className="w-6 h-6 rounded-md border-0 bg-transparent cursor-pointer shrink-0 p-0"
                          aria-label="Pick a custom background theme color"
                        />
                        <span className="font-semibold truncate">Custom Color</span>
                      </div>
                      <span className="font-mono text-[10.5px] opacity-75 uppercase tabular-nums shrink-0">
                        {bgThemeId === "custom" ? customBgHex : "Pick"}
                      </span>
                    </label>
                  )}
                </div>
              )}
            </div>
          </div>,
          document.body
        )}
    </>
  );
};
