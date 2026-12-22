import { beforeEach, describe, expect, it, vi } from "vitest";
import { getGithubRepos } from "@/lib/github";

vi.mock("next/cache", () => ({ cacheLife: vi.fn() }));

const fetchMock = vi.fn<typeof fetch>();

function node(owner: string, name: string, overrides = {}) {
  return {
    name,
    nameWithOwner: `${owner}/${name}`,
    description: null,
    url: `https://github.com/${owner}/${name}`,
    homepageUrl: "",
    isPrivate: false,
    isFork: false,
    owner: { login: owner },
    repositoryTopics: { nodes: [{ topic: { name: "audio" } }] },
    collaborators: { totalCount: 1 },
    createdAt: "2026-01-01T00:00:00Z",
    ...overrides,
  };
}

type RepoNode = ReturnType<typeof node>;

function respondWith(repositories: RepoNode[], contributedTo: RepoNode[] = []) {
  fetchMock.mockResolvedValue(
    Response.json({
      data: {
        user: {
          repositories: { nodes: repositories },
          repositoriesContributedTo: { nodes: contributedTo },
        },
      },
    }),
  );
}

beforeEach(() => {
  vi.stubEnv("GITHUB_PAT", "token");
  // Cased differently from the API's login, which GitHub treats as equal.
  vi.stubEnv("GITHUB_USERNAME", "Me");
  vi.stubGlobal("fetch", fetchMock);
});

describe("getGithubRepos", () => {
  it("never exposes private repositories", async () => {
    respondWith(
      [node("me", "secret", { isPrivate: true }), node("me", "public")],
      [node("org", "internal", { isPrivate: true })],
    );

    const repos = await getGithubRepos();

    expect(repos.map((repo) => repo.name)).toEqual(["public"]);
  });

  it("drops the user's own forks but keeps forks they collaborate on", async () => {
    respondWith([
      node("me", "my-fork", { isFork: true }),
      node("team", "team-fork", { isFork: true }),
    ]);

    const repos = await getGithubRepos();

    expect(repos.map((repo) => repo.name)).toEqual(["team-fork"]);
  });

  it("marks shared, external, and contributed repositories as collaborative", async () => {
    respondWith(
      [
        node("me", "solo"),
        node("me", "shared", { collaborators: { totalCount: 2 } }),
        node("team", "external"),
      ],
      [node("org", "contributed", { collaborators: undefined })],
    );

    const repos = await getGithubRepos();

    expect(repos.map((repo) => [repo.name, repo.isCollab])).toEqual([
      ["solo", false],
      ["shared", true],
      ["external", true],
      ["contributed", true],
    ]);
  });

  it("lists a repository returned twice once, as collaborative", async () => {
    respondWith([node("me", "app")], [node("me", "app")]);

    const repos = await getGithubRepos();

    expect(repos).toHaveLength(1);
    expect(repos[0].isCollab).toBe(true);
  });

  it.each([
    ["", null],
    ["https://app.dev", "https://app.dev"],
    ["app.dev", "https://app.dev"],
    ["httpbin.org", "https://httpbin.org"],
  ])("turns the homepage %j into the live URL %j", async (homepageUrl, url) => {
    respondWith([node("me", "app", { homepageUrl })]);

    const [repo] = await getGithubRepos();

    expect(repo.liveUrl).toBe(url);
  });

  it.each([
    ["an HTTP error", () => new Response(null, { status: 502 })],
    [
      "GraphQL errors alongside partial data",
      () =>
        Response.json({
          data: {
            user: {
              repositories: { nodes: [node("me", "app")] },
              repositoriesContributedTo: { nodes: [] },
            },
          },
          errors: [{}],
        }),
    ],
    ["an unknown user", () => Response.json({ data: { user: null } })],
    ["a non-JSON body", () => new Response("<html>")],
  ])("throws on %s, so the failure is not cached", async (_case, respond) => {
    fetchMock.mockResolvedValue(respond());

    await expect(getGithubRepos()).rejects.toThrow();
  });

  it("is empty without credentials", async () => {
    vi.stubEnv("GITHUB_PAT", " ");

    await expect(getGithubRepos()).resolves.toEqual([]);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
