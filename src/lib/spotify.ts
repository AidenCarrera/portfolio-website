import { cacheLife } from "next/cache";

export interface SpotifyTrack {
  id: string;
  title: string;
  embedUrl: string;
}

async function requestJson<T>(url: string, init: RequestInit): Promise<T> {
  const response = await fetch(url, init);
  // Failures throw, so they are never cached as an empty list; see sanityFetch.
  if (!response.ok) {
    throw new Error(`Spotify responded with ${response.status} to ${url}`);
  }
  return response.json();
}

export async function getSpotifyTracks(): Promise<SpotifyTrack[]> {
  "use cache";
  cacheLife({ revalidate: 3600 });

  const clientId = process.env.SPOTIFY_CLIENT_ID?.trim();
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET?.trim();
  const artistId = process.env.SPOTIFY_ARTIST_ID?.trim();
  if (!clientId || !clientSecret || !artistId) {
    return [];
  }

  const credentials = Buffer.from(`${clientId}:${clientSecret}`);
  const { access_token } = await requestJson<{ access_token: string }>(
    "https://accounts.spotify.com/api/token",
    {
      method: "POST",
      headers: { Authorization: `Basic ${credentials.toString("base64")}` },
      body: new URLSearchParams({ grant_type: "client_credentials" }),
    },
  );
  const get = <T>(path: string) =>
    requestJson<{ items: T[] }>(`https://api.spotify.com/v1/${path}`, {
      headers: { Authorization: `Bearer ${access_token}` },
    });

  const albums = await get<{ id: string }>(
    `artists/${encodeURIComponent(artistId)}/albums?include_groups=album,single&market=US&limit=50`,
  );
  const trackLists = await Promise.all(
    albums.items.map((album) =>
      get<{ id: string; name: string }>(`albums/${album.id}/tracks?market=US`),
    ),
  );

  return trackLists
    .flatMap(({ items }) => items)
    .map(({ id, name }) => ({
      id,
      title: name,
      embedUrl: `https://open.spotify.com/embed/track/${id}`,
    }));
}
