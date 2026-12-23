import React, { useState, useRef, useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight, RotateCcw, Compass } from "lucide-react";

export interface FlipbookSheet {
  id: string;
  tabLabel?: string;
  tabColor?: string;
  /** Target flippedCount when clicking the sticky bookmark tab */
  targetSpread?: number;
  front: React.ReactNode;
  back: React.ReactNode;
  isFrontCover?: boolean;
  isBackCover?: boolean;
}

interface Flipbook3DProps {
  sheets: FlipbookSheet[];
  flippedCount: number;
  onFlippedCountChange: (count: number) => void;
  /** Single-page index used on mobile viewports (< 860px) */
  mobilePage: number;
  onMobilePageChange: (page: number) => void;
}

interface DragState {
  pointerId: number;
  startX: number;
  startTime: number;
  direction: "next" | "prev";
  sheetIndex: number;
  progress: number;
}

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener?.("change", handler);
    return () => mq.removeEventListener?.("change", handler);
  }, []);
  return reduced;
}

function useIsCompactViewport(): boolean {
  const [compact, setCompact] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth < 860 : false
  );
  useEffect(() => {
    const onResize = () => setCompact(window.innerWidth < 860);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  return compact;
}

export const Flipbook3D: React.FC<Flipbook3DProps> = ({
  sheets,
  flippedCount,
  onFlippedCountChange,
  mobilePage,
  onMobilePageChange,
}) => {
  const totalSheets = sheets.length;
  const totalFaces = totalSheets * 2;
  const reducedMotion = usePrefersReducedMotion();
  const isCompact = useIsCompactViewport();

  const stageRef = useRef<HTMLDivElement>(null);
  const bookRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState<{ rx: number; ry: number }>({ rx: 0, ry: 0 });
  const [tiltEnabled, setTiltEnabled] = useState(true);
  const [dragState, setDragState] = useState<DragState | null>(null);
  const didDragRef = useRef(false);

  // Build flat list of faces for compact/mobile single-page mode
  const flatFaces = React.useMemo(() => {
    const list: Array<{ key: string; node: React.ReactNode; isCover: boolean }> = [];
    sheets.forEach((sheet) => {
      list.push({
        key: `${sheet.id}-front`,
        node: sheet.front,
        isCover: Boolean(sheet.isFrontCover),
      });
      list.push({
        key: `${sheet.id}-back`,
        node: sheet.back,
        isCover: Boolean(sheet.isBackCover),
      });
    });
    return list;
  }, [sheets]);

  const goNext = useCallback(() => {
    if (isCompact) {
      onMobilePageChange(Math.min(totalFaces - 1, mobilePage + 1));
    } else {
      onFlippedCountChange(Math.min(totalSheets, flippedCount + 1));
    }
  }, [isCompact, mobilePage, totalFaces, onMobilePageChange, flippedCount, totalSheets, onFlippedCountChange]);

  const goPrev = useCallback(() => {
    if (isCompact) {
      onMobilePageChange(Math.max(0, mobilePage - 1));
    } else {
      onFlippedCountChange(Math.max(0, flippedCount - 1));
    }
  }, [isCompact, mobilePage, onMobilePageChange, flippedCount, onFlippedCountChange]);

  const goCover = useCallback(() => {
    if (isCompact) {
      onMobilePageChange(0);
    } else {
      onFlippedCountChange(0);
    }
  }, [isCompact, onMobilePageChange, onFlippedCountChange]);

  // Keyboard navigation
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        goNext();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goPrev();
      } else if (e.key === "Home") {
        e.preventDefault();
        goCover();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [goNext, goPrev, goCover]);

  // Subtle 3D mouse-rotation parallax around the studio desk
  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!tiltEnabled || reducedMotion || dragState || isCompact) return;
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2; // -1..1
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2; // -1..1
    setTilt({
      rx: Number((-ny * 4.5).toFixed(2)),
      ry: Number((nx * 5.5).toFixed(2)),
    });
  };

  const handleStagePointerLeave = () => {
    if (!dragState) {
      setTilt({ rx: 0, ry: 0 });
    }
  };

  // Interactive page-turn drag & swipe
  const isInteractiveTarget = (target: EventTarget | null): boolean => {
    if (!(target instanceof HTMLElement)) return false;
    return Boolean(target.closest("button, a, input, select, textarea, [data-no-flip='true']"));
  };

  const handleBookPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isCompact) return;
    if (e.button !== 0 && e.pointerType === "mouse") return;
    if (isInteractiveTarget(e.target)) return;

    const rect = bookRef.current?.getBoundingClientRect();
    if (!rect) return;
    const clickRatio = (e.clientX - rect.left) / rect.width;

    let direction: "next" | "prev";
    let sheetIndex: number;

    if (flippedCount === 0) {
      direction = "next";
      sheetIndex = 0;
    } else if (flippedCount === totalSheets) {
      direction = "prev";
      sheetIndex = totalSheets - 1;
    } else if (clickRatio >= 0.5) {
      direction = "next";
      sheetIndex = flippedCount;
    } else {
      direction = "prev";
      sheetIndex = flippedCount - 1;
    }

    didDragRef.current = false;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    setDragState({
      pointerId: e.pointerId,
      startX: e.clientX,
      startTime: performance.now(),
      direction,
      sheetIndex,
      progress: 0,
    });
  };

  const handleBookPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragState || e.pointerId !== dragState.pointerId) return;
    const rect = bookRef.current?.getBoundingClientRect();
    const pageWidth = rect ? rect.width / 2 : 420;
    const dx = e.clientX - dragState.startX;

    if (Math.abs(dx) > 6) {
      didDragRef.current = true;
    }

    const raw = dragState.direction === "next" ? -dx / pageWidth : dx / pageWidth;
    const progress = Math.max(0, Math.min(1, raw));
    setDragState((prev) => (prev ? { ...prev, progress } : null));
  };

  const finishDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragState || e.pointerId !== dragState.pointerId) return;
    e.currentTarget.releasePointerCapture?.(e.pointerId);

    const elapsed = Math.max(1, performance.now() - dragState.startTime);
    const velocity = dragState.progress / elapsed; // progress per ms
    const committed =
      didDragRef.current
        ? dragState.progress > 0.24 || velocity > 0.0012
        : true; // Crisp click turns the page

    if (committed) {
      if (dragState.direction === "next" && flippedCount < totalSheets) {
        onFlippedCountChange(flippedCount + 1);
      } else if (dragState.direction === "prev" && flippedCount > 0) {
        onFlippedCountChange(flippedCount - 1);
      }
    }

    setDragState(null);
  };

  // Shift book center smoothly when closed on front/back cover
  const bookCenterShift =
    flippedCount === 0
      ? "-translate-x-[25%]"
      : flippedCount === totalSheets
      ? "translate-x-[25%]"
      : "translate-x-0";

  const spreadLabel = (() => {
    if (flippedCount === 0) return "Front Cover";
    if (flippedCount === totalSheets) return "Back Cover";
    const leftPage = String(flippedCount * 2 - 1).padStart(2, "0");
    const rightPage = String(flippedCount * 2).padStart(2, "0");
    return `Pages ${leftPage}–${rightPage}`;
  })();

  const leftStackPx = Math.min(14, flippedCount * 2.4);
  const rightStackPx = Math.min(14, (totalSheets - flippedCount) * 2.4);

  // Compact / Mobile Single-Page Reader with swipe + 3D turn
  const touchStartXRef = useRef<number | null>(null);
  const handleMobileTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  };
  const handleMobileTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
    const delta = endX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (delta < -42) goNext();
    else if (delta > 42) goPrev();
  };

  const progressPct = isCompact
    ? Math.round(((mobilePage + 1) / totalFaces) * 100)
    : Math.round((flippedCount / totalSheets) * 100);

  return (
    <div className="w-full flex flex-col items-center gap-6 select-none">
      {/* Book Stage */}
      {isCompact ? (
        <div
          className="w-full max-w-[440px] mx-auto"
          onTouchStart={handleMobileTouchStart}
          onTouchEnd={handleMobileTouchEnd}
        >
          <div
            className="relative w-full aspect-[3/4] rounded-xl overflow-hidden shadow-[0_30px_70px_-15px_rgba(0,0,0,0.75)] transition-transform duration-300"
            style={{ perspective: "1400px" }}
          >
            {flatFaces.map((face, idx) => {
              const active = idx === mobilePage;
              const isPast = idx < mobilePage;
              return (
                <div
                  key={face.key}
                  className={`absolute inset-0 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    face.isCover ? "bg-[#1A1412]" : "book-paper-surface text-[#1C1917]"
                  }`}
                  style={{
                    opacity: active ? 1 : 0,
                    transform: active
                      ? "rotateY(0deg) translateX(0)"
                      : isPast
                      ? "rotateY(-22deg) translateX(-12%)"
                      : "rotateY(22deg) translateX(12%)",
                    pointerEvents: active ? "auto" : "none",
                  }}
                >
                  {face.node}
                </div>
              );
            })}
          </div>
          <p className="text-center text-xs text-[#B8ADA3] mt-3">
            Swipe left or right, or use the arrows below to turn pages.
          </p>
        </div>
      ) : (
        <div
          ref={stageRef}
          onPointerMove={handleStagePointerMove}
          onPointerLeave={handleStagePointerLeave}
          className="relative w-full flex items-center justify-center py-6 px-4 overflow-visible"
          style={{ perspective: "2300px" }}
        >
          {/* Ambient studio desk shadow pool beneath the book */}
          <div
            aria-hidden="true"
            className={`absolute bottom-3 w-[min(92%,860px)] h-14 rounded-full bg-black/65 blur-2xl transition-all duration-700 pointer-events-none ${
              flippedCount === 0 || flippedCount === totalSheets
                ? "scale-x-55 opacity-70"
                : "scale-x-95 opacity-85"
            }`}
          />

          {/* 3D Tiltable Desk Wrapper */}
          <div
            className="relative w-full max-w-[940px] transition-transform duration-300 ease-out book-preserve-3d"
            style={{
              transform: reducedMotion
                ? undefined
                : `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
            }}
          >
            {/* Book Body (centered dynamically between closed cover and open spread) */}
            <div
              ref={bookRef}
              onPointerDown={handleBookPointerDown}
              onPointerMove={handleBookPointerMove}
              onPointerUp={finishDrag}
              onPointerCancel={finishDrag}
              className={`relative w-full aspect-[1.48/1] max-h-[640px] mx-auto book-preserve-3d transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${bookCenterShift} ${
                dragState ? "cursor-grabbing" : "cursor-grab"
              }`}
              style={{ touchAction: "pan-y" }}
            >
              {/* Left stacked page-thickness edge */}
              {flippedCount > 0 && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-[1.5%] bottom-[1.5%] rounded-l-[4px] transition-all duration-500"
                  style={{
                    left: `-${leftStackPx}px`,
                    width: `${leftStackPx}px`,
                    background:
                      "repeating-linear-gradient(to right, #d9cdb8 0px, #d9cdb8 1.5px, #ede4d5 1.5px, #ede4d5 3px)",
                    boxShadow: "-6px 8px 18px rgba(0,0,0,0.45)",
                  }}
                />
              )}

              {/* Right stacked page-thickness edge */}
              {flippedCount < totalSheets && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-[1.5%] bottom-[1.5%] rounded-r-[4px] transition-all duration-500"
                  style={{
                    right: `-${rightStackPx}px`,
                    width: `${rightStackPx}px`,
                    background:
                      "repeating-linear-gradient(to left, #d9cdb8 0px, #d9cdb8 1.5px, #ede4d5 1.5px, #ede4d5 3px)",
                    boxShadow: "6px 8px 18px rgba(0,0,0,0.45)",
                  }}
                />
              )}

              {/* Right-edge sticky bookmark tabs (Cardendenboy-inspired tactile index) */}
              <div
                className="hidden lg:flex flex-col gap-1.5 absolute top-[9%] -right-[74px] z-0"
                style={{ transform: "translateZ(-2px)" }}
                data-no-flip="true"
              >
                {sheets
                  .filter((sheet) => sheet.tabLabel && typeof sheet.targetSpread === "number")
                  .map((sheet) => {
                    const isActive = flippedCount === sheet.targetSpread;
                    return (
                      <button
                        key={sheet.id}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onFlippedCountChange(sheet.targetSpread!);
                        }}
                        className={`group flex items-center justify-start pl-3 pr-2.5 py-1.5 rounded-r-md text-[11px] font-medium tracking-wide transition-all duration-200 cursor-pointer whitespace-nowrap shadow-md ${
                          isActive
                            ? "translate-x-2 text-[#1C1917] shadow-lg"
                            : "text-[#F5EFE4] hover:translate-x-1 opacity-90 hover:opacity-100"
                        }`}
                        style={{
                          backgroundColor: isActive ? "#F5EEE3" : sheet.tabColor || "#362C29",
                          borderTop: "1px solid rgba(255,255,255,0.12)",
                          borderRight: "1px solid rgba(255,255,255,0.12)",
                          borderBottom: "1px solid rgba(0,0,0,0.25)",
                          width: "82px",
                        }}
                        title={`Jump to ${sheet.tabLabel}`}
                      >
                        <span className="truncate">{sheet.tabLabel}</span>
                      </button>
                    );
                  })}
              </div>

              {/* Physical Stacked 3D Sheets */}
              {sheets.map((sheet, i) => {
                const isDraggingThis = dragState?.sheetIndex === i;
                const isFlipped = i < flippedCount;

                let rotationDeg = isFlipped ? -180 : 0;
                if (isDraggingThis && dragState) {
                  rotationDeg =
                    dragState.direction === "next"
                      ? -dragState.progress * 180
                      : -180 + dragState.progress * 180;
                }

                // Dynamic turn intensity (peaks at 90° mid-turn for realistic lighting)
                const rad = (Math.abs(rotationDeg) * Math.PI) / 180;
                const turnIntensity = Math.sin(rad);

                // Accurate stacking order so flipped sheets nest neatly on left and unflipped on right
                const zIndex = isDraggingThis
                  ? totalSheets + 20
                  : isFlipped
                  ? i + 1
                  : totalSheets - i;

                return (
                  <div
                    key={sheet.id}
                    className={`absolute top-0 bottom-0 left-1/2 w-1/2 book-preserve-3d ${
                      isDraggingThis
                        ? "transition-none"
                        : reducedMotion
                        ? "transition-opacity duration-200"
                        : "transition-transform duration-[850ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
                    }`}
                    style={{
                      transformOrigin: "left center",
                      transform: `rotateY(${rotationDeg}deg)`,
                      zIndex,
                    }}
                  >
                    {/* FRONT FACE (right page when unflipped) */}
                    <div
                      className={`absolute inset-0 book-backface-hidden overflow-hidden rounded-r-[10px] rounded-l-[2px] ${
                        sheet.isFrontCover
                          ? "bg-[#1A1412] shadow-[0_22px_50px_-10px_rgba(0,0,0,0.85)]"
                          : "book-paper-surface text-[#1C1917] shadow-[0_18px_40px_-15px_rgba(0,0,0,0.55)]"
                      }`}
                    >
                      {sheet.front}

                      {/* Spine gutter shadow on inner left edge */}
                      {!sheet.isFrontCover && (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-y-0 left-0 w-10"
                          style={{
                            background:
                              "linear-gradient(to right, rgba(35,24,14,0.22), rgba(35,24,14,0.06) 45%, transparent)",
                          }}
                        />
                      )}

                      {/* Live turning sheen & shadow during drag/flip */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 transition-opacity duration-150"
                        style={{
                          opacity: isDraggingThis ? turnIntensity * 0.75 : 0,
                          background:
                            "linear-gradient(to left, rgba(255,250,240,0.28) 0%, rgba(20,14,10,0.26) 62%, rgba(0,0,0,0.45) 100%)",
                        }}
                      />

                      {/* Subtle bottom-right curl hint */}
                      {!sheet.isFrontCover && i === flippedCount && flippedCount < totalSheets && (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute bottom-0 right-0 w-12 h-12"
                          style={{
                            background:
                              "linear-gradient(315deg, rgba(28,22,18,0.12) 0%, rgba(255,255,255,0.45) 45%, transparent 55%)",
                          }}
                        />
                      )}
                    </div>

                    {/* BACK FACE (left page when flipped) */}
                    <div
                      className={`absolute inset-0 book-backface-hidden overflow-hidden rounded-l-[10px] rounded-r-[2px] ${
                        sheet.isBackCover
                          ? "bg-[#1A1412] shadow-[0_22px_50px_-10px_rgba(0,0,0,0.85)]"
                          : "book-paper-surface text-[#1C1917] shadow-[0_18px_40px_-15px_rgba(0,0,0,0.55)]"
                      }`}
                      style={{ transform: "rotateY(180deg)" }}
                    >
                      {sheet.back}

                      {/* Spine gutter shadow on inner right edge */}
                      {!sheet.isBackCover && (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-y-0 right-0 w-10"
                          style={{
                            background:
                              "linear-gradient(to left, rgba(35,24,14,0.22), rgba(35,24,14,0.06) 45%, transparent)",
                          }}
                        />
                      )}

                      {/* Live turning sheen & shadow during drag/flip */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 transition-opacity duration-150"
                        style={{
                          opacity: isDraggingThis ? turnIntensity * 0.75 : 0,
                          background:
                            "linear-gradient(to right, rgba(255,250,240,0.24) 0%, rgba(20,14,10,0.22) 60%, rgba(0,0,0,0.42) 100%)",
                        }}
                      />
                    </div>
                  </div>
                );
              })}

              {/* Center binding crease line visible while book is open */}
              {flippedCount > 0 && flippedCount < totalSheets && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[3px] z-50"
                  style={{
                    background:
                      "linear-gradient(to right, rgba(20,14,10,0.35), rgba(255,248,236,0.12), rgba(20,14,10,0.35))",
                  }}
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* Navigation & Progress Controls */}
      <div className="w-full max-w-[760px] flex flex-col gap-3">
        {/* Hairline reading progress track */}
        <div className="w-full h-[2px] bg-white/10 rounded-full overflow-hidden">
          <div
            className="h-full bg-[#E8793A] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={goPrev}
              disabled={isCompact ? mobilePage === 0 : flippedCount === 0}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] disabled:opacity-35 disabled:pointer-events-none text-xs font-semibold text-[#F3EDE7] border border-white/10 transition-colors cursor-pointer whitespace-nowrap"
              aria-label="Previous page"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>
            <button
              type="button"
              onClick={goNext}
              disabled={isCompact ? mobilePage >= totalFaces - 1 : flippedCount >= totalSheets}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#E8793A] hover:bg-[#F2925C] disabled:opacity-35 disabled:pointer-events-none text-xs font-bold text-[#1C1512] transition-colors cursor-pointer whitespace-nowrap"
              aria-label="Next page"
            >
              <span>Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-3 text-xs text-[#B8ADA3] tabular-nums">
            <span className="font-medium text-[#F3EDE7]">
              {isCompact ? `Page ${String(mobilePage + 1).padStart(2, "0")} / ${totalFaces}` : spreadLabel}
            </span>
            <span aria-hidden="true" className="text-white/25">
              ·
            </span>
            <span>Drag or arrow keys</span>
          </div>

          <div className="flex items-center gap-2">
            {!isCompact && (
              <button
                type="button"
                onClick={() => {
                  setTiltEnabled((prev) => {
                    if (prev) setTilt({ rx: 0, ry: 0 });
                    return !prev;
                  });
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                  tiltEnabled
                    ? "bg-[#E8793A]/15 border-[#E8793A]/35 text-[#FFA873]"
                    : "bg-white/[0.04] border-white/10 text-[#B8ADA3] hover:text-white"
                }`}
                title="Toggle 3D mouse rotation"
              >
                <Compass className="w-3.5 h-3.5" />
                <span>3D Tilt</span>
              </button>
            )}
            <button
              type="button"
              onClick={goCover}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/[0.04] hover:bg-white/[0.1] text-xs font-medium text-[#D6CAC0] border border-white/10 transition-colors cursor-pointer whitespace-nowrap"
              title="Return to Cover"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Cover</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
