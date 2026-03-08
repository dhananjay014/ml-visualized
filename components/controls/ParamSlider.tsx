"use client";

interface ParamSliderProps {
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (value: number) => void;
  accentColor?: string;
}

export default function ParamSlider({
  label,
  min,
  max,
  step,
  value,
  onChange,
  accentColor,
}: ParamSliderProps) {
  const accentStyle = accentColor ? { accentColor } : {};

  return (
    <div className="flex items-center gap-4">
      <label className="min-w-[120px] text-sm text-text-secondary">
        {label}
      </label>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="h-2 flex-1 cursor-pointer appearance-none rounded-lg bg-white/10 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-accent-rlhf"
        style={accentStyle}
      />
      <span className="min-w-[60px] text-right font-mono text-sm text-text-primary">
        {value.toFixed(step < 1 ? Math.max(1, -Math.floor(Math.log10(step))) : 0)}
      </span>
    </div>
  );
}
