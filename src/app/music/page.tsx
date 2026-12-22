import type { Metadata } from "next";
import PageHeader from "@/components/common/PageHeader";
import GearSection from "@/components/music/GearSection";
import ReleasedMusicSection from "@/components/music/ReleasedMusicSection";
import UpcomingSnippetsSection from "@/components/music/UpcomingSnippetsSection";
import { getSpotifyTracks } from "@/lib/spotify";
import { CONTAINER } from "@/lib/styles";
import { getGearItems, getMusicSnippets } from "@/sanity/content";

export const metadata: Metadata = {
  title: "Music",
  description:
    "Explore my upcoming music snippets, released Spotify tracks, and production gear.",
  alternates: { canonical: "/music" },
};

export default async function Music() {
  const [snippets, tracks, gear] = await Promise.all([
    getMusicSnippets(),
    getSpotifyTracks(),
    getGearItems(),
  ]);

  return (
    <div className="pb-24 sm:pb-32">
      <PageHeader title="Music">
        Explore my upcoming snippets, released tracks from Spotify, and the gear
        behind them. I write, produce, mix, and master all of my music myself.
      </PageHeader>

      <div className={`${CONTAINER} space-y-28 sm:space-y-36`}>
        <UpcomingSnippetsSection snippets={snippets} />
        <ReleasedMusicSection tracks={tracks} />
        <GearSection gear={gear} />
      </div>
    </div>
  );
}
