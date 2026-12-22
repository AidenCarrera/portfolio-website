import CmsImage from "@/components/common/CmsImage";
import ImageLightbox from "@/components/common/ImageLightbox";
import Reveal from "@/components/common/Reveal";
import type { GalleryImage } from "@/sanity/types";

export default function PhotoGallery({ photos }: { photos: GalleryImage[] }) {
  return (
    // Row by row, so the order curated in the Studio reads left to right; a
    // masonry's column-first fill would scramble it.
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {photos.map((photo, index) => (
        <li key={photo._key}>
          <Reveal delay={(index % 3) * 0.06} className="h-full">
            <figure className="group relative h-full overflow-hidden rounded-2xl border border-line bg-ink-800">
              <ImageLightbox
                image={photo}
                label={`View a larger version of ${photo.alt || "this photo"}`}
                className="relative block aspect-4/3 w-full overflow-hidden focus-visible:-outline-offset-2"
              >
                <CmsImage
                  image={photo}
                  fill
                  frameRatio={4 / 3}
                  sizes="(min-width: 1280px) 400px, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover transition-transform duration-700 ease-out-expo group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                />
              </ImageLightbox>
              {photo.caption && (
                // On a scrim, so it reads on bright and dark photos alike.
                <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 bg-linear-to-t from-ink-950/90 via-ink-950/50 to-transparent px-4 pt-12 pb-3.5 text-sm font-medium text-slate-100">
                  {photo.caption}
                </figcaption>
              )}
            </figure>
          </Reveal>
        </li>
      ))}
    </ul>
  );
}
