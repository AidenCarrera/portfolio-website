import Image, { type ImageProps } from "next/image";
import type { SanityImage } from "@/sanity/types";

interface CmsImageProps extends Pick<
  ImageProps,
  "className" | "fill" | "preload" | "sizes"
> {
  image: SanityImage;
  /**
   * Width over height of the frame a `fill` image covers. An image wider than
   * its frame is drawn past the edges, so `sizes` alone would fetch too few
   * pixels.
   */
  frameRatio?: number;
}

/** Multiplies every length in a `sizes` list, leaving its conditions alone. */
function scaleSizes(sizes: string, factor: number): string {
  return sizes
    .split(", ")
    .map((entry) =>
      entry.replace(/^(\(.+?\) )?(.+)$/, `$1calc(${factor.toFixed(3)} * ($2))`),
    )
    .join(", ");
}

/** An image from Sanity, at its own dimensions unless `fill` is set. */
export default function CmsImage({
  image,
  fill,
  sizes,
  frameRatio,
  ...props
}: CmsImageProps) {
  const overflow = frameRatio ? image.width / image.height / frameRatio : 1;

  return (
    <Image
      src={image.url}
      alt={image.alt}
      fill={fill}
      sizes={sizes && overflow > 1 ? scaleSizes(sizes, overflow) : sizes}
      width={fill ? undefined : image.width}
      height={fill ? undefined : image.height}
      // Many of these are screenshots, and the default of 75 leaves visible
      // ringing around small UI text.
      quality={90}
      placeholder={image.lqip ? "blur" : "empty"}
      blurDataURL={image.lqip ?? undefined}
      // The optimizer would flatten a GIF to its first frame.
      unoptimized={image.isAnimated}
      {...props}
    />
  );
}
