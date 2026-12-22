import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import GearCard from "@/components/music/GearCard";
import type { GearItem } from "@/sanity/types";

interface GearCarouselProps {
  items: GearItem[];
  label: string;
}

const SCROLL_BUTTON =
  "absolute top-[40%] z-20 hidden size-10 -translate-y-1/2 items-center justify-center rounded-full border border-line-strong bg-ink-900/85 text-slate-300 shadow-lg backdrop-blur-md transition-all hover:border-brand/50 hover:text-brand disabled:pointer-events-none disabled:opacity-0 sm:flex";

/** Horizontally swipeable rail of image-led gear cards. */
export default function GearCarousel({ items, label }: GearCarouselProps) {
  const railRef = useRef<HTMLUListElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(true);

  const updateEnds = (rail: HTMLUListElement) => {
    setAtStart(rail.scrollLeft <= 1);
    // Rounded up by a pixel so a fully scrolled rail still reads as the end.
    setAtEnd(rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 1);
  };

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) {
      return;
    }
    // Reports the initial size too, which sets the initial state.
    const observer = new ResizeObserver(() => updateEnds(rail));
    observer.observe(rail);
    return () => observer.disconnect();
  }, []);

  const scrollByPage = (direction: 1 | -1) => {
    const { matches: reduceMotion } = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );
    railRef.current?.scrollBy({
      left: direction * railRef.current.clientWidth * 0.8,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  };

  return (
    // flex-col only to stop the rail's negative top margin from collapsing
    // through this wrapper, which would drag the chevrons out of position.
    <div className="relative flex flex-col">
      {/* Fades hint that the rail continues past the viewport edge. */}
      {!atStart && (
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-linear-to-r from-ink-900 to-transparent" />
      )}
      {!atEnd && (
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-linear-to-l from-ink-900 to-transparent" />
      )}

      <ul
        ref={railRef}
        onScroll={(event) => updateEnds(event.currentTarget)}
        tabIndex={0}
        aria-label={`${label} — scroll horizontally to browse`}
        // Counter-margin padding keeps the cards' hover lift from clipping.
        className="-mt-2 scrollbar-none flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain rounded-2xl pt-2 pb-2"
      >
        {items.map((item) => (
          <GearCard key={item._id} item={item} layout="rail" />
        ))}
      </ul>

      {/* Pointer affordance for desktop; touch users swipe the rail directly. */}
      <button
        type="button"
        onClick={() => scrollByPage(-1)}
        disabled={atStart}
        aria-label={`Scroll ${label} left`}
        className={`${SCROLL_BUTTON} left-3`}
      >
        <ChevronLeft size={18} aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={() => scrollByPage(1)}
        disabled={atEnd}
        aria-label={`Scroll ${label} right`}
        className={`${SCROLL_BUTTON} right-3`}
      >
        <ChevronRight size={18} aria-hidden="true" />
      </button>
    </div>
  );
}
