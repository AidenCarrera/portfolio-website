import { expect, it, vi } from "vitest";
import { FALLBACK_PROFILE, getWebsiteProfile } from "@/lib/profile";
import { getSanityProfile } from "@/sanity/content";
import type { SanityProfile } from "@/sanity/types";

vi.mock("@/sanity/content", () => ({ getSanityProfile: vi.fn() }));

const DOCUMENT: SanityProfile = {
  _id: "profile",
  name: "Ada",
  email: " ada@example.com ",
  aboutMe: "About",
  landingText: "Landing",
  sloganText: "Slogan",
  skills: [],
  featuredProjects: [],
};

it("falls back per field, keeping the rest of the document", async () => {
  vi.mocked(getSanityProfile).mockResolvedValue({
    ...DOCUMENT,
    aboutMe: "  ",
  });

  await expect(getWebsiteProfile()).resolves.toMatchObject({
    name: "Ada",
    email: "ada@example.com",
    aboutMe: FALLBACK_PROFILE.aboutMe,
    featured: { count: FALLBACK_PROFILE.featured.count },
  });
});

it("drops pinned projects whose reference was deleted", async () => {
  vi.mocked(getSanityProfile).mockResolvedValue({
    ...DOCUMENT,
    featuredProjects: ["me/a", null, " ", " me/b "],
  });

  const profile = await getWebsiteProfile();

  expect(profile.featured.repositories).toEqual(["me/a", "me/b"]);
});

it("uses the fallback profile when the document is malformed", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.mocked(getSanityProfile).mockResolvedValue({
    ...DOCUMENT,
    skills: null,
  } as unknown as SanityProfile);

  await expect(getWebsiteProfile()).resolves.toBe(FALLBACK_PROFILE);
});
