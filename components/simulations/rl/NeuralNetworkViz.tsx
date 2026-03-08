'use client';

interface ForwardResult {
  input: number[];
  hiddenPreActivation: number[];
  hiddenActivation: number[];
  output: number[];
}

interface NeuralNetworkVizProps {
  forwardResult: ForwardResult | null;
  w1: number[][];
  b1: number[];
  w2: number[][];
  b2: number[];
  selectedAction?: number;
}

const WIDTH = 400;
const HEIGHT = 250;
const NODE_R = 22;

// Column x-positions
const COL_X = [60, 170, 280, 370];
// Layer node y-positions (2 nodes per layer, centered)
const NODE_Y = [HEIGHT / 2 - 40, HEIGHT / 2 + 40];

function weightColor(w: number): string {
  if (w >= 0) return `rgba(52,211,153,${Math.min(0.9, 0.2 + Math.abs(w) * 0.7)})`;
  return `rgba(248,113,113,${Math.min(0.9, 0.2 + Math.abs(w) * 0.7)})`;
}

function weightWidth(w: number): number {
  return Math.max(0.5, Math.min(4, Math.abs(w) * 3));
}

function fmt(v: number): string {
  return v.toFixed(2);
}

export default function NeuralNetworkViz({
  forwardResult,
  w1,
  w2,
  selectedAction,
}: NeuralNetworkVizProps) {
  const inputVals = forwardResult?.input ?? [0, 0];
  const hidPreVals = forwardResult?.hiddenPreActivation ?? [0, 0];
  const hidActVals = forwardResult?.hiddenActivation ?? [0, 0];
  const outVals = forwardResult?.output ?? [0, 0];

  // Layers: [inputCol, hiddenCol, outputCol]
  // We show 3 columns of actual "nodes":
  //   Col 0: input (2 nodes) — COL_X[0]
  //   Col 1: hidden (2 nodes, post-ReLU) — COL_X[2]
  //   Col 2: output (2 nodes) — COL_X[3]
  // Between col 0 and col 1 we draw edges using w1, between col 1 and col 2 using w2

  return (
    <svg
      width={WIDTH}
      height={HEIGHT}
      className="rounded-xl border border-white/10 bg-black/30"
    >
      {/* Layer labels */}
      <text x={COL_X[0]} y={18} textAnchor="middle" fontSize={10} fill="#94a3b8">Input</text>
      <text x={COL_X[2]} y={18} textAnchor="middle" fontSize={10} fill="#94a3b8">Hidden (ReLU)</text>
      <text x={COL_X[3]} y={18} textAnchor="middle" fontSize={10} fill="#94a3b8">Output</text>

      {/* Edges: input → hidden (w1) */}
      {[0, 1].map(i =>
        [0, 1].map(j => {
          const weight = w1[j][i]; // w1[hiddenNode][inputNode]
          return (
            <line
              key={`w1-${i}-${j}`}
              x1={COL_X[0]}
              y1={NODE_Y[i]}
              x2={COL_X[2]}
              y2={NODE_Y[j]}
              stroke={weightColor(weight)}
              strokeWidth={weightWidth(weight)}
              opacity={0.7}
            />
          );
        })
      )}

      {/* Edges: hidden → output (w2) */}
      {[0, 1].map(i =>
        [0, 1].map(j => {
          const weight = w2[j][i]; // w2[outputNode][hiddenNode]
          return (
            <line
              key={`w2-${i}-${j}`}
              x1={COL_X[2]}
              y1={NODE_Y[i]}
              x2={COL_X[3]}
              y2={NODE_Y[j]}
              stroke={weightColor(weight)}
              strokeWidth={weightWidth(weight)}
              opacity={0.7}
            />
          );
        })
      )}

      {/* Input nodes */}
      {[0, 1].map(i => (
        <g key={`input-${i}`}>
          <circle
            cx={COL_X[0]}
            cy={NODE_Y[i]}
            r={NODE_R}
            fill="#1e293b"
            stroke="#4ade80"
            strokeWidth={1.5}
          />
          <text
            x={COL_X[0]}
            y={NODE_Y[i]}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize={10}
            fill="#e2e8f0"
            fontFamily="monospace"
          >
            {fmt(inputVals[i])}
          </text>
          <text
            x={COL_X[0]}
            y={NODE_Y[i] - NODE_R - 4}
            textAnchor="middle"
            fontSize={9}
            fill="#64748b"
          >
            s{i}
          </text>
        </g>
      ))}

      {/* Hidden pre-activation annotation */}
      {[0, 1].map(i => (
        <text
          key={`pre-${i}`}
          x={COL_X[2] - 30}
          y={NODE_Y[i] - NODE_R + 4}
          textAnchor="middle"
          fontSize={8}
          fill="#64748b"
        >
          {fmt(hidPreVals[i])}
        </text>
      ))}

      {/* Hidden nodes (post-ReLU) */}
      {[0, 1].map(i => (
        <g key={`hidden-${i}`}>
          <circle
            cx={COL_X[2]}
            cy={NODE_Y[i]}
            r={NODE_R}
            fill="#1e293b"
            stroke="#818cf8"
            strokeWidth={1.5}
          />
          <text
            x={COL_X[2]}
            y={NODE_Y[i]}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize={10}
            fill="#e2e8f0"
            fontFamily="monospace"
          >
            {fmt(hidActVals[i])}
          </text>
          <text
            x={COL_X[2]}
            y={NODE_Y[i] - NODE_R - 4}
            textAnchor="middle"
            fontSize={9}
            fill="#64748b"
          >
            h{i}
          </text>
        </g>
      ))}

      {/* Output nodes */}
      {[0, 1].map(i => {
        const isSelected = selectedAction === i;
        return (
          <g key={`output-${i}`}>
            {isSelected && (
              <circle
                cx={COL_X[3]}
                cy={NODE_Y[i]}
                r={NODE_R + 6}
                fill="none"
                stroke="#facc15"
                strokeWidth={2}
                opacity={0.6}
              />
            )}
            <circle
              cx={COL_X[3]}
              cy={NODE_Y[i]}
              r={NODE_R}
              fill={isSelected ? '#1a2e1a' : '#1e293b'}
              stroke={isSelected ? '#facc15' : '#34d399'}
              strokeWidth={isSelected ? 2 : 1.5}
            />
            <text
              x={COL_X[3]}
              y={NODE_Y[i] - 5}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize={10}
              fill="#e2e8f0"
              fontFamily="monospace"
            >
              {fmt(outVals[i])}
            </text>
            <text
              x={COL_X[3]}
              y={NODE_Y[i] + 10}
              textAnchor="middle"
              fontSize={8}
              fill={isSelected ? '#facc15' : '#94a3b8'}
            >
              {i === 0 ? 'Q(L)' : 'Q(R)'}
            </text>
          </g>
        );
      })}

      {/* Weight legend */}
      <text x={8} y={HEIGHT - 16} fontSize={8} fill="#475569">green=positive weight</text>
      <text x={8} y={HEIGHT - 6} fontSize={8} fill="#475569">red=negative weight</text>
    </svg>
  );
}
