import { cache } from "react";
import { getGithubRepos } from "@/lib/github";
import type { WebsiteProfile } from "@/lib/profile";
import { getSanityProjects } from "@/sanity/content";
import type { SanityImage } from "@/sanity/types";

// Projects without a display order in Sanity sort after the ones that have one.
const DEFAULT_DISPLAY_ORDER = 999;

/** A GitHub repository, with anything its Sanity document overrides. */
export interface Project {
  slug: string;
  name: string;
  description: string;
  tags: string[];
  heroImage: SanityImage | null;
  featured: boolean;
  displayOrder: number;
  /** "owner/name" on GitHub. */
  repository: string;
  repositoryUrl: string;
  liveUrl: string | null;
  isCollab: boolean;
  createdAt: string;
}

/** Every visible project, in display order. */
export const getProjects = cache(async (): Promise<Project[]> => {
  const [repos, documents] = await Promise.all([
    getGithubRepos(),
    getSanityProjects(),
  ]);
  const contentByRepository = new Map(
    documents.map((document) => [
      document.githubRepository.toLowerCase(),
      document,
    ]),
  );

  const projects = new Map<string, Project>();
  for (const repo of repos) {
    const content = contentByRepository.get(repo.nameWithOwner.toLowerCase());
    const slug = repo.name.toLowerCase();
    // Same-named repositories of two owners would share a URL; the first has it.
    if (content?.hiddenFromProjects || projects.has(slug)) {
      continue;
    }

    const displayOrder = content?.displayOrder ?? DEFAULT_DISPLAY_ORDER;
    const tags = content?.tagsOverwrite
      ?.map((tag) => tag.trim())
      .filter(Boolean);

    projects.set(slug, {
      slug,
      name: content?.repoNameOverwrite?.trim() || repo.name,
      description:
        content?.cardDescription?.trim() ||
        repo.description?.trim() ||
        "No description",
      tags: tags?.length ? tags : repo.topics,
      heroImage: content?.heroImage ?? null,
      featured: displayOrder <= 3,
      displayOrder,
      repository: repo.nameWithOwner,
      repositoryUrl: repo.url,
      liveUrl: repo.liveUrl,
      isCollab: repo.isCollab,
      createdAt: repo.createdAt,
    });
  }

  return [...projects.values()].sort(
    (a, b) => a.displayOrder - b.displayOrder || a.name.localeCompare(b.name),
  );
});

export async function getProjectBySlug(
  slug: string,
): Promise<Project | undefined> {
  const projects = await getProjects();
  return projects.find((project) => project.slug === slug.toLowerCase());
}

/** The next project in display order, wrapping around after the last. */
export async function getNextProject(slug: string): Promise<Project | null> {
  const projects = await getProjects();
  const index = projects.findIndex((project) => project.slug === slug);

  return projects.length > 1 ? projects[(index + 1) % projects.length] : null;
}

/**
 * The homepage grid: pinned projects first, in the order they were pinned, then
 * display order fills the remaining slots. A pin that no longer matches a
 * project gives up its slot.
 */
export function selectFeaturedProjects(
  { repositories, count }: WebsiteProfile["featured"],
  projects: Project[],
): Project[] {
  const pinned = repositories
    .map((repository) =>
      projects.find(
        (project) =>
          project.repository.toLowerCase() === repository.toLowerCase(),
      ),
    )
    .filter((project) => project !== undefined);

  return [...new Set([...pinned, ...projects])].slice(0, count);
}
