"use client";

import { useState } from "react";
import { Music } from "lucide-react";
import Reveal from "@/components/common/Reveal";
import SectionHeading from "@/components/common/SectionHeading";
import Cassette from "@/components/music/Cassette";
import CassetteDeck from "@/components/music/CassetteDeck";
import EmptyState from "@/components/music/EmptyState";
import type { MusicSnippet } from "@/sanity/types";

interface UpcomingSnippetsSectionProps {
  snippets: MusicSnippet[];
}

export default function UpcomingSnippetsSection({
  snippets,
}: UpcomingSnippetsSectionProps) {
  const [loadedId, setLoadedId] = useState<string>();
  const loaded = snippets.find(({ id }) => id === loadedId) ?? snippets[0];

  return (
    <section aria-labelledby="snippets-heading">
      <Reveal>
        <SectionHeading title="Upcoming Snippets" id="snippets-heading" />
      </Reveal>

      {loaded ? (
        <div className="mt-12 space-y-16">
          <Reveal>
            <CassetteDeck snippet={loaded} />
          </Reveal>

          <div>
            <h3 className="flex items-center justify-between border-b border-line pb-3 eyebrow text-muted">
              Tape Collection
              <span>{String(snippets.length).padStart(2, "0")}</span>
            </h3>
            <ul className="mt-8 grid grid-cols-2 gap-x-5 gap-y-7 sm:grid-cols-3 lg:grid-cols-5">
              {snippets.map(({ id, title }, index) => (
                <li key={id}>
                  <Reveal delay={(index % 5) * 0.05}>
                    <Cassette
                      title={title}
                      isLoaded={id === loaded.id}
                      onLoad={() => setLoadedId(id)}
                    />
                  </Reveal>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : (
        <EmptyState
          icon={Music}
          message="Tape collection empty. Check back later!"
        />
      )}
    </section>
  );
}
