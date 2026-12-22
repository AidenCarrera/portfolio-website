import type { ReactNode } from "react";

interface BadgeProps {
  children: ReactNode;
  /** Shrinks the text on a phone rather than letting it wrap. */
  oneLine?: boolean;
}

export default function Badge({ children, oneLine = false }: BadgeProps) {
  return (
    <div
      className={`inline-flex max-w-full items-center rounded-full border border-brand/20 bg-brand/6 px-3.5 py-1.5 font-medium text-brand-pale ${
        oneLine
          ? "text-[min(0.8125rem,2.6vw)] whitespace-nowrap"
          : "text-[0.8125rem]"
      }`}
    >
      <span className="min-w-0">{children}</span>
    </div>
  );
}
