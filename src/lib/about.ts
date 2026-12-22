import { cache } from "react";
import { cmsText, splitParagraphs } from "@/lib/text";
import { getSanityAboutPage } from "@/sanity/content";

export const getAboutPage = cache(async () => {
  const about = await getSanityAboutPage();
  const paragraphs = splitParagraphs(
    cmsText(
      about?.intro,
      "Software developer and musician building web applications, audio software, AI tools, and interactive experiences.",
    ),
  );

  return {
    heading: cmsText(about?.heading, "About Me"),
    description: cmsText(about?.seoDescription, paragraphs[0]),
    paragraphs,
    portrait: about?.portrait ?? null,
    location: about?.locationLabel,
    education: about?.graduationLabel,
    availability: about?.availabilityLabel,
    galleryHeading: cmsText(about?.galleryHeading, "Gallery"),
    galleryIntro: about?.galleryIntro,
    gallery: about?.gallery ?? [],
  };
});
