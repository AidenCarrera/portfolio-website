import { beforeEach, describe, expect, it, vi } from "vitest";
import { getGithubRepos, type GithubRepo } from "@/lib/github";
import {
  getNextProject,
  getProjectBySlug,
  getProjects,
  selectFeaturedProjects,
} from "@/lib/projects";
import { getSanityProjects } from "@/sanity/content";
import type { ProjectsQueryResult } from "@/sanity/sanity.types";

type SanityProject = ProjectsQueryResult[number];

vi.mock("@/lib/github", () => ({ getGithubRepos: vi.fn() }));
vi.mock("@/sanity/content", () => ({ getSanityProjects: vi.fn() }));

function repo(nameWithOwner: string): GithubRepo {
  return {
    name: nameWithOwner.split("/")[1],
    nameWithOwner,
    description: "From GitHub",
    url: `https://github.com/${nameWithOwner}`,
    liveUrl: null,
    topics: ["github-topic"],
    isCollab: false,
    createdAt: "2026-01-01T00:00:00Z",
  };
}

function content(
  githubRepository: string,
  overrides: Partial<SanityProject> = {},
): SanityProject {
  return {
    githubRepository,
    hiddenFromProjects: null,
    displayOrder: null,
    repoNameOverwrite: null,
    cardDescription: null,
    tagsOverwrite: null,
    heroImage: null,
    ...overrides,
  };
}

function setup(repos: GithubRepo[], documents: SanityProject[] = []) {
  vi.mocked(getGithubRepos).mockResolvedValue(repos);
  vi.mocked(getSanityProjects).mockResolvedValue(documents);
}

const repositories = (projects: { repository: string }[]) =>
  projects.map((project) => project.repository);

describe("merging GitHub with Sanity", () => {
  it("matches documents by owner and name, ignoring case", async () => {
    setup(
      [repo("Me/App"), repo("other/lib")],
      [content("me/app", { cardDescription: "Curated" })],
    );

    const projects = await getProjects();

    expect(projects.map((project) => project.description)).toEqual([
      "Curated",
      "From GitHub",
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

    await expect(getProjects()).resolves.toMatchObject([
      { name: "The App", description: "Curated", tags: ["JUCE"] },
    ]);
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

    await expect(getProjects()).resolves.toMatchObject([
      { name: "app", description: "From GitHub", tags: ["github-topic"] },
    ]);
  });

  it("makes hidden projects unreachable", async () => {
    setup(
      [repo("me/app"), repo("me/hidden")],
      [content("me/hidden", { hiddenFromProjects: true })],
    );

    expect(repositories(await getProjects())).toEqual(["me/app"]);
    await expect(getProjectBySlug("hidden")).resolves.toBeUndefined();
  });

  it("gives same-named repositories one route, held by the first", async () => {
    setup([repo("me/App"), repo("team/app"), repo("me/other")]);

    expect(repositories(await getProjects())).toEqual(["me/App", "me/other"]);
    expect((await getProjectBySlug("APP"))?.repository).toBe("me/App");
  });
});

describe("display order", () => {
  beforeEach(() => {
    setup(
      [repo("me/zeta"), repo("me/alpha"), repo("me/fourth"), repo("me/third")],
      [
        content("me/fourth", { displayOrder: 4 }),
        content("me/third", { displayOrder: 3 }),
      ],
    );
  });

  it("puts curated projects first, then the rest by name", async () => {
    expect(repositories(await getProjects())).toEqual([
      "me/third",
      "me/fourth",
      "me/alpha",
      "me/zeta",
    ]);
  });

  it("features only the first three places", async () => {
    const projects = await getProjects();

    expect(repositories(projects.filter(({ featured }) => featured))).toEqual([
      "me/third",
    ]);
  });

  it("links each project to the next, wrapping at the end", async () => {
    expect((await getNextProject("third"))?.slug).toBe("fourth");
    expect((await getNextProject("zeta"))?.slug).toBe("third");
  });

  it("has nothing after an only project", async () => {
    setup([repo("me/only")]);

    await expect(getNextProject("only")).resolves.toBeNull();
  });
});

describe("selectFeaturedProjects", () => {
  const select = async (pins: string[], count: number) =>
    repositories(
      selectFeaturedProjects(
        { intro: "", repositories: pins, count },
        await getProjects(),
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
