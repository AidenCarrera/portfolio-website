import { cacheLife } from "next/cache";

export interface GithubRepo {
  name: string;
  /** "owner/name", which is how Sanity documents refer to a repository. */
  nameWithOwner: string;
  description: string | null;
  url: string;
  liveUrl: string | null;
  topics: string[];
  isCollab: boolean;
  createdAt: string;
}

interface RepoNode {
  name: string;
  nameWithOwner: string;
  description: string | null;
  url: string;
  homepageUrl: string | null;
  isPrivate: boolean;
  isFork: boolean;
  owner: { login: string };
  repositoryTopics: { nodes: { topic: { name: string } }[] };
  createdAt: string;
  /** Asked for only on the user's own list. */
  collaborators?: { totalCount: number } | null;
}

interface RepositoriesResponse {
  data?: {
    user: {
      repositories: { nodes: RepoNode[] };
      repositoriesContributedTo: { nodes: RepoNode[] };
    } | null;
  };
  errors?: unknown[];
}

const REPOSITORIES_QUERY = `
  query PortfolioRepositories($username: String!) {
    user(login: $username) {
      repositories(
        first: 100
        privacy: PUBLIC
        ownerAffiliations: [OWNER, COLLABORATOR]
        orderBy: { field: CREATED_AT, direction: DESC }
      ) {
        nodes {
          ...RepoFields
          collaborators { totalCount }
        }
      }
      repositoriesContributedTo(
        first: 50
        contributionTypes: [COMMIT, PULL_REQUEST, REPOSITORY]
        includeUserRepositories: false
      ) {
        nodes { ...RepoFields }
      }
    }
  }

  fragment RepoFields on Repository {
    name
    nameWithOwner
    description
    url
    homepageUrl
    isPrivate
    isFork
    owner { login }
    repositoryTopics(first: 10) { nodes { topic { name } } }
    createdAt
  }
`;

// GitHub stores the homepage as typed, which is sometimes without a scheme.
function toLiveUrl(homepageUrl: string | null): string | null {
  const homepage = homepageUrl?.trim();
  if (!homepage) {
    return null;
  }
  return /^https?:\/\//i.test(homepage) ? homepage : `https://${homepage}`;
}

function toRepo(node: RepoNode, isCollab: boolean): GithubRepo {
  return {
    name: node.name,
    nameWithOwner: node.nameWithOwner,
    description: node.description,
    url: node.url,
    liveUrl: toLiveUrl(node.homepageUrl),
    topics: node.repositoryTopics.nodes.map(({ topic }) => topic.name),
    isCollab,
    createdAt: node.createdAt,
  };
}

export async function getGithubRepos(): Promise<GithubRepo[]> {
  "use cache";
  cacheLife({ revalidate: 300 });

  const token = process.env.GITHUB_PAT?.trim();
  const username = process.env.GITHUB_USERNAME?.trim();
  if (!token || !username) {
    return [];
  }

  const response = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      query: REPOSITORIES_QUERY,
      variables: { username },
    }),
  });

  // Failures throw, so they are never cached as an empty list; see sanityFetch.
  if (!response.ok) {
    throw new Error(`GitHub responded with ${response.status}`);
  }
  const { data, errors } = (await response.json()) as RepositoriesResponse;
  if (errors || !data?.user) {
    throw new Error(
      `GitHub query failed: ${JSON.stringify(errors ?? "unknown user")}`,
    );
  }

  const isOwner = (node: RepoNode) =>
    node.owner.login.toLowerCase() === username.toLowerCase();
  const { repositories, repositoriesContributedTo } = data.user;
  const repos = [
    ...repositories.nodes
      .filter((node) => !node.isPrivate && !(node.isFork && isOwner(node)))
      .map((node) =>
        toRepo(
          node,
          !isOwner(node) || (node.collaborators?.totalCount ?? 0) > 1,
        ),
      ),
    ...repositoriesContributedTo.nodes
      .filter((node) => !node.isPrivate)
      .map((node) => toRepo(node, true)),
  ];

  // A repository can be in both lists; the later, collaborative entry wins.
  return [...new Map(repos.map((repo) => [repo.url, repo])).values()];
}
