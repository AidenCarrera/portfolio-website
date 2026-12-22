import { cacheLife } from "next/cache";
import { createClient, type QueryParams } from "next-sanity";
import { apiVersion, dataset, isSanityEnabled, projectId } from "@/sanity/env";

const client = isSanityEnabled
  ? createClient({
      projectId,
      dataset,
      apiVersion,
      perspective: "published",
      useCdn: process.env.NODE_ENV === "production",
    })
  : null;

// Not 0 in development: that would make every page that reads this dynamic.
// At 1, a refresh serves the last result and fetches a new one behind it.
const REVALIDATE_SECONDS = process.env.NODE_ENV === "development" ? 1 : 3600;
// A cached fallback is retried sooner, so a brief outage does not linger.
const FALLBACK_REVALIDATE_SECONDS = 300;

if (!client && process.env.NODE_ENV === "development") {
  console.warn(
    "Sanity is not configured; the site is running on its in-repo defaults.",
  );
}

// Every failure resolves to the caller's fallback so missing or unreachable
// CMS content degrades the page instead of breaking it.
export async function sanityFetch<Result>(
  query: string,
  fallback: Result,
  params: QueryParams = {},
): Promise<Result> {
  "use cache";
  cacheLife({ revalidate: REVALIDATE_SECONDS });

  if (!client) {
    return fallback;
  }

  try {
    return await client.fetch<Result>(query, params);
  } catch (error) {
    console.error("Sanity request failed; using fallback content:", error);
    // The shortest lifetime set during a call is the one that applies.
    cacheLife({ revalidate: FALLBACK_REVALIDATE_SECONDS });
    return fallback;
  }
}
