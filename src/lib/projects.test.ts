import { beforeEach, describe, expect, it, vi } from "vitest";
import { getGithubRepos } from "@/lib/github";
import { FALLBACK_PROFILE } from "@/lib/profile";
import {
  getNextProjectInDisplayOrder,
  getPortfolioProjects,
  getProjectBySlug,
  getProjectsInDisplayOrder,
  getRoutableProjects,
  selectFeaturedProjects,
} from "@/lib/projects";
import { getSanityProjects } from "@/sanity/content";
import type { SanityProject } from "@/sanity/types";
import type { GithubRepo } from "@/types";

vi.mock("@/lib/github", () => ({ getGithubRepos: vi.fn() }));
vi.mock("@/sanity/content", () => ({ getSanityProjects: vi.fn() }));

function repo(path: string, overrides: Partial<GithubRepo> = {}): GithubRepo {
  return {
    name: path.split("/")[1],
    description: "From GitHub",
    url: `https://github.com/${path}`,
    homepageUrl: null,
    topics: ["github-topic"],
    isCollab: false,
    createdAt: "2026-01-01T00:00:00Z",
    ...overrides,
  };
}

function content(
  githubRepository: string,
  overrides: Partial<SanityProject> = {},
): SanityProject {
  return {
    _id: githubRepository,
    githubRepository,
    hiddenFromProjects: false,
    highlights: [],
    gallery: [],
    detailContent: [],
    ...overrides,
  };
}

function setup(repos: GithubRepo[], documents: SanityProject[] = []) {
  vi.mocked(getGithubRepos).mockResolvedValue(repos);
  vi.mocked(getSanityProjects).mockResolvedValue(documents);
}

const paths = (projects: { githubRepository: string }[]) =>
  projects.map((project) => project.githubRepository);

describe("merging GitHub with Sanity", () => {
  it("matches documents by owner and name, ignoring case and whitespace", async () => {
    setup(
      [repo("Me/App"), repo("other/app")],
      [content(" me/app ", { role: "Lead" })],
    );

    const projects = await getPortfolioProjects();

    expect(projects.map((project) => project.content?.role)).toEqual([
      "Lead",
      undefined,
    ]);
  });

  it("applies overrides", async () => {
    setup(
      [repo("me/app")],
      [
        content("me/app", {
          repoNameOverwrite: " The App ",
          cardDescription: " Curated ",
          tagsOverwrite: [" JUCE ", " "],
        }),
      ],
    );

    const [project] = await getPortfolioProjects();

    expect(project.presentation).toMatchObject({
      repoName: "The App",
      cardDescription: "Curated",
      tags: ["JUCE"],
    });
  });

  it("falls back to GitHub when overrides are blank", async () => {
    setup(
      [repo("me/app")],
      [
        content("me/app", {
          repoNameOverwrite: " ",
          cardDescription: " ",
          tagsOverwrite: [" "],
        }),
      ],
    );

    const [project] = await getPortfolioProjects();

    expect(project.presentation).toMatchObject({
      repoName: "app",
      cardDescription: "From GitHub",
      tags: ["github-topic"],
    });
  });

  it("features only display orders one through three", async () => {
    const orders = [1, 3, 4, undefined];
    setup(
      orders.map((_, index) => repo(`me/app-${index}`)),
      orders.map((displayOrder, index) =>
        content(`me/app-${index}`, { displayOrder }),
      ),
    );

    const projects = await getPortfolioProjects();

    expect(projects.map((project) => project.presentation.featured)).toEqual([
      true,
      true,
      false,
      false,
    ]);
  });

  it("makes hidden projects unreachable", async () => {
    setup(
      [repo("me/app"), repo("me/hidden")],
      [content("me/hidden", { hiddenFromProjects: true })],
    );

    expect(paths(await getPortfolioProjects())).toEqual(["me/app"]);
    await expect(getProjectBySlug("hidden")).resolves.toBeNull();
  });
});

describe("routing", () => {
  it("gives same-named repositories one route, resolving to the listed project", async () => {
    setup([repo("me/App"), repo("team/app"), repo("me/other")]);

    expect(paths(await getRoutableProjects())).toEqual(["me/App", "me/other"]);
    expect((await getProjectBySlug("APP"))?.githubRepository).toBe("me/App");
  });
});

describe("display order", () => {
  beforeEach(() => {
    setup(
      [repo("me/zeta"), repo("me/alpha"), repo("me/second"), repo("me/first")],
      [
        content("me/second", { displayOrder: 2 }),
        content("me/first", { displayOrder: 1 }),
      ],
    );
  });

  it("puts curated projects first, then the rest by name", async () => {
    expect(paths(await getProjectsInDisplayOrder())).toEqual([
      "me/first",
      "me/second",
      "me/alpha",
      "me/zeta",
    ]);
  });

  it("links each project to the next, wrapping at the end", async () => {
    expect((await getNextProjectInDisplayOrder("first"))?.slug).toBe("second");
    expect((await getNextProjectInDisplayOrder("zeta"))?.slug).toBe("first");
  });

  it("has no next project for an unknown or only project", async () => {
    await expect(getNextProjectInDisplayOrder("missing")).resolves.toBeNull();

    setup([repo("me/only")]);
    await expect(getNextProjectInDisplayOrder("only")).resolves.toBeNull();
  });
});

describe("selectFeaturedProjects", () => {
  const select = async (repositories: string[], count: number) =>
    paths(
      selectFeaturedProjects(
        {
          ...FALLBACK_PROFILE,
          featured: { ...FALLBACK_PROFILE.featured, repositories, count },
        },
        await getPortfolioProjects(),
      ),
    );

  beforeEach(() => {
    setup([repo("me/a"), repo("me/b"), repo("me/c")]);
  });

  it("leads with pins in their own order, then fills without repeats", async () => {
    await expect(select(["ME/C", "me/b"], 4)).resolves.toEqual([
      "me/c",
      "me/b",
      "me/a",
    ]);
  });

  it("gives an unresolved pin's slot to the next project", async () => {
    await expect(select(["me/deleted", "me/c"], 2)).resolves.toEqual([
      "me/c",
      "me/a",
    ]);
  });

  it("caps pins at the configured count", async () => {
    await expect(select(["me/c", "me/b"], 1)).resolves.toEqual(["me/c"]);
  });
});
