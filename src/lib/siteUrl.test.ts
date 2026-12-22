import { beforeEach, expect, it, vi } from "vitest";

async function loadSiteUrl(siteUrl: string, vercelDomain = "") {
  vi.stubEnv("SITE_URL", siteUrl);
  vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", vercelDomain);
  return (await import("@/lib/siteUrl")).SITE_URL;
}

// SITE_URL is computed on import.
beforeEach(() => {
  vi.resetModules();
});

it.each([
  ["prefers SITE_URL", "https://me.dev", "me.vercel.app", "https://me.dev"],
  ["strips trailing slashes", " https://me.dev// ", "", "https://me.dev"],
  ["uses the Vercel domain", " ", "me.vercel.app", "https://me.vercel.app"],
  ["defaults to localhost", "", "", "http://localhost:3000"],
])("%s", async (_case, siteUrl, vercelDomain, expected) => {
  await expect(loadSiteUrl(siteUrl, vercelDomain)).resolves.toBe(expected);
});

it.each([
  ["me.dev", "absolute URL"],
  ["localhost:3000", "http or https"],
])("rejects %s", async (siteUrl, message) => {
  await expect(loadSiteUrl(siteUrl)).rejects.toThrow(message);
});
