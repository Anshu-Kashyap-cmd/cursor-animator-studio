import React, { useEffect, useMemo, useState } from "react";

interface TextSegment {
  text: string;
  className?: string;
}

const HEADING_TEXT = "Animate Windows Cursors";

const SUBTITLE_SEGMENTS: TextSegment[] = [
  { text: "Create premium animated " },
  { text: ".ani", className: "font-mono text-[#E8793A]" },
  {
    text: " cursor schemes. Procedurally transform static pointers, order custom frames, or extract frames directly from ",
  },
  { text: "Video Clips", className: "cas-hero-emphasis text-white font-semibold" },
  { text: "!" },
];

const HEADING_SPEED_MS = 50;
const BETWEEN_PAUSE_MS = 220;
const SUBTITLE_SPEED_MS = 18;

export const TypingHeroText: React.FC = () => {
  const totalSubtitleLength = useMemo(
    () => SUBTITLE_SEGMENTS.reduce((sum, seg) => sum + seg.text.length, 0),
    []
  );

  const [headingCount, setHeadingCount] = useState(0);
  const [subtitleCount, setSubtitleCount] = useState(0);
  const [phase, setPhase] = useState<"heading" | "pause" | "subtitle" | "done">("heading");

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      setHeadingCount(HEADING_TEXT.length);
      setSubtitleCount(totalSubtitleLength);
      setPhase("done");
      return;
    }

    let timer: ReturnType<typeof setTimeout> | undefined;

    if (phase === "heading") {
      if (headingCount < HEADING_TEXT.length) {
        timer = setTimeout(() => setHeadingCount((c) => c + 1), HEADING_SPEED_MS);
      } else {
        setPhase("pause");
      }
    } else if (phase === "pause") {
      timer = setTimeout(() => setPhase("subtitle"), BETWEEN_PAUSE_MS);
    } else if (phase === "subtitle") {
      if (subtitleCount < totalSubtitleLength) {
        timer = setTimeout(() => setSubtitleCount((c) => c + 1), SUBTITLE_SPEED_MS);
      } else {
        setPhase("done");
      }
    }

    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [phase, headingCount, subtitleCount, totalSubtitleLength]);

  // Render subtitle segments progressively up to subtitleCount while keeping inline highlights intact
  let remaining = subtitleCount;
  const renderedSubtitle = SUBTITLE_SEGMENTS.map((seg, idx) => {
    if (remaining <= 0) return null;
    const slice = seg.text.slice(0, remaining);
    remaining -= slice.length;
    return seg.className ? (
      <span key={idx} className={seg.className}>
        {slice}
      </span>
    ) : (
      <React.Fragment key={idx}>{slice}</React.Fragment>
    );
  });

  const fullSubtitleAria = SUBTITLE_SEGMENTS.map((s) => s.text).join("");

  return (
    <div className="space-y-4 w-full">
      <h1
        aria-label={HEADING_TEXT}
        className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-tight min-h-[2.4em] sm:min-h-[1.2em] flex flex-wrap items-center justify-center"
      >
        <span className="cas-hero-heading bg-gradient-to-b from-white to-[#B8ADA3] bg-clip-text text-transparent">
          {HEADING_TEXT.slice(0, headingCount)}
        </span>
        {(phase === "heading" || phase === "pause") && (
          <span
            aria-hidden="true"
            className="inline-block w-[3px] h-[0.92em] ml-1.5 rounded-full bg-[#E8793A] shadow-[0_0_12px_rgba(232,121,58,0.85)] animate-pulse align-middle"
          />
        )}
      </h1>

      <p
        aria-label={fullSubtitleAria}
        className="cas-hero-subtitle text-sm text-[#B8ADA3] leading-relaxed min-h-[4.8em] sm:min-h-[3.2em]"
      >
        {renderedSubtitle}
        {(phase === "subtitle" || phase === "done") && (
          <span
            aria-hidden="true"
            className={`inline-block w-[2px] h-[1.05em] ml-1 rounded-full bg-[#E8793A] align-middle shadow-[0_0_8px_rgba(232,121,58,0.75)] ${
              phase === "done" ? "animate-pulse" : "opacity-100"
            }`}
          />
        )}
      </p>
    </div>
  );
};
