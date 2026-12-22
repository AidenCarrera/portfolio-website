import type { PortfolioProject } from "@/lib/projects";
import { formatTagName, normalizeTag } from "@/lib/utils";

export type SortOption = "featured" | "newest" | "name";

export const ALL_CATEGORIES = "all";

/** One filter option per distinct topic, alphabetical, with "All" leading. */
export function getProjectCategories(
  projects: PortfolioProject[],
): { value: string; label: string }[] {
  // Preserve topic casing for display; use the normalized form only for matching.
  // If spellings differ, prefer the capitalized version (e.g. "GraphQL").
  const topicByCategory = new Map<string, string>();
  for (const project of projects) {
    for (const topic of project.presentation.tags) {
      const category = normalizeTag(topic);
      if (!category) {
        continue;
      }

      const current = topicByCategory.get(category);
      const addsCasing =
        current === current?.toLowerCase() && topic !== topic.toLowerCase();

      if (current === undefined || addsCasing) {
        topicByCategory.set(category, topic);
      }
    }
  }

  return [
    { value: ALL_CATEGORIES, label: "All" },
    ...Array.from(topicByCategory, ([value, topic]) => ({
      value,
      label: formatTagName(topic),
    })).sort((a, b) => a.label.localeCompare(b.label)),
  ];
}

export function filterAndSortProjects(
  projects: PortfolioProject[],
  category: string,
  sortBy: SortOption,
): PortfolioProject[] {
  const filteredProjects =
    category === ALL_CATEGORIES
      ? projects
      : projects.filter((project) =>
          project.presentation.tags
            .map((topic) => normalizeTag(topic))
            .includes(category),
        );

  return [...filteredProjects].sort((a, b) => {
    if (sortBy === "featured") {
      if (a.presentation.featured !== b.presentation.featured) {
        return a.presentation.featured ? -1 : 1;
      }
      if (a.presentation.displayOrder !== b.presentation.displayOrder) {
        return a.presentation.displayOrder - b.presentation.displayOrder;
      }
      return a.presentation.repoName.localeCompare(b.presentation.repoName);
    }
    if (sortBy === "newest") {
      return (
        new Date(b.github.createdAt).getTime() -
        new Date(a.github.createdAt).getTime()
      );
    }
    return a.presentation.repoName.localeCompare(b.presentation.repoName);
  });
}
