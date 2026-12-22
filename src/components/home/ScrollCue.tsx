"use client";

import type { CSSProperties, MouseEvent } from "react";
import { ArrowDown } from "lucide-react";

interface ScrollCueProps {
  targetId: string;
  style: CSSProperties;
}

/** Link to the section below the hero that scrolls there smoothly. */
export default function ScrollCue({ targetId, style }: ScrollCueProps) {
  const scrollToTarget = (event: MouseEvent) => {
    event.preventDefault();
    const { matches: reduceMotion } = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );
    document
      .getElementById(targetId)
      ?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
  };

  return (
    <a
      href={`#${targetId}`}
      onClick={scrollToTarget}
      className="group absolute bottom-8 left-1/2 flex -translate-x-1/2 animate-fade-up flex-col items-center gap-2 rounded-lg px-3 py-1 eyebrow text-muted transition-colors hover:text-brand sm:bottom-10"
      style={style}
    >
      Scroll
      <ArrowDown size={14} aria-hidden="true" className="animate-scroll-cue" />
    </a>
  );
}
