import { cache } from "react";
import { DEFAULT_NAME } from "@/lib/profile";
import { cmsText } from "@/lib/text";
import { getSanityResumePage } from "@/sanity/content";

export const getResumePage = cache(async () => {
  const resume = await getSanityResumePage();
  const summary = cmsText(
    resume?.summary,
    "Software developer building web applications, audio software, AI projects, and interactive experiences.",
  );
  const file = resume?.file;

  return {
    name: cmsText(resume?.name, DEFAULT_NAME),
    summary,
    description: cmsText(resume?.seoDescription, summary),
    // `dl` has Sanity's CDN send the file as a download with this name.
    downloadUrl:
      file &&
      `${file.url}?dl=${encodeURIComponent(file.originalFilename ?? "resume.pdf")}`,
    contactLinks: resume?.contactLinks ?? [],
    education: resume?.education,
    skills: resume?.skills ?? [],
    projects: resume?.projects ?? [],
    experience: resume?.experience ?? [],
  };
});
