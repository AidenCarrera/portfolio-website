import { beforeEach, expect, it, vi } from "vitest";

const fetchContent = vi.hoisted(() => vi.fn());

vi.mock("next/cache", () => ({ cacheLife: vi.fn() }));
vi.mock("next-sanity", () => ({
  createClient: () => ({ fetch: fetchContent }),
}));

// The client is configured on import.
beforeEach(() => {
  vi.resetModules();
  vi.stubEnv("SANITY_STUDIO_PROJECT_ID", "project");
  vi.stubEnv("SANITY_STUDIO_DATASET", "production");
  vi.stubEnv("SANITY_DISABLED", "");
});

it("throws when Sanity is unreachable, so the failure is not cached", async () => {
  fetchContent.mockRejectedValue(new Error("offline"));
  const { sanityFetch } = await import("@/sanity/client");

  await expect(sanityFetch("*")).rejects.toThrow("offline");
});

it.each([
  ["SANITY_DISABLED", "true"],
  ["SANITY_STUDIO_PROJECT_ID", ""],
])("resolves to null without a request when %s is %j", async (name, value) => {
  vi.stubEnv(name, value);
  const { sanityFetch } = await import("@/sanity/client");

  await expect(sanityFetch("*")).resolves.toBeNull();
  expect(fetchContent).not.toHaveBeenCalled();
});
