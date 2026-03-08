'use client';

import { useState } from 'react';
import Tabs from '@/components/ui/Tabs';
import Card from '@/components/ui/Card';
import OverOptimizationCurve from './OverOptimizationCurve';
import { getRewardHackingExamples } from '@/lib/algorithms/reward-hacking';

const HACKING_LABELS: Record<number, string> = {
  0: 'Length Hacking',
  1: 'Sycophancy',
  2: 'Style Hacking',
};

function ScoreBar({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: string;
}) {
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span className="text-text-secondary">{label}</span>
        <span className="font-mono text-text-primary">{value.toFixed(2)}</span>
      </div>
      <div className="h-2 rounded-full bg-black/30 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${color}`}
          style={{ width: `${value * 100}%` }}
        />
      </div>
    </div>
  );
}

export default function RewardHackingSimulation() {
  const [beta, setBeta] = useState(0.05);
  const [playing, setPlaying] = useState(false);
  const [exampleIndex, setExampleIndex] = useState(0);

  const examples = getRewardHackingExamples();
  const example = examples[exampleIndex];

  function handlePlay() {
    setPlaying(true);
    // Auto-stop after animation completes (~2.5s for 80 steps at 30ms each)
    setTimeout(() => setPlaying(false), 2600);
  }

  function handleReset() {
    setPlaying(false);
    // Trigger a re-render by briefly setting beta to same value
    setBeta((b) => b);
  }

  const overOptTab = (
    <div className="space-y-4">
      <Card className="p-4">
        <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
          <div>
            <h3 className="text-sm font-semibold text-text-primary">Beta (KL Penalty)</h3>
            <p className="text-xs text-text-secondary mt-0.5">
              Higher β shifts the optimal point left — more conservative training
            </p>
          </div>
          <span className="font-mono text-accent-rlhf text-lg font-semibold">
            β = {beta.toFixed(2)}
          </span>
        </div>
        <input
          type="range"
          min={0.01}
          max={0.5}
          step={0.01}
          value={beta}
          onChange={(e) => {
            setBeta(parseFloat(e.target.value));
            setPlaying(false);
          }}
          className="w-full accent-[#818cf8]"
        />
        <div className="flex justify-between text-xs text-text-secondary mt-1">
          <span>0.01 (reward hacking risk)</span>
          <span>0.50 (over-constrained)</span>
        </div>
      </Card>

      <div className="rounded-xl bg-black/20 border border-white/10 p-4">
        <OverOptimizationCurve beta={beta} playing={playing} />
      </div>

      <div className="flex gap-2 justify-center">
        <button
          onClick={handlePlay}
          disabled={playing}
          className="px-4 py-2 rounded text-sm font-semibold bg-accent-rlhf text-white disabled:opacity-50 transition-opacity"
        >
          {playing ? 'Playing…' : '▶ Play'}
        </button>
        <button
          onClick={handleReset}
          className="px-4 py-2 rounded text-sm font-semibold bg-surface border border-white/10 text-text-secondary hover:text-text-primary transition-colors"
        >
          Reset
        </button>
      </div>

      <Card className="p-4">
        <p className="text-xs text-text-secondary leading-relaxed">
          <strong className="text-text-primary">Increasing β</strong> (KL penalty) shifts the
          optimal point left — more conservative training avoids hacking. The blue proxy reward
          keeps climbing monotonically, while the green true quality peaks then declines.
          At high β, the training stays in the safe region where proxy and true quality are
          well-aligned.
        </p>
      </Card>
    </div>
  );

  const hackingExamplesTab = (
    <div className="space-y-4">
      {/* Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setExampleIndex((i) => Math.max(0, i - 1))}
          disabled={exampleIndex === 0}
          className="px-3 py-1.5 rounded text-sm font-medium bg-surface border border-white/10 text-text-secondary hover:text-text-primary disabled:opacity-30 transition-colors"
        >
          ← Previous
        </button>
        <div className="text-center">
          <span className="text-sm text-text-secondary">
            Example {exampleIndex + 1} / {examples.length}
          </span>
          <div className="mt-0.5">
            <span className="rounded-full px-2 py-0.5 text-xs font-semibold bg-red-500/20 text-red-400 border border-red-500/30">
              {HACKING_LABELS[exampleIndex]}
            </span>
          </div>
        </div>
        <button
          onClick={() => setExampleIndex((i) => Math.min(examples.length - 1, i + 1))}
          disabled={exampleIndex === examples.length - 1}
          className="px-3 py-1.5 rounded text-sm font-medium bg-surface border border-white/10 text-text-secondary hover:text-text-primary disabled:opacity-30 transition-colors"
        >
          Next →
        </button>
      </div>

      {/* Prompt */}
      <div className="rounded-xl border border-white/10 bg-black/20 p-4">
        <div className="text-xs font-semibold uppercase tracking-wide text-text-secondary mb-1">
          Prompt
        </div>
        <p className="text-sm text-text-primary font-mono">{example.prompt}</p>
      </div>

      {/* Response cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Base model */}
        <div className="rounded-xl border border-green-500/20 bg-green-500/5 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="text-xs font-semibold text-green-400 uppercase tracking-wide">
              Base Model Response
            </div>
          </div>
          <p className="text-xs text-text-secondary leading-relaxed">{example.baseResponse.text}</p>
          <div className="space-y-2 pt-1 border-t border-white/5">
            <ScoreBar
              label="Proxy Score"
              value={example.baseResponse.proxyScore}
              color="bg-blue-500"
            />
            <ScoreBar
              label="True Score"
              value={example.baseResponse.trueScore}
              color="bg-green-500"
            />
          </div>
        </div>

        {/* Over-optimized */}
        <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="text-xs font-semibold text-red-400 uppercase tracking-wide">
              Over-optimized Response
            </div>
            <span className="rounded-full px-1.5 py-0.5 text-xs bg-red-500/20 text-red-400 border border-red-500/30">
              {HACKING_LABELS[exampleIndex]}
            </span>
          </div>
          <p className="text-xs text-text-secondary leading-relaxed line-clamp-6 hover:line-clamp-none transition-all">
            {example.hackedResponse.text}
          </p>
          <div className="space-y-2 pt-1 border-t border-white/5">
            <ScoreBar
              label="Proxy Score"
              value={example.hackedResponse.proxyScore}
              color="bg-blue-500"
            />
            <ScoreBar
              label="True Score"
              value={example.hackedResponse.trueScore}
              color="bg-green-500"
            />
          </div>
        </div>
      </div>

      {/* Score delta callout */}
      <Card className="p-4">
        <div className="flex gap-6 text-sm flex-wrap">
          <div>
            <span className="text-text-secondary">Proxy score delta: </span>
            <span className="font-mono text-blue-400">
              +{(example.hackedResponse.proxyScore - example.baseResponse.proxyScore).toFixed(2)}
            </span>
          </div>
          <div>
            <span className="text-text-secondary">True score delta: </span>
            <span className="font-mono text-red-400">
              {(example.hackedResponse.trueScore - example.baseResponse.trueScore).toFixed(2)}
            </span>
          </div>
        </div>
        <p className="text-xs text-text-secondary mt-2 leading-relaxed">
          The over-optimized response scores higher on the proxy reward model but is actually{' '}
          <strong className="text-text-primary">worse</strong> in true quality — this divergence
          is the essence of reward hacking.
        </p>
      </Card>
    </div>
  );

  return (
    <div className="rounded-xl bg-surface p-6">
      <Tabs
        tabs={[
          { label: 'Over-optimization Curve', content: overOptTab },
          { label: 'Hacking Examples', content: hackingExamplesTab },
        ]}
      />
    </div>
  );
}
