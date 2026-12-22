import Image, { type ImageProps } from "next/image";
import type { SanityImage } from "@/sanity/types";

interface CmsImageProps extends Pick<
  ImageProps,
  "className" | "fill" | "preload" | "sizes"
> {
  image: SanityImage;
}

/** An image from Sanity, at its own dimensions unless `fill` is set. */
export default function CmsImage({ image, fill, ...props }: CmsImageProps) {
  return (
    <Image
      src={image.url}
      alt={image.alt}
      fill={fill}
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
