import { Disc3 } from "lucide-react";
import Reveal from "@/components/common/Reveal";
import SectionHeading from "@/components/common/SectionHeading";
import EmptyState from "@/components/music/EmptyState";
import type { SpotifyTrack } from "@/lib/spotify";

interface ReleasedMusicSectionProps {
  tracks: SpotifyTrack[];
}

export default function ReleasedMusicSection({
  tracks,
}: ReleasedMusicSectionProps) {
  return (
    <section aria-labelledby="released-heading">
      <Reveal>
        <SectionHeading title="Released Music" id="released-heading" />
      </Reveal>

      {tracks.length > 0 ? (
        <ul className="mt-12 grid gap-4 md:grid-cols-2">
          {tracks.map((track, index) => (
            <li key={track.id}>
              <Reveal delay={(index % 2) * 0.06}>
                <div className="panel rounded-2xl p-2 transition-transform duration-500 ease-out-expo hover:-translate-y-0.5">
                  <iframe
                    title={`Spotify player for ${track.title}`}
                    src={track.embedUrl}
                    width="100%"
                    height="152"
                    allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                    loading="lazy"
                    className="block rounded-xl"
                  />
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          icon={Disc3}
          message="Released tracks are unavailable right now. Please check back later."
        />
      )}
    </section>
  );
}
