"use client";

import { motion, AnimatePresence } from "framer-motion";

interface PlayPauseStepProps {
  isPlaying: boolean;
  onPlay: () => void;
  onPause: () => void;
  onStep: () => void;
  onReset?: () => void;
}

export default function PlayPauseStep({
  isPlaying,
  onPlay,
  onPause,
  onStep,
  onReset,
}: PlayPauseStepProps) {
  return (
    <div className="inline-flex items-center gap-2 rounded-xl bg-surface p-2">
      {/* Play/Pause toggle */}
      <button
        onClick={isPlaying ? onPause : onPlay}
        className="flex h-10 w-10 items-center justify-center rounded-lg transition-colors hover:bg-white/10"
        aria-label={isPlaying ? "Pause" : "Play"}
      >
        <AnimatePresence mode="wait" initial={false}>
          {isPlaying ? (
            <motion.svg
              key="pause"
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              transition={{ duration: 0.15 }}
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <rect x="6" y="4" width="4" height="16" rx="1" />
              <rect x="14" y="4" width="4" height="16" rx="1" />
            </motion.svg>
          ) : (
            <motion.svg
              key="play"
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              transition={{ duration: 0.15 }}
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <polygon points="6,4 20,12 6,20" />
            </motion.svg>
          )}
        </AnimatePresence>
      </button>

      {/* Step forward */}
      <button
        onClick={onStep}
        className="flex h-10 w-10 items-center justify-center rounded-lg transition-colors hover:bg-white/10"
        aria-label="Step forward"
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          <polygon points="4,4 16,12 4,20" />
          <rect x="17" y="4" width="3" height="16" rx="1" />
        </svg>
      </button>

      {/* Reset */}
      {onReset && (
        <button
          onClick={onReset}
          className="flex h-10 w-10 items-center justify-center rounded-lg transition-colors hover:bg-white/10"
          aria-label="Reset"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="1 4 1 10 7 10" />
            <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
          </svg>
        </button>
      )}
    </div>
  );
}
