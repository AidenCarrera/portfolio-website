import { beforeEach, expect, it, vi } from "vitest";
import { getSpotifyTracks } from "@/lib/spotify";

vi.mock("next/cache", () => ({ cacheLife: vi.fn() }));

const RESPONSES: Record<string, object> = {
  "/api/token": { access_token: "token" },
  "/v1/artists/artist/albums": { items: [{ id: "one" }, { id: "two" }] },
  "/v1/albums/one/tracks": { items: [{ id: "a", name: "A" }] },
  "/v1/albums/two/tracks": { items: [{ id: "b", name: "B" }] },
};

const fetchMock = vi.fn<(url: string) => Promise<Response>>();

beforeEach(() => {
  vi.stubEnv("SPOTIFY_CLIENT_ID", "id");
  vi.stubEnv("SPOTIFY_CLIENT_SECRET", "secret");
  vi.stubEnv("SPOTIFY_ARTIST_ID", "artist");
  vi.stubGlobal("fetch", fetchMock);
  fetchMock.mockImplementation(async (url) =>
    Response.json(RESPONSES[new URL(url).pathname]),
  );
});

it("lists the tracks of every album, in order", async () => {
  await expect(getSpotifyTracks()).resolves.toEqual([
    { id: "a", title: "A", embedUrl: "https://open.spotify.com/embed/track/a" },
    { id: "b", title: "B", embedUrl: "https://open.spotify.com/embed/track/b" },
  ]);
});

it.each(Object.keys(RESPONSES))(
  "throws when %s fails, so an incomplete list is not cached",
  async (failingPath) => {
    fetchMock.mockImplementation(async (url) => {
      const { pathname } = new URL(url);
      return pathname === failingPath
        ? new Response(null, { status: 500 })
        : Response.json(RESPONSES[pathname]);
    });

    await expect(getSpotifyTracks()).rejects.toThrow("500");
  },
);

it("is empty without credentials", async () => {
  vi.stubEnv("SPOTIFY_CLIENT_SECRET", "");

  await expect(getSpotifyTracks()).resolves.toEqual([]);
  expect(fetchMock).not.toHaveBeenCalled();
});
