"use client";

import { type CSSProperties, useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";
import { createSpectrum, TAIL_HEIGHT } from "@/components/home/spectrum";

// How far above the canvas the pointer still counts as over it.
const POINTER_REACH_PX = 260;
// Longest step the animation takes at once, so it does not jump after a pause.
const MAX_FRAME_SECONDS = 1 / 20;

/** A height within the wall, which starts above the tail. */
const wallHeight = (fraction: number) =>
  `calc(${TAIL_HEIGHT}px + (100% - ${TAIL_HEIGHT}px) * ${fraction})`;

const CANVAS_STYLE: CSSProperties = {
  bottom: -TAIL_HEIGHT,
  height: `calc(56% + ${TAIL_HEIGHT}px)`,
  // Fades out both ends: the tail into the page, the wall into the hero.
  maskImage: `linear-gradient(to top, transparent, rgb(0 0 0 / 0.35) ${TAIL_HEIGHT / 2}px, black ${TAIL_HEIGHT}px, black ${wallHeight(0.3)}, transparent ${wallHeight(0.92)})`,
};

export default function HeroSpectrum() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) {
      return;
    }

    const spectrum = createSpectrum(canvas, context);
    // Reports the initial size too, which draws the first frame.
    const resizeObserver = new ResizeObserver(() => spectrum.resize());
    resizeObserver.observe(canvas);
    if (prefersReducedMotion) {
      return () => resizeObserver.disconnect();
    }

    let frameId = 0;
    let lastSeconds = 0;
    const renderFrame = (time: number) => {
      const seconds = time / 1000;
      spectrum.draw(
        seconds,
        Math.min(seconds - lastSeconds, MAX_FRAME_SECONDS),
      );
      lastSeconds = seconds;
      frameId = requestAnimationFrame(renderFrame);
    };

    // Reports the initial state too, which starts the animation.
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frameId);
      if (entry.isIntersecting) {
        frameId = requestAnimationFrame(renderFrame);
      }
    });
    visibilityObserver.observe(canvas);

    const followPointer = ({ clientX, clientY }: PointerEvent) => {
      const { left, right, top, bottom, width } =
        canvas.getBoundingClientRect();
      const isOver =
        clientX >= left &&
        clientX <= right &&
        clientY >= top - POINTER_REACH_PX &&
        clientY <= bottom;
      spectrum.pointAt(isOver ? (clientX - left) / width : null);
    };
    const releasePointer = () => spectrum.pointAt(null);
    const root = document.documentElement;
    window.addEventListener("pointermove", followPointer);
    window.addEventListener("blur", releasePointer);
    root.addEventListener("pointerleave", releasePointer);

    return () => {
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      window.removeEventListener("pointermove", followPointer);
      window.removeEventListener("blur", releasePointer);
      root.removeEventListener("pointerleave", releasePointer);
    };
  }, [prefersReducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 w-full"
      style={CANVAS_STYLE}
    />
  );
}
