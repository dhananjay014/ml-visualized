"use client";

import dynamic from "next/dynamic";

const InlineMathKatex = dynamic(
  () => import("react-katex").then((mod) => mod.InlineMath),
  { ssr: false }
);

interface InlineMathProps {
  math: string;
}

export default function InlineMathComponent({ math }: InlineMathProps) {
  return <InlineMathKatex math={math} />;
}
