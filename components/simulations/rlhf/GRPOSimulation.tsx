'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  getDefaultOutputs,
  computeGroupAdvantages,
  type GRPOOutput,
} from '@/lib/algorithms/grpo';
import Card from '@/components/ui/Card';

function randomizeOutputs(size: number): GRPOOutput[] {
  // Pull from the default pool, shuffle, and resize
  const pool = getDefaultOutputs();
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  // Repeat if needed
  const extended: Omit<GRPOOutput, 'advantage'>[] = [];
  while (extended.length < size) {
    for (const item of shuffled) {
      if (extended.length >= size) break;
      extended.push({
        text: item.text,
        reward: parseFloat((Math.random() * 1.4).toFixed(2)),
        correct: item.correct,
      });
    }
  }
  const rewards = extended.map((o) => o.reward);
  const { advantages } = computeGroupAdvantages(rewards);
  return extended.map((o, i) => ({ ...o, advantage: advantages[i] }));
}

export default function GRPOSimulation() {
  const [groupSize, setGroupSize] = useState(8);
  const [outputs, setOutputs] = useState<GRPOOutput[]>(() => getDefaultOutputs());
  const [groupStats, setGroupStats] = useState(() =>
    computeGroupAdvantages(getDefaultOutputs().map((o) => o.reward))
  );
  const [animating, setAnimating] = useState(false);

  const displayedOutputs = outputs.slice(0, groupSize);

  function handleRegenerate() {
    setAnimating(true);
    const newOutputs = randomizeOutputs(groupSize);
    setOutputs(newOutputs);
    setGroupStats(computeGroupAdvantages(newOutputs.map((o) => o.reward)));
    setTimeout(() => setAnimating(false), 600);
  }

  function handleGroupSize(size: number) {
    setGroupSize(size);
    // Pull from current outputs or expand
    const base = randomizeOutputs(size);
    setOutputs(base);
    setGroupStats(computeGroupAdvantages(base.map((o) => o.reward)));
  }

  const maxAbsAdvantage = Math.max(
    ...displayedOutputs.map((o) => Math.abs(o.advantage)),
    1
  );

  return (
    <div className="space-y-6">
      {/* Architecture Comparison */}
      <Card className="p-5">
        <h3 className="text-sm font-semibold text-text-primary mb-4 uppercase tracking-wide">
          Architecture Comparison
        </h3>
        <div className="flex flex-col md:flex-row items-center gap-4">
          {/* PPO box */}
          <div className="flex-1 rounded-xl border border-white/20 bg-black/20 p-4">
            <div className="text-center font-semibold text-text-primary mb-3">PPO</div>
            <div className="flex flex-col gap-2">
              {['Policy Model', 'Reference Model', 'Value Network', 'Reward Model'].map(
                (label, i) => (
                  <div key={label} className="flex items-center gap-2">
                    <div className="flex-1 rounded border border-accent-rlhf/40 bg-accent-rlhf/10 px-2 py-1 text-xs text-center text-accent-rlhf">
                      {label}
                    </div>
                    {i < 3 && (
                      <div className="text-text-secondary text-xs">↓</div>
                    )}
                  </div>
                )
              )}
            </div>
          </div>

          {/* Arrow */}
          <div className="flex flex-col items-center gap-1">
            <div className="text-2xl text-text-secondary">→</div>
            <div className="text-xs text-text-secondary whitespace-nowrap">Simplified</div>
          </div>

          {/* GRPO box */}
          <div className="flex-1 rounded-xl border border-green-500/30 bg-green-500/5 p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="font-semibold text-text-primary">GRPO</div>
              <span className="rounded-full bg-green-500/20 px-2 py-0.5 text-xs text-green-400 border border-green-500/30">
                Verifier ✓
              </span>
            </div>
            <div className="flex flex-col gap-2">
              {['Policy Model', 'Reference Model'].map((label, i) => (
                <div key={label} className="flex items-center gap-2">
                  <div className="flex-1 rounded border border-green-500/40 bg-green-500/10 px-2 py-1 text-xs text-center text-green-400">
                    {label}
                  </div>
                  {i < 1 && <div className="text-text-secondary text-xs">↓</div>}
                </div>
              ))}
            </div>
            <div className="mt-3 rounded bg-green-900/20 border border-green-500/20 px-2 py-1 text-xs text-green-400 text-center">
              No value network — saves ~50% GPU memory
            </div>
          </div>
        </div>
      </Card>

      {/* Group Scoring Dashboard */}
      <Card className="p-5">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
          <div>
            <h3 className="text-sm font-semibold text-text-primary">
              Group Scoring Dashboard
            </h3>
            <p className="text-xs text-text-secondary mt-0.5">
              Prompt: <span className="font-mono text-text-primary">&quot;What is 24 * 17?&quot;</span>
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {/* Group size buttons */}
            <div className="flex gap-1">
              {[4, 8, 16].map((g) => (
                <button
                  key={g}
                  onClick={() => handleGroupSize(g)}
                  className={`px-3 py-1 rounded text-xs font-mono font-semibold transition-colors ${
                    groupSize === g
                      ? 'bg-accent-rlhf text-white'
                      : 'bg-surface border border-white/10 text-text-secondary hover:text-text-primary'
                  }`}
                >
                  G={g}
                </button>
              ))}
            </div>
            <button
              onClick={handleRegenerate}
              className="rounded px-3 py-1 text-xs font-semibold bg-surface border border-white/10 text-text-secondary hover:text-text-primary transition-colors"
            >
              Regenerate
            </button>
          </div>
        </div>

        <div
          className={`grid gap-3 ${
            groupSize <= 4 ? 'grid-cols-2' : groupSize <= 8 ? 'grid-cols-2 md:grid-cols-4' : 'grid-cols-2 md:grid-cols-4'
          }`}
        >
          {displayedOutputs.map((output, i) => (
            <motion.div
              key={`${i}-${animating}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className="rounded-lg border border-white/10 bg-black/20 p-3 space-y-2"
            >
              {/* Output text */}
              <p
                className="text-xs text-text-secondary line-clamp-2"
                title={output.text}
              >
                {output.text}
              </p>

              {/* Badges row */}
              <div className="flex items-center justify-between gap-1 flex-wrap">
                <span
                  className={`rounded-full px-1.5 py-0.5 text-xs font-semibold ${
                    output.correct
                      ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                      : 'bg-red-500/20 text-red-400 border border-red-500/30'
                  }`}
                >
                  {output.correct ? '✓ Correct' : '✗ Wrong'}
                </span>
                <span className="font-mono text-xs text-text-secondary">
                  R = {output.reward.toFixed(2)}
                </span>
              </div>

              {/* Advantage badge */}
              <div
                className={`rounded px-2 py-0.5 text-center font-mono text-xs font-semibold ${
                  output.advantage >= 0
                    ? 'bg-green-500/20 text-green-400'
                    : 'bg-red-500/20 text-red-400'
                }`}
              >
                A = {output.advantage >= 0 ? '+' : ''}{output.advantage.toFixed(2)}
              </div>
            </motion.div>
          ))}
        </div>
      </Card>

      {/* Statistics Panel */}
      <Card className="p-5">
        <h3 className="text-sm font-semibold text-text-primary mb-4">Statistics</h3>
        <div className="flex gap-6 mb-4">
          <div className="font-mono text-sm">
            <span className="text-text-secondary">mean(R) = </span>
            <span className="text-accent-rlhf">{groupStats.mean.toFixed(3)}</span>
          </div>
          <div className="font-mono text-sm">
            <span className="text-text-secondary">std(R) = </span>
            <span className="text-accent-rlhf">{groupStats.std.toFixed(3)}</span>
          </div>
          <div className="font-mono text-sm">
            <span className="text-text-secondary">G = </span>
            <span className="text-accent-rlhf">{groupSize}</span>
          </div>
        </div>

        <div className="space-y-2">
          <div className="text-xs text-text-secondary mb-2">Advantage distribution</div>
          {displayedOutputs.map((output, i) => {
            const pct = Math.abs(output.advantage) / maxAbsAdvantage;
            const isPos = output.advantage >= 0;
            return (
              <div key={i} className="flex items-center gap-2">
                <span className="text-xs font-mono text-text-secondary w-5">{i + 1}</span>
                <div className="flex-1 flex items-center h-5 bg-black/20 rounded overflow-hidden">
                  {isPos ? (
                    <>
                      <div className="w-1/2 flex justify-end">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${pct * 50}%` }}
                          transition={{ delay: i * 0.05, duration: 0.4 }}
                          className="h-full bg-green-500/60 rounded-r"
                        />
                      </div>
                      <div className="w-1/2" />
                    </>
                  ) : (
                    <>
                      <div className="w-1/2" />
                      <div className="w-1/2 flex justify-start">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${pct * 50}%` }}
                          transition={{ delay: i * 0.05, duration: 0.4 }}
                          className="h-full bg-red-500/60 rounded-l"
                        />
                      </div>
                    </>
                  )}
                </div>
                <span
                  className={`text-xs font-mono w-14 text-right ${
                    isPos ? 'text-green-400' : 'text-red-400'
                  }`}
                >
                  {isPos ? '+' : ''}{output.advantage.toFixed(2)}
                </span>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
