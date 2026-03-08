'use client';

import { useState, useEffect, useRef } from 'react';
import { LoRAState, computeForwardPass } from '@/lib/algorithms/lora';
import { motion, animate } from 'framer-motion';

interface ForwardPassAnimationProps {
  loraState: LoRAState;
  inputVec: number[];
}

// SVG layout constants
const SVG_W = 680;
const SVG_H = 320;

// Positions
const X_INPUT = 60;
const X_W0 = 200;
const X_A = 200;
const X_BOTTLENECK = 320;
const X_B = 440;
const X_SUM = 560;
const X_OUTPUT = 640;

const Y_MAIN = 100;
const Y_LORA = 220;
const Y_MID = (Y_MAIN + Y_LORA) / 2;

interface BoxProps {
  x: number;
  y: number;
  label: string;
  dims: string;
  active: boolean;
  color: string;
}

function Box({ x, y, label, dims, active, color }: BoxProps) {
  const w = 72;
  const h = 40;
  return (
    <g>
      <rect
        x={x - w / 2}
        y={y - h / 2}
        width={w}
        height={h}
        rx={6}
        fill={active ? color : '#1e293b'}
        stroke={color}
        strokeWidth={active ? 2 : 1}
        opacity={active ? 1 : 0.5}
        style={{ transition: 'all 0.3s' }}
      />
      <text x={x} y={y - 4} textAnchor="middle" fill={active ? '#fff' : '#94a3b8'} fontSize={11} fontWeight={600}>
        {label}
      </text>
      <text x={x} y={y + 11} textAnchor="middle" fill={active ? '#cbd5e1' : '#475569'} fontSize={9}>
        {dims}
      </text>
    </g>
  );
}

