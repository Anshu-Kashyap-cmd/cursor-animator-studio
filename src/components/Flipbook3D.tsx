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
  isCover: boolean;
  /** -1 (top edge) to +1 (bottom edge) for natural corner flex */
  grabYRatio: number;
}

interface HoverZone {
  side: "left" | "right";
  corner: "top" | "bottom" | "mid";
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

function useViewportFlags(): { isCompact: boolean; showSideTabs: boolean } {
  const [flags, setFlags] = useState(() => {
    if (typeof window === "undefined") return { isCompact: false, showSideTabs: true };
    return {
      isCompact: window.innerWidth < 860,
      showSideTabs: window.innerWidth >= 1080,
    };
  });
  useEffect(() => {
    const onResize = () => {
      setFlags({
        isCompact: window.innerWidth < 860,
        showSideTabs: window.innerWidth >= 1080,
      });
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  return flags;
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
  const { isCompact, showSideTabs } = useViewportFlags();

  const stageRef = useRef<HTMLDivElement>(null);
  const bookRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState<{ rx: number; ry: number }>({ rx: 0, ry: 0 });
  const [tiltEnabled, setTiltEnabled] = useState(true);

  // Drag physics state (smoothed with rAF damping for soft hand-held feel)
  const [dragState, setDragState] = useState<DragState | null>(null);
  const [dragProgress, setDragProgress] = useState(0);
  const targetProgressRef = useRef(0);
  const smoothProgressRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const didDragRef = useRef(false);

  // Hover corner-peel preview
  const [hoverZone, setHoverZone] = useState<HoverZone | null>(null);

  // Track which sheets are actively transitioning so they always stay on top of both stacks
  const [elevatedSheets, setElevatedSheets] = useState<Record<number, number>>({});
  const prevFlippedRef = useRef(flippedCount);
  const elevateTimersRef = useRef<number[]>([]);

  useEffect(() => {
    const prev = prevFlippedRef.current;
    if (prev !== flippedCount) {
      const start = Math.min(prev, flippedCount);
      const end = Math.max(prev, flippedCount);
      const now = performance.now();
      setElevatedSheets((curr) => {
        const next = { ...curr };
        for (let idx = start; idx < end; idx++) {
          next[idx] = now;
        }
        return next;
      });
      const timer = window.setTimeout(() => {
        setElevatedSheets((curr) => {
          const next = { ...curr };
          for (let idx = start; idx < end; idx++) {
            delete next[idx];
          }
          return next;
        });
      }, 980);
      elevateTimersRef.current.push(timer);
      prevFlippedRef.current = flippedCount;
    }
  }, [flippedCount]);

  useEffect(() => {
    return () => {
      elevateTimersRef.current.forEach((t) => window.clearTimeout(t));
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  // Run silky damped spring loop while dragging
  useEffect(() => {
    if (!dragState) {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      return;
    }

    const tick = () => {
      const diff = targetProgressRef.current - smoothProgressRef.current;
      // Slightly heavier damping for rigid hardcovers, softer glide for paper
      const factor = dragState.isCover ? 0.2 : 0.26;
      smoothProgressRef.current += diff * factor;
      if (Math.abs(diff) < 0.001) {
        smoothProgressRef.current = targetProgressRef.current;
      }
      setDragProgress(smoothProgressRef.current);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [dragState]);

  const tabSheets = React.useMemo(
    () => sheets.filter((sheet) => sheet.tabLabel && typeof sheet.targetSpread === "number"),
    [sheets]
  );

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
      } else if (e.key === "End") {
        e.preventDefault();
        if (isCompact) onMobilePageChange(totalFaces - 1);
        else onFlippedCountChange(totalSheets);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [goNext, goPrev, goCover, isCompact, onMobilePageChange, totalFaces, onFlippedCountChange, totalSheets]);

  // Subtle 3D mouse-rotation parallax around the studio desk
  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!tiltEnabled || reducedMotion || dragState || isCompact) return;
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setTilt({
      rx: Number((-ny * 4.2).toFixed(2)),
      ry: Number((nx * 5.2).toFixed(2)),
    });
  };

  const handleStagePointerLeave = () => {
    setHoverZone(null);
    if (!dragState) {
      setTilt({ rx: 0, ry: 0 });
    }
  };

  const isInteractiveTarget = (target: EventTarget | null): boolean => {
    if (!(target instanceof HTMLElement)) return false;
    return Boolean(target.closest("button, a, input, select, textarea, [data-no-flip='true']"));
  };

  // Determine hover peel zone inside the currently visible book bounds
  const updateHoverZone = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isCompact || dragState || isInteractiveTarget(e.target)) {
      setHoverZone(null);
      return;
    }
    const rect = bookRef.current?.getBoundingClientRect();
    if (!rect) return;

    const xRatio = (e.clientX - rect.left) / rect.width;
    const yRatio = (e.clientY - rect.top) / rect.height;

    const corner: "top" | "bottom" | "mid" =
      yRatio < 0.34 ? "top" : yRatio > 0.66 ? "bottom" : "mid";

    if (flippedCount === 0) {
      // Closed front cover occupies right half (xRatio 0.5..1.0)
      if (xRatio >= 0.72 && xRatio <= 1.04) {
        setHoverZone({ side: "right", corner });
      } else {
        setHoverZone(null);
      }
      return;
    }

    if (flippedCount === totalSheets) {
      // Closed back cover occupies left half (xRatio 0.0..0.5)
      if (xRatio >= -0.04 && xRatio <= 0.28) {
        setHoverZone({ side: "left", corner });
      } else {
        setHoverZone(null);
      }
      return;
    }

    // Open spread: outer edges gently peel
    if (xRatio >= 0.76 && xRatio <= 1.04) {
      setHoverZone({ side: "right", corner });
    } else if (xRatio >= -0.04 && xRatio <= 0.24) {
      setHoverZone({ side: "left", corner });
    } else {
      setHoverZone(null);
    }
  };

  const handleBookPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isCompact) return;
    if (e.button !== 0 && e.pointerType === "mouse") return;
    if (isInteractiveTarget(e.target)) return;

    const rect = bookRef.current?.getBoundingClientRect();
    if (!rect) return;
    const clickRatio = (e.clientX - rect.left) / rect.width;
    const yRatio = ((e.clientY - rect.top) / rect.height) * 2 - 1; // -1..1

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

    const sheet = sheets[sheetIndex];
    const isCover = Boolean(sheet?.isFrontCover || sheet?.isBackCover);

    didDragRef.current = false;
    targetProgressRef.current = 0;
    smoothProgressRef.current = 0;
    setDragProgress(0);
    setHoverZone(null);
    e.currentTarget.setPointerCapture?.(e.pointerId);

    setDragState({
      pointerId: e.pointerId,
      startX: e.clientX,
      startTime: performance.now(),
      direction,
      sheetIndex,
      isCover,
      grabYRatio: Math.max(-1, Math.min(1, yRatio)),
    });
  };

  const handleBookPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragState) {
      updateHoverZone(e);
      return;
    }
    if (e.pointerId !== dragState.pointerId) return;

    const rect = bookRef.current?.getBoundingClientRect();
    const pageWidth = rect ? rect.width / 2 : 410;
    const dx = e.clientX - dragState.startX;

    if (Math.abs(dx) > 5) {
      didDragRef.current = true;
    }

    const raw = dragState.direction === "next" ? -dx / pageWidth : dx / pageWidth;
    targetProgressRef.current = Math.max(0, Math.min(1, raw));
  };

