import { Pause, Play, Square } from "lucide-react";
import CassetteVisual from "@/components/music/CassetteVisual";
import VolumeKnob from "@/components/music/VolumeKnob";
import { useTapePlayer } from "@/hooks/useTapePlayer";
import type { MusicSnippet } from "@/sanity/types";

function formatTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
}

// Hardware transport key: a raised cap that sinks when pressed.
const TRANSPORT_KEY =
  "flex items-center justify-center rounded-xl border transition-[transform,box-shadow,filter] duration-150 active:translate-y-0.5";

export default function CassetteDeck({ snippet }: { snippet: MusicSnippet }) {
  const player = useTapePlayer(snippet.audioUrl);
  const { currentTime, duration, isPlaying } = player;
  const progress = `${(currentTime / (duration || 1)) * 100}%`;

  return (
    <div className="mx-auto w-full max-w-3xl">
      {/* Chassis: a brushed top plate around a recessed deck. */}
      <div className="rounded-4xl border border-line bg-linear-to-b from-[#1a2432] to-ink-850 p-1.5 shadow-[0_60px_120px_-50px_rgb(0_0_0/0.95),inset_0_1px_0_rgb(255_255_255/0.08)]">
        <div className="rounded-[1.65rem] bg-ink-900/85 p-4 shadow-[inset_0_2px_12px_rgb(0_0_0/0.5)] sm:p-7">
          <p className="mb-6 text-sm font-bold tracking-[0.2em] text-brand uppercase">
            Tape Player
          </p>

          {/* Tape well, behind smoked glass. */}
          <div className="relative flex h-60 items-center justify-center overflow-hidden rounded-2xl border border-black/50 bg-[radial-gradient(ellipse_at_50%_30%,var(--color-ink-700),var(--color-ink-850)_90%)] p-5 shadow-[inset_0_4px_24px_rgb(0_0_0/0.6)] sm:h-72 sm:p-8">
            <CassetteVisual
              title={snippet.title}
              variant="deck"
              playing={isPlaying}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,rgb(255_255_255/0.04),transparent_60%)]"
            />
          </div>

          <div className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-center">
            {/* Scrub bar: a styled track over a transparent native range, so
                keyboard and assistive tech get a real slider. */}
            <div className="flex flex-1 items-center gap-3 font-mono text-xs text-slate-400 tabular-nums">
              <span>{formatTime(currentTime)}</span>
              <div className="group relative h-2 flex-1 rounded-full bg-white/[0.07] shadow-[inset_0_1px_2px_rgb(0_0_0/0.6)] focus-within:ring-2 focus-within:ring-brand focus-within:ring-offset-2 focus-within:ring-offset-ink-900">
                <div
                  className="h-full rounded-full bg-linear-to-r from-brand-dark to-brand shadow-[0_0_12px_rgb(0_255_204/0.6)]"
                  style={{ width: progress }}
                />
                <div
                  className="pointer-events-none absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-brand bg-white shadow-lg transition-opacity duration-200 group-focus-within:opacity-100 group-hover:opacity-100 sm:opacity-0"
                  style={{ left: progress }}
                />
                <input
                  type="range"
                  min={0}
                  max={duration}
                  step={0.1}
                  value={currentTime}
                  onChange={(event) => player.seek(Number(event.target.value))}
                  disabled={duration === 0}
                  aria-label="Playback position"
                  aria-valuetext={`${formatTime(currentTime)} of ${formatTime(duration)}`}
                  className="absolute inset-0 z-10 size-full cursor-pointer opacity-0 focus:outline-none disabled:cursor-default"
                />
              </div>
              <span>{formatTime(duration)}</span>
            </div>

            <div className="flex items-center justify-between gap-5 sm:justify-end">
              <div className="flex flex-col items-center">
                <span className="mb-1.5 eyebrow text-muted">Vol</span>
                <VolumeKnob
                  volume={player.volume}
                  setVolume={player.setVolume}
                />
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={player.stop}
                  aria-label="Stop playback"
                  className={`${TRANSPORT_KEY} size-14 border-black/50 bg-linear-to-b from-[#2a3546] to-[#1a2330] text-slate-300 shadow-[0_4px_0_#0b1018,inset_0_1px_0_rgb(255_255_255/0.1)] hover:brightness-110 active:shadow-[0_1px_0_#0b1018,inset_0_1px_0_rgb(255_255_255/0.1)]`}
                >
                  <Square size={16} fill="currentColor" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={player.togglePlay}
                  aria-label={isPlaying ? "Pause playback" : "Start playback"}
                  className={`${TRANSPORT_KEY} h-14 w-20 border-brand-darker bg-linear-to-b from-[#5dffe0] to-brand text-ink-950 shadow-[0_4px_0_#008a6b,0_0_28px_-6px_rgb(0_255_204/0.7),inset_0_1px_0_rgb(255_255_255/0.5)] hover:brightness-105 active:shadow-[0_1px_0_#008a6b,inset_0_1px_0_rgb(255_255_255/0.5)]`}
                >
                  {isPlaying ? (
                    <Pause size={20} fill="currentColor" aria-hidden="true" />
                  ) : (
                    <Play size={20} fill="currentColor" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <audio {...player.audioProps} className="hidden" />
    </div>
  );
}
