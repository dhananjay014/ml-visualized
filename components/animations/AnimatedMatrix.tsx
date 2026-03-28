"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

interface AnimatedMatrixProps {
  data: number[][];
  rowLabels?: string[];
  colLabels?: string[];
  cellSize?: number;
  highlightCells?: Set<string>;
  colorScale?: (value: number) => string;
  label?: string;
}

function Cell({
  value,
  isHighlighted,
  colorScale,
  cellSize,
}: {
  value: number;
  isHighlighted: boolean;
  colorScale?: (value: number) => string;
  cellSize: number;
}) {
  const prevValue = useRef(value);
  const [changed, setChanged] = useState(false);

  useEffect(() => {
    setChanged(prevValue.current !== value);
    prevValue.current = value;
  }, [value]);

  const bgColor = colorScale ? colorScale(value) : undefined;

  return (
    <motion.div
      className={`flex items-center justify-center border border-white/10 font-mono text-xs ${
        isHighlighted ? "ring-2 ring-value-highlight" : ""
      }`}
      style={{
        width: cellSize,
        height: cellSize,
        backgroundColor: bgColor || "rgba(255,255,255,0.05)",
      }}
      animate={
        changed
          ? {
              backgroundColor: [
                "rgba(250,204,21,0.4)",
                bgColor || "rgba(255,255,255,0.05)",
              ],
            }
          : {}
      }
      transition={{ duration: 0.5 }}
    >
      {value.toFixed(2)}
    </motion.div>
  );
}

export default function AnimatedMatrix({
  data,
  rowLabels,
  colLabels,
  cellSize = 48,
  highlightCells,
  colorScale,
  label,
}: AnimatedMatrixProps) {
  return (
    <div className="inline-block">
      {label && (
        <div className="mb-2 text-center text-xs font-semibold text-text-secondary">
          {label}
        </div>
      )}
      <div>
        {/* Column labels */}
        {colLabels && (
          <div className="flex" style={{ marginLeft: rowLabels ? 40 : 0 }}>
            {colLabels.map((cl, i) => (
              <div
                key={i}
                className="text-center text-xs text-text-secondary"
                style={{ width: cellSize }}
              >
                {cl}
              </div>
            ))}
          </div>
        )}
        {data.map((row, ri) => (
          <div key={ri} className="flex items-center">
            {rowLabels && (
              <div
                className="mr-1 text-right text-xs text-text-secondary"
                style={{ width: 36 }}
              >
                {rowLabels[ri]}
              </div>
            )}
            {row.map((val, ci) => (
              <Cell
                key={ci}
                value={val}
                isHighlighted={highlightCells?.has(`${ri},${ci}`) || false}
                colorScale={colorScale}
                cellSize={cellSize}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
