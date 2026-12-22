import { describe, expect, it } from "vitest";
import {
  ALL_CATEGORIES,
  filterAndSortProjects,
  getProjectCategories,
} from "@/lib/projectFilters";
import type { Project } from "@/lib/projects";

function project(
  name: string,
  { tags = [], createdAt = "2026-01-01T00:00:00Z" }: Partial<Project> = {},
): Project {
  return {
    slug: name,
    name,
    description: "",
    tags,
    heroImage: null,
    featured: false,
    displayOrder: 999,
    repository: `me/${name}`,
    repositoryUrl: `https://github.com/me/${name}`,
    liveUrl: null,
    isCollab: false,
    createdAt,
  };
}

const names = (projects: Project[]) => projects.map(({ name }) => name);

describe("getProjectCategories", () => {
  it("merges spellings of a topic, preferring the capitalized one", () => {
    const categories = getProjectCategories([
      project("a", { tags: ["graphql", "Machine-Learning"] }),
      project("b", { tags: ["GraphQL", "machine learning"] }),
      project("c", { tags: ["graphql"] }),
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

  it.each([
    ["featured", ["b", "c", "a"]],
    ["newest", ["c", "a", "b"]],
    ["name", ["a", "b", "c"]],
  ] as const)("sorts by %s without mutating its input", (sortBy, expected) => {
    const projects = [
      project("b", { createdAt: "2026-01-01T00:00:00Z" }),
      project("c", { createdAt: "2026-03-01T00:00:00Z" }),
      project("a", { createdAt: "2026-02-01T00:00:00Z" }),
    ];

    expect(
      names(filterAndSortProjects(projects, ALL_CATEGORIES, sortBy)),
    ).toEqual(expected);
    expect(names(projects)).toEqual(["b", "c", "a"]);
  });
});
