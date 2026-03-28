"use client";

import dynamic from "next/dynamic";

type KatexMathProps = {
  math: string;
};

const BlockMath = dynamic(
  () =>
    import("react-katex").then(
      (mod) => mod.BlockMath as React.ComponentType<KatexMathProps>
    ),
  { ssr: false }
) as React.ComponentType<KatexMathProps>;

interface EquationProps {
  math: string;
  accentColor?: string;
}

const accentBorderMap: Record<string, string> = {
  "accent-rlhf": "border-accent-rlhf",
  "accent-rl": "border-accent-rl",
  "accent-lora": "border-accent-lora",
  "accent-attention": "border-accent-attention",
};

export default function Equation({ math, accentColor }: EquationProps) {
  const borderClass = accentColor
    ? accentBorderMap[accentColor] || "border-white/20"
    : "border-white/20";

  return (
    <div
      className={`rounded-lg border-l-4 ${borderClass} bg-surface px-6 py-4`}
    >
      <BlockMath math={math} />
    </div>
  );
}
