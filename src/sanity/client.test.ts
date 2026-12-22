import { beforeEach, expect, it, vi } from "vitest";

const fetchContent = vi.hoisted(() => vi.fn());
const cacheLife = vi.hoisted(() => vi.fn());

vi.mock("next/cache", () => ({ cacheLife }));
vi.mock("next-sanity", () => ({
  createClient: () => ({ fetch: fetchContent }),
}));

// The client is configured on import.
beforeEach(() => {
  vi.resetModules();
  vi.stubEnv("SANITY_STUDIO_PROJECT_ID", "project");
  vi.stubEnv("SANITY_STUDIO_DATASET", "production");
  vi.stubEnv("SANITY_DISABLED", "");
  fetchContent.mockResolvedValue("content");
});

it("falls back when Sanity is unreachable, and retries sooner", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  const { sanityFetch } = await import("@/sanity/client");

  await expect(sanityFetch("*", "fallback")).resolves.toBe("content");
  expect(cacheLife).toHaveBeenLastCalledWith({ revalidate: 3600 });

  fetchContent.mockRejectedValue(new Error("offline"));
  await expect(sanityFetch("*", "fallback")).resolves.toBe("fallback");
  expect(cacheLife).toHaveBeenLastCalledWith({ revalidate: 300 });
});

it("skips Sanity entirely when SANITY_DISABLED is set", async () => {
  vi.stubEnv("SANITY_DISABLED", "true");
  const { sanityFetch } = await import("@/sanity/client");

  await expect(sanityFetch("*", "fallback")).resolves.toBe("fallback");
  expect(fetchContent).not.toHaveBeenCalled();
});
