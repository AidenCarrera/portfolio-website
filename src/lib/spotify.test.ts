import { afterEach, beforeEach, expect, it, vi } from "vitest";

vi.mock("next/cache", () => ({ cacheLife: vi.fn() }));

const TOKEN_URL = "https://accounts.spotify.com/api/token";
const fetchMock = vi.fn<(url: string) => Promise<Response>>();

let getSpotifyTracks: typeof import("@/lib/spotify").getSpotifyTracks;

function tokenRequests() {
  return fetchMock.mock.calls.filter(([url]) => url === TOKEN_URL).length;
}

beforeEach(async () => {
  vi.stubEnv("SPOTIFY_CLIENT_ID", "id");
  vi.stubEnv("SPOTIFY_CLIENT_SECRET", "secret");
  vi.stubEnv("SPOTIFY_ARTIST_ID", "artist");
  vi.stubGlobal("fetch", fetchMock);
  vi.spyOn(console, "error").mockImplementation(() => {});

  fetchMock.mockImplementation(async (url) => {
    if (url === TOKEN_URL) {
      return Response.json({ access_token: "token", expires_in: 3600 });
    }
    if (url.includes("/artists/")) {
      return Response.json({
        items: [
          { id: "one", name: "One" },
          { id: "broken", name: "Broken" },
          { id: "two", name: "Two" },
        ],
      });
    }
    if (url.includes("/albums/broken/")) {
      return new Response(null, { status: 500 });
    }
    const album = url.includes("/albums/one/") ? "one" : "two";
    return Response.json({
      items: [{ id: `${album}-track`, name: `Track ${album}` }],
    });
  });

  // Credentials and the cached token live at module scope.
  vi.resetModules();
  ({ getSpotifyTracks } = await import("@/lib/spotify"));
});

afterEach(() => {
  vi.useRealTimers();
});

it("keeps the remaining tracks, in order, when one album fails", async () => {
  const tracks = await getSpotifyTracks();

  expect(tracks.map((track) => track.id)).toEqual(["one-track", "two-track"]);
});

it("reuses the access token until a minute before it expires", async () => {
  vi.useFakeTimers({ toFake: ["Date"], now: 0 });
  await getSpotifyTracks();

  vi.setSystemTime(3540 * 1000 - 1);
  await getSpotifyTracks();
  expect(tokenRequests()).toBe(1);

  vi.setSystemTime(3540 * 1000);
  await getSpotifyTracks();
  expect(tokenRequests()).toBe(2);
});

it("returns no tracks when authentication fails", async () => {
  fetchMock.mockResolvedValue(new Response(null, { status: 401 }));

  await expect(getSpotifyTracks()).resolves.toEqual([]);
});
