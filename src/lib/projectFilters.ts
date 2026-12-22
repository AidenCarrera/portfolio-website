import type { Project } from "@/lib/projects";
import { formatTagName, normalizeTag } from "@/lib/tags";

export type SortOption = "featured" | "newest" | "name";

export const ALL_CATEGORIES = "all";

/** One filter option per distinct tag, alphabetical, with "All" leading. */
export function getProjectCategories(
  projects: Project[],
): { value: string; label: string }[] {
  const labels = new Map<string, string>();
  for (const tag of projects.flatMap((project) => project.tags)) {
    const value = normalizeTag(tag);
    // Where spellings differ, one with capitals ("GraphQL") beats "graphql".
    if (!labels.has(value) || tag !== tag.toLowerCase()) {
      labels.set(value, formatTagName(tag));
    }
  }

  return [
    { value: ALL_CATEGORIES, label: "All" },
    ...Array.from(labels, ([value, label]) => ({ value, label })).sort((a, b) =>
      a.label.localeCompare(b.label),
    ),
  ];
}

/** Expects projects in display order, which is what "featured" keeps. */
export function filterAndSortProjects(
  projects: Project[],
  category: string,
  sortBy: SortOption,
): Project[] {
  const matching = projects.filter(
    (project) =>
      category === ALL_CATEGORIES ||
      project.tags.some((tag) => normalizeTag(tag) === category),
  );

  switch (sortBy) {
    case "featured":
      return matching;
    case "newest":
      return matching.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    case "name":
      return matching.sort((a, b) => a.name.localeCompare(b.name));
  }
}
