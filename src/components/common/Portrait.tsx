import CmsImage from "@/components/common/CmsImage";
import type { SanityImage } from "@/sanity/types";

interface PortraitProps {
  portrait: SanityImage | null;
  /** Supplies the initials shown until a portrait is uploaded. */
  name: string;
  /** Shapes the frame: an aspect ratio, or a height to fill. */
  className: string;
  sizes: string;
  preload?: boolean;
}

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");
}

export default function Portrait({
  portrait,
  name,
  className,
  sizes,
  preload,
}: PortraitProps) {
  return (
    <div
      className={`relative overflow-hidden rounded-xl border border-line bg-ink-800 shadow-[0_40px_80px_-30px_rgb(0_0_0/0.8)] ${className}`}
    >
      {portrait ? (
        <CmsImage
          image={portrait}
          fill
          sizes={sizes}
          preload={preload}
          className="object-cover"
        />
      ) : (
        <div
          aria-hidden="true"
          className="flex size-full items-center justify-center bg-linear-to-br from-ink-700 to-ink-900"
        >
          <span className="font-mono text-5xl font-bold tracking-widest text-brand/60 lg:text-6xl">
            {getInitials(name)}
          </span>
        </div>
      )}
      {/* A faint inner edge so light photos do not bleed into the page. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-xl shadow-[inset_0_0_0_1px_rgb(255_255_255/0.06)]"
      />
    </div>
  );
}
