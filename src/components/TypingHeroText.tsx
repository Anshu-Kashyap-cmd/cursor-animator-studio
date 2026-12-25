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

const SUBTITLE_SPEED_MS = 18;

export const TypingHeroText: React.FC = () => {
  const totalSubtitleLength = useMemo(
    () => SUBTITLE_SEGMENTS.reduce((sum, seg) => sum + seg.text.length, 0),
    []
  );

  const [subtitleCount, setSubtitleCount] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      setSubtitleCount(totalSubtitleLength);
      setDone(true);
      return;
    }

    if (subtitleCount >= totalSubtitleLength) {
      setDone(true);
      return;
    }

    const timer = setTimeout(() => {
      setSubtitleCount((c) => Math.min(totalSubtitleLength, c + 1));
    }, SUBTITLE_SPEED_MS);

    return () => clearTimeout(timer);
  }, [subtitleCount, totalSubtitleLength]);

  // Render subtitle segments progressively while keeping inline highlights intact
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

  const fullSubtitleNodes = SUBTITLE_SEGMENTS.map((seg, idx) =>
    seg.className ? (
      <span key={idx} className={seg.className}>
        {seg.text}
      </span>
    ) : (
      <React.Fragment key={idx}>{seg.text}</React.Fragment>
    )
  );

  const fullSubtitleAria = SUBTITLE_SEGMENTS.map((s) => s.text).join("");

  return (
    <div className="space-y-4 w-full">
      <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-tight text-center">
        <span className="cas-hero-heading bg-gradient-to-b from-white to-[#B8ADA3] bg-clip-text text-transparent">
          {HEADING_TEXT}
        </span>
      </h1>

      <p
        aria-label={fullSubtitleAria}
        className="cas-hero-subtitle text-sm text-[#B8ADA3] leading-relaxed grid place-items-center"
      >
        <span aria-hidden="true" className="col-start-1 row-start-1 invisible select-none">
          {fullSubtitleNodes}
          <span className="inline-block w-[2px] h-[1.05em] ml-1 align-middle" />
        </span>
        <span aria-hidden="true" className="col-start-1 row-start-1">
          {renderedSubtitle}
          <span
            className={`inline-block w-[2px] h-[1.05em] ml-1 rounded-full bg-[#E8793A] align-middle shadow-[0_0_8px_rgba(232,121,58,0.75)] ${
              done ? "animate-pulse" : "opacity-100"
            }`}
          />
        </span>
      </p>
    </div>
  );
};
