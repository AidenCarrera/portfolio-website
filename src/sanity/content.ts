import { defineQuery } from "next-sanity";
import { sanityFetch } from "@/sanity/client";
import type {
  AboutPageQueryResult,
  GearItemsQueryResult,
  MusicSnippetsQueryResult,
  ProfileQueryResult,
  ProjectDetailsQueryResult,
  ProjectsQueryResult,
  ResumePageQueryResult,
} from "@/sanity/sanity.types";

// Run `pnpm sanity:typegen` after changing a query here or a schema. It writes
// the type of each result to sanity.types.ts.

// An image can outlive the file it points at. Every query leaves such images
// out, so the fallbacks here only tell the type generator what cannot be null.
const imageFields = `
  "url": coalesce(asset->url, ""),
  "alt": coalesce(alt, ""),
  caption,
  "width": coalesce(asset->metadata.dimensions.width, 1600),
  "height": coalesce(asset->metadata.dimensions.height, 900),
  "lqip": asset->metadata.lqip,
  "isAnimated": asset->mimeType == "image/gif"
`;

const projectsQuery = defineQuery(`*[_type == "project"] {
  githubRepository,
  hiddenFromProjects,
  displayOrder,
  repoNameOverwrite,
  cardDescription,
  tagsOverwrite,
  "heroImage": select(defined(heroImage.asset->url) => heroImage { ${imageFields} })
}`);

const projectDetailsQuery =
  defineQuery(`*[_type == "project" && lower(githubRepository) == lower($repository)][0] {
  role,
  timeframe,
  status,
  "highlights": coalesce(highlights, []),
  "gallery": coalesce(gallery[defined(asset->url)] { _key, ${imageFields} }, []),
  "detailContent": coalesce(detailContent, [])
}`);

const musicSnippetsQuery =
  defineQuery(`*[_type == "music" && defined(audio.asset->url)] | order(_createdAt asc) {
  "id": _id,
  "title": name,
  "audioUrl": coalesce(audio.asset->url, "")
}`);

const profileQuery = defineQuery(`*[_type == "profile"][0] {
  name,
  email,
  aboutMe,
  landingText,
  sloganText,
  availabilityText,
  "portrait": select(defined(portrait.asset->url) => portrait { ${imageFields} }),
  skillsIntro,
  "skills": coalesce(skills[] {
    _key,
    name,
    icon,
    "items": coalesce(items, [])
  }, []),
  projectsIntro,
  "featuredProjects": coalesce(featuredProjects[defined(@->githubRepository)]->githubRepository, []),
  featuredProjectCount,
  musicIntro
}`);

const aboutPageQuery = defineQuery(`*[_type == "aboutPage"][0] {
  heading,
  intro,
  "portrait": select(defined(portrait.asset->url) => portrait { ${imageFields} }),
  locationLabel,
  graduationLabel,
  availabilityLabel,
  galleryHeading,
  galleryIntro,
  "gallery": coalesce(
    gallery[defined(asset->url)] | order(coalesce(displayOrder, 999) asc) { _key, ${imageFields} },
    []
  ),
  seoDescription
}`);

const resumePageQuery = defineQuery(`*[_type == "resumePage"][0] {
  name,
  summary,
  "contactLinks": coalesce(contactLinks[] {
    _key,
    label,
    url,
    icon
  }, []),
  "file": resumeFile.asset->{ url, originalFilename },
  education {
    school,
    location,
    degree,
    graduation,
    gpa,
    "coursework": coalesce(coursework, []),
    "honors": coalesce(honors, [])
  },
  "projects": coalesce(projects[] {
    _key,
    name,
    url,
    "highlights": coalesce(highlights, []),
    "technologies": coalesce(technologies, [])
  }, []),
  "experience": coalesce(experience[] {
    _key,
    role,
    organization,
    location,
    dates,
    "highlights": coalesce(highlights, [])
  }, []),
  "skills": coalesce(skills[] {
    _key,
    name,
    "items": coalesce(items, [])
  }, []),
  seoDescription
}`);

const gearItemsQuery = defineQuery(`*[_type == "gearItem"] |
  order(coalesce(sortOrder, 999) asc, name asc) {
  _id,
  name,
  type,
  category,
  featured,
  "image": select(defined(image.asset->url) => image { ${imageFields} })
}`);

export async function getSanityProjects() {
  return (await sanityFetch<ProjectsQueryResult>(projectsQuery)) ?? [];
}

export function getSanityProjectDetails(repository: string) {
  return sanityFetch<ProjectDetailsQueryResult>(projectDetailsQuery, {
    repository,
  });
}

export async function getMusicSnippets() {
  return (
    (await sanityFetch<MusicSnippetsQueryResult>(musicSnippetsQuery)) ?? []
  );
}

export function getSanityProfile() {
  return sanityFetch<ProfileQueryResult>(profileQuery);
}

export function getSanityAboutPage() {
  return sanityFetch<AboutPageQueryResult>(aboutPageQuery);
}

export function getSanityResumePage() {
  return sanityFetch<ResumePageQueryResult>(resumePageQuery);
}

export async function getGearItems() {
  return (await sanityFetch<GearItemsQueryResult>(gearItemsQuery)) ?? [];
}
