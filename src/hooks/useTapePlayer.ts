import {
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

// Previews are mastered hot, so the slider's full range maps to 75% of the
// element's gain to keep playback from being jarring.
const MAX_GAIN = 0.75;

/** Playback state and controls for the <audio> element given `audioProps`. */
export function useTapePlayer(audioUrl: string) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);

  // Read back from the element rather than assumed, because load() pauses
  // without firing "pause" and a rejected play() fires nothing at all.
  const syncPlayState = () => {
    setIsPlaying(audioRef.current?.paused === false);
  };

  const play = async () => {
    try {
      await audioRef.current?.play();
    } catch (error) {
      console.error("Unable to start audio playback:", error);
      syncPlayState();
    }
  };
  const keepRolling = useEffectEvent(play);

  useEffect(() => {
    const audio = audioRef.current;
    // Returning to a hidden page runs this again; a loaded tape keeps its place.
    if (!audio || audio.getAttribute("src") === audioUrl) {
      return;
    }

    const wasPlaying = !audio.paused;
    audio.src = audioUrl;
    audio.load();
    if (wasPlaying) {
      keepRolling();
    }
  }, [audioUrl]);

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

  const togglePlay = () => {
    if (audioRef.current?.paused) {
      play();
    } else {
      audioRef.current?.pause();
    }
  };

  const seek = (time: number) => {
    setCurrentTime(time);
    if (audioRef.current) {
      audioRef.current.currentTime = time;
    }
  };

  const stop = () => {
    audioRef.current?.pause();
    seek(0);
  };

  return {
    isPlaying,
    currentTime,
    duration,
    volume,
    setVolume,
    togglePlay,
    seek,
    stop,
    audioProps: {
      ref: audioRef,
      onTimeUpdate: (event: React.SyntheticEvent<HTMLAudioElement>) =>
        setCurrentTime(event.currentTarget.currentTime),
      onLoadedMetadata: (event: React.SyntheticEvent<HTMLAudioElement>) =>
        setDuration(event.currentTarget.duration),
      onPlay: syncPlayState,
      onPause: syncPlayState,
      onEnded: syncPlayState,
    },
  };
}
