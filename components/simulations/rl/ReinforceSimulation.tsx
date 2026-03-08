'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  initReinforce,
  computePolicy,
  sampleAction,
  computeGradient,
  updatePolicy,
  ReinforceState,
} from '@/lib/algorithms/reinforce';

// Simple SVG line chart for gradient norms
function GradientChart({ norms }: { norms: number[] }) {
  const W = 280;
  const H = 120;
  const PAD = { top: 10, right: 10, bottom: 24, left: 36 };

  if (norms.length < 2) {
    return (
      <div
        className="rounded-xl border border-white/10 bg-black/20 flex items-center justify-center"
        style={{ width: W, height: H }}
      >
        <span className="text-xs text-text-secondary italic">Need 2+ episodes</span>
      </div>
    );
  }

  const maxNorm = Math.max(...norms, 0.01);
  const chartW = W - PAD.left - PAD.right;
  const chartH = H - PAD.top - PAD.bottom;

  const points = norms.map((v, i) => ({
    x: PAD.left + (i / (norms.length - 1)) * chartW,
    y: PAD.top + chartH - (v / maxNorm) * chartH,
  }));

  const pathD = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(' ');

  return (
    <svg width={W} height={H} className="rounded-xl border border-white/10 bg-black/20">
      {/* Grid line at top */}
      <line
        x1={PAD.left}
        y1={PAD.top}
        x2={W - PAD.right}
        y2={PAD.top}
        stroke="#334155"
        strokeWidth={1}
      />
      {/* Y-axis */}
      <line
        x1={PAD.left}
        y1={PAD.top}
        x2={PAD.left}
        y2={H - PAD.bottom}
        stroke="#334155"
        strokeWidth={1}
      />
      {/* X-axis */}
      <line
        x1={PAD.left}
        y1={H - PAD.bottom}
        x2={W - PAD.right}
        y2={H - PAD.bottom}
        stroke="#334155"
        strokeWidth={1}
      />
      {/* Max label */}
      <text x={PAD.left - 4} y={PAD.top + 4} textAnchor="end" fontSize={9} fill="#64748b">
        {maxNorm.toFixed(2)}
      </text>
      <text x={PAD.left - 4} y={H - PAD.bottom} textAnchor="end" fontSize={9} fill="#64748b">
        0
      </text>
      {/* Axis labels */}
      <text
        x={PAD.left + chartW / 2}
        y={H - 4}
        textAnchor="middle"
        fontSize={9}
        fill="#64748b"
      >
        Episode
      </text>
      {/* Line */}
      <path d={pathD} fill="none" stroke="#34d399" strokeWidth={1.5} />
      {/* Dots */}
      {points.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={2} fill="#34d399" />
      ))}
    </svg>
  );
}

