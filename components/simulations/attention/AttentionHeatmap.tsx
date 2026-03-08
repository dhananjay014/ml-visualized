'use client';

import { useState } from 'react';

interface AttentionHeatmapProps {
  weights: number[][];
  tokens?: string[];
  title?: string;
}

const CELL_SIZE = 60;
const LABEL_OFFSET = 48;

function interpolateColor(value: number): string {
  // Interpolate from #0f172a (0.0) to #22d3ee (1.0)
  const r0 = 0x0f, g0 = 0x17, b0 = 0x2a;
  const r1 = 0x22, g1 = 0xd3, b1 = 0xee;
  const r = Math.round(r0 + (r1 - r0) * value);
  const g = Math.round(g0 + (g1 - g0) * value);
  const b = Math.round(b0 + (b1 - b0) * value);
  return `rgb(${r},${g},${b})`;
}

export default function AttentionHeatmap({ weights, tokens, title }: AttentionHeatmapProps) {
  const defaultTokens = ['t1', 't2', 't3', 't4'];
  const labels = tokens ?? defaultTokens;
  const rows = weights.length;
  const cols = weights[0]?.length ?? 0;

  const [tooltip, setTooltip] = useState<{ x: number; y: number; value: number; row: number; col: number } | null>(null);

  const svgWidth = LABEL_OFFSET + cols * CELL_SIZE + 8;
  const svgHeight = LABEL_OFFSET + rows * CELL_SIZE + 8;

  return (
    <div className="flex flex-col items-center gap-2">
      {title && (
        <div className="text-sm font-semibold text-accent-attention">{title}</div>
      )}
      <div className="relative">
        <svg
          width={svgWidth}
          height={svgHeight}
          style={{ overflow: 'visible' }}
          onMouseLeave={() => setTooltip(null)}
        >
          {/* Column labels (key tokens) on top */}
          {labels.slice(0, cols).map((label, ci) => (
            <text
              key={`col-${ci}`}
              x={LABEL_OFFSET + ci * CELL_SIZE + CELL_SIZE / 2}
              y={LABEL_OFFSET - 8}
              textAnchor="middle"
              fill="#94a3b8"
              fontSize="12"
              fontFamily="JetBrains Mono, monospace"
            >
              {label}
            </text>
          ))}

          {/* Row labels (query tokens) on left */}
          {labels.slice(0, rows).map((label, ri) => (
            <text
              key={`row-${ri}`}
              x={LABEL_OFFSET - 8}
              y={LABEL_OFFSET + ri * CELL_SIZE + CELL_SIZE / 2}
              textAnchor="end"
              dominantBaseline="middle"
              fill="#94a3b8"
              fontSize="12"
              fontFamily="JetBrains Mono, monospace"
            >
              {label}
            </text>
          ))}

          {/* Cells */}
          {weights.map((rowWeights, ri) =>
            rowWeights.map((w, ci) => {
              const x = LABEL_OFFSET + ci * CELL_SIZE;
              const y = LABEL_OFFSET + ri * CELL_SIZE;
              const color = interpolateColor(w);
              const isHovered = tooltip?.row === ri && tooltip?.col === ci;
              return (
                <g key={`${ri}-${ci}`}>
                  <rect
                    x={x}
                    y={y}
                    width={CELL_SIZE}
                    height={CELL_SIZE}
                    fill={color}
                    stroke={isHovered ? '#22d3ee' : '#1e293b'}
                    strokeWidth={isHovered ? 2 : 1}
                    rx={2}
                    style={{ cursor: 'pointer' }}
                    onMouseEnter={(e) => {
                      const rect = (e.target as SVGElement).getBoundingClientRect();
                      setTooltip({ x: rect.left + rect.width / 2, y: rect.top, value: w, row: ri, col: ci });
                    }}
                  />
                  <text
                    x={x + CELL_SIZE / 2}
                    y={y + CELL_SIZE / 2}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill="white"
                    fontSize="11"
                    fontFamily="JetBrains Mono, monospace"
                    fontWeight="600"
                    style={{ pointerEvents: 'none' }}
                  >
                    {w.toFixed(2)}
                  </text>
                </g>
              );
            })
          )}
        </svg>

        {/* Tooltip */}
        {tooltip && (
          <div
            className="fixed z-50 pointer-events-none bg-surface border border-accent-attention/50 rounded px-2 py-1 text-xs font-mono text-accent-attention shadow-lg"
            style={{
              left: tooltip.x,
              top: tooltip.y - 36,
              transform: 'translateX(-50%)',
            }}
          >
            w[{tooltip.row},{tooltip.col}] = {tooltip.value.toFixed(4)}
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-2 text-xs text-text-secondary">
        <span>0.00</span>
        <div
          className="h-3 w-32 rounded"
          style={{
            background: 'linear-gradient(to right, #0f172a, #22d3ee)',
          }}
        />
        <span>1.00</span>
      </div>
    </div>
  );
}
