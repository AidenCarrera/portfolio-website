import { cache } from "react";
import { cmsText } from "@/lib/text";
import { getSanityProfile } from "@/sanity/content";
import type { SanityImage, SkillCategory } from "@/sanity/types";

/*
 * Site content lives in Sanity. The text here, in about.ts, and in resume.ts
 * stands in when Sanity is not set up or a field is blank, so keep it generic:
 * contact details, education, and work history belong in Sanity only, and a
 * section without them hides itself.
 */

export const DEFAULT_NAME = "Aiden Carrera";

/** Schema.org job title for the Person entity in structured data. */
export const JOB_TITLE =
  "Software Engineer, Audio Programmer, and Music Producer";

export const SEO_KEYWORDS = [
  "portfolio",
  "Software Engineer Portfolio",
  "Audio Developer Portfolio",
  "Music Portfolio",
  "Software Engineer",
  "Music Producer",
  "Audio Programmer",
  "JUCE C++",
  "React Developer",
  "Web Audio API",
];

export interface WebsiteProfile {
  name: string;
  email: string | null;
  aboutMe: string;
  landingText: string;
  sloganText: string;
  availabilityText: string;
  portrait: SanityImage | null;
  musicIntro: string;
  skills: {
    intro: string;
    categories: SkillCategory[];
  };
  featured: {
    intro: string;
    /** Pinned repositories as "owner/name", in the order they should appear. */
    repositories: string[];
    count: number;
  };
}

export const getWebsiteProfile = cache(async (): Promise<WebsiteProfile> => {
  const profile = await getSanityProfile();

  return {
    name: cmsText(profile?.name, DEFAULT_NAME),
    email: profile?.email?.trim() || process.env.CONTACT_EMAIL?.trim() || null,
    aboutMe: cmsText(
      profile?.aboutMe,
      "Software developer and musician building web applications, audio software, AI projects, and interactive experiences.",
    ),
    landingText: cmsText(
      profile?.landingText,
      "Software Developer.\nMusician. Creator.",
    ),
    sloganText: cmsText(
      profile?.sloganText,
      "Software developer building full-stack applications, audio software, and AI.",
    ),
    availabilityText: cmsText(
      profile?.availabilityText,
      "Open to new opportunities",
    ),
    portrait: profile?.portrait ?? null,
    musicIntro: cmsText(
      profile?.musicIntro,
      "I write, record, and produce original music. Explore my featured tracks, custom tape player, and the gear behind my sound.",
    ),
    skills: {
      intro: cmsText(
        profile?.skillsIntro,
        "The technologies, frameworks, and tools I use to build.",
      ),
      categories: profile?.skills ?? [],
    },
    featured: {
      intro: cmsText(
        profile?.projectsIntro,
        "Featured projects showcasing full-stack development, AI tools, and interactive software. Click any project for more information, screenshots, and repo links.",
      ),
      repositories: profile?.featuredProjects ?? [],
      count: profile?.featuredProjectCount ?? 4,
    },
  };
});
