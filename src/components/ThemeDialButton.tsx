import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { Moon, Sun, X } from "lucide-react";
import { DaylightDial, DaylightDialValue } from "./ui/daylight-dial.tsx";

interface ThemeDialButtonProps {
  theme: DaylightDialValue;
  progress: number;
  onThemeChange: (next: DaylightDialValue) => void;
  onProgressChange: (p: number) => void;
  /** Render a slightly warmer light-mode pill when sitting on a sunlit header */
  lightSurface?: boolean;
}

export const ThemeDialButton: React.FC<ThemeDialButtonProps> = ({
  theme,
  progress,
  onThemeChange,
  onProgressChange,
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

  const pct = Math.round(progress * 100);
  const moodLabel = pct < 25 ? "Night Studio" : pct > 75 ? "Daylight" : "Twilight";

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
        title="Open adjustable Daylight Dial theme knob"
        aria-label="Open theme Daylight Dial"
      >
        {theme === "light" ? (
          <Sun className="w-3.5 h-3.5 text-[#D97706]" />
        ) : (
          <Moon className="w-3.5 h-3.5 text-[#A5B4FC]" />
        )}
        <span className="hidden sm:inline">{theme === "light" ? "Day" : "Night"}</span>
      </button>

      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[9990] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-label="Daylight Dial Theme Control"
            onClick={() => setOpen(false)}
          >
            <div
              className="w-full max-w-sm rounded-2xl overflow-hidden border shadow-[0_30px_90px_-10px_rgba(0,0,0,0.8)] transition-colors duration-200"
              style={{
                backgroundColor: theme === "light" ? "#DDD7CC" : "#15141C",
                borderColor:
                  theme === "light" ? "rgba(28,25,23,0.16)" : "rgba(255,255,255,0.12)",
                color: theme === "light" ? "#1C1917" : "#F3EDE7",
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-4 py-3 flex items-center justify-between border-b border-current/10">
                <div>
                  <h3 className="text-sm font-bold tracking-tight">Daylight Dial</h3>
                  <p className="text-[11px] opacity-70">
                    Drag, click, scroll, or use arrow keys to turn
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="p-1.5 rounded-lg hover:bg-black/10 transition-colors cursor-pointer"
                  aria-label="Close Daylight Dial"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center justify-center p-2">
                <DaylightDial
                  value={theme}
                  onChange={onThemeChange}
                  onProgress={onProgressChange}
                  size={290}
                  nightColor="#9499f0"
                  dayColor="#e89a3c"
                  nightBackground="#15141C"
                  dayBackground="#DDD7CC"
                  label="Adjust theme between Night and Daylight"
                />
              </div>

              <div className="px-4 py-3 flex items-center justify-between gap-3 border-t border-current/10 text-xs">
                <span className="font-medium tabular-nums">
                  {moodLabel} · {pct}%
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      onProgressChange(0);
                      onThemeChange("dark");
                    }}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                      theme === "dark"
                        ? "bg-[#9499f0]/25 text-[#c7cbff]"
                        : "hover:bg-black/10 opacity-75"
                    }`}
                  >
                    Night
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onProgressChange(1);
                      onThemeChange("light");
                    }}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                      theme === "light"
                        ? "bg-[#E8793A] text-[#1C1512]"
                        : "hover:bg-white/10 opacity-75"
                    }`}
                  >
                    Daylight
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
};
