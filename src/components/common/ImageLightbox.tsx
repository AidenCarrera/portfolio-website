"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { X } from "lucide-react";
import CmsImage from "@/components/common/CmsImage";
import type { SanityImage } from "@/sanity/types";

interface ImageLightboxProps {
  image: SanityImage;
  /** Names the thumbnail button, in place of the thumbnail's own alt text. */
  label: string;
  /** Leads the viewer's caption, ahead of any caption from Sanity. */
  title?: string;
  className?: string;
  /** The thumbnail. */
  children: ReactNode;
}

/** A thumbnail that opens its image full size in a modal dialog. */
export default function ImageLightbox({
  image,
  label,
  title,
  className,
  children,
}: ImageLightboxProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  // In an effect rather than the click handler, so the viewer has rendered and
  // the dialog can move focus to its close button.
  useEffect(() => {
    if (isOpen) {
      dialogRef.current?.showModal();
    }
  }, [isOpen]);

  // Navigating away hides the page rather than unmounting it. A modal left open
  // there would keep the next page inert.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    return () => dialog?.close();
  }, []);

  const hasCaption = Boolean(title || image.caption);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label={label}
        className={className}
      >
        {children}
      </button>

      <dialog
        ref={dialogRef}
        // Escape closes the dialog by itself, so state follows this event.
        onClose={() => setIsOpen(false)}
        onClick={(event) => {
          // A click on the backdrop has the dialog itself as its target.
          if (event.target === event.currentTarget) {
            event.currentTarget.close();
          }
        }}
        aria-label={`${title ?? (image.alt || "Image")}, full size image`}
        // `open:grid`, because a bare `grid` would override the browser's
        // `display: none` and leave the closed dialog in the layout.
        className="m-auto h-dvh max-h-dvh w-dvw max-w-dvw place-items-center bg-transparent p-4 transition-opacity duration-250 ease-out-expo backdrop:bg-[rgb(3_6_11/0.88)] backdrop:backdrop-blur-[6px] open:grid starting:opacity-0"
      >
        {isOpen && (
          <figure
            // As large as fits in 72rem by 82dvh with room for the caption, but
            // never past the image's own pixels, where it would turn soft.
            style={{
              maxWidth: `min(${image.width}px, 72rem, calc((82dvh - ${hasCaption ? "3rem" : "0rem"}) * ${image.width / image.height}))`,
            }}
            className="relative w-full overflow-hidden rounded-2xl border border-line-strong bg-ink-850 shadow-[0_40px_120px_-20px_rgb(0_0_0/0.9)]"
          >
            {/* No `sizes`: the frame never outgrows the image's own width, so
                the 1x and 2x sources Next.js derives from that are enough. */}
            <CmsImage image={image} className="h-auto w-full object-contain" />
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              aria-label="Close image viewer"
              className="absolute top-3 right-3 flex size-10 items-center justify-center rounded-full border border-line-strong bg-ink-900/80 text-slate-300 backdrop-blur-md transition-colors hover:border-brand/50 hover:text-brand"
            >
              <X size={18} aria-hidden="true" />
            </button>
            {hasCaption && (
              <figcaption className="border-t border-line px-5 py-3 text-sm">
                {title && (
                  <span className="font-semibold text-white">{title}</span>
                )}
                {image.caption && (
                  <span className={`text-slate-400 ${title ? "ml-2" : ""}`}>
                    {image.caption}
                  </span>
                )}
              </figcaption>
            )}
          </figure>
        )}
      </dialog>
    </>
  );
}
