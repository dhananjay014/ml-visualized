'use client';

import { useState } from 'react';
import {
  initActorCritic,
  actorCriticStep,
  ACState,
  ACStepResult,
  ACParams,
} from '@/lib/algorithms/actor-critic';

export default function ActorCriticSimulation() {
  const [acState, setAcState] = useState<ACState>(() => initActorCritic());
  const [params, setParams] = useState<ACParams>({
    alphaActor: 0.05,
    alphaCritic: 0.1,
    gamma: 0.9,
  });
  const [stateFeature, setStateFeature] = useState(0.8);
  const [lastStep, setLastStep] = useState<ACStepResult | null>(null);

  const handleStep = () => {
    const nextFeature = stateFeature * 0.75;
    const { newState, stepResult } = actorCriticStep(
      acState,
      stateFeature,
      2.0,
      nextFeature,
      params
    );
    setAcState(newState);
    setLastStep(stepResult);
  };

  const handleReset = () => {
    setAcState(initActorCritic());
    setLastStep(null);
  };

  // Current policy from current weights
  const currentPolicy = (() => {
    const logits = acState.actorWeights.map(w => w * stateFeature);
    const maxL = Math.max(...logits);
    const exps = logits.map(l => Math.exp(l - maxL));
    const sum = exps.reduce((a, b) => a + b, 0);
    return exps.map(e => e / sum);
  })();

  const criticValue = acState.criticWeight * stateFeature;

  const displayPolicy = lastStep ? lastStep.policyBefore : currentPolicy;
  const displayValue = lastStep ? lastStep.criticValue : criticValue;
  const displayWeights = lastStep ? lastStep.actorWeightsBefore : acState.actorWeights;
  const displayCriticW = lastStep ? lastStep.criticWeightBefore : acState.criticWeight;

  return (
    <div className="rounded-2xl border border-white/10 bg-surface p-6 space-y-6">
      {/* Actor + Critic panels */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Actor Panel */}
        <div className="rounded-xl border border-white/10 bg-black/20 p-5 space-y-4">
          <div className="text-xs font-semibold uppercase tracking-wide text-text-secondary">
            Actor (Policy Network)
          </div>

          {/* Action probability bars */}
          <div className="space-y-3">
            {['A0', 'A1'].map((label, i) => {
              const prob = displayPolicy[i] ?? 0;
              return (
                <div key={label}>
                  <div className="flex justify-between mb-1">
                    <span className="text-sm font-mono text-text-primary">
                      π({label})
                    </span>
                    <span className="text-sm font-mono text-accent-rl font-semibold">
                      {(prob * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="h-5 rounded-full bg-black/30 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-accent-rl transition-all duration-500"
                      style={{ width: `${prob * 100}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="text-xs font-mono text-text-secondary pt-1">
            Actor weights: [{displayWeights.map(w => w.toFixed(3)).join(', ')}]
          </div>
        </div>

        {/* Critic Panel */}
        <div className="rounded-xl border border-white/10 bg-black/20 p-5 space-y-4">
          <div className="text-xs font-semibold uppercase tracking-wide text-text-secondary">
            Critic (Value Network)
          </div>

          {/* Large value display */}
          <div className="flex flex-col items-center gap-3 py-2">
            <div className="text-4xl font-mono font-bold text-accent-rl">
              {displayValue.toFixed(4)}
            </div>
            <div className="text-sm text-text-secondary">V(s)</div>
          </div>

          {/* Value progress bar */}
          <div>
            <div className="flex justify-between mb-1 text-xs text-text-secondary">
              <span>0.0</span>
              <span>1.0</span>
            </div>
            <div className="h-3 rounded-full bg-black/30 overflow-hidden">
              <div
                className="h-full rounded-full bg-accent-rl transition-all duration-500"
                style={{ width: `${Math.min(Math.max(displayValue * 100, 0), 100)}%` }}
              />
            </div>
          </div>

          <div className="text-xs font-mono text-text-secondary">
            Critic weight w: {displayCriticW.toFixed(4)}
          </div>
        </div>
      </div>

      {/* Computation panel */}
      {lastStep && (
        <div className="rounded-xl border border-white/10 bg-black/30 p-5">
          <div className="mb-3 text-xs font-semibold uppercase tracking-wide text-text-secondary">
            Last Step Computation
          </div>
          <pre className="font-mono text-xs text-text-secondary whitespace-pre-wrap leading-relaxed">
{`State feature:  s = ${lastStep.stateFeature.toFixed(2)}
Action taken:   A${lastStep.action}
Reward:         r = ${lastStep.reward.toFixed(2)}

V(s)  = ${lastStep.criticWeightBefore.toFixed(2)} × ${lastStep.stateFeature.toFixed(2)} = ${lastStep.criticValue.toFixed(4)}
V(s') = ${lastStep.criticWeightBefore.toFixed(2)} × ${lastStep.nextFeature.toFixed(2)} = ${(lastStep.criticWeightBefore * lastStep.nextFeature).toFixed(4)}

Advantage A = r + γ·V(s') - V(s)
            = ${lastStep.reward.toFixed(2)} + ${params.gamma} × ${(lastStep.criticWeightBefore * lastStep.nextFeature).toFixed(4)} - ${lastStep.criticValue.toFixed(4)}
            = ${lastStep.advantage.toFixed(4)}

Actor update:  θ₀ ← ${lastStep.actorWeightsBefore[0].toFixed(4)} + ${params.alphaActor} × ${(lastStep.stateFeature * (lastStep.action === 0 ? 1 - lastStep.policyBefore[0] : -lastStep.policyBefore[0])).toFixed(4)} × ${lastStep.advantage.toFixed(4)} = ${lastStep.actorWeightsAfter[0].toFixed(4)}
               θ₁ ← ${lastStep.actorWeightsBefore[1].toFixed(4)} + ${params.alphaActor} × ${(lastStep.stateFeature * (lastStep.action === 1 ? 1 - lastStep.policyBefore[1] : -lastStep.policyBefore[1])).toFixed(4)} × ${lastStep.advantage.toFixed(4)} = ${lastStep.actorWeightsAfter[1].toFixed(4)}

Critic update: w ← ${lastStep.criticWeightBefore.toFixed(4)} + ${params.alphaCritic} × ${lastStep.advantage.toFixed(4)} × ${lastStep.stateFeature.toFixed(2)} = ${lastStep.criticWeightAfter.toFixed(4)}`}
          </pre>
        </div>
      )}

      {/* Controls */}
      <div className="space-y-4">
        {/* Slider controls */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="text-xs text-text-secondary block mb-1">
              State feature s = {stateFeature.toFixed(2)}
            </label>
            <input
              type="range"
              min={0.1}
              max={1.0}
              step={0.05}
              value={stateFeature}
              onChange={e => setStateFeature(parseFloat(e.target.value))}
              className="w-full accent-emerald-400"
            />
          </div>
          <div>
            <label className="text-xs text-text-secondary block mb-1">
              Alpha Actor α_a = {params.alphaActor.toFixed(3)}
            </label>
            <input
              type="range"
              min={0.001}
              max={0.2}
              step={0.001}
              value={params.alphaActor}
              onChange={e =>
                setParams(p => ({ ...p, alphaActor: parseFloat(e.target.value) }))
              }
              className="w-full accent-emerald-400"
            />
          </div>
          <div>
            <label className="text-xs text-text-secondary block mb-1">
              Alpha Critic α_c = {params.alphaCritic.toFixed(3)}
            </label>
            <input
              type="range"
              min={0.001}
              max={0.5}
              step={0.001}
              value={params.alphaCritic}
              onChange={e =>
                setParams(p => ({ ...p, alphaCritic: parseFloat(e.target.value) }))
              }
              className="w-full accent-emerald-400"
            />
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-3">
          <button
            onClick={handleStep}
            className="rounded-lg bg-accent-rl/20 px-5 py-2 text-sm font-medium text-accent-rl transition-colors hover:bg-accent-rl/30"
          >
            Step
          </button>
          <button
            onClick={handleReset}
            className="rounded-lg bg-white/5 px-5 py-2 text-sm font-medium text-text-secondary transition-colors hover:bg-white/10"
          >
            Reset
          </button>
          <span className="text-xs text-text-secondary">
            Steps: {acState.history.length} &nbsp;|&nbsp; Reward fixed at r = 2.0
          </span>
        </div>
      </div>

      {/* A3C Diagram */}
      <div className="rounded-xl border border-white/10 bg-black/20 p-5 space-y-4">
        <div className="text-xs font-semibold uppercase tracking-wide text-text-secondary">
          A3C — Asynchronous Advantage Actor-Critic
        </div>

        {/* Diagram */}
        <div className="relative flex items-center justify-center py-4">
          {/* Workers */}
          <div className="grid grid-cols-2 gap-3 mr-8">
            {[1, 2, 3, 4].map(i => (
              <div
                key={i}
                className="relative rounded-lg border border-accent-rl/30 bg-accent-rl/5 px-4 py-2 text-center"
              >
                <div className="text-xs font-semibold text-accent-rl">Worker {i}</div>
                <div className="mt-1 flex justify-center">
                  <span
                    className="inline-block h-2 w-2 rounded-full bg-accent-rl"
                    style={{
                      animation: `pulse ${1 + i * 0.3}s ease-in-out infinite`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Arrows */}
          <div className="flex flex-col items-center gap-1 mr-4">
            {[0, 1, 2, 3].map(i => (
              <div
                key={i}
                className="text-accent-rl/60 text-lg leading-none"
                style={{ marginTop: i === 0 ? 0 : '-2px' }}
              >
                →
              </div>
            ))}
            <div className="text-xs text-text-secondary mt-1">gradients</div>
          </div>

          {/* Global Network */}
          <div className="rounded-xl border-2 border-accent-rl/50 bg-accent-rl/10 px-6 py-4 text-center">
            <div className="text-sm font-bold text-accent-rl">Global</div>
            <div className="text-sm font-bold text-accent-rl">Network</div>
            <div className="mt-2 text-xs text-text-secondary">θ, φ</div>
          </div>
        </div>

        <p className="text-xs text-text-secondary leading-relaxed">
          A3C uses async parallel workers — each explores independently, sending gradient updates
          to the shared global network. Workers periodically pull updated weights from the global
          network, providing natural exploration diversity without a replay buffer.
        </p>
      </div>
    </div>
  );
}