export default function ForwardPassAnimation({ loraState, inputVec }: ForwardPassAnimationProps) {
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0); // 0..1 overall
  const animRef = useRef<ReturnType<typeof animate> | null>(null);

  const pass = computeForwardPass(loraState, inputVec);
  const scale = loraState.alpha / loraState.rank;

  // Stage thresholds (0..1)
  const STAGES = {
    w0Active: [0.15, 0.45],
    h0Done: [0.45, 1],
    aActive: [0.15, 0.35],
    bottleneck: [0.35, 0.55],
    bActive: [0.55, 0.75],
    sum: [0.75, 1],
  };

  const between = (p: number, [lo, hi]: number[]) => p >= lo && p < hi;
  const past = (p: number, threshold: number) => p >= threshold;

  const w0Active = between(progress, STAGES.w0Active);
  const aActive = between(progress, STAGES.aActive);
  const bottleneckActive = between(progress, STAGES.bottleneck);
  const bActive = between(progress, STAGES.bActive);
  const sumActive = past(progress, STAGES.sum[0]);

  function playAnimation() {
    if (animRef.current) animRef.current.stop();
    setProgress(0);
    setPlaying(true);
    const start = performance.now();
    const duration = 3000;
    const frame = () => {
      const elapsed = performance.now() - start;
      const p = Math.min(elapsed / duration, 1);
      setProgress(p);
      if (p < 1) {
        requestAnimationFrame(frame);
      } else {
        setPlaying(false);
      }
    };
    requestAnimationFrame(frame);
  }

  function reset() {
    setProgress(0);
    setPlaying(false);
  }

  // Main path dot position
  const mainDotX = progress < 0.15
    ? X_INPUT + (X_W0 - X_INPUT) * (progress / 0.15)
    : progress < 0.45
    ? X_W0
    : X_W0 + (X_SUM - X_W0) * ((progress - 0.45) / 0.3);
  const mainDotY = Y_MAIN;

  // LoRA path dot
  const loraDotX = progress < 0.15
    ? X_INPUT + (X_A - X_INPUT) * (progress / 0.15)
    : progress < 0.35
    ? X_A
    : progress < 0.55
    ? X_A + (X_BOTTLENECK - X_A) * ((progress - 0.35) / 0.2)
    : progress < 0.75
    ? X_BOTTLENECK + (X_B - X_BOTTLENECK) * ((progress - 0.55) / 0.2)
    : X_B + (X_SUM - X_B) * ((progress - 0.75) / 0.1);
  const loraDotY = progress < 0.15
    ? Y_MAIN + (Y_LORA - Y_MAIN) * (progress / 0.15)
    : Y_LORA;

  const fmt = (v: number) => v.toFixed(3);
  const fmtVec = (v: number[]) => '[' + v.map(x => x.toFixed(2)).join(', ') + ']';

  return (
    <div className="space-y-4">
      {/* SVG Animation */}
      <div className="bg-surface rounded-xl p-4 overflow-x-auto">
        <svg width={SVG_W} height={SVG_H} viewBox={`0 0 ${SVG_W} ${SVG_H}`} className="w-full max-w-full">
          {/* Arrow markers */}
          <defs>
            <marker id="arrowMain" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
              <path d="M0,0 L0,6 L8,3 z" fill="#818cf8" />
            </marker>
            <marker id="arrowLora" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
              <path d="M0,0 L0,6 L8,3 z" fill="#34d399" />
            </marker>
            <marker id="arrowSum" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
              <path d="M0,0 L0,6 L8,3 z" fill="#fbbf24" />
            </marker>
          </defs>

          {/* Input label */}
          <text x={X_INPUT} y={Y_MID - 10} textAnchor="middle" fill="#94a3b8" fontSize={11} fontWeight={600}>x</text>
          <text x={X_INPUT} y={Y_MID + 4} textAnchor="middle" fill="#64748b" fontSize={9}>8-dim</text>

          {/* Main path lines */}
          <line x1={X_INPUT + 10} y1={Y_MAIN} x2={X_W0 - 38} y2={Y_MAIN}
            stroke="#818cf8" strokeWidth={2.5} markerEnd="url(#arrowMain)" opacity={0.7} />
          <line x1={X_W0 + 38} y1={Y_MAIN} x2={X_SUM - 18} y2={Y_MAIN}
            stroke="#818cf8" strokeWidth={2.5} markerEnd="url(#arrowMain)" opacity={0.7} />

          {/* LoRA path: branch down from input */}
          <path d={`M ${X_INPUT} ${Y_MAIN + 10} L ${X_INPUT} ${Y_LORA} L ${X_A - 38} ${Y_LORA}`}
            stroke="#34d399" strokeWidth={1.5} strokeDasharray="5,3" fill="none"
            markerEnd="url(#arrowLora)" opacity={0.7} />
          <line x1={X_A + 38} y1={Y_LORA} x2={X_BOTTLENECK - 18} y2={Y_LORA}
            stroke="#34d399" strokeWidth={1.5} strokeDasharray="5,3" markerEnd="url(#arrowLora)" opacity={0.7} />
          <line x1={X_BOTTLENECK + 18} y1={Y_LORA} x2={X_B - 38} y2={Y_LORA}
            stroke="#34d399" strokeWidth={1.5} strokeDasharray="5,3" markerEnd="url(#arrowLora)" opacity={0.7} />
          <line x1={X_B + 38} y1={Y_LORA} x2={X_SUM} y2={Y_LORA}
            stroke="#34d399" strokeWidth={1.5} strokeDasharray="5,3" opacity={0.7} />

          {/* LoRA up to summation */}
          <path d={`M ${X_SUM} ${Y_LORA} L ${X_SUM} ${Y_MAIN + 18}`}
            stroke="#34d399" strokeWidth={1.5} strokeDasharray="5,3" markerEnd="url(#arrowLora)" opacity={0.7} />

          {/* Output line */}
          <line x1={X_SUM + 18} y1={Y_MAIN} x2={X_OUTPUT - 8} y2={Y_MAIN}
            stroke="#fbbf24" strokeWidth={2} markerEnd="url(#arrowSum)" opacity={sumActive ? 1 : 0.3}
            style={{ transition: 'opacity 0.3s' }} />

          {/* Boxes */}
          <Box x={X_W0} y={Y_MAIN} label="W₀" dims="8×8" active={w0Active} color="#818cf8" />
          <Box x={X_A} y={Y_LORA} label="A" dims={`${loraState.rank}×8`} active={aActive} color="#34d399" />

          {/* Bottleneck circle */}
          <circle cx={X_BOTTLENECK} cy={Y_LORA} r={18}
            fill={bottleneckActive ? '#166534' : '#1e293b'}
            stroke="#34d399" strokeWidth={bottleneckActive ? 2 : 1}
            opacity={bottleneckActive ? 1 : 0.5}
            style={{ transition: 'all 0.3s' }} />
          <text x={X_BOTTLENECK} y={Y_LORA - 3} textAnchor="middle" fill={bottleneckActive ? '#4ade80' : '#64748b'} fontSize={9} fontWeight={600}>
            r-dim
          </text>
          <text x={X_BOTTLENECK} y={Y_LORA + 9} textAnchor="middle" fill={bottleneckActive ? '#86efac' : '#475569'} fontSize={8}>
            ({loraState.rank})
          </text>

          <Box x={X_B} y={Y_LORA} label="B" dims={`8×${loraState.rank}`} active={bActive} color="#34d399" />

          {/* Summation node */}
          <circle cx={X_SUM} cy={Y_MAIN} r={16}
            fill={sumActive ? '#78350f' : '#1e293b'}
            stroke="#fbbf24" strokeWidth={sumActive ? 2 : 1}
            opacity={sumActive ? 1 : 0.4}
            style={{ transition: 'all 0.3s' }} />
          <text x={X_SUM} y={Y_MAIN + 5} textAnchor="middle" fill={sumActive ? '#fbbf24' : '#64748b'} fontSize={16} fontWeight={700}>
            +
          </text>

          {/* Output label */}
          <text x={X_OUTPUT} y={Y_MAIN - 6} textAnchor="middle" fill="#fbbf24" fontSize={11} fontWeight={600} opacity={sumActive ? 1 : 0.3}>
            h_final
          </text>
          <text x={X_OUTPUT} y={Y_MAIN + 8} textAnchor="middle" fill="#92400e" fontSize={9} opacity={sumActive ? 1 : 0.3}>
            8-dim
          </text>

          {/* Path labels */}
          <text x={(X_INPUT + X_W0) / 2} y={Y_MAIN - 12} textAnchor="middle" fill="#818cf8" fontSize={9} opacity={0.7}>
            Main path
          </text>
          <text x={(X_A + X_B) / 2} y={Y_LORA + 30} textAnchor="middle" fill="#34d399" fontSize={9} opacity={0.7}>
            LoRA bypass (×α/r = {scale.toFixed(1)})
          </text>

          {/* Animated dots */}
          {progress > 0 && progress < 1 && (
            <>
              <motion.circle cx={mainDotX} cy={mainDotY} r={5} fill="#818cf8" />
              {progress >= 0.05 && (
                <motion.circle cx={loraDotX} cy={loraDotY} r={4} fill="#34d399" />
              )}
            </>
          )}
        </svg>
      </div>

      {/* Controls */}
      <div className="flex gap-3 items-center">
        <button
          onClick={playAnimation}
          disabled={playing}
          className="px-4 py-2 rounded-lg bg-amber-500/20 border border-amber-500/40 text-amber-400 text-sm font-medium hover:bg-amber-500/30 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {playing ? 'Playing...' : '▶ Play Animation'}
        </button>
        <button
          onClick={reset}
          className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-text-secondary text-sm hover:bg-white/10 transition-colors"
        >
          Reset
        </button>
        <div className="flex-1 bg-white/10 rounded-full h-1.5 overflow-hidden">
          <div
            className="bg-amber-400 h-full rounded-full transition-all"
            style={{ width: `${progress * 100}%` }}
          />
        </div>
      </div>

      {/* Computation values panel */}
      <div className="bg-surface rounded-lg p-4 font-mono text-xs space-y-2 border border-white/10">
        <div className="text-text-secondary/60 text-xs font-semibold uppercase tracking-wide mb-3">
          Computation Values
        </div>
        <div className="grid grid-cols-1 gap-1.5">
          <div className="flex gap-2">
            <span className="text-text-secondary/60 w-32 shrink-0">Input x:</span>
            <span className="text-blue-300">{fmtVec(inputVec)}</span>
          </div>
          <div className="flex gap-2">
            <span className="text-text-secondary/60 w-32 shrink-0">Main h₀ = W₀×x:</span>
            <span className="text-indigo-300">{fmtVec(pass.mainOutput)}</span>
          </div>
          <div className="flex gap-2">
            <span className="text-text-secondary/60 w-32 shrink-0">LoRA z = A×x:</span>
            <span className="text-green-300">{fmtVec(pass.loraCompressed)}</span>
          </div>
          <div className="flex gap-2">
            <span className="text-text-secondary/60 w-32 shrink-0">LoRA B×z:</span>
            <span className="text-green-300">{fmtVec(pass.loraExpanded)}</span>
          </div>
          <div className="flex gap-2">
            <span className="text-text-secondary/60 w-32 shrink-0">Scaled ×(α/r={scale.toFixed(1)}):</span>
            <span className="text-green-400">{fmtVec(pass.loraScaled)}</span>
          </div>
          <div className="flex gap-2 border-t border-white/10 pt-1.5 mt-1">
            <span className="text-amber-400/80 w-32 shrink-0">Final h:</span>
            <span className="text-amber-300 font-semibold">{fmtVec(pass.finalOutput)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
