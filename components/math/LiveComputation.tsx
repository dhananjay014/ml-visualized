"use client";

import dynamic from "next/dynamic";
import { motion, AnimatePresence } from "framer-motion";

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

interface ComputationStep {
  label: string;
  math: string;
  highlight?: boolean;
}

interface LiveComputationProps {
  steps: ComputationStep[];
}

export default function LiveComputation({ steps }: LiveComputationProps) {
  return (
    <div className="space-y-2">
      <AnimatePresence>
        {steps.map((step, i) => (
          <motion.div
            key={`${step.label}-${i}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className={`flex items-start gap-4 rounded-lg px-4 py-2 ${
              step.highlight ? "bg-surface" : ""
            }`}
          >
            <span
              className={`min-w-[120px] text-sm ${
                step.highlight
                  ? "font-bold text-value-highlight"
                  : "text-text-secondary"
              }`}
            >
              {step.label}
            </span>
            <div className="flex-1">
              <BlockMath math={step.math} />
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
