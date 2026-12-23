import React, { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { ChevronLeft, ChevronRight, RotateCcw, Compass, Search, X } from "lucide-react";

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

export interface FlipbookSearchItem {
  id: string;
  title: string;
  pageRange: string;
  keywords: string;
  spread: number;
  mobilePage: number;
  accentColor: string;
}

interface Flipbook3DProps {
  sheets: FlipbookSheet[];
  flippedCount: number;
  onFlippedCountChange: (count: number) => void;
  /** Single-page index used on mobile viewports (< 860px) */
  mobilePage: number;
  onMobilePageChange: (page: number) => void;
  /** Optional indexed chapters & GIF demos for quick search + thumbnail strip */
  searchItems?: FlipbookSearchItem[];
  /** Adjusts outer controls, progress bar, search box, and thumbnails for sunlit daylight desk */
  lightMode?: boolean;
}

interface Point {
  x: number;
  y: number;
}

interface CurlState {
  sheetIndex: number;
  direction: "next" | "prev";
  /** Origin outer corner in virtual right-page coords (always x = W, y = 0 or H) */
  cornerIsTop: boolean;
  /** Pulled corner position in virtual right-page coords (spine is x = 0, outer edge is x = W) */
  cursor: Point;
  /** true while hovering (subtle preview), false while dragging or animating */
  isHover?: boolean;
  /** true while auto-completing or snapping back via rAF */
  isAnimating?: boolean;
}

interface CoverDragState {
  pointerId: number;
  startX: number;
  startTime: number;
  direction: "next" | "prev";
  sheetIndex: number;
}

const BOARD_INSET_X = 12;
const BOARD_INSET_Y = 10;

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

/** Clamp pulled corner against the two stitched spine anchor circles so paper never detaches */
function clampCornerToSpine(
  raw: Point,
  W: number,
  H: number,
  cornerIsTop: boolean
): Point {
  let x = Math.min(W - 1.5, Math.max(-W, raw.x));
  let y = raw.y;

  const anchorSame: Point = { x: 0, y: cornerIsTop ? 0 : H };
  const anchorOpp: Point = { x: 0, y: cornerIsTop ? H : 0 };
  const diag = Math.hypot(W, H);

  // Tether 1: same-side spine corner (max distance = page width W)
  const dx1 = x - anchorSame.x;
  const dy1 = y - anchorSame.y;
  const d1 = Math.hypot(dx1, dy1);
  if (d1 > W && d1 > 0.001) {
    x = anchorSame.x + (dx1 / d1) * W;
    y = anchorSame.y + (dy1 / d1) * W;
  }

  // Tether 2: opposite-side spine corner (max distance = page diagonal)
  const dx2 = x - anchorOpp.x;
  const dy2 = y - anchorOpp.y;
  const d2 = Math.hypot(dx2, dy2);
  if (d2 > diag && d2 > 0.001) {
    x = anchorOpp.x + (dx2 / d2) * diag;
    y = anchorOpp.y + (dy2 / d2) * diag;
  }

  return { x, y };
}

/** Sutherland-Hodgman single half-plane clip of rectangle [0..W, 0..H] */
function clipRectByHalfPlane(
  W: number,
  H: number,
  M: Point,
  n: Point,
  keepSide: "le" | "ge"
): Point[] {
  const rect: Point[] = [
    { x: 0, y: 0 },
    { x: W, y: 0 },
    { x: W, y: H },
    { x: 0, y: H },
  ];

  const evalDist = (p: Point) => (p.x - M.x) * n.x + (p.y - M.y) * n.y;
  const inside = (d: number) => (keepSide === "le" ? d <= 0.001 : d >= -0.001);

  const out: Point[] = [];
  for (let i = 0; i < rect.length; i++) {
    const a = rect[i];
    const b = rect[(i + 1) % rect.length];
    const da = evalDist(a);
    const db = evalDist(b);
    const aIn = inside(da);
    const bIn = inside(db);

    if (aIn && bIn) {
      out.push(b);
    } else if (aIn && !bIn) {
      const denom = da - db;
      const t = Math.abs(denom) > 1e-6 ? da / denom : 0;
      out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
    } else if (!aIn && bIn) {
      const denom = da - db;
      const t = Math.abs(denom) > 1e-6 ? da / denom : 0;
      out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
      out.push(b);
    }
  }
  return out;
}

function toPolygonCss(points: Point[]): string {
  if (points.length < 3) return "polygon(0 0, 0 0, 0 0)";
  return `polygon(${points.map((p) => `${p.x.toFixed(1)}px ${p.y.toFixed(1)}px`).join(", ")})`;
}

/** Smooth soft paper arc interpolation for automatic clicks / arrow keys / release snap */
function samplePaperArc(
  start: Point,
  end: Point,
  t: number,
  H: number,
  cornerIsTop: boolean,
  W: number
): Point {
  // Ease in-out cubic for silky organic hand-released feel
  const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const liftSign = cornerIsTop ? 1 : -1;
  const lift = Math.sin(e * Math.PI) * Math.min(54, H * 0.13) * liftSign;
  const raw = {
    x: start.x + (end.x - start.x) * e,
    y: start.y + (end.y - start.y) * e + lift,
  };
  return clampCornerToSpine(raw, W, H, cornerIsTop);
}

export const Flipbook3D: React.FC<Flipbook3DProps> = ({
  sheets,
  flippedCount,
  onFlippedCountChange,
  mobilePage,
  onMobilePageChange,
  searchItems = [],
  lightMode = false,
}) => {
  const totalSheets = sheets.length;
  const totalFaces = totalSheets * 2;
  const reducedMotion = usePrefersReducedMotion();
  const { isCompact, showSideTabs } = useViewportFlags();

  const [searchQuery, setSearchQuery] = useState("");
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return searchItems.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.pageRange.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q)
    );
  }, [searchItems, searchQuery]);

  const stageRef = useRef<HTMLDivElement>(null);
  const bookRef = useRef<HTMLDivElement>(null);
  const [bookSize, setBookSize] = useState<{ w: number; h: number }>({ w: 860, h: 589 });
  const [tilt, setTilt] = useState<{ rx: number; ry: number }>({ rx: 0, ry: 0 });
  const [tiltEnabled, setTiltEnabled] = useState(true);

  // Rigid hardcover drag state (Front Cover / Back Cover)
  const [coverDrag, setCoverDrag] = useState<CoverDragState | null>(null);
  const [coverDragProgress, setCoverDragProgress] = useState(0);
  const coverTargetRef = useRef(0);
  const coverSmoothRef = useRef(0);
  const coverRafRef = useRef<number | null>(null);

  // Soft interior paper curl state (Pages 02–09)
  const [curlState, setCurlState] = useState<CurlState | null>(null);
  const curlStateRef = useRef<CurlState | null>(null);
  curlStateRef.current = curlState;
  const curlDragActiveRef = useRef<{
    pointerId: number;
    sheetIndex: number;
    direction: "next" | "prev";
    cornerIsTop: boolean;
    startX: number;
    startY: number;
    startTime: number;
    moved: boolean;
    target: Point;
    current: Point;
  } | null>(null);
  const curlRafRef = useRef<number | null>(null);
  const curlAnimRafRef = useRef<number | null>(null);

  // Hover cue for rigid covers or soft corners
  const [hoverSide, setHoverSide] = useState<"left" | "right" | null>(null);

  // Track rigid cover animation elevation so it stays cleanly on top while swinging
  const [elevatedCovers, setElevatedCovers] = useState<Record<number, boolean>>({});
  const prevFlippedRef = useRef(flippedCount);
  const elevateTimersRef = useRef<number[]>([]);

  useEffect(() => {
    const updateSize = () => {
      if (!bookRef.current) return;
      const rect = bookRef.current.getBoundingClientRect();
      if (rect.width > 50 && rect.height > 50) {
        setBookSize({ w: rect.width, h: rect.height });
      }
    };
    updateSize();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(updateSize) : null;
    if (bookRef.current && ro) ro.observe(bookRef.current);
    window.addEventListener("resize", updateSize);
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", updateSize);
    };
  }, [isCompact]);

  useEffect(() => {
    const prev = prevFlippedRef.current;
    if (prev !== flippedCount) {
      const start = Math.min(prev, flippedCount);
      const end = Math.max(prev, flippedCount);
      setElevatedCovers((curr) => {
        const next = { ...curr };
        for (let idx = start; idx < end; idx++) next[idx] = true;
        return next;
      });
      const timer = window.setTimeout(() => {
        setElevatedCovers((curr) => {
          const next = { ...curr };
          for (let idx = start; idx < end; idx++) delete next[idx];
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
      if (coverRafRef.current !== null) cancelAnimationFrame(coverRafRef.current);
      if (curlRafRef.current !== null) cancelAnimationFrame(curlRafRef.current);
      if (curlAnimRafRef.current !== null) cancelAnimationFrame(curlAnimRafRef.current);
    };
  }, []);

  // Rigid hardcover damped spring loop
  useEffect(() => {
    if (!coverDrag) {
      if (coverRafRef.current !== null) {
        cancelAnimationFrame(coverRafRef.current);
        coverRafRef.current = null;
      }
      return;
    }
    const tick = () => {
      const diff = coverTargetRef.current - coverSmoothRef.current;
      coverSmoothRef.current += diff * 0.2;
      if (Math.abs(diff) < 0.001) coverSmoothRef.current = coverTargetRef.current;
      setCoverDragProgress(coverSmoothRef.current);
      coverRafRef.current = requestAnimationFrame(tick);
    };
    coverRafRef.current = requestAnimationFrame(tick);
    return () => {
      if (coverRafRef.current !== null) {
        cancelAnimationFrame(coverRafRef.current);
        coverRafRef.current = null;
      }
    };
  }, [coverDrag]);

  const pageW = Math.max(120, bookSize.w / 2 - BOARD_INSET_X);
  const pageH = Math.max(160, bookSize.h - BOARD_INSET_Y * 2);

  const isSheetCover = useCallback(
    (idx: number) => {
      const s = sheets[idx];
      return Boolean(s?.isFrontCover || s?.isBackCover);
    },
    [sheets]
  );

  const cancelCurlAnimations = useCallback(() => {
    if (curlRafRef.current !== null) {
      cancelAnimationFrame(curlRafRef.current);
      curlRafRef.current = null;
    }
    if (curlAnimRafRef.current !== null) {
      cancelAnimationFrame(curlAnimRafRef.current);
      curlAnimRafRef.current = null;
    }
  }, []);

  /** Launch a smooth soft-paper arc turn for an interior sheet */
  const animateSoftPaper = useCallback(
    (
      sheetIndex: number,
      direction: "next" | "prev",
      cornerIsTop: boolean,
      startCursor: Point,
      endCursor: Point,
      commitFlippedCount: number | null,
      durationMs = 660
    ) => {
      cancelCurlAnimations();
      setHoverSide(null);

      if (reducedMotion) {
        setCurlState(null);
        if (commitFlippedCount !== null) {
          onFlippedCountChange(commitFlippedCount);
        }
        return;
      }

      const startTime = performance.now();
      const step = () => {
        const elapsed = performance.now() - startTime;
        const t = Math.min(1, elapsed / durationMs);
        const pos = samplePaperArc(startCursor, endCursor, t, pageH, cornerIsTop, pageW);
        setCurlState({
          sheetIndex,
          direction,
          cornerIsTop,
          cursor: pos,
          isAnimating: true,
        });

        if (t < 1) {
          curlAnimRafRef.current = requestAnimationFrame(step);
        } else {
          curlAnimRafRef.current = null;
          if (commitFlippedCount !== null) {
            onFlippedCountChange(commitFlippedCount);
          }
          setCurlState(null);
        }
      };
      curlAnimRafRef.current = requestAnimationFrame(step);
    },
    [cancelCurlAnimations, reducedMotion, pageH, pageW, onFlippedCountChange]
  );

  const goNext = useCallback(() => {
    if (isCompact) {
      onMobilePageChange(Math.min(totalFaces - 1, mobilePage + 1));
      return;
    }
    if (flippedCount >= totalSheets || curlAnimRafRef.current !== null) return;

    const sheetIndex = flippedCount;
    if (isSheetCover(sheetIndex)) {
      cancelCurlAnimations();
      setCurlState(null);
      onFlippedCountChange(flippedCount + 1);
    } else {
      const start =
        curlStateRef.current?.sheetIndex === sheetIndex && curlStateRef.current.direction === "next"
          ? curlStateRef.current.cursor
          : { x: pageW - 2, y: pageH };
      animateSoftPaper(
        sheetIndex,
        "next",
        false,
        start,
        { x: -pageW, y: pageH },
        flippedCount + 1,
        660
      );
    }
  }, [
    isCompact,
    mobilePage,
    totalFaces,
    onMobilePageChange,
    flippedCount,
    totalSheets,
    isSheetCover,
    cancelCurlAnimations,
    onFlippedCountChange,
    pageW,
    pageH,
    animateSoftPaper,
  ]);

  const goPrev = useCallback(() => {
    if (isCompact) {
      onMobilePageChange(Math.max(0, mobilePage - 1));
      return;
    }
    if (flippedCount <= 0 || curlAnimRafRef.current !== null) return;

    const sheetIndex = flippedCount - 1;
    if (isSheetCover(sheetIndex)) {
      cancelCurlAnimations();
      setCurlState(null);
      onFlippedCountChange(flippedCount - 1);
    } else {
      const start =
        curlStateRef.current?.sheetIndex === sheetIndex && curlStateRef.current.direction === "prev"
          ? curlStateRef.current.cursor
          : { x: pageW - 2, y: pageH };
      animateSoftPaper(
        sheetIndex,
        "prev",
        false,
        start,
        { x: -pageW, y: pageH },
        flippedCount - 1,
        660
      );
    }
  }, [
    isCompact,
    mobilePage,
    onMobilePageChange,
    flippedCount,
    isSheetCover,
    cancelCurlAnimations,
    onFlippedCountChange,
    pageW,
    pageH,
    animateSoftPaper,
  ]);

  const goCover = useCallback(() => {
    cancelCurlAnimations();
    setCurlState(null);
    if (isCompact) onMobilePageChange(0);
    else onFlippedCountChange(0);
  }, [cancelCurlAnimations, isCompact, onMobilePageChange, onFlippedCountChange]);

  const jumpToSpread = useCallback(
    (target: number) => {
      if (isCompact) {
        onMobilePageChange(target === 0 ? 0 : Math.min(totalFaces - 1, target * 2 - 1));
        return;
      }
      if (target === flippedCount) return;
      if (target === flippedCount + 1) {
        goNext();
      } else if (target === flippedCount - 1) {
        goPrev();
      } else {
        cancelCurlAnimations();
        setCurlState(null);
        onFlippedCountChange(target);
      }
    },
    [
      isCompact,
      onMobilePageChange,
      totalFaces,
      flippedCount,
      goNext,
      goPrev,
      cancelCurlAnimations,
      onFlippedCountChange,
    ]
  );

  // Keyboard navigation
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (document.body.dataset.clipLightboxOpen === "true") return;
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
        cancelCurlAnimations();
        setCurlState(null);
        if (isCompact) onMobilePageChange(totalFaces - 1);
        else onFlippedCountChange(totalSheets);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [
    goNext,
    goPrev,
    goCover,
    cancelCurlAnimations,
    isCompact,
    onMobilePageChange,
    totalFaces,
    onFlippedCountChange,
    totalSheets,
  ]);

  // Subtle 3D desk mouse-rotation parallax
  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (
      !tiltEnabled ||
      reducedMotion ||
      coverDrag ||
      curlDragActiveRef.current ||
      isCompact
    ) {
      return;
    }
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setTilt({
      rx: Number((-ny * 3.8).toFixed(2)),
      ry: Number((nx * 4.8).toFixed(2)),
    });
  };

  const handleStagePointerLeave = () => {
    setHoverSide(null);
    if (!curlDragActiveRef.current && curlStateRef.current?.isHover) {
      setCurlState(null);
    }
    if (!coverDrag) {
      setTilt({ rx: 0, ry: 0 });
    }
  };

  const isInteractiveTarget = (target: EventTarget | null): boolean => {
    if (!(target instanceof HTMLElement)) return false;
    return Boolean(target.closest("button, a, input, select, textarea, [data-no-flip='true']"));
  };

  /** Convert client pointer into virtual right-page coordinates for soft curl math */
  const toVirtualCurlPoint = useCallback(
    (clientX: number, clientY: number, direction: "next" | "prev", cornerIsTop: boolean): Point => {
      const rect = bookRef.current?.getBoundingClientRect();
      if (!rect) return { x: pageW - 2, y: cornerIsTop ? 0 : pageH };

      const localX = clientX - rect.left;
      const localY = clientY - rect.top - BOARD_INSET_Y;
      const clampedY = Math.max(-pageH * 0.2, Math.min(pageH * 1.2, localY));

      if (direction === "next") {
        const rightLocalX = localX - rect.width / 2;
        return clampCornerToSpine({ x: rightLocalX, y: clampedY }, pageW, pageH, cornerIsTop);
      }
      // For left-to-right pull, mirror horizontally around the spine
      const leftLocalX = localX - BOARD_INSET_X;
      const virtualX = pageW - leftLocalX;
      return clampCornerToSpine({ x: virtualX, y: clampedY }, pageW, pageH, cornerIsTop);
    },
    [pageW, pageH]
  );

  // Hover soft corner-peel preview
  const handleBookPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    // 1. Active rigid cover drag
    if (coverDrag && e.pointerId === coverDrag.pointerId) {
      const rect = bookRef.current?.getBoundingClientRect();
      const hw = rect ? rect.width / 2 : 410;
      const dx = e.clientX - coverDrag.startX;
      const raw = coverDrag.direction === "next" ? -dx / hw : dx / hw;
      coverTargetRef.current = Math.max(0, Math.min(1, raw));
      return;
    }

    // 2. Active soft interior paper curl drag
    const active = curlDragActiveRef.current;
    if (active && e.pointerId === active.pointerId) {
      if (Math.hypot(e.clientX - active.startX, e.clientY - active.startY) > 5) {
        active.moved = true;
      }
      active.target = toVirtualCurlPoint(e.clientX, e.clientY, active.direction, active.cornerIsTop);
      return;
    }

    // 3. Idle hover corner-peel preview
    if (isCompact || curlAnimRafRef.current !== null || isInteractiveTarget(e.target)) {
      setHoverSide(null);
      if (curlStateRef.current?.isHover) setCurlState(null);
      return;
    }

    const rect = bookRef.current?.getBoundingClientRect();
    if (!rect) return;
    const xRatio = (e.clientX - rect.left) / rect.width;
    const yRatio = (e.clientY - rect.top) / rect.height;

    const isRightZone =
      flippedCount === 0
        ? xRatio >= 0.7 && xRatio <= 1.04
        : flippedCount < totalSheets && xRatio >= 0.76 && xRatio <= 1.04;
    const isLeftZone =
      flippedCount === totalSheets
        ? xRatio >= -0.04 && xRatio <= 0.3
        : flippedCount > 0 && xRatio >= -0.04 && xRatio <= 0.24;

    if (isRightZone) {
      setHoverSide("right");
      const sheetIndex = flippedCount;
      if (!isSheetCover(sheetIndex)) {
        const cornerIsTop = yRatio < 0.45;
        const rawPt = {
          x: pageW - 64,
          y: cornerIsTop ? 26 : pageH - 26,
        };
        const cornerPt = clampCornerToSpine(rawPt, pageW, pageH, cornerIsTop);
        setCurlState({
          sheetIndex,
          direction: "next",
          cornerIsTop,
          cursor: cornerPt,
          isHover: true,
        });
      } else if (curlStateRef.current?.isHover) {
        setCurlState(null);
      }
    } else if (isLeftZone) {
      setHoverSide("left");
      const sheetIndex = flippedCount - 1;
      if (!isSheetCover(sheetIndex)) {
        const cornerIsTop = yRatio < 0.45;
        const rawPt = {
          x: pageW - 64,
          y: cornerIsTop ? 26 : pageH - 26,
        };
        const cornerPt = clampCornerToSpine(rawPt, pageW, pageH, cornerIsTop);
        setCurlState({
          sheetIndex,
          direction: "prev",
          cornerIsTop,
          cursor: cornerPt,
          isHover: true,
        });
      } else if (curlStateRef.current?.isHover) {
        setCurlState(null);
      }
    } else {
      setHoverSide(null);
      if (curlStateRef.current?.isHover) {
        setCurlState(null);
      }
    }
  };

  const handleBookPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isCompact) return;
    if (e.button !== 0 && e.pointerType === "mouse") return;
    if (isInteractiveTarget(e.target)) return;
    if (curlAnimRafRef.current !== null) return;

    const rect = bookRef.current?.getBoundingClientRect();
    if (!rect) return;
    const xRatio = (e.clientX - rect.left) / rect.width;
    const yRatio = (e.clientY - rect.top) / rect.height;

    let direction: "next" | "prev";
    let sheetIndex: number;

    if (flippedCount === 0) {
      direction = "next";
      sheetIndex = 0;
    } else if (flippedCount === totalSheets) {
      direction = "prev";
      sheetIndex = totalSheets - 1;
    } else if (xRatio >= 0.5) {
      direction = "next";
      sheetIndex = flippedCount;
    } else {
      direction = "prev";
      sheetIndex = flippedCount - 1;
    }

    e.currentTarget.setPointerCapture?.(e.pointerId);
    setHoverSide(null);

    // Rigid hardcover branch
    if (isSheetCover(sheetIndex)) {
      cancelCurlAnimations();
      setCurlState(null);
      coverTargetRef.current = 0;
      coverSmoothRef.current = 0;
      setCoverDragProgress(0);
      setCoverDrag({
        pointerId: e.pointerId,
        startX: e.clientX,
        startTime: performance.now(),
        direction,
        sheetIndex,
      });
      return;
    }

    // Soft interior paper curl drag branch (real damped pointer tracking!)
    cancelCurlAnimations();
    const cornerIsTop = yRatio < 0.44;
    const initialCorner =
      curlStateRef.current?.isHover &&
      curlStateRef.current.sheetIndex === sheetIndex &&
      curlStateRef.current.direction === direction
        ? curlStateRef.current.cursor
        : { x: pageW - 2, y: cornerIsTop ? 0 : pageH };

    const target = toVirtualCurlPoint(e.clientX, e.clientY, direction, cornerIsTop);
    curlDragActiveRef.current = {
      pointerId: e.pointerId,
      sheetIndex,
      direction,
      cornerIsTop,
      startX: e.clientX,
      startY: e.clientY,
      startTime: performance.now(),
      moved: false,
      target,
      current: initialCorner,
    };

    const tick = () => {
      const st = curlDragActiveRef.current;
      if (!st) return;
      st.current = {
        x: st.current.x + (st.target.x - st.current.x) * 0.28,
        y: st.current.y + (st.target.y - st.current.y) * 0.28,
      };
      setCurlState({
        sheetIndex: st.sheetIndex,
        direction: st.direction,
        cornerIsTop: st.cornerIsTop,
        cursor: st.current,
        isHover: false,
      });
      curlRafRef.current = requestAnimationFrame(tick);
    };
    curlRafRef.current = requestAnimationFrame(tick);
  };

  const finishPointer = (e: React.PointerEvent<HTMLDivElement>) => {
    // 1. Finish rigid cover drag
    if (coverDrag && e.pointerId === coverDrag.pointerId) {
      e.currentTarget.releasePointerCapture?.(e.pointerId);
      const elapsed = Math.max(1, performance.now() - coverDrag.startTime);
      const velocity = coverTargetRef.current / elapsed;
      const moved = Math.abs(e.clientX - coverDrag.startX) > 6;
      const committed = moved
        ? coverTargetRef.current > 0.26 || velocity > 0.001
        : true;

      if (committed) {
        if (coverDrag.direction === "next" && flippedCount < totalSheets) {
          onFlippedCountChange(flippedCount + 1);
        } else if (coverDrag.direction === "prev" && flippedCount > 0) {
          onFlippedCountChange(flippedCount - 1);
        }
      }
      setCoverDrag(null);
      coverTargetRef.current = 0;
      coverSmoothRef.current = 0;
      setCoverDragProgress(0);
      return;
    }

    // 2. Finish soft interior paper curl drag (with smooth arc completion or gentle spring return)
    const active = curlDragActiveRef.current;
    if (active && e.pointerId === active.pointerId) {
      e.currentTarget.releasePointerCapture?.(e.pointerId);
      if (curlRafRef.current !== null) {
        cancelAnimationFrame(curlRafRef.current);
        curlRafRef.current = null;
      }
      curlDragActiveRef.current = null;

      const progress = Math.max(0, Math.min(1, (pageW - active.current.x) / (2 * pageW)));
      const elapsed = Math.max(1, performance.now() - active.startTime);
      const velocity = progress / elapsed;
      const committed = active.moved ? progress > 0.18 || velocity > 0.00085 : true;

      if (committed) {
        const nextCount =
          active.direction === "next"
            ? Math.min(totalSheets, flippedCount + 1)
            : Math.max(0, flippedCount - 1);
        const remainingDur = Math.max(280, Math.round((1 - progress) * 620));
        animateSoftPaper(
          active.sheetIndex,
          active.direction,
          active.cornerIsTop,
          active.current,
          { x: -pageW, y: active.cornerIsTop ? 0 : pageH },
          nextCount,
          remainingDur
        );
      } else {
        animateSoftPaper(
          active.sheetIndex,
          active.direction,
          active.cornerIsTop,
          active.current,
          { x: pageW - 2, y: active.cornerIsTop ? 0 : pageH },
          null,
          340
        );
      }
    }
  };

  // Horizontal book centering between closed front cover, open spread, and closed back cover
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

  const leftStackPx = flippedCount > 0 ? Math.min(15, 3 + flippedCount * 1.6) : 0;
  const rightStackPx =
    flippedCount < totalSheets ? Math.min(15, 3 + (totalSheets - flippedCount) * 1.6) : 0;

  const tabsLeftOffset =
    flippedCount === totalSheets
      ? "calc(50% + 8px)"
      : flippedCount === 0
      ? `calc(100% + ${Math.max(12, rightStackPx)}px)`
      : "calc(100% + 8px)";

  const tabSheets = React.useMemo(
    () => sheets.filter((sheet) => sheet.tabLabel && typeof sheet.targetSpread === "number"),
    [sheets]
  );

  // Mobile single-page reader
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

  const getActiveTabSpread = () => (isCompact ? Math.floor(mobilePage / 2) : flippedCount);

  /** Compute real geometric peel polygons & rigid flap transform for active interior paper curl */
  const renderSoftCurlOverlay = () => {
    if (!curlState || isCompact || flippedCount === 0 || flippedCount === totalSheets) return null;
    const activeSheet = sheets[curlState.sheetIndex];
    if (!activeSheet || activeSheet.isFrontCover || activeSheet.isBackCover) return null;

    const W = pageW;
    const H = pageH;
    const O: Point = { x: W, y: curlState.cornerIsTop ? 0 : H };
    const C = clampCornerToSpine(curlState.cursor, W, H, curlState.cornerIsTop);
    const dx = O.x - C.x;
    const dy = O.y - C.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 1.5) return null;

    const n: Point = { x: dx / dist, y: dy / dist };
    const M: Point = { x: (O.x + C.x) / 2, y: (O.y + C.y) / 2 };
    const alpha = Math.atan2(n.y, n.x);
    const progress = Math.max(0, Math.min(1, (W - C.x) / (2 * W)));
    const shadeIntensity = Math.sin(progress * Math.PI);

    // Angle in degrees for directional cylindrical highlight perpendicular to the fold line
    const gradAngleRad = alpha;
    const gradDeg = (gradAngleRad * 180) / Math.PI + 90;

    if (curlState.direction === "next") {
      // Peeling RIGHT page over to the LEFT
      const underSheet = sheets[curlState.sheetIndex + 1];
      const frontClip = clipRectByHalfPlane(W, H, M, n, "le");

      // Back face visible polygon in back-page local coords
      const nB: Point = { x: -n.x, y: n.y };
      const MB: Point = { x: W - M.x, y: M.y };
      const backClip = clipRectByHalfPlane(W, H, MB, nB, "ge");

      // Pure rigid transform positioning back-page seamlessly glued along the fold line
      const d0 = (W - M.x) * n.x + (0 - M.y) * n.y;
      const tx = W - 2 * d0 * n.x;
      const ty = 0 - 2 * d0 * n.y;

      // Cast shadow on the revealed underlying right page along fold line
      const shadowClip = clipRectByHalfPlane(W, H, M, n, "ge");

      return (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[10px] bottom-[10px] left-1/2 overflow-visible"
          style={{ width: `${W}px`, height: `${H}px`, zIndex: totalSheets + 46, transform: "translateZ(6px)" }}
        >
          {/* Underlying revealed right page with soft shadow falling from curled paper */}
          {underSheet && (
            <div
              className="absolute inset-0 overflow-hidden rounded-r-[5px] rounded-l-[1px] book-paper-surface text-[#1C1917]"
              style={{ clipPath: toPolygonCss(shadowClip) }}
            >
              {underSheet.front}
              <div
                className="absolute inset-y-0 left-0 w-10"
                style={{
                  background:
                    "linear-gradient(to right, rgba(35,24,14,0.24), rgba(35,24,14,0.07) 45%, transparent)",
                }}
              />
              {/* Curved soft drop shadow cast onto underlying page */}
              <div
                className="absolute inset-0"
                style={{
                  background: `linear-gradient(${gradDeg}deg, rgba(24,16,8,0.42) 0%, rgba(24,16,8,0.12) 45%, transparent 78%)`,
                  opacity: Math.max(0.22, Math.min(0.85, 0.25 + shadeIntensity * 0.65)),
                }}
              />
            </div>
          )}

          {/* Remaining flat spine-side half of the turning right page */}
          <div
            className="absolute inset-0 overflow-hidden rounded-r-[5px] rounded-l-[1px] book-paper-surface text-[#1C1917]"
            style={{ clipPath: toPolygonCss(frontClip) }}
          >
            {activeSheet.front}
            <div
              className="absolute inset-y-0 left-0 w-10"
              style={{
                background:
                  "linear-gradient(to right, rgba(35,24,14,0.24), rgba(35,24,14,0.07) 45%, transparent)",
              }}
            />
            <div
              className="absolute inset-0"
              style={{
                background: `linear-gradient(${gradDeg}deg, transparent 58%, rgba(28,18,10,0.22) 100%)`,
                opacity: 0.2 + shadeIntensity * 0.6,
              }}
            />
          </div>

          {/* Real curling backside flap with floating soft paper drop shadow */}
          <div
            className="absolute inset-0 overflow-visible"
            style={{
              filter: `drop-shadow(${-4 - shadeIntensity * 12}px ${4 + shadeIntensity * 8}px ${10 + shadeIntensity * 14}px rgba(15,10,6,${0.24 + shadeIntensity * 0.24}))`,
            }}
          >
            <div
              className="absolute top-0 left-0 overflow-hidden rounded-l-[5px] rounded-r-[1px] book-paper-surface text-[#1C1917]"
              style={{
                width: `${W}px`,
                height: `${H}px`,
                transformOrigin: "0 0",
                transform: `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px) rotate(${(2 * alpha).toFixed(4)}rad)`,
                clipPath: toPolygonCss(backClip),
              }}
            >
              {activeSheet.back}
              {/* Spine gutter shadow */}
              <div
                className="absolute inset-y-0 right-0 w-10"
                style={{
                  background:
                    "linear-gradient(to left, rgba(35,24,14,0.24), rgba(35,24,14,0.07) 45%, transparent)",
                }}
              />
              {/* Cylindrical paper highlight sheen curving across the turned backside */}
              <div
                className="absolute inset-0"
                style={{
                  background: `linear-gradient(${gradDeg + 180}deg, rgba(28,18,10,0.16) 0%, rgba(255,253,248,0.48) 18%, rgba(255,250,242,0.06) 46%, rgba(28,18,10,0.12) 100%)`,
                  opacity: Math.max(0.32, 0.35 + shadeIntensity * 0.65),
                }}
              />
            </div>
          </div>
        </div>
      );
    }

    // direction === "prev" — peeling LEFT page softly back over to the RIGHT
    const underLeftSheet = sheets[curlState.sheetIndex - 1];
    const nL: Point = { x: -n.x, y: n.y };
    const ML: Point = { x: W - M.x, y: M.y };

    const backRemainingClip = clipRectByHalfPlane(W, H, ML, nL, "le");
    const underShadowClip = clipRectByHalfPlane(W, H, ML, nL, "ge");

    // Front face visible polygon in front-page local coords
    const frontClip = clipRectByHalfPlane(W, H, M, n, "ge");

    // Rigid transform placing peeled front page seamlessly onto right side
    const d0 = (0 - M.x) * n.x + (0 - M.y) * n.y;
    const tx = W - (0 - 2 * d0 * n.x);
    const ty = 0 - 2 * d0 * n.y;

    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[10px] bottom-[10px] overflow-visible"
        style={{
          left: `${BOARD_INSET_X}px`,
          width: `${W}px`,
          height: `${H}px`,
          zIndex: totalSheets + 46,
          transform: "translateZ(6px)",
        }}
      >
        {/* Underlying revealed left page */}
        {underLeftSheet && (
          <div
            className="absolute inset-0 overflow-hidden rounded-l-[5px] rounded-r-[1px] book-paper-surface text-[#1C1917]"
            style={{ clipPath: toPolygonCss(underShadowClip) }}
          >
            {underLeftSheet.back}
            <div
              className="absolute inset-y-0 right-0 w-10"
              style={{
                background:
                  "linear-gradient(to left, rgba(35,24,14,0.24), rgba(35,24,14,0.07) 45%, transparent)",
              }}
            />
            <div
              className="absolute inset-0"
              style={{
                background: `linear-gradient(${-gradDeg}deg, rgba(24,16,8,0.42) 0%, rgba(24,16,8,0.12) 45%, transparent 78%)`,
                opacity: Math.max(0.22, Math.min(0.85, 0.25 + shadeIntensity * 0.65)),
              }}
            />
          </div>
        )}

        {/* Remaining flat spine-side half of turning left page */}
        <div
          className="absolute inset-0 overflow-hidden rounded-l-[5px] rounded-r-[1px] book-paper-surface text-[#1C1917]"
          style={{ clipPath: toPolygonCss(backRemainingClip) }}
        >
          {activeSheet.back}
          <div
            className="absolute inset-y-0 right-0 w-10"
            style={{
              background:
                "linear-gradient(to left, rgba(35,24,14,0.24), rgba(35,24,14,0.07) 45%, transparent)",
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background: `linear-gradient(${-gradDeg}deg, transparent 58%, rgba(28,18,10,0.22) 100%)`,
              opacity: 0.2 + shadeIntensity * 0.6,
            }}
          />
        </div>

        {/* Real curling front flap peeling smoothly back toward the right page */}
        <div
          className="absolute inset-0 overflow-visible"
          style={{
            filter: `drop-shadow(${4 + shadeIntensity * 12}px ${4 + shadeIntensity * 8}px ${10 + shadeIntensity * 14}px rgba(15,10,6,${0.24 + shadeIntensity * 0.24}))`,
          }}
        >
          <div
            className="absolute top-0 left-0 overflow-hidden rounded-r-[5px] rounded-l-[1px] book-paper-surface text-[#1C1917]"
            style={{
              width: `${W}px`,
              height: `${H}px`,
              transformOrigin: "0 0",
              transform: `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px) rotate(${(-2 * alpha).toFixed(4)}rad)`,
              clipPath: toPolygonCss(frontClip),
            }}
          >
            {activeSheet.front}
            <div
              className="absolute inset-y-0 left-0 w-10"
              style={{
                background:
                  "linear-gradient(to right, rgba(35,24,14,0.24), rgba(35,24,14,0.07) 45%, transparent)",
              }}
            />
            <div
              className="absolute inset-0"
              style={{
                background: `linear-gradient(${gradDeg}deg, rgba(28,18,10,0.16) 0%, rgba(255,253,248,0.48) 18%, rgba(255,250,242,0.06) 46%, rgba(28,18,10,0.12) 100%)`,
                opacity: Math.max(0.32, 0.35 + shadeIntensity * 0.65),
              }}
            />
          </div>
        </div>
      </div>
    );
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
          <p
            className={`text-center text-xs mt-3 ${
              lightMode ? "text-[#5D5043]" : "text-[#B8ADA3]"
            }`}
          >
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
              onPointerUp={finishPointer}
              onPointerCancel={finishPointer}
              onPointerLeave={() => {
                if (!curlDragActiveRef.current) {
                  setHoverSide(null);
                  if (curlStateRef.current?.isHover) setCurlState(null);
                }
              }}
              className={`relative w-full aspect-[1.46/1] max-h-[600px] mx-auto book-preserve-3d transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] overflow-visible ${bookCenterShift} ${
                coverDrag || (curlState && !curlState.isHover)
                  ? "cursor-grabbing"
                  : hoverSide
                  ? "cursor-grab"
                  : "cursor-default"
              }`}
              style={{ touchAction: "pan-y" }}
            >
              {/* Left stacked page-thickness edge */}
              {flippedCount > 0 && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-[10px] bottom-[10px] rounded-l-[3px] book-stack-left transition-all duration-500"
                  style={{
                    left:
                      flippedCount === totalSheets
                        ? `-${leftStackPx - 2}px`
                        : `${BOARD_INSET_X - leftStackPx}px`,
                    width: `${leftStackPx}px`,
                    zIndex: flippedCount === totalSheets ? totalSheets + 2 : 0,
                    transform: "translateZ(-1.5px)",
                  }}
                />
              )}

              {/* Left bottom page-thickness lip */}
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

              {/* Right stacked page-thickness edge */}
              {flippedCount < totalSheets && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-[10px] bottom-[10px] rounded-r-[3px] book-stack-right transition-all duration-500"
                  style={{
                    right:
                      flippedCount === 0
                        ? `-${Math.max(6, rightStackPx - 3)}px`
                        : `${BOARD_INSET_X - rightStackPx}px`,
                    width: `${flippedCount === 0 ? Math.max(9, rightStackPx - 1) : rightStackPx}px`,
                    zIndex: flippedCount === 0 ? totalSheets + 2 : 0,
                    transform: "translateZ(-1.5px)",
                  }}
                />
              )}

              {/* Right bottom page-thickness lip */}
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

              {/* Floating subtle edge cue on hover */}
              {!coverDrag &&
                !(curlState && !curlState.isHover) &&
                hoverSide === "right" &&
                flippedCount < totalSheets && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 right-4 flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#1C1512]/90 border border-[#E8793A]/50 text-[#FAF5EC] text-[10px] font-medium shadow-lg book-cue-right"
                    style={{
                      zIndex: totalSheets + 60,
                      transform: "translateY(-50%) translateZ(26px)",
                    }}
                  >
                    <span>{isSheetCover(flippedCount) ? "Open" : "Peel"}</span>
                    <ChevronRight className="w-3 h-3 text-[#FFA873]" />
                  </div>
                )}

              {!coverDrag &&
                !(curlState && !curlState.isHover) &&
                hoverSide === "left" &&
                flippedCount > 0 && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-4 flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#1C1512]/90 border border-[#E8793A]/50 text-[#FAF5EC] text-[10px] font-medium shadow-lg book-cue-left"
                    style={{
                      zIndex: totalSheets + 60,
                      transform: "translateY(-50%) translateZ(26px)",
                    }}
                  >
                    <ChevronLeft className="w-3 h-3 text-[#FFA873]" />
                    <span>{isSheetCover(flippedCount - 1) ? "Close" : "Back"}</span>
                  </div>
                )}

              {/* Right-edge sticky index tabs — ALWAYS cleanly outside the cover AND page stack */}
              {showSideTabs && (
                <div
                  className="flex flex-col gap-1.5 absolute top-[7%] transition-[left] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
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
                          jumpToSpread(sheet.targetSpread!);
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

              {/* Resting Stacked Sheets (Rigid Hardcover Boards use 3D rotateY; Interior sheets stay crisp until curled) */}
              {sheets.map((sheet, i) => {
                const isCoverSheet = Boolean(sheet.isFrontCover || sheet.isBackCover);
                const isDraggingCover = coverDrag?.sheetIndex === i;
                const isElevatedCover = isCoverSheet && Boolean(elevatedCovers[i]);
                const isFlipped = i < flippedCount;
                const isCurledNow = curlState?.sheetIndex === i;

                let rotationDeg = isFlipped ? -180 : 0;
                if (isDraggingCover && coverDrag) {
                  rotationDeg =
                    coverDrag.direction === "next"
                      ? -coverDragProgress * 180
                      : -180 + coverDragProgress * 180;
                } else if (!coverDrag && !reducedMotion && isCoverSheet && hoverSide) {
                  if (hoverSide === "right" && sheet.isFrontCover && flippedCount === 0) {
                    rotationDeg = -5;
                  } else if (
                    hoverSide === "left" &&
                    sheet.isBackCover &&
                    flippedCount === totalSheets
                  ) {
                    rotationDeg = -175;
                  }
                }

                const rad = (Math.abs(rotationDeg) * Math.PI) / 180;
                const turnIntensity = Math.sin(rad);
                const restZ = isFlipped ? i * 0.45 : (totalSheets - i) * 0.45;
                const sheetZ = isDraggingCover || isElevatedCover ? totalSheets * 0.6 + 10 : restZ;

                const zIndex = isDraggingCover
                  ? totalSheets + 45
                  : isElevatedCover
                  ? totalSheets + 30 + (isFlipped ? i : totalSheets - i)
                  : isFlipped
                  ? i + 1
                  : totalSheets - i;

                const transitionClass = isDraggingCover
                  ? "transition-none"
                  : isCoverSheet
                  ? reducedMotion
                    ? "transition-opacity duration-200"
                    : "transition-transform duration-[920ms] ease-[cubic-bezier(0.28,0.88,0.32,1)]"
                  : "transition-none";

                return (
                  <div
                    key={sheet.id}
                    className={`absolute top-0 bottom-0 left-1/2 w-1/2 book-preserve-3d ${transitionClass}`}
                    style={{
                      transformOrigin: "left center",
                      transform: `translateZ(${sheetZ}px) rotateY(${rotationDeg}deg)`,
                      zIndex,
                      visibility: isCurledNow ? "hidden" : "visible",
                    }}
                  >
                    {/* FRONT FACE */}
                    <div
                      className={`absolute inset-0 book-backface-hidden ${
                        sheet.isFrontCover
                          ? "rounded-r-[11px] rounded-l-[3px] overflow-hidden book-hardcover-front"
                          : sheet.isBackCover
                          ? "rounded-r-[11px] rounded-l-[3px] book-board-frame-right"
                          : ""
                      }`}
                      style={{ transform: "translateZ(0.6px)" }}
                    >
                      {sheet.isFrontCover ? (
                        <>
                          {sheet.front}
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-y-0 left-[18px] w-[4px]"
                            style={{
                              background:
                                "linear-gradient(to right, rgba(0,0,0,0.55), rgba(255,235,205,0.08), rgba(0,0,0,0.28))",
                            }}
                          />
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-3 rounded-r-[7px] rounded-l-[2px] border border-[#E6C79C]/15"
                          />
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 transition-opacity duration-150"
                            style={{
                              opacity: isDraggingCover ? turnIntensity * 0.55 : 0,
                              background:
                                "linear-gradient(to left, rgba(255,245,230,0.18) 0%, rgba(0,0,0,0.38) 100%)",
                            }}
                          />
                        </>
                      ) : (
                        <div className="absolute top-[10px] bottom-[10px] left-0 right-[12px] overflow-hidden rounded-r-[5px] rounded-l-[1px] book-paper-surface text-[#1C1917] shadow-[inset_0_0_0_1px_rgba(120,96,70,0.14),2px_6px_18px_-8px_rgba(0,0,0,0.45)]">
                          {sheet.front}
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-y-0 left-0 w-10"
                            style={{
                              background:
                                "linear-gradient(to right, rgba(35,24,14,0.24), rgba(35,24,14,0.07) 45%, transparent)",
                            }}
                          />
                          {/* Resting subtle bottom-right page curl hint for top soft right page */}
                          {!sheet.isBackCover && i === flippedCount && !curlState && (
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute bottom-0 right-0 w-7 h-7"
                              style={{
                                background:
                                  "linear-gradient(315deg, #d7c9b0 0%, #f5ede0 42%, #ffffff 48%, rgba(25,18,12,0.18) 51%, transparent 62%)",
                              }}
                            />
                          )}
                        </div>
                      )}
                    </div>

                    {/* BACK FACE */}
                    <div
                      className={`absolute inset-0 book-backface-hidden ${
                        sheet.isBackCover
                          ? "rounded-l-[11px] rounded-r-[3px] overflow-hidden book-hardcover-back"
                          : sheet.isFrontCover
                          ? "rounded-l-[11px] rounded-r-[3px] book-board-frame-left"
                          : ""
                      }`}
                      style={{ transform: "rotateY(180deg) translateZ(0.6px)" }}
                    >
                      {sheet.isBackCover ? (
                        <>
                          {sheet.back}
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-y-0 right-[18px] w-[4px]"
                            style={{
                              background:
                                "linear-gradient(to left, rgba(0,0,0,0.55), rgba(255,235,205,0.08), rgba(0,0,0,0.28))",
                            }}
                          />
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-3 rounded-l-[7px] rounded-r-[2px] border border-[#E6C79C]/15"
                          />
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 transition-opacity duration-150"
                            style={{
                              opacity: isDraggingCover ? turnIntensity * 0.55 : 0,
                              background:
                                "linear-gradient(to right, rgba(255,245,230,0.18) 0%, rgba(0,0,0,0.38) 100%)",
                            }}
                          />
                        </>
                      ) : (
                        <div className="absolute top-[10px] bottom-[10px] right-0 left-[12px] overflow-hidden rounded-l-[5px] rounded-r-[1px] book-paper-surface text-[#1C1917] shadow-[inset_0_0_0_1px_rgba(120,96,70,0.14),-2px_6px_18px_-8px_rgba(0,0,0,0.45)]">
                          {sheet.back}
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-y-0 right-0 w-10"
                            style={{
                              background:
                                "linear-gradient(to left, rgba(35,24,14,0.24), rgba(35,24,14,0.07) 45%, transparent)",
                            }}
                          />
                          {/* Resting subtle bottom-left page curl hint for top soft left page */}
                          {!sheet.isFrontCover && i === flippedCount - 1 && !curlState && (
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute bottom-0 left-0 w-7 h-7"
                              style={{
                                background:
                                  "linear-gradient(45deg, #d7c9b0 0%, #f5ede0 42%, #ffffff 48%, rgba(25,18,12,0.18) 51%, transparent 62%)",
                              }}
                            />
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}

              {/* REAL Soft Diagonal Corner-Peel & Curved Paper Fold Overlay (Interior pages only) */}
              {renderSoftCurlOverlay()}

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

      {/* Horizontal Index Tab Bar on Compact / Tablet viewports */}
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
                onClick={() => jumpToSpread(sheet.targetSpread!)}
                className={`px-3 py-1 rounded-md text-[11px] font-semibold transition-all cursor-pointer whitespace-nowrap border ${
                  isActive
                    ? "bg-[#F5EEE3] text-[#1C1917] border-[#F5EEE3]"
                    : "text-[#F3EDE7] border-white/10 opacity-85 hover:opacity-100"
                }`}
                style={isActive ? undefined : { backgroundColor: sheet.tabColor || "#362C29" }}
              >
                {sheet.tabLabel}
              </button>
            );
          })}
        </div>
      )}

      {/* Navigation & Progress Controls */}
      <div className="w-full max-w-[760px] flex flex-col gap-3">
        <div
          className={`w-full h-[2px] rounded-full overflow-hidden ${
            lightMode ? "bg-black/10" : "bg-white/10"
          }`}
        >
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
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg disabled:opacity-35 disabled:pointer-events-none text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                lightMode
                  ? "bg-black/[0.06] hover:bg-black/[0.12] text-[#1C1917] border-black/15"
                  : "bg-white/[0.06] hover:bg-white/[0.12] text-[#F3EDE7] border-white/10"
              }`}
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

          <div
            className={`flex items-center gap-3 text-xs tabular-nums ${
              lightMode ? "text-[#5D5043]" : "text-[#B8ADA3]"
            }`}
          >
            <span className={`font-medium ${lightMode ? "text-[#1C1917]" : "text-[#F3EDE7]"}`}>
              {isCompact ? `Page ${String(mobilePage + 1).padStart(2, "0")} / ${totalFaces}` : spreadLabel}
            </span>
            <span aria-hidden="true" className={lightMode ? "text-black/25" : "text-white/25"}>
              ·
            </span>
            <span>Peel corner or arrow keys</span>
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
                    ? lightMode
                      ? "bg-[#E8793A]/20 border-[#E8793A]/50 text-[#9A3412]"
                      : "bg-[#E8793A]/15 border-[#E8793A]/35 text-[#FFA873]"
                    : lightMode
                    ? "bg-black/[0.04] border-black/10 text-[#5D5043] hover:text-[#1C1917]"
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
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                lightMode
                  ? "bg-black/[0.04] hover:bg-black/[0.1] text-[#3B332B] border-black/10"
                  : "bg-white/[0.04] hover:bg-white/[0.1] text-[#D6CAC0] border-white/10"
              }`}
              title="Return to Cover"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Cover</span>
            </button>
          </div>
        </div>

        {/* Quick Search & Page Thumbnail Strip */}
        <div
          data-no-flip="true"
          className={`pt-2.5 border-t flex flex-col gap-2.5 ${
            lightMode ? "border-black/10" : "border-white/[0.08]"
          }`}
        >
          {searchItems.length > 0 && (
            <div className="flex flex-col gap-2">
              <div className="relative">
                <Search
                  className={`w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none ${
                    lightMode ? "text-[#6B5E50]" : "text-[#A89A8C]"
                  }`}
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search chapters, GIF demos, tools (e.g. hotspot, video, .INF, EXE)..."
                  className={`w-full pl-9 pr-8 py-2 rounded-lg text-xs border outline-none transition-colors ${
                    lightMode
                      ? "bg-[#FAF5EC] border-black/15 text-[#1C1917] placeholder:text-[#847563] focus:border-[#E8793A]"
                      : "bg-white/[0.05] border-white/10 text-[#F3EDE7] placeholder:text-[#9A8E82] focus:border-[#E8793A]/60"
                  }`}
                  aria-label="Search Field Manual pages and GIF demos"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className={`absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded transition-colors cursor-pointer ${
                      lightMode
                        ? "text-[#6B5E50] hover:bg-black/10"
                        : "text-[#A89A8C] hover:bg-white/10"
                    }`}
                    aria-label="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {searchQuery.trim() && (
                <div className="flex flex-wrap items-center gap-1.5">
                  {searchResults.length > 0 ? (
                    searchResults.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          if (isCompact) onMobilePageChange(item.mobilePage);
                          else jumpToSpread(item.spread);
                        }}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors cursor-pointer ${
                          lightMode
                            ? "bg-[#FAF5EC] hover:bg-[#EFE6D7] border-black/15 text-[#1C1917]"
                            : "bg-white/[0.06] hover:bg-white/[0.12] border-white/12 text-[#F3EDE7]"
                        }`}
                      >
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: item.accentColor }}
                        />
                        <span>{item.title}</span>
                        <span
                          className={`text-[10px] font-mono ${
                            lightMode ? "text-[#786A5A]" : "text-[#A89A8C]"
                          }`}
                        >
                          {item.pageRange}
                        </span>
                      </button>
                    ))
                  ) : (
                    <span
                      className={`text-[11px] px-1 ${
                        lightMode ? "text-[#6B5E50]" : "text-[#A89A8C]"
                      }`}
                    >
                      No matching chapters or demos for “{searchQuery.trim()}”.
                    </span>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Horizontal Scrollable Page Thumbnail Strip */}
          <div
            className="flex items-stretch gap-2 overflow-x-auto pb-1"
            aria-label="Page thumbnail strip"
          >
            {Array.from({ length: totalSheets + 1 }).map((_, spreadIdx) => {
              const isFront = spreadIdx === 0;
              const isBack = spreadIdx === totalSheets;
              const isActive = isCompact
                ? isFront
                  ? mobilePage === 0
                  : isBack
                  ? mobilePage === totalFaces - 1
                  : Math.ceil(mobilePage / 2) === spreadIdx
                : flippedCount === spreadIdx;

              const leftNum = isFront ? "" : String(spreadIdx * 2 - 1).padStart(2, "0");
              const rightNum = isBack ? "" : String(spreadIdx * 2).padStart(2, "0");
              const label = isFront
                ? "Cover"
                : isBack
                ? "Back"
                : `${leftNum}–${rightNum}`;
              const sheetForColor = isFront
                ? sheets[0]
                : isBack
                ? sheets[totalSheets - 1]
                : sheets[spreadIdx] || sheets[spreadIdx - 1];
              const sub = isFront
                ? "Front"
                : isBack
                ? "Colophon"
                : sheets[spreadIdx]?.tabLabel ||
                  (spreadIdx === 5 ? "GIFs 2" : `Spread ${spreadIdx}`);

              return (
                <button
                  key={spreadIdx}
                  type="button"
                  onClick={() => {
                    if (isCompact) {
                      onMobilePageChange(
                        isFront ? 0 : isBack ? totalFaces - 1 : Math.min(totalFaces - 1, spreadIdx * 2 - 1)
                      );
                    } else {
                      jumpToSpread(spreadIdx);
                    }
                  }}
                  className={`shrink-0 w-[76px] rounded-lg overflow-hidden border transition-all text-left cursor-pointer ${
                    isActive
                      ? "border-[#E8793A] ring-1 ring-[#E8793A]/60 -translate-y-0.5 shadow-md"
                      : lightMode
                      ? "border-black/15 hover:border-[#E8793A]/60 opacity-85 hover:opacity-100"
                      : "border-white/12 hover:border-[#E8793A]/50 opacity-75 hover:opacity-100"
                  }`}
                  style={{
                    backgroundColor:
                      isFront || isBack
                        ? "#1C1512"
                        : lightMode
                        ? "#FAF5EC"
                        : "#251D1A",
                  }}
                  title={`Jump to ${isFront ? "Front Cover" : isBack ? "Back Cover" : `Pages ${label}`}`}
                >
                  <div
                    className="h-1 w-full"
                    style={{ backgroundColor: sheetForColor?.tabColor || "#E8793A" }}
                  />
                  <div className="px-2 py-1.5 flex flex-col gap-0.5">
                    <span
                      className={`text-[10px] font-bold tabular-nums leading-tight ${
                        isFront || isBack
                          ? "text-[#FAF5EC]"
                          : lightMode
                          ? "text-[#1C1917]"
                          : "text-[#F3EDE7]"
                      }`}
                    >
                      {label}
                    </span>
                    <span
                      className={`text-[9px] truncate leading-tight ${
                        isFront || isBack
                          ? "text-[#CBB8A0]"
                          : lightMode
                          ? "text-[#6B5E50]"
                          : "text-[#A89A8C]"
                      }`}
                    >
                      {sub}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
