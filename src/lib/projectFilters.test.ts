import { describe, expect, it } from "vitest";
import {
  ALL_CATEGORIES,
  filterAndSortProjects,
  getProjectCategories,
} from "@/lib/projectFilters";
import type { PortfolioProject } from "@/lib/projects";

function project(
  name: string,
  {
    tags = [],
    displayOrder = 999,
    createdAt = "2026-01-01T00:00:00Z",
  }: { tags?: string[]; displayOrder?: number; createdAt?: string } = {},
): PortfolioProject {
  return {
    github: {
      name,
      description: "",
      url: `https://github.com/me/${name}`,
      homepageUrl: null,
      topics: [],
      isCollab: false,
      createdAt,
    },
    githubRepository: `me/${name}`,
    slug: name,
    content: null,
    presentation: {
      featured: displayOrder <= 3,
      displayOrder,
      repoName: name,
      cardDescription: "",
      tags,
    },
  };
}

const names = (projects: PortfolioProject[]) =>
  projects.map((item) => item.slug);

describe("getProjectCategories", () => {
  it("merges spellings of a topic, preferring the capitalized one", () => {
    const categories = getProjectCategories([
      project("a", { tags: ["graphql", "Machine-Learning"] }),
      project("b", { tags: ["GraphQL", "machine learning", " "] }),
    ]);

    expect(categories).toEqual([
      { value: ALL_CATEGORIES, label: "All" },
      { value: "graphql", label: "GraphQL" },
      { value: "machine learning", label: "Machine Learning" },
    ]);
  });

  it("sorts by displayed name rather than raw topic", () => {
    const categories = getProjectCategories([
      project("a", { tags: ["csharp", "cpp", "cmake", "web-api"] }),
    ]);

    expect(categories.map((category) => category.label)).toEqual([
      "All",
      "C#",
      "C++",
      "CMake",
      "Web API",
    ]);
  });
});

describe("filterAndSortProjects", () => {
  it("finds every project behind a category, whatever its spelling", () => {
    const projects = [
      project("a", { tags: ["web-audio"] }),
      project("b", { tags: ["Web Audio"] }),
      project("c", { tags: ["web"] }),
    ];

    expect(names(filterAndSortProjects(projects, "web audio", "name"))).toEqual(
      ["a", "b"],
    );
  });

  it("orders by the selected sort without mutating its input", () => {
    const projects = [
      project("c", { createdAt: "2026-03-01T00:00:00Z" }),
      project("b", { displayOrder: 5, createdAt: "2026-01-01T00:00:00Z" }),
      project("d", { displayOrder: 1, createdAt: "2026-02-01T00:00:00Z" }),
      project("a", { createdAt: "2025-01-01T00:00:00Z" }),
    ];
    const sorted = (sortBy: Parameters<typeof filterAndSortProjects>[2]) =>
      names(filterAndSortProjects(projects, ALL_CATEGORIES, sortBy));

    expect(sorted("featured")).toEqual(["d", "b", "a", "c"]);
    expect(sorted("newest")).toEqual(["c", "d", "b", "a"]);
    expect(sorted("name")).toEqual(["a", "b", "c", "d"]);
    expect(names(projects)).toEqual(["c", "b", "d", "a"]);
  });
});
