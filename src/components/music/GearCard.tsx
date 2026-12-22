import CmsImage from "@/components/common/CmsImage";
import ImageLightbox from "@/components/common/ImageLightbox";
import type { GearItem } from "@/sanity/types";

interface GearCardProps {
  item: GearItem;
  layout: "rail" | "grid";
}

// The widths each layout gives a card.
const SIZES = {
  rail: "(min-width: 640px) 256px, 224px",
  grid: "(min-width: 320px) 272px, 100vw",
};

export default function GearCard({ item, layout }: GearCardProps) {
  return (
    <li
      className={`group panel rounded-2xl p-2 transition-transform duration-500 ease-out-expo hover:-translate-y-1 motion-reduce:hover:translate-y-0 ${
        layout === "rail" ? "w-56 shrink-0 snap-start sm:w-64" : "h-full"
      }`}
    >
      {item.image && (
        <ImageLightbox
          image={item.image}
          title={item.name}
          label={`View a larger image of ${item.name}`}
          className="relative block aspect-square w-full overflow-hidden rounded-xl bg-white focus-visible:-outline-offset-2"
        >
          <CmsImage
            image={item.image}
            fill
            frameRatio={1}
            sizes={SIZES[layout]}
            className="object-cover transition-transform duration-700 ease-out-expo group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
        </ImageLightbox>
      )}
      <div className="flex items-center justify-between gap-2 px-2.5 pt-3.5 pb-2">
        <h4 className="text-sm font-semibold text-white transition-colors group-hover:text-brand">
          {item.name}
        </h4>
        {item.featured && (
          <span
            role="img"
            aria-label="Featured"
            className="size-1.5 shrink-0 rounded-full bg-brand shadow-[0_0_8px_var(--color-brand)]"
          />
        )}
      </div>
    </li>
  );
}
