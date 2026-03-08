'use client';

interface ClippingVisualizerProps {
  epsilon: number;
  advantage: number;
  currentRatio: number;
}

export default function ClippingVisualizer({
  epsilon,
  advantage,
  currentRatio,
}: ClippingVisualizerProps) {
  const width = 400;
  const height = 250;
  const marginLeft = 50;
  const marginRight = 20;
  const marginTop = 20;
  const marginBottom = 40;
  const plotWidth = width - marginLeft - marginRight;
  const plotHeight = height - marginTop - marginBottom;

  // X range: 0.2 to 2.5
  const xMin = 0.2;
  const xMax = 2.5;

  // Compute objective values over the range
  const steps = 200;
  const ratios: number[] = [];
  for (let i = 0; i <= steps; i++) {
    ratios.push(xMin + (xMax - xMin) * (i / steps));
  }

  function computeObjective(r: number): number {
    const unclipped = r * advantage;
    const clippedRatio = Math.min(Math.max(r, 1 - epsilon), 1 + epsilon);
    const clipped = clippedRatio * advantage;
    return Math.min(unclipped, clipped);
  }

  const objectives = ratios.map(computeObjective);

  // Y range: determine from objectives with padding
  const yMin = Math.min(...objectives) - Math.abs(advantage) * 0.3;
  const yMax = Math.max(...objectives) + Math.abs(advantage) * 0.3;

  function xToPixel(r: number): number {
    return marginLeft + ((r - xMin) / (xMax - xMin)) * plotWidth;
  }

  function yToPixel(y: number): number {
    return marginTop + plotHeight - ((y - yMin) / (yMax - yMin)) * plotHeight;
  }

  // Build polyline points
  const points = ratios
    .map((r, i) => `${xToPixel(r)},${yToPixel(objectives[i])}`)
    .join(' ');

  // Trust region band
  const bandX1 = xToPixel(1 - epsilon);
  const bandX2 = xToPixel(1 + epsilon);

  // Current point
  const currentObj = computeObjective(currentRatio);
  const currentX = xToPixel(currentRatio);
  const currentY = yToPixel(currentObj);

  // Clipped ratio
  const clippedCurrentRatio = Math.min(Math.max(currentRatio, 1 - epsilon), 1 + epsilon);
  const isClipped = Math.abs(currentRatio - clippedCurrentRatio) > 1e-9;

  // X-axis ticks
  const xTicks = [0.5, 1.0, 1.5, 2.0, 2.5];
  // Y-axis ticks
  const yRange = yMax - yMin;
  const yTickCount = 5;
  const yTicks = Array.from({ length: yTickCount }, (_, i) =>
    yMin + (yRange / (yTickCount - 1)) * i
  );

  return (
    <div className="flex flex-col items-center">
      <svg width={width} height={height} className="overflow-visible">
        {/* Trust region band */}
        <rect
          x={bandX1}
          y={marginTop}
          width={bandX2 - bandX1}
          height={plotHeight}
          fill="#818cf8"
          fillOpacity={0.12}
          stroke="#818cf8"
          strokeOpacity={0.3}
          strokeWidth={1}
        />

        {/* Zero line */}
        {yMin < 0 && yMax > 0 && (
          <line
            x1={marginLeft}
            y1={yToPixel(0)}
            x2={marginLeft + plotWidth}
            y2={yToPixel(0)}
            stroke="#ffffff"
            strokeOpacity={0.1}
            strokeWidth={1}
            strokeDasharray="4,4"
          />
        )}

        {/* Old policy line at r=1 */}
        <line
          x1={xToPixel(1)}
          y1={marginTop}
          x2={xToPixel(1)}
          y2={marginTop + plotHeight}
          stroke="#94a3b8"
          strokeWidth={1.5}
          strokeDasharray="6,3"
        />
        <text
          x={xToPixel(1) + 4}
          y={marginTop + 14}
          fill="#94a3b8"
          fontSize={10}
          fontFamily="JetBrains Mono, monospace"
        >
          old policy
        </text>

        {/* Objective curve */}
        <polyline
          points={points}
          fill="none"
          stroke="#818cf8"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* X axis */}
        <line
          x1={marginLeft}
          y1={marginTop + plotHeight}
          x2={marginLeft + plotWidth}
          y2={marginTop + plotHeight}
          stroke="#475569"
          strokeWidth={1}
        />

        {/* Y axis */}
        <line
          x1={marginLeft}
          y1={marginTop}
          x2={marginLeft}
          y2={marginTop + plotHeight}
          stroke="#475569"
          strokeWidth={1}
        />

        {/* X ticks and labels */}
        {xTicks.map((t) => (
          <g key={t}>
            <line
              x1={xToPixel(t)}
              y1={marginTop + plotHeight}
              x2={xToPixel(t)}
              y2={marginTop + plotHeight + 5}
              stroke="#475569"
              strokeWidth={1}
            />
            <text
              x={xToPixel(t)}
              y={marginTop + plotHeight + 16}
              textAnchor="middle"
              fill="#94a3b8"
              fontSize={10}
              fontFamily="JetBrains Mono, monospace"
            >
              {t.toFixed(1)}
            </text>
          </g>
        ))}

        {/* Y ticks and labels */}
        {yTicks.map((t) => (
          <g key={t}>
            <line
              x1={marginLeft - 5}
              y1={yToPixel(t)}
              x2={marginLeft}
              y2={yToPixel(t)}
              stroke="#475569"
              strokeWidth={1}
            />
            <text
              x={marginLeft - 8}
              y={yToPixel(t) + 4}
              textAnchor="end"
              fill="#94a3b8"
              fontSize={9}
              fontFamily="JetBrains Mono, monospace"
            >
              {t.toFixed(1)}
            </text>
          </g>
        ))}

        {/* X axis label */}
        <text
          x={marginLeft + plotWidth / 2}
          y={height - 2}
          textAnchor="middle"
          fill="#94a3b8"
          fontSize={11}
          fontFamily="Inter, sans-serif"
        >
          Probability Ratio r_t(θ)
        </text>

        {/* Y axis label */}
        <text
          x={10}
          y={marginTop + plotHeight / 2}
          textAnchor="middle"
          fill="#94a3b8"
          fontSize={11}
          fontFamily="Inter, sans-serif"
          transform={`rotate(-90, 10, ${marginTop + plotHeight / 2})`}
        >
          Objective L^CLIP
        </text>

        {/* Trust region label */}
        <text
          x={(bandX1 + bandX2) / 2}
          y={marginTop + plotHeight - 8}
          textAnchor="middle"
          fill="#818cf8"
          fontSize={9}
          fontFamily="Inter, sans-serif"
          fillOpacity={0.8}
        >
          trust region
        </text>

        {/* Epsilon labels */}
        <text
          x={bandX1 + 2}
          y={marginTop + 30}
          fill="#818cf8"
          fontSize={9}
          fontFamily="JetBrains Mono, monospace"
          fillOpacity={0.9}
        >
          1-ε
        </text>
        <text
          x={bandX2 + 2}
          y={marginTop + 30}
          fill="#818cf8"
          fontSize={9}
          fontFamily="JetBrains Mono, monospace"
          fillOpacity={0.9}
        >
          1+ε
        </text>

        {/* Current ratio vertical line */}
        <line
          x1={currentX}
          y1={marginTop}
          x2={currentX}
          y2={marginTop + plotHeight}
          stroke={isClipped ? '#f87171' : '#4ade80'}
          strokeWidth={1}
          strokeDasharray="3,3"
          strokeOpacity={0.7}
        />

        {/* Current point dot */}
        <circle
          cx={currentX}
          cy={currentY}
          r={6}
          fill={isClipped ? '#f87171' : '#4ade80'}
          stroke="#0f172a"
          strokeWidth={2}
        />
        <text
          x={currentX + 9}
          y={currentY - 6}
          fill={isClipped ? '#f87171' : '#4ade80'}
          fontSize={10}
          fontFamily="JetBrains Mono, monospace"
        >
          r={currentRatio.toFixed(2)}
        </text>

        {/* Clipping indicator */}
        {isClipped && (
          <text
            x={currentX + 9}
            y={currentY + 8}
            fill="#f87171"
            fontSize={9}
            fontFamily="Inter, sans-serif"
          >
            clipped
          </text>
        )}
      </svg>

      <div className="mt-2 flex gap-4 text-xs text-text-secondary">
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-2 w-4 rounded" style={{ background: '#818cf8', opacity: 0.3 }} />
          Trust region [1±ε]
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-2 w-2 rounded-full bg-green-400" />
          Unclipped
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-2 w-2 rounded-full bg-red-400" />
          Clipped
        </span>
      </div>
    </div>
  );
}
