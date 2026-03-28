"use client";

import dynamic from "next/dynamic";

type KatexMathProps = {
  math: string;
};

const InlineMathKatex = dynamic(
  () =>
    import("react-katex").then(
      (mod) => mod.InlineMath as React.ComponentType<KatexMathProps>
    ),
  { ssr: false }
) as React.ComponentType<KatexMathProps>;

interface InlineMathProps {
  math: string;
}

export default function InlineMathComponent({ math }: InlineMathProps) {
  return <InlineMathKatex math={math} />;
}