export default function ReinforceSimulation() {
  const [rfState, setRfState] = useState<ReinforceState>(() => initReinforce());
  const [alpha, setAlpha] = useState(0.1);
  const [useBaseline, setUseBaseline] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [lastGrad, setLastGrad] = useState<{
    gradient: number[];
    logProbGrad: number[];
    scaledGrad: number[];
  } | null>(null);
  const [lastAction, setLastAction] = useState<number | null>(null);
  const [lastReturn, setLastReturn] = useState<number | null>(null);
  const [rewardA0, setRewardA0] = useState(3.0);
  const [rewardA1, setRewardA1] = useState(5.0);

  const rfStateRef = useRef(rfState);
  const alphaRef = useRef(alpha);
  const useBaselineRef = useRef(useBaseline);
  const rewardA0Ref = useRef(rewardA0);
  const rewardA1Ref = useRef(rewardA1);

  rfStateRef.current = rfState;
  alphaRef.current = alpha;
  useBaselineRef.current = useBaseline;
  rewardA0Ref.current = rewardA0;
  rewardA1Ref.current = rewardA1;

  const handleStep = useCallback(() => {
    setRfState(prev => {
      const policy = computePolicy(prev.theta);
      const action = sampleAction(policy);
      const reward = action === 0 ? rewardA0Ref.current : rewardA1Ref.current;

      // Add to episode history
      const withHistory: ReinforceState = {
        ...prev,
        episodeHistory: [...prev.episodeHistory, { action, reward }],
      };

      // Compute gradient for display (using current step's values)
      const totalReturn = withHistory.episodeHistory.reduce((s, h) => s + h.reward, 0);
      const baseline =
        useBaselineRef.current && prev.episodeReturns.length > 0
          ? prev.episodeReturns.reduce((a, b) => a + b, 0) / prev.episodeReturns.length
          : undefined;

      const grad = computeGradient(prev.theta, action, totalReturn, baseline);

      setLastGrad(grad);
      setLastAction(action);
      setLastReturn(totalReturn);

      // Update policy after each step (single-step episode for simplicity)
      return updatePolicy(withHistory, alphaRef.current, useBaselineRef.current);
    });
  }, []);

  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(handleStep, 300);
    return () => clearInterval(interval);
  }, [isPlaying, handleStep]);

  const handleReset = () => {
    setIsPlaying(false);
    setRfState(initReinforce());
    setLastGrad(null);
    setLastAction(null);
    setLastReturn(null);
  };

  const policy = computePolicy(rfState.theta);

  return (
    <div className="rounded-2xl border border-white/10 bg-surface p-6 space-y-6">
      {/* Probability bars */}
      <div>
        <div className="mb-3 text-xs font-semibold uppercase tracking-wide text-text-secondary">
          Policy Probabilities
        </div>
        <div className="space-y-3">
          {[0, 1].map(a => (
            <div key={a} className="space-y-1">
              <div className="flex justify-between text-xs text-text-secondary">
                <span className="font-mono">A{a}</span>
                <span className="font-mono">{(policy[a] * 100).toFixed(1)}%</span>
              </div>
              <div className="h-7 w-full rounded-md bg-white/5 overflow-hidden relative">
                <motion.div
                  className="h-full rounded-md bg-accent-rl/70"
                  animate={{ width: `${policy[a] * 100}%` }}
                  transition={{ type: 'spring', stiffness: 80, damping: 20 }}
                />
                <div className="absolute inset-0 flex items-center pl-2 text-xs font-mono text-white/80">
                  A{a}: {(policy[a] * 100).toFixed(1)}%
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Computation panel + chart */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Last computation */}
        <div className="rounded-xl border border-white/10 bg-black/20 p-4">
          <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-text-secondary">
            Last Update
          </div>
          {lastGrad && lastAction !== null && lastReturn !== null ? (
            <pre className="font-mono text-xs text-text-secondary whitespace-pre-wrap leading-relaxed">
{`θ = [${rfState.theta.map(v => v.toFixed(4)).join(', ')}]
π(A0) = ${policy[0].toFixed(4)},  π(A1) = ${policy[1].toFixed(4)}

Action sampled: A${lastAction}
Reward: ${lastAction === 0 ? rewardA0.toFixed(1) : rewardA1.toFixed(1)}  →  Return G = ${lastReturn.toFixed(4)}

∇log π(A${lastAction}) for θ₀: ${lastGrad.logProbGrad[0].toFixed(4)}
∇log π(A${lastAction}) for θ₁: ${lastGrad.logProbGrad[1].toFixed(4)}

Gradient: [${lastGrad.scaledGrad.map(v => v.toFixed(4)).join(', ')}]
Update:   θ ← θ + ${alpha.toFixed(2)} × [${lastGrad.gradient.map(v => v.toFixed(4)).join(', ')}]`}
            </pre>
          ) : (
            <p className="text-sm italic text-text-secondary">
              Press Step to see the update computation...
            </p>
          )}
        </div>

        {/* Gradient norm chart */}
        <div className="space-y-2">
          <div className="text-xs font-semibold uppercase tracking-wide text-text-secondary">
            Gradient Norm History
          </div>
          <GradientChart norms={rfState.gradientNorms} />
          <div className="text-xs text-text-secondary">
            Episodes: {rfState.episodeReturns.length} &nbsp;|&nbsp;
            {rfState.episodeReturns.length > 0 &&
              `Avg return: ${(rfState.episodeReturns.reduce((a, b) => a + b, 0) / rfState.episodeReturns.length).toFixed(2)}`}
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-4">
          {/* Alpha slider */}
          <div>
            <div className="mb-1 flex justify-between text-xs text-text-secondary">
              <span>Learning Rate (α)</span>
              <span className="font-mono">{alpha.toFixed(3)}</span>
            </div>
            <input
              type="range"
              min={0.001}
              max={0.5}
              step={0.001}
              value={alpha}
              onChange={e => setAlpha(parseFloat(e.target.value))}
              className="w-full accent-accent-rl"
            />
          </div>

          {/* Reward sliders */}
          <div>
            <div className="mb-1 flex justify-between text-xs text-text-secondary">
              <span>Reward for A0</span>
              <span className="font-mono">{rewardA0.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min={0}
              max={10}
              step={0.5}
              value={rewardA0}
              onChange={e => setRewardA0(parseFloat(e.target.value))}
              className="w-full accent-accent-rl"
            />
          </div>
          <div>
            <div className="mb-1 flex justify-between text-xs text-text-secondary">
              <span>Reward for A1</span>
              <span className="font-mono">{rewardA1.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min={0}
              max={10}
              step={0.5}
              value={rewardA1}
              onChange={e => setRewardA1(parseFloat(e.target.value))}
              className="w-full accent-accent-rl"
            />
          </div>

          {/* Baseline toggle */}
          <label className="flex cursor-pointer items-center gap-3 select-none">
            <div className="relative">
              <input
                type="checkbox"
                checked={useBaseline}
                onChange={e => setUseBaseline(e.target.checked)}
                className="sr-only"
              />
              <div
                className={`h-5 w-9 rounded-full transition-colors ${
                  useBaseline ? 'bg-accent-rl' : 'bg-white/20'
                }`}
              >
                <div
                  className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-transform ${
                    useBaseline ? 'translate-x-4' : 'translate-x-0.5'
                  }`}
                />
              </div>
            </div>
            <span className="text-xs text-text-secondary">
              Use baseline (reduce variance)
            </span>
          </label>
        </div>

        <div className="flex flex-col justify-end gap-3">
          <div className="flex gap-3">
            <button
              onClick={handleStep}
              className="flex-1 rounded-lg bg-accent-rl/20 px-4 py-2 text-sm font-medium text-accent-rl transition-colors hover:bg-accent-rl/30"
            >
              Step
            </button>
            <button
              onClick={() => setIsPlaying(v => !v)}
              className={`flex-1 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                isPlaying
                  ? 'bg-red-500/20 text-red-400 hover:bg-red-500/30'
                  : 'bg-white/5 text-text-secondary hover:bg-white/10'
              }`}
            >
              {isPlaying ? 'Pause' : 'Play'}
            </button>
            <button
              onClick={handleReset}
              className="rounded-lg bg-white/5 px-4 py-2 text-sm font-medium text-text-secondary transition-colors hover:bg-white/10"
            >
              Reset
            </button>
          </div>
          <div className="rounded-lg border border-white/10 bg-black/10 p-3 text-xs text-text-secondary">
            <div className="font-mono mb-1">θ = [{rfState.theta.map(v => v.toFixed(4)).join(', ')}]</div>
            Toggle baseline to see how variance in gradient norms changes over episodes.
          </div>
        </div>
      </div>
    </div>
  );
}
