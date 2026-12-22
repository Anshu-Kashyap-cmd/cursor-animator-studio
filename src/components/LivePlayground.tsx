import React, { useEffect, useRef, useState } from "react";
import { Code2, Crosshair, FileText, MousePointer2, Sparkles } from "lucide-react";
import { ProjectFrame } from "../types.ts";

interface LivePlaygroundProps {
  frames: ProjectFrame[];
  speed?: number;
  title?: string;
}

type SceneMode = "vscode" | "gaming" | "light";

interface Ripple {
  id: number;
  x: number;
  y: number;
}

export const LivePlayground: React.FC<LivePlaygroundProps> = ({
  frames,
  speed = 1,
  title = "Live Cursor Playground",
}) => {
  const [scene, setScene] = useState<SceneMode>("vscode");
  const [scale, setScale] = useState<number>(1.25);
  const [isInside, setIsInside] = useState(false);
  const [currentFrameIdx, setCurrentFrameIdx] = useState(0);
  const [ripples, setRipples] = useState<Ripple[]>([]);

  const areaRef = useRef<HTMLDivElement>(null);
  const cursorNodeRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const rafRef = useRef<number | null>(null);
  const rippleIdRef = useRef(0);

  const safeFrames = frames.length > 0 ? frames : [];
  const activeFrame = safeFrames[currentFrameIdx % Math.max(1, safeFrames.length)] || null;

  // Frame loop respecting individual frame durations
  useEffect(() => {
    if (safeFrames.length <= 1) {
      setCurrentFrameIdx(0);
      return;
    }

    const duration = Math.max(
      16,
      (Number(safeFrames[currentFrameIdx % safeFrames.length]?.duration_ms) || 100) /
        Math.max(0.25, speed)
    );

    const timer = window.setTimeout(() => {
      setCurrentFrameIdx((prev) => (prev + 1) % safeFrames.length);
    }, duration);

    return () => window.clearTimeout(timer);
  }, [currentFrameIdx, safeFrames, speed]);

  // Zero-latency direct transform update synced to display refresh rate
  const scheduleCursorMove = () => {
    if (rafRef.current !== null) return;
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      const node = cursorNodeRef.current;
      if (!node || !activeFrame) return;
      const hx = (activeFrame.hotspot_x || 0) * scale;
      const hy = (activeFrame.hotspot_y || 0) * scale;
      node.style.transform = `translate3d(${pointerRef.current.x - hx}px, ${pointerRef.current.y - hy}px, 0)`;
    });
  };

  useEffect(() => {
    scheduleCursorMove();
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [activeFrame?.hotspot_x, activeFrame?.hotspot_y, scale]);

  const handlePointerMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = areaRef.current?.getBoundingClientRect();
    if (!rect) return;
    pointerRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    if (!isInside) setIsInside(true);
    scheduleCursorMove();
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = areaRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const id = ++rippleIdRef.current;
    setRipples((prev) => [...prev.slice(-4), { id, x, y }]);
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id));
    }, 520);
  };

  const hotspotX = activeFrame?.hotspot_x ?? 0;
  const hotspotY = activeFrame?.hotspot_y ?? 0;
  const cursorW = (activeFrame?.width || 32) * scale;
  const cursorH = (activeFrame?.height || 32) * scale;

  return (
    <div className="w-full rounded-2xl bg-[#1A1412]/90 border border-white/10 shadow-xl overflow-hidden">
      {/* Toolbar */}
      <div className="px-4 py-3 border-b border-white/10 flex flex-wrap items-center justify-between gap-3 bg-black/25">
        <div className="flex items-center gap-2 min-w-0">
          <div className="p-1.5 rounded-lg bg-[#E8793A]/15 border border-[#E8793A]/30 text-[#E8793A]">
            <MousePointer2 className="w-3.5 h-3.5" />
          </div>
          <div className="min-w-0">
            <h3 className="text-xs font-bold text-white tracking-wide flex items-center gap-1.5">
              <span>{title}</span>
              <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/25">
                HOTSPOT ({hotspotX}, {hotspotY})
              </span>
            </h3>
            <p className="text-[10px] text-[#B8ADA3]">
              Move & click inside the box to test exact hotspot alignment in real time.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Scene Switcher */}
          <div className="flex items-center p-0.5 rounded-lg bg-black/50 border border-white/10">
            <button
              type="button"
              onClick={() => setScene("vscode")}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-[10px] font-bold transition-all cursor-pointer ${
                scene === "vscode"
                  ? "bg-[#E8793A] text-[#1C1512]"
                  : "text-[#B8ADA3] hover:text-white"
              }`}
            >
              <Code2 className="w-3 h-3" />
              <span>Code Editor</span>
            </button>
            <button
              type="button"
              onClick={() => setScene("gaming")}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-[10px] font-bold transition-all cursor-pointer ${
                scene === "gaming"
                  ? "bg-[#E8793A] text-[#1C1512]"
                  : "text-[#B8ADA3] hover:text-white"
              }`}
            >
              <Crosshair className="w-3 h-3" />
              <span>Gaming HUD</span>
            </button>
            <button
              type="button"
              onClick={() => setScene("light")}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-[10px] font-bold transition-all cursor-pointer ${
                scene === "light"
                  ? "bg-[#E8793A] text-[#1C1512]"
                  : "text-[#B8ADA3] hover:text-white"
              }`}
            >
              <FileText className="w-3 h-3" />
              <span>Light Page</span>
            </button>
          </div>

          {/* Scale toggle */}
          <div className="flex items-center p-0.5 rounded-lg bg-black/50 border border-white/10 text-[10px] font-mono">
            {[1, 1.25, 1.75].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setScale(s)}
                className={`px-2 py-1 rounded transition-colors cursor-pointer ${
                  scale === s ? "bg-white/15 text-white font-bold" : "text-[#B8ADA3] hover:text-white"
                }`}
              >
                {s}x
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Interactive Simulator Area */}
      <div
        ref={areaRef}
        onMouseMove={handlePointerMove}
        onMouseEnter={handlePointerMove}
        onMouseLeave={() => setIsInside(false)}
        onMouseDown={handleMouseDown}
        className="relative h-64 sm:h-72 w-full overflow-hidden select-none cursor-none"
      >
        {/* Background Scene 1: VS Code Dark Editor */}
        {scene === "vscode" && (
          <div className="w-full h-full bg-[#1E1E1E] text-[#D4D4D4] font-mono text-[11px] flex flex-col pointer-events-none">
            <div className="h-8 bg-[#252526] border-b border-white/5 flex items-center px-3 gap-2 text-[10px]">
              <span className="w-2.5 h-2.5 rounded-full bg-red-400/80" />
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
              <span className="ml-3 px-2.5 py-1 bg-[#1E1E1E] text-white border-t border-[#E8793A]">
                cursorScheme.ts
              </span>
              <span className="text-neutral-500">install.inf</span>
            </div>
            <div className="flex-1 p-4 space-y-1.5 leading-relaxed overflow-hidden">
              <div>
                <span className="text-neutral-600 mr-4">01</span>
                <span className="text-purple-400">export const</span>{" "}
                <span className="text-amber-300">cursorConfig</span> = {"{"}
              </div>
              <div>
                <span className="text-neutral-600 mr-4">02</span>
                <span className="pl-4 text-sky-300">hotspot</span>: [{" "}
                <span className="text-emerald-300">{hotspotX}</span>,{" "}
                <span className="text-emerald-300">{hotspotY}</span> ],
              </div>
              <div>
                <span className="text-neutral-600 mr-4">03</span>
                <span className="pl-4 text-sky-300">frames</span>:{" "}
                <span className="text-emerald-300">{safeFrames.length}</span>,
              </div>
              <div>
                <span className="text-neutral-600 mr-4">04</span>
                <span className="pl-4 text-sky-300">format</span>:{" "}
                <span className="text-orange-300">&quot;.ANI / .CUR&quot;</span>,
              </div>
              <div>
                <span className="text-neutral-600 mr-4">05</span>
                {"}"};
              </div>
              <div className="pt-3 flex items-center gap-2 text-[10px] text-neutral-400">
                <span className="px-2 py-1 rounded bg-[#2D2D30] border border-white/10 text-white">
                  Click anywhere to test hotspot ripple
                </span>
                <span className="px-2 py-1 rounded bg-[#E8793A]/20 border border-[#E8793A]/40 text-[#FFA873]">
                  Zero-latency preview
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Background Scene 2: High-Contrast Gaming HUD */}
        {scene === "gaming" && (
          <div
            className="w-full h-full bg-[#090B12] relative flex flex-col justify-between p-4 pointer-events-none"
            style={{
              backgroundImage:
                "linear-gradient(rgba(56,189,248,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(56,189,248,0.08) 1px, transparent 1px)",
              backgroundSize: "28px 28px",
            }}
          >
            <div className="flex items-center justify-between text-[10px] font-mono tracking-wider uppercase">
              <div className="px-2.5 py-1 rounded bg-cyan-500/15 border border-cyan-400/40 text-cyan-200">
                HUD • TARGET RANGE
              </div>
              <div className="px-2.5 py-1 rounded bg-amber-500/15 border border-amber-400/40 text-amber-200">
                PING 4ms • {Math.max(1, Math.round(speed * 60))} FPS
              </div>
            </div>

            <div className="flex items-center justify-around">
              {[1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className="w-16 h-16 rounded-full border-2 border-cyan-400/50 bg-cyan-500/10 flex items-center justify-center relative"
                >
                  <div className="w-7 h-7 rounded-full border border-[#E8793A]/80 flex items-center justify-center">
                    <div className="w-2 h-2 rounded-full bg-[#E8793A]" />
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between gap-4 font-mono text-[10px]">
              <div className="flex-1">
                <div className="text-emerald-300 mb-1">SHIELD 92%</div>
                <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                  <div className="h-full w-[92%] bg-gradient-to-r from-emerald-500 to-cyan-400" />
                </div>
              </div>
              <div className="px-3 py-1.5 rounded bg-rose-500/20 border border-rose-400/40 text-rose-200 font-bold">
                CLICK TARGETS
              </div>
            </div>
          </div>
        )}

        {/* Background Scene 3: Light Document / Browser Page */}
        {scene === "light" && (
          <div className="w-full h-full bg-[#F8FAFC] text-[#1E293B] flex flex-col pointer-events-none">
            <div className="h-9 bg-[#E2E8F0] border-b border-slate-300 flex items-center px-3 gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
              <div className="ml-2 flex-1 max-w-xs h-5 rounded-md bg-white border border-slate-300 px-2 text-[10px] text-slate-500 flex items-center">
                https://anshu-kashyap-cmd.github.io/cursor-animator-studio/
              </div>
            </div>
            <div className="p-5 space-y-3">
              <h4 className="text-base font-extrabold text-slate-900">
                Light Surface Contrast Check
              </h4>
              <p className="text-xs text-slate-600 max-w-lg leading-relaxed">
                Verify how your cursor outline, glow, and drop shadow look over bright documents, web pages, and white buttons.
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="px-3 py-1.5 rounded-lg bg-[#E8793A] text-white text-xs font-bold shadow-sm">
                  Primary Button
                </span>
                <span className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-700 text-xs font-semibold">
                  Secondary Action
                </span>
                <span className="text-xs text-blue-600 underline font-medium ml-2">
                  Hover Link Preview
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Click Ripples at Exact Hotspot Coordinates */}
        {ripples.map((r) => (
          <span
            key={r.id}
            style={{ left: r.x, top: r.y }}
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full border-2 border-[#E8793A] bg-[#E8793A]/20 animate-ping"
          />
        ))}

        {/* Custom Animated Cursor Overlay */}
        {activeFrame && isInside && (
          <div
            ref={cursorNodeRef}
            style={{
              width: `${cursorW}px`,
              height: `${cursorH}px`,
              willChange: "transform",
            }}
            className="pointer-events-none absolute top-0 left-0 z-20"
          >
            <img
              src={activeFrame.image_data}
              alt="Live cursor preview"
              className="w-full h-full object-contain drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]"
              style={{ imageRendering: "pixelated" }}
            />
          </div>
        )}

        {/* Idle prompt when mouse is outside */}
        {!isInside && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/25 backdrop-blur-[1px]">
            <div className="px-3.5 py-2 rounded-xl bg-[#1C1512]/90 border border-[#E8793A]/50 text-[#F3EDE7] text-xs font-semibold flex items-center gap-2 shadow-xl">
              <Sparkles className="w-3.5 h-3.5 text-[#E8793A]" />
              <span>Move mouse here to test live cursor</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
