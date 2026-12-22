import { useLayoutEffect, useRef } from "react";

// Where each group's highlight last was, relative to the group.
const lastPositions = new WeakMap<Element, DOMRect>();

function positionIn(group: Element, element: Element): DOMRect {
  const outer = group.getBoundingClientRect();
  const { x, y, width, height } = element.getBoundingClientRect();
  return new DOMRect(x - outer.x, y - outer.y, width, height);
}

/**
 * Marks the selected option of a group. Render it inside that option only: when
 * another is selected, it slides there from the previous one.
 *
 * Not Motion's `layoutId`, which measures from the top of the page. Pages stay
 * mounted while hidden, so on return it would fly in from an old scroll position.
 */
export default function SlidingHighlight({ className }: { className: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const highlight = ref.current;
    const group = highlight?.closest("ul, [role=group]");
    if (!highlight || !group) {
      return;
    }

    const from = lastPositions.get(group);
    const to = positionIn(group, highlight);
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let slide: Animation | undefined;
    if (from && !reduceMotion.matches) {
      slide = highlight.animate(
        [
          {
            translate: `${from.x - to.x}px ${from.y - to.y}px`,
            width: `${from.width}px`,
            height: `${from.height}px`,
          },
          {
            translate: "0 0",
            width: `${to.width}px`,
            height: `${to.height}px`,
          },
        ],
        // Feels like a stiff spring: quick, with a soft landing.
        { duration: 250, easing: "cubic-bezier(0.2, 0, 0.3, 1)" },
      );
    }

    return () => {
      // Read on the way out, so an interrupted slide carries on from there.
      const last = positionIn(group, highlight);
      if (last.width > 0) {
        lastPositions.set(group, last);
      }
      // In dev, React runs this effect twice; the second run has to measure the
      // highlight at rest, not mid-slide.
      slide?.cancel();
    };
  }, []);

  return <span ref={ref} aria-hidden="true" className={className} />;
}
