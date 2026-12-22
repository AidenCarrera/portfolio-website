import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";

const ARROWS = {
  forward: { Icon: ArrowRight, nudge: "group-hover:translate-x-1" },
  back: { Icon: ArrowLeft, nudge: "group-hover:-translate-x-0.5" },
  // For links that leave the site.
  out: {
    Icon: ArrowUpRight,
    nudge: "group-hover:translate-x-0.5 group-hover:-translate-y-0.5",
  },
};

interface HoverArrowProps {
  direction: keyof typeof ARROWS;
  size?: number;
}

/** Decorative arrow that nudges its own way when an enclosing `group` is hovered. */
export default function HoverArrow({ direction, size = 16 }: HoverArrowProps) {
  const { Icon, nudge } = ARROWS[direction];

  return (
    <Icon
      size={size}
      aria-hidden="true"
      className={`transition-transform duration-300 ease-out-expo ${nudge}`}
    />
  );
}
