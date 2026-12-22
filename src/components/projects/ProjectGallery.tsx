import CmsImage from "@/components/common/CmsImage";
import ImageLightbox from "@/components/common/ImageLightbox";
import type { GalleryImage } from "@/sanity/types";

export default function ProjectGallery({ images }: { images: GalleryImage[] }) {
  if (images.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="project-gallery-heading"
      className="mt-20 sm:mt-28"
    >
      <h2 id="project-gallery-heading" className="eyebrow text-muted">
        Gallery
      </h2>
      {/* Columns rather than a grid, so tall and wide shots keep their own
          shape and still pack together without gaps. */}
      <ul className="mt-6 gap-5 sm:columns-2 lg:columns-3">
        {images.map((image, index) => (
          <li key={image._key} className="mb-5 break-inside-avoid">
            <figure className="group overflow-hidden rounded-2xl border border-line bg-ink-800 transition-colors hover:border-brand/40">
              <ImageLightbox
                image={image}
                label={`View a larger image of ${image.alt || `gallery image ${index + 1}`}`}
                className="block w-full overflow-hidden focus-visible:-outline-offset-2"
              >
                <CmsImage
                  image={image}
                  sizes="(min-width: 1280px) 400px, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  className="h-auto w-full object-cover transition-transform duration-700 ease-out-expo group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                />
              </ImageLightbox>
              {image.caption && (
                <figcaption className="border-t border-line px-4 py-3 text-sm text-slate-400">
                  {image.caption}
                </figcaption>
              )}
            </figure>
          </li>
        ))}
      </ul>
    </section>
  );
}
