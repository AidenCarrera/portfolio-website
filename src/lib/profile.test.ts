import { expect, it, vi } from "vitest";
import { DEFAULT_NAME, getWebsiteProfile } from "@/lib/profile";
import { getSanityProfile } from "@/sanity/content";

vi.mock("@/sanity/content", () => ({ getSanityProfile: vi.fn() }));

it("falls back per field, keeping the rest of the document", async () => {
  vi.stubEnv("CONTACT_EMAIL", "fallback@example.com");
  vi.mocked(getSanityProfile).mockResolvedValue({
    name: "Ada",
    email: " ada@example.com ",
    aboutMe: "  ",
    landingText: "Landing",
    sloganText: "Slogan",
    availabilityText: "Open",
    portrait: null,
    skillsIntro: null,
    skills: [],
    projectsIntro: null,
    featuredProjects: ["ada/app"],
    featuredProjectCount: null,
    musicIntro: null,
  });

  await expect(getWebsiteProfile()).resolves.toMatchObject({
    name: "Ada",
    email: "ada@example.com",
    aboutMe: expect.stringMatching(/\S/),
    featured: { repositories: ["ada/app"], count: 4 },
  });
});

it("is complete without a document", async () => {
  vi.stubEnv("CONTACT_EMAIL", "fallback@example.com");
  vi.mocked(getSanityProfile).mockResolvedValue(null);

  await expect(getWebsiteProfile()).resolves.toMatchObject({
    name: DEFAULT_NAME,
    email: "fallback@example.com",
    aboutMe: expect.stringMatching(/\S/),
    skills: { categories: [] },
    featured: { repositories: [] },
  });
});