  const finishDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragState || e.pointerId !== dragState.pointerId) return;
    e.currentTarget.releasePointerCapture?.(e.pointerId);

    const elapsed = Math.max(1, performance.now() - dragState.startTime);
    const velocity = targetProgressRef.current / elapsed;
    const threshold = dragState.isCover ? 0.28 : 0.2;
    const committed = didDragRef.current
      ? targetProgressRef.current > threshold || velocity > 0.001
      : true;

    if (committed) {
      if (dragState.direction === "next" && flippedCount < totalSheets) {
        onFlippedCountChange(flippedCount + 1);
      } else if (dragState.direction === "prev" && flippedCount > 0) {
        onFlippedCountChange(flippedCount - 1);
      }
    }

    setDragState(null);
    targetProgressRef.current = 0;
    smoothProgressRef.current = 0;
    setDragProgress(0);
  };

  // Smooth horizontal centering between closed front cover, open spread, and closed back cover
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

  // Dynamic stacked page block thickness on left & right fore-edges
  const leftStackPx = flippedCount > 0 ? Math.min(13, 3 + flippedCount * 2) : 0;
  const rightStackPx = flippedCount < totalSheets ? Math.min(13, 3 + (totalSheets - flippedCount) * 2) : 0;

  // Compact / Mobile Single-Page Reader with swipe + 3D curl turn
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

  // Dynamic anchor for the right-edge sticky index tabs so they ALWAYS sit cleanly outside the cover AND page stack
  const tabsLeftOffset =
    flippedCount === totalSheets
      ? "calc(50% + 8px)"
      : flippedCount === 0
      ? `calc(100% + ${Math.max(12, rightStackPx)}px)`
      : "calc(100% + 8px)";

  const getActiveTabSpread = () => {
    if (isCompact) return Math.floor(mobilePage / 2);
    return flippedCount;
  };

  return (
    <div className="w-full flex flex-col items-center gap-5 select-none overflow-visible">
      {/* Book Stage */}
      {isCompact ? (
        <div
          className="w-full max-w-[440px] mx-auto"
          onTouchStart={handleMobileTouchStart}
          onTouchEnd={handleMobileTouchEnd}
        >
          <div
            className="relative w-full aspect-[3/4] rounded-xl overflow-hidden shadow-[0_30px_70px_-15px_rgba(0,0,0,0.78)] transition-transform duration-300"
            style={{ perspective: "1500px" }}
          >
            {flatFaces.map((face, idx) => {
              const active = idx === mobilePage;
              const isPast = idx < mobilePage;
              return (
                <div
                  key={face.key}
                  className={`absolute inset-0 transition-all ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    face.isCover
                      ? "duration-700 book-hardcover-front"
                      : "duration-500 book-paper-surface text-[#1C1917]"
                  }`}
                  style={{
                    opacity: active ? 1 : 0,
                    transform: active
                      ? "rotateY(0deg) translateX(0)"
                      : isPast
                      ? "rotateY(-24deg) translateX(-14%)"
                      : "rotateY(24deg) translateX(14%)",
                    pointerEvents: active ? "auto" : "none",
                  }}
                >
                  {face.node}
                </div>
              );
            })}
          </div>
          <p className="text-center text-xs text-[#B8ADA3] mt-3">
            Swipe left or right, or tap the tabs and arrows below.
          </p>
        </div>
      ) : (
        <div
          ref={stageRef}
          onPointerMove={handleStagePointerMove}
          onPointerLeave={handleStagePointerLeave}
          className={`relative w-full flex items-center justify-center py-6 px-6 overflow-visible ${
            showSideTabs ? "pr-[108px]" : ""
          }`}
          style={{ perspective: "2400px" }}
        >
          {/* Ambient studio desk shadow pool beneath the book */}
          <div
            aria-hidden="true"
            className={`absolute bottom-2 w-[min(90%,820px)] h-14 rounded-full bg-black/70 blur-2xl transition-all duration-700 pointer-events-none ${
              flippedCount === 0 || flippedCount === totalSheets
                ? "scale-x-55 opacity-75"
                : "scale-x-98 opacity-90"
            }`}
          />

          {/* 3D Tiltable Desk Wrapper */}
          <div
            className="relative w-full max-w-[860px] transition-transform duration-300 ease-out book-preserve-3d overflow-visible"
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
              onPointerLeave={() => {
                if (!dragState) setHoverZone(null);
              }}
              className={`relative w-full aspect-[1.46/1] max-h-[600px] mx-auto book-preserve-3d transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] overflow-visible ${bookCenterShift} ${
                dragState ? "cursor-grabbing" : hoverZone ? "cursor-grab" : "cursor-default"
              }`}
              style={{ touchAction: "pan-y" }}
            >
              {/* Left stacked page-thickness edge (visible whenever at least 1 sheet is flipped) */}
              {flippedCount > 0 && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-[10px] bottom-[10px] rounded-l-[3px] book-stack-left transition-all duration-500"
                  style={{
                    left: flippedCount === totalSheets ? `-${leftStackPx - 2}px` : `${12 - leftStackPx}px`,
                    width: `${leftStackPx}px`,
                    zIndex: flippedCount === totalSheets ? totalSheets + 2 : 0,
                    transform: "translateZ(-1.5px)",
                  }}
                />
              )}

              {/* Left bottom page-thickness lip while book is open */}
              {flippedCount > 0 && flippedCount < totalSheets && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-[12px] right-[50%] rounded-b-[2px] transition-all duration-500"
                  style={{
                    bottom: "4px",
                    height: `${Math.max(4, Math.round(leftStackPx * 0.55))}px`,
                    background:
                      "repeating-linear-gradient(to bottom, #e8dfd0 0px, #e8dfd0 1.5px, #cbbca4 1.5px, #cbbca4 2.5px)",
                    zIndex: 0,
                    transform: "translateZ(-1.5px)",
                  }}
                />
              )}

              {/* Right stacked page-thickness edge (clearly visible on Front Cover & every open spread) */}
              {flippedCount < totalSheets && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-[10px] bottom-[10px] rounded-r-[3px] book-stack-right transition-all duration-500"
                  style={{
                    right: flippedCount === 0 ? `-${Math.max(6, rightStackPx - 3)}px` : `${12 - rightStackPx}px`,
                    width: `${flippedCount === 0 ? Math.max(9, rightStackPx - 1) : rightStackPx}px`,
                    zIndex: flippedCount === 0 ? totalSheets + 2 : 0,
                    transform: "translateZ(-1.5px)",
                  }}
                />
              )}

              {/* Right bottom page-thickness lip while book is open */}
              {flippedCount < totalSheets && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-[50%] right-[12px] rounded-b-[2px] transition-all duration-500"
                  style={{
                    bottom: "4px",
                    height: `${Math.max(4, Math.round(rightStackPx * 0.55))}px`,
                    background:
                      "repeating-linear-gradient(to bottom, #e8dfd0 0px, #e8dfd0 1.5px, #cbbca4 1.5px, #cbbca4 2.5px)",
                    zIndex: 0,
                    transform: "translateZ(-1.5px)",
                  }}
                />
              )}

              {/* Floating subtle edge navigation cue on hover */}
              {!dragState && hoverZone?.side === "right" && flippedCount < totalSheets && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 right-4 flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#1C1512]/90 border border-[#E8793A]/50 text-[#FAF5EC] text-[10px] font-medium shadow-lg book-cue-right"
                  style={{ zIndex: totalSheets + 60, transform: "translateY(-50%) translateZ(26px)" }}
                >
                  <span>Flip</span>
                  <ChevronRight className="w-3 h-3 text-[#FFA873]" />
                </div>
              )}

              {!dragState && hoverZone?.side === "left" && flippedCount > 0 && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-4 flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#1C1512]/90 border border-[#E8793A]/50 text-[#FAF5EC] text-[10px] font-medium shadow-lg book-cue-left"
                  style={{
                    zIndex: totalSheets + 60,
                    transform: "translateY(-50%) translateZ(26px)",
                  }}
                >
                  <ChevronLeft className="w-3 h-3 text-[#FFA873]" />
                  <span>Back</span>
                </div>
              )}

              {/* Right-edge sticky index tabs — ALWAYS positioned cleanly outside the right cover edge */}
              {showSideTabs && (
                <div
                  className="flex flex-col gap-2 absolute top-[8%] transition-[left] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  style={{
                    left: tabsLeftOffset,
                    zIndex: totalSheets + 55,
                    transform: "translateZ(4px)",
                  }}
                  data-no-flip="true"
                >
                  {tabSheets.map((sheet) => {
                    const isActive = flippedCount === sheet.targetSpread;
                    return (
                      <button
                        key={sheet.id}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onFlippedCountChange(sheet.targetSpread!);
                        }}
                        className={`flex items-center justify-start pl-3.5 pr-4 py-1.5 rounded-r-md text-[11px] font-semibold tracking-wide transition-all duration-200 cursor-pointer whitespace-nowrap book-tab-shadow ${
                          isActive
                            ? "translate-x-2 text-[#1C1917]"
                            : "text-[#F7F1E7] hover:translate-x-1.5 opacity-95 hover:opacity-100"
                        }`}
                        style={{
                          backgroundColor: isActive ? "#F5EEE3" : sheet.tabColor || "#362C29",
                          borderTop: "1px solid rgba(255,255,255,0.16)",
                          borderRight: "1px solid rgba(255,255,255,0.16)",
                          borderBottom: "1px solid rgba(0,0,0,0.3)",
                          minWidth: "90px",
                        }}
                        title={`Jump to ${sheet.tabLabel}`}
                      >
                        <span>{sheet.tabLabel}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Physical Stacked 3D Sheets (Rigid Hardcovers + Soft Flexible Inner Paper) */}
              {sheets.map((sheet, i) => {
                const isCoverSheet = Boolean(sheet.isFrontCover || sheet.isBackCover);
                const isDraggingThis = dragState?.sheetIndex === i;
                const isElevated = Boolean(elevatedSheets[i]);
                const isFlipped = i < flippedCount;
                const isTopRight = i === flippedCount && flippedCount < totalSheets;
                const isTopLeft = i === flippedCount - 1 && flippedCount > 0;

                // Subtle hover corner-peel angle on the active outer sheet
                let peelDeg = 0;
                if (!dragState && !reducedMotion && hoverZone) {
                  if (hoverZone.side === "right" && isTopRight) {
                    peelDeg = sheet.isFrontCover ? -4.5 : -9;
                  } else if (hoverZone.side === "left" && isTopLeft) {
                    peelDeg = sheet.isBackCover ? 4.5 : 9;
                  }
                }

                // Exact rotation angle
                let rotationDeg = isFlipped ? -180 : 0;
                if (isDraggingThis && dragState) {
                  rotationDeg =
                    dragState.direction === "next"
                      ? -dragProgress * 180
                      : -180 + dragProgress * 180;
                } else if (peelDeg !== 0) {
                  rotationDeg += peelDeg;
                }

                // Turn curve intensity (0 resting, 1 at 90° mid-air)
                const rad = (Math.abs(rotationDeg) * Math.PI) / 180;
                const turnIntensity = Math.sin(rad);

                // Soft paper flex/curl ONLY for interior pages — covers remain completely rigid
                const isSoftInner = !sheet.isFrontCover && !sheet.isBackCover;
                let dynamicSkewY = 0;
                let dynamicLiftZ = 0;
                let dynamicScaleX = 1;

                if (isDraggingThis && dragState && !dragState.isCover) {
                  // Bend gently toward the edge/corner being grabbed
                  const cornerSign = dragState.grabYRatio >= 0 ? -1 : 1;
                  dynamicSkewY = turnIntensity * 3.2 * cornerSign;
                  dynamicLiftZ = turnIntensity * 20;
                  dynamicScaleX = 1 - turnIntensity * 0.025;
                } else if (isDraggingThis && dragState && dragState.isCover) {
                  // Hardcover stays completely stiff — slight height lift off spine only
                  dynamicLiftZ = turnIntensity * 8;
                } else if (isElevated && isSoftInner) {
                  dynamicLiftZ = 10;
                } else if (peelDeg !== 0 && isSoftInner) {
                  const cornerSign = hoverZone?.corner === "bottom" ? -1 : hoverZone?.corner === "top" ? 1 : 0;
                  dynamicSkewY = cornerSign * 1.1;
                  dynamicLiftZ = 5;
                }

                // Subtle resting Z-stacking depth so pages layer realistically without clipping
                const restZ = isFlipped
                  ? i * 0.45
                  : (totalSheets - i) * 0.45;
                const sheetZ = dynamicLiftZ > 0 ? totalSheets * 0.6 + dynamicLiftZ : restZ;

                // Strict z-index layering so flipping sheets NEVER clip behind covers or disappear
                const zIndex = isDraggingThis
                  ? totalSheets + 45
                  : isElevated
                  ? totalSheets + 30 + (isFlipped ? i : totalSheets - i)
                  : isFlipped
                  ? i + 1
                  : totalSheets - i;

                // Hardcover flips feel firm & weighty; interior paper feels soft & graceful
                const transitionClass = isDraggingThis
                  ? "transition-none"
                  : reducedMotion
                  ? "transition-opacity duration-200"
                  : isCoverSheet
                  ? "transition-transform duration-[950ms] ease-[cubic-bezier(0.28,0.88,0.32,1)]"
                  : "transition-transform duration-[820ms] ease-[cubic-bezier(0.22,1,0.36,1)]";

                // Corner peel fold indicator for active soft inner edge
                const showRightCornerPeel =
                  !dragState &&
                  isTopRight &&
                  hoverZone?.side === "right" &&
                  !sheet.isFrontCover;
                const showLeftCornerPeel =
                  !dragState &&
                  isTopLeft &&
                  hoverZone?.side === "left" &&
                  !sheet.isBackCover;

                return (
                  <div
                    key={sheet.id}
                    className={`absolute top-0 bottom-0 left-1/2 w-1/2 book-preserve-3d ${transitionClass}`}
                    style={{
                      transformOrigin: "left center",
                      transform: `translateZ(${sheetZ}px) rotateY(${rotationDeg}deg) skewY(${dynamicSkewY}deg) scaleX(${dynamicScaleX})`,
                      zIndex,
                    }}
                  >
                    {/* FRONT FACE (right page when unflipped) */}
                    <div
                      className={`absolute inset-0 book-backface-hidden ${
                        sheet.isFrontCover
                          ? "rounded-r-[11px] rounded-l-[3px] overflow-hidden book-hardcover-front"
                          : sheet.isBackCover
                          ? "rounded-r-[11px] rounded-l-[3px] book-board-frame-right"
                          : "pointer-events-auto"
                      }`}
                      style={{ transform: "translateZ(0.6px)" }}
                    >
                      {sheet.isFrontCover ? (
                        <>
                          {sheet.front}
                          {/* Pressed hardcover hinge groove near spine */}
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-y-0 left-[18px] w-[4px]"
                            style={{
                              background:
                                "linear-gradient(to right, rgba(0,0,0,0.55), rgba(255,235,205,0.08), rgba(0,0,0,0.28))",
                            }}
                          />
                          {/* Embossed subtle double border */}
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-3 rounded-r-[7px] rounded-l-[2px] border border-[#E6C79C]/15"
                          />
                        </>
                      ) : (
                        <div className="absolute top-[10px] bottom-[10px] left-0 right-[12px] overflow-hidden rounded-r-[5px] rounded-l-[1px] book-paper-surface text-[#1C1917] shadow-[inset_0_0_0_1px_rgba(120,96,70,0.14),2px_6px_18px_-8px_rgba(0,0,0,0.45)]">
                          {sheet.front}

                          {/* Spine gutter shadow on inner left edge */}
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-y-0 left-0 w-10"
                            style={{
                              background:
                                "linear-gradient(to right, rgba(35,24,14,0.24), rgba(35,24,14,0.07) 45%, transparent)",
                            }}
                          />

                          {/* Dynamic soft paper lighting crest during turn */}
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 transition-opacity duration-150"
                            style={{
                              opacity: isDraggingThis || isElevated ? Math.max(0.05, turnIntensity * 0.78) : 0,
                              background:
                                "linear-gradient(to left, rgba(255,252,244,0.38) 0%, rgba(255,248,236,0.08) 38%, rgba(28,18,10,0.28) 78%, rgba(0,0,0,0.42) 100%)",
                            }}
                          />

                          {/* Interactive corner peel preview (bottom-right default or hovered corner) */}
                          {isTopRight && flippedCount < totalSheets && (
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute right-0 transition-all duration-300 ease-out"
                              style={{
                                top: showRightCornerPeel && hoverZone?.corner === "top" ? 0 : undefined,
                                bottom: showRightCornerPeel && hoverZone?.corner === "top" ? undefined : 0,
                                width: showRightCornerPeel ? "58px" : "24px",
                                height: showRightCornerPeel ? "58px" : "24px",
                                background:
                                  showRightCornerPeel && hoverZone?.corner === "top"
                                    ? "linear-gradient(225deg, #d8cab3 0%, #f5ede0 42%, #ffffff 48%, rgba(25,18,12,0.18) 51%, transparent 62%)"
                                    : "linear-gradient(315deg, #d8cab3 0%, #f5ede0 42%, #ffffff 48%, rgba(25,18,12,0.18) 51%, transparent 62%)",
                                boxShadow: showRightCornerPeel
                                  ? hoverZone?.corner === "top"
                                    ? "-6px 6px 14px rgba(0,0,0,0.16)"
                                    : "-6px -6px 14px rgba(0,0,0,0.16)"
                                  : "none",
                                borderBottomLeftRadius:
                                  showRightCornerPeel && hoverZone?.corner === "top" ? "10px" : undefined,
                                borderTopLeftRadius:
                                  showRightCornerPeel && hoverZone?.corner === "top" ? undefined : "10px",
                              }}
                            />
                          )}
                        </div>
                      )}

                      {/* Hardcover drag shading */}
                      {sheet.isFrontCover && (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 transition-opacity duration-150"
                          style={{
                            opacity: isDraggingThis ? turnIntensity * 0.55 : 0,
                            background:
                              "linear-gradient(to left, rgba(255,245,230,0.18) 0%, rgba(0,0,0,0.38) 100%)",
                          }}
                        />
                      )}
                    </div>

                    {/* BACK FACE (left page when flipped) */}
                    <div
                      className={`absolute inset-0 book-backface-hidden ${
                        sheet.isBackCover
                          ? "rounded-l-[11px] rounded-r-[3px] overflow-hidden book-hardcover-back"
                          : sheet.isFrontCover
                          ? "rounded-l-[11px] rounded-r-[3px] book-board-frame-left"
                          : "pointer-events-auto"
                      }`}
                      style={{ transform: "rotateY(180deg) translateZ(0.6px)" }}
                    >
                      {sheet.isBackCover ? (
                        <>
                          {sheet.back}
                          {/* Pressed hardcover hinge groove near spine */}
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-y-0 right-[18px] w-[4px]"
                            style={{
                              background:
                                "linear-gradient(to left, rgba(0,0,0,0.55), rgba(255,235,205,0.08), rgba(0,0,0,0.28))",
                            }}
                          />
                          {/* Embossed subtle double border */}
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-3 rounded-l-[7px] rounded-r-[2px] border border-[#E6C79C]/15"
                          />
                        </>
                      ) : (
                        <div className="absolute top-[10px] bottom-[10px] right-0 left-[12px] overflow-hidden rounded-l-[5px] rounded-r-[1px] book-paper-surface text-[#1C1917] shadow-[inset_0_0_0_1px_rgba(120,96,70,0.14),-2px_6px_18px_-8px_rgba(0,0,0,0.45)]">
                          {sheet.back}

                          {/* Spine gutter shadow on inner right edge */}
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-y-0 right-0 w-10"
                            style={{
                              background:
                                "linear-gradient(to left, rgba(35,24,14,0.24), rgba(35,24,14,0.07) 45%, transparent)",
                            }}
                          />

                          {/* Dynamic soft paper lighting crest during turn */}
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 transition-opacity duration-150"
                            style={{
                              opacity: isDraggingThis || isElevated ? Math.max(0.05, turnIntensity * 0.78) : 0,
                              background:
                                "linear-gradient(to right, rgba(255,252,244,0.38) 0%, rgba(255,248,236,0.08) 38%, rgba(28,18,10,0.28) 78%, rgba(0,0,0,0.42) 100%)",
                            }}
                          />

                          {/* Interactive corner peel preview on left page */}
                          {isTopLeft && flippedCount > 0 && (
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute left-0 transition-all duration-300 ease-out"
                              style={{
                                top: showLeftCornerPeel && hoverZone?.corner === "top" ? 0 : undefined,
                                bottom: showLeftCornerPeel && hoverZone?.corner === "top" ? undefined : 0,
                                width: showLeftCornerPeel ? "58px" : "24px",
                                height: showLeftCornerPeel ? "58px" : "24px",
                                background:
                                  showLeftCornerPeel && hoverZone?.corner === "top"
                                    ? "linear-gradient(135deg, #d8cab3 0%, #f5ede0 42%, #ffffff 48%, rgba(25,18,12,0.18) 51%, transparent 62%)"
                                    : "linear-gradient(45deg, #d8cab3 0%, #f5ede0 42%, #ffffff 48%, rgba(25,18,12,0.18) 51%, transparent 62%)",
                                boxShadow: showLeftCornerPeel
                                  ? hoverZone?.corner === "top"
                                    ? "6px 6px 14px rgba(0,0,0,0.16)"
                                    : "6px -6px 14px rgba(0,0,0,0.16)"
                                  : "none",
                                borderBottomRightRadius:
                                  showLeftCornerPeel && hoverZone?.corner === "top" ? "10px" : undefined,
                                borderTopRightRadius:
                                  showLeftCornerPeel && hoverZone?.corner === "top" ? undefined : "10px",
                              }}
                            />
                          )}
                        </div>
                      )}

                      {/* Hardcover drag shading */}
                      {sheet.isBackCover && (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 transition-opacity duration-150"
                          style={{
                            opacity: isDraggingThis ? turnIntensity * 0.55 : 0,
                            background:
                              "linear-gradient(to right, rgba(255,245,230,0.18) 0%, rgba(0,0,0,0.38) 100%)",
                          }}
                        />
                      )}
                    </div>
                  </div>
                );
              })}

              {/* Center binding crease line visible while book is open */}
              {flippedCount > 0 && flippedCount < totalSheets && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-[6px] bottom-[6px] left-1/2 -translate-x-1/2 w-[5px]"
                  style={{
                    zIndex: totalSheets + 25,
                    transform: "translateX(-50%) translateZ(2px)",
                    background:
                      "linear-gradient(to right, rgba(16,10,6,0.42), rgba(255,248,236,0.14), rgba(16,10,6,0.42))",
                  }}
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* Horizontal Index Tab Bar on Compact / Tablet viewports where side tabs hide */}
      {(isCompact || !showSideTabs) && (
        <div
          className="flex flex-wrap items-center justify-center gap-1.5 max-w-[760px] px-2"
          data-no-flip="true"
        >
          {tabSheets.map((sheet) => {
            const isActive = getActiveTabSpread() === sheet.targetSpread;
            return (
              <button
                key={sheet.id}
                type="button"
                onClick={() => {
                  const target = sheet.targetSpread!;
                  if (isCompact) {
                    onMobilePageChange(target === 0 ? 0 : Math.min(totalFaces - 1, target * 2 - 1));
                  } else {
                    onFlippedCountChange(target);
                  }
                }}
                className={`px-3 py-1 rounded-md text-[11px] font-semibold transition-all cursor-pointer whitespace-nowrap border ${
                  isActive
                    ? "bg-[#F5EEE3] text-[#1C1917] border-[#F5EEE3]"
                    : "text-[#F3EDE7] border-white/10 opacity-85 hover:opacity-100"
                }`}
                style={
                  isActive
                    ? undefined
                    : { backgroundColor: sheet.tabColor || "#362C29" }
                }
              >
                {sheet.tabLabel}
              </button>
            );
          })}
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
            <span>Drag corner or arrow keys</span>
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
