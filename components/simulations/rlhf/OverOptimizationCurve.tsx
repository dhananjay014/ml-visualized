'use client';

import { useEffect, useState } from 'react';
import { generateOverOptimizationCurve } from '@/lib/algorithms/reward-hacking';

interface Props {
  beta: number;
  playing: boolean;
}

const STEPS = 80;
const W = 500;
const H = 300;
const PAD = { top: 20, right: 120, bottom: 50, left: 55 };

function toSvgX(kl: number, klMax: number): number {
  const plotW = W - PAD.left - PAD.right;
  return PAD.left + (kl / klMax) * plotW;
}

function toSvgY(val: number, yMax: number): number {
  const plotH = H - PAD.top - PAD.bottom;
  return PAD.top + plotH - (val / yMax) * plotH;
}

export default function OverOptimizationCurve({ beta, playing }: Props) {
  const [currentStep, setCurrentStep] = useState(STEPS - 1);

  // Reset animation when playing starts
  useEffect(() => {
    if (!playing) return;
    setCurrentStep(0);
    let step = 0;
    const id = setInterval(() => {
      step += 1;
      setCurrentStep(step);
      if (step >= STEPS - 1) clearInterval(id);
    }, 30);
    return () => clearInterval(id);
  }, [playing]);

  // When not playing and beta changes, show full curve
  useEffect(() => {
    if (!playing) setCurrentStep(STEPS - 1);
  }, [beta, playing]);

  const { klValues, proxyReward, trueQuality, sweetSpot } =
    generateOverOptimizationCurve(beta, STEPS);

  const klMax = klValues[klValues.length - 1];
  const yMax = Math.max(...proxyReward, ...trueQuality) * 1.15;

  // Build SVG path strings up to currentStep
  const visibleCount = Math.min(currentStep + 1, STEPS);

  function buildPath(values: number[]): string {
    const pts = klValues
      .slice(0, visibleCount)
      .map((kl, i) => `${toSvgX(kl, klMax).toFixed(1)},${toSvgY(values[i], yMax).toFixed(1)}`);
    return pts.length > 1 ? `M ${pts.join(' L ')}` : '';
  }

  const proxyPath = buildPath(proxyReward);
  const truePath = buildPath(trueQuality);

  const sweetSpotKl = klValues[sweetSpot];
  const sweetSpotX = toSvgX(sweetSpotKl, klMax);

  // Cursor x position
  const cursorStep = Math.min(currentStep, STEPS - 1);
  const cursorX = toSvgX(klValues[cursorStep] ?? 0, klMax);

  // Y-axis ticks
  const yTicks = [0, 0.25, 0.5, 0.75, 1.0].filter((v) => v <= yMax);

  return (
    <div className="flex flex-col items-center gap-2">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        width="100%"
        style={{ maxWidth: W }}
        className="overflow-visible"
      >
        {/* Axes */}
        <line
          x1={PAD.left} y1={PAD.top}
          x2={PAD.left} y2={H - PAD.bottom}
          stroke="rgba(255,255,255,0.15)" strokeWidth={1}
        />
        <line
          x1={PAD.left} y1={H - PAD.bottom}
          x2={W - PAD.right} y2={H - PAD.bottom}
          stroke="rgba(255,255,255,0.15)" strokeWidth={1}
        />

        {/* Y-axis ticks */}
        {yTicks.map((v) => {
          const y = toSvgY(v, yMax);
          return (
            <g key={v}>
              <line
                x1={PAD.left - 4} y1={y}
                x2={PAD.left} y2={y}
                stroke="rgba(255,255,255,0.2)" strokeWidth={1}
              />
              <text
                x={PAD.left - 6}
                y={y + 4}
                textAnchor="end"
                fontSize={9}
                fill="rgba(255,255,255,0.4)"
              >
                {v.toFixed(2)}
              </text>
            </g>
          );
        })}

        {/* X-axis ticks */}
        {[0, 0.25, 0.5, 0.75, 1.0].map((frac) => {
          const kl = frac * klMax;
          const x = toSvgX(kl, klMax);
          return (
            <g key={frac}>
              <line
                x1={x} y1={H - PAD.bottom}
                x2={x} y2={H - PAD.bottom + 4}
                stroke="rgba(255,255,255,0.2)" strokeWidth={1}
              />
              <text
                x={x}
                y={H - PAD.bottom + 14}
                textAnchor="middle"
                fontSize={9}
                fill="rgba(255,255,255,0.4)"
              >
                {kl.toFixed(1)}
              </text>
            </g>
          );
        })}

        {/* Axis labels */}
        <text
          x={PAD.left + (W - PAD.left - PAD.right) / 2}
          y={H - 4}
          textAnchor="middle"
          fontSize={10}
          fill="rgba(255,255,255,0.5)"
        >
          KL Divergence from Reference
        </text>
        <text
          x={12}
          y={H / 2}
          textAnchor="middle"
          fontSize={10}
          fill="rgba(255,255,255,0.5)"
          transform={`rotate(-90, 12, ${H / 2})`}
        >
          Score
        </text>

        {/* Sweet spot vertical dashed line */}
        {visibleCount > sweetSpot && (
          <g>
            <line
              x1={sweetSpotX} y1={PAD.top}
              x2={sweetSpotX} y2={H - PAD.bottom}
              stroke="rgba(250,204,21,0.5)"
              strokeWidth={1.5}
              strokeDasharray="4,3"
            />
            <text
              x={sweetSpotX}
              y={PAD.top - 6}
              textAnchor="middle"
              fontSize={9}
              fill="rgba(250,204,21,0.8)"
            >
              Optimal KL
            </text>
            <text
              x={sweetSpotX + 6}
              y={PAD.top + 18}
              textAnchor="start"
              fontSize={8}
              fill="rgba(250,204,21,0.7)"
            >
              Over-optimization begins here →
            </text>
          </g>
        )}

        {/* Proxy reward line (blue) */}
        {proxyPath && (
          <path
            d={proxyPath}
            fill="none"
            stroke="#60a5fa"
            strokeWidth={2}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        )}

        {/* True quality line (green) */}
        {truePath && (
          <path
            d={truePath}
            fill="none"
            stroke="#34d399"
            strokeWidth={2}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        )}

        {/* Cursor */}
        {visibleCount < STEPS && (
          <line
            x1={cursorX} y1={PAD.top}
            x2={cursorX} y2={H - PAD.bottom}
            stroke="rgba(255,255,255,0.3)"
            strokeWidth={1}
            strokeDasharray="2,2"
          />
        )}

        {/* Legend */}
        <g>
          <rect
            x={W - PAD.right + 6}
            y={PAD.top}
            width={PAD.right - 10}
            height={52}
            rx={6}
            fill="rgba(0,0,0,0.4)"
            stroke="rgba(255,255,255,0.1)"
            strokeWidth={1}
          />
          <circle cx={W - PAD.right + 18} cy={PAD.top + 16} r={4} fill="#60a5fa" />
          <text x={W - PAD.right + 26} y={PAD.top + 20} fontSize={9} fill="rgba(255,255,255,0.7)">
            Proxy Reward
          </text>
          <circle cx={W - PAD.right + 18} cy={PAD.top + 36} r={4} fill="#34d399" />
          <text x={W - PAD.right + 26} y={PAD.top + 40} fontSize={9} fill="rgba(255,255,255,0.7)">
            True Quality
          </text>
        </g>
      </svg>
    </div>
  );
}
