'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { generateTrainingCurve } from '@/lib/algorithms/ppo';

interface TrainingDashboardProps {
  beta: number;
}

interface MiniChartProps {
  title: string;
  data: number[];
  visibleCount: number;
  color: string;
  yLabel?: string;
}

function MiniChart({ title, data, visibleCount, color, yLabel }: MiniChartProps) {
  const w = 200;
  const h = 120;
  const ml = 36;
  const mr = 8;
  const mt = 24;
  const mb = 24;
  const pw = w - ml - mr;
  const ph = h - mt - mb;

  const visible = data.slice(0, Math.max(1, visibleCount));
  const yMin = Math.min(...visible) * 0.9;
  const yMax = Math.max(...visible) * 1.1 || 1;

  function xp(i: number): number {
    return ml + (i / Math.max(1, data.length - 1)) * pw;
  }
  function yp(v: number): number {
    return mt + ph - ((v - yMin) / (yMax - yMin)) * ph;
  }

  const points = visible.map((v, i) => `${xp(i)},${yp(v)}`).join(' ');

  const yTicks = [yMin, (yMin + yMax) / 2, yMax];

  return (
    <div className="flex flex-col items-center">
      <svg width={w} height={h}>
        {/* Axes */}
        <line x1={ml} y1={mt} x2={ml} y2={mt + ph} stroke="#475569" strokeWidth={1} />
        <line x1={ml} y1={mt + ph} x2={ml + pw} y2={mt + ph} stroke="#475569" strokeWidth={1} />

        {/* Y ticks */}
        {yTicks.map((t, i) => (
          <g key={i}>
            <text
              x={ml - 4}
              y={yp(t) + 3}
              textAnchor="end"
              fill="#64748b"
              fontSize={8}
              fontFamily="JetBrains Mono, monospace"
            >
              {t.toFixed(2)}
            </text>
          </g>
        ))}

        {/* X ticks */}
        {[0, Math.floor(data.length / 2), data.length - 1].map((i) => (
          <text
            key={i}
            x={xp(i)}
            y={mt + ph + 14}
            textAnchor="middle"
            fill="#64748b"
            fontSize={8}
            fontFamily="JetBrains Mono, monospace"
          >
            {i}
          </text>
        ))}

        {/* Chart title */}
        <text
          x={ml + pw / 2}
          y={14}
          textAnchor="middle"
          fill="#e2e8f0"
          fontSize={10}
          fontFamily="Inter, sans-serif"
          fontWeight={600}
        >
          {title}
        </text>

        {/* Y axis label */}
        {yLabel && (
          <text
            x={8}
            y={mt + ph / 2}
            textAnchor="middle"
            fill="#64748b"
            fontSize={8}
            fontFamily="Inter, sans-serif"
            transform={`rotate(-90, 8, ${mt + ph / 2})`}
          >
            {yLabel}
          </text>
        )}

        {/* Data line */}
        {visible.length > 1 && (
          <polyline
            points={points}
            fill="none"
            stroke={color}
            strokeWidth={1.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* Current endpoint dot */}
        {visible.length > 0 && (
          <circle
            cx={xp(visible.length - 1)}
            cy={yp(visible[visible.length - 1])}
            r={3}
            fill={color}
          />
        )}
      </svg>
    </div>
  );
}

export default function TrainingDashboard({ beta }: TrainingDashboardProps) {
  const [data, setData] = useState(() => generateTrainingCurve(0.05, 100));
  const [visibleCount, setVisibleCount] = useState(100);
  const [isPlaying, setIsPlaying] = useState(false);
  const animFrameRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Regenerate when beta changes
  useEffect(() => {
    const newData = generateTrainingCurve(beta, 100);
    setData(newData);
    setVisibleCount(100);
    setIsPlaying(false);
  }, [beta]);

  const animate = useCallback(() => {
    setVisibleCount((prev) => {
      if (prev >= 100) {
        setIsPlaying(false);
        return 100;
      }
      return prev + 2;
    });
  }, []);

  useEffect(() => {
    if (isPlaying) {
      animFrameRef.current = setTimeout(() => {
        animate();
        // Chain next frame
      }, 50);
    }
    return () => {
      if (animFrameRef.current) clearTimeout(animFrameRef.current);
    };
  }, [isPlaying, animate, visibleCount]);

  // Keep animation going while playing
  useEffect(() => {
    if (!isPlaying) return;
    const id = setInterval(() => {
      setVisibleCount((prev) => {
        if (prev >= 100) {
          setIsPlaying(false);
          clearInterval(id);
          return 100;
        }
        return prev + 1;
      });
    }, 40);
    return () => clearInterval(id);
  }, [isPlaying]);

  function handlePlay() {
    if (visibleCount >= 100) {
      setVisibleCount(0);
    }
    setIsPlaying(true);
  }

  function handlePause() {
    setIsPlaying(false);
  }

  function handleReset() {
    setIsPlaying(false);
    setVisibleCount(100);
  }

  const charts = [
    { title: 'Reward Score', data: data.rewards, color: '#4ade80', yLabel: 'reward' },
    { title: 'KL Divergence', data: data.klDivergence, color: '#facc15', yLabel: 'KL' },
    { title: 'Clip Fraction', data: data.clipFraction, color: '#60a5fa', yLabel: 'frac' },
    { title: 'Value Loss', data: data.valueLoss, color: '#f87171', yLabel: 'loss' },
  ];

  return (
    <div className="flex flex-col gap-4">
      {/* 2x2 grid of charts */}
      <div className="grid grid-cols-2 gap-4">
        {charts.map((c) => (
          <div key={c.title} className="rounded-lg bg-surface p-3">
            <MiniChart
              title={c.title}
              data={c.data}
              visibleCount={visibleCount}
              color={c.color}
              yLabel={c.yLabel}
            />
          </div>
        ))}
      </div>

      {/* Controls */}
      <div className="flex items-center gap-3 justify-center">
        <button
          onClick={handlePlay}
          disabled={isPlaying}
          className="rounded px-4 py-1.5 text-sm font-medium bg-accent-rlhf text-white disabled:opacity-50 hover:opacity-90 transition-opacity"
        >
          Play
        </button>
        <button
          onClick={handlePause}
          disabled={!isPlaying}
          className="rounded px-4 py-1.5 text-sm font-medium bg-surface border border-white/10 text-text-secondary disabled:opacity-50 hover:text-text-primary transition-colors"
        >
          Pause
        </button>
        <button
          onClick={handleReset}
          className="rounded px-4 py-1.5 text-sm font-medium bg-surface border border-white/10 text-text-secondary hover:text-text-primary transition-colors"
        >
          Reset
        </button>
        <span className="text-xs text-text-secondary font-mono">
          Step: {Math.min(visibleCount, data.rewards.length)} / {data.rewards.length}
        </span>
      </div>
    </div>
  );
}
