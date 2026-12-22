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

if (!client && process.env.NODE_ENV === "development") {
  console.warn(
    "Sanity is not configured; the site is running on its in-repo defaults.",
  );
}

/**
 * Runs a query, or resolves to null when Sanity is not set up.
 *
 * A failed request throws on purpose. Returning a fallback would cache it like
 * any other result; an error is never cached, and Next.js keeps serving the
 * last good page while it retries.
 */
export async function sanityFetch<Result>(
  query: string,
  params: QueryParams = {},
): Promise<Result | null> {
  "use cache";
  // Not the "hours" profile: it also expires pages after a day, and an expired
  // page has no last good version to serve.
  cacheLife({ revalidate: 3600 });

  return client ? client.fetch<Result>(query, params) : null;
}
