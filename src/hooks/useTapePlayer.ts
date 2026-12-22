import {
  useState,
  useRef,
  useEffect,
  useLayoutEffect,
  useCallback,
} from "react";
import type { MusicSnippet } from "@/types";

// Previews are mastered hot, so the slider's full range maps to 75% of the
// element's gain to keep playback from being jarring.
const MAX_GAIN = 0.75;

export function useTapePlayer(activeSnippet: MusicSnippet | null) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  // The element is the source of truth for whether the tape is rolling. It is
  // read back rather than assumed, because load() pauses without firing
  // "pause" and a rejected play() fires nothing at all.
  const syncPlayState = useCallback(() => {
    setIsPlaying(audioRef.current ? !audioRef.current.paused : false);
  }, []);

  // load() pauses the element and resets the clock, so playback state comes
  // back through its events. Volume stays on the element across tape changes.
  useEffect(() => {
    const audio = audioRef.current;
    if (!activeSnippet || !audio) return;
    // Returning to a hidden page runs this again; the loaded tape keeps its place.
    if (audio.getAttribute("src") === activeSnippet.audio_url) return;

    const wasPlaying = !audio.paused;

    audio.src = activeSnippet.audio_url;
    audio.load();

    // Keep the deck rolling when swapping tapes mid-playback.
    if (wasPlaying) {
      audio.play().catch((error) => {
        console.error("Unable to start audio playback:", error);
        syncPlayState();
      });
    }
  }, [activeSnippet, syncPlayState]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume * MAX_GAIN;
    }
  }, [volume]);

  // Navigating away hides the page rather than unmounting it, and a hidden
  // element would play on.
  useLayoutEffect(() => {
    const audio = audioRef.current;
    return () => audio?.pause();
  }, []);

  const togglePlay = async () => {
    const audio = audioRef.current;
    if (!activeSnippet || !audio) return;

    if (!audio.paused) {
      audio.pause();
      return;
    }

    try {
      await audio.play();
    } catch (error) {
      console.error("Unable to start audio playback:", error);
      syncPlayState();
    }
  };

  const stop = () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.pause();
    audio.currentTime = 0;
  };

  const seek = (newTime: number) => {
    setCurrentTime(newTime);
    if (audioRef.current) {
      audioRef.current.currentTime = newTime;
    }
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration);
    }
  };

  return {
    isPlaying,
    currentTime,
    duration,
    volume,
    setVolume,
    audioRef,
    togglePlay,
    stop,
    seek,
    handleTimeUpdate,
    handleLoadedMetadata,
    syncPlayState,
  };
}
