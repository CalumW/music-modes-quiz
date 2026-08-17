'use client';

import { useRef, useState } from 'react';

interface AudioPlayerProps {
  src: string;
}

export function AudioPlayer({ src }: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasPlayed, setHasPlayed] = useState(false);

  // Restarting from 0 on every click (rather than resuming) is what makes this button
  // double as both "play" and "replay" -- no separate replay control needed, and it
  // stays clickable even mid-playback since audio state lives here, not in the quiz
  // reducer.
  function handleClick() {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = 0;
    audio.play();
    setHasPlayed(true);
  }

  return (
    <div>
      <audio
        ref={audioRef}
        src={src}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => setIsPlaying(false)}
      />
      <button
        type="button"
        onClick={handleClick}
        className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
      >
        {isPlaying ? 'Playing…' : hasPlayed ? 'Replay' : 'Play'}
      </button>
    </div>
  );
}
