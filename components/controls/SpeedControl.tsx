"use client";

const SPEEDS = [1, 2, 5, 10, 50, 100];

interface SpeedControlProps {
  speed: number;
  onSpeedChange: (speed: number) => void;
}

export default function SpeedControl({ speed, onSpeedChange }: SpeedControlProps) {
  return (
    <div className="inline-flex items-center gap-1 rounded-xl bg-surface p-1">
      {SPEEDS.map((s) => (
        <button
          key={s}
          onClick={() => onSpeedChange(s)}
          className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
            speed === s
              ? "bg-white/15 text-text-primary"
              : "text-text-secondary hover:bg-white/5 hover:text-text-primary"
          }`}
        >
          {s}x
        </button>
      ))}
    </div>
  );
}
