'use client';

import { useState } from 'react';
import Tabs from '@/components/ui/Tabs';
import Card from '@/components/ui/Card';
import ClippingVisualizer from './ClippingVisualizer';
import TrainingDashboard from './TrainingDashboard';
import { computeClippedObjective } from '@/lib/algorithms/ppo';

export default function PPOSimulation() {
  // Clipping visualizer controls
  const [epsilon, setEpsilon] = useState(0.2);
  const [advantageSign, setAdvantageSign] = useState<1 | -1>(1);
  const [advantageMag, setAdvantageMag] = useState(2.0);
  const [currentRatio, setCurrentRatio] = useState(1.667);

  // Training dashboard controls
  const [beta, setBeta] = useState(0.05);

  const advantage = advantageSign * advantageMag;
  const computed = computeClippedObjective(currentRatio, advantage, epsilon);

  const clippingTab = (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col md:flex-row gap-6 items-start">
        {/* Visualizer */}
        <div className="flex-1 flex justify-center">
          <ClippingVisualizer
            epsilon={epsilon}
            advantage={advantage}
            currentRatio={currentRatio}
          />
        </div>

        {/* Controls */}
        <div className="flex flex-col gap-4 min-w-[220px]">
          <Card className="p-4">
            <h3 className="text-sm font-semibold text-text-primary mb-3">Controls</h3>

            <div className="flex flex-col gap-3">
              <div>
                <label className="text-xs text-text-secondary mb-1 block">
                  Epsilon (ε): <span className="text-accent-rlhf font-mono">{epsilon.toFixed(2)}</span>
                </label>
                <input
                  type="range"
                  min={0.1}
                  max={0.4}
                  step={0.01}
                  value={epsilon}
                  onChange={(e) => setEpsilon(parseFloat(e.target.value))}
                  className="w-full accent-[#818cf8]"
                />
                <div className="flex justify-between text-xs text-text-secondary mt-0.5">
                  <span>0.1</span><span>0.4</span>
                </div>
              </div>

              <div>
                <label className="text-xs text-text-secondary mb-1 block">
                  Advantage magnitude: <span className="text-accent-rlhf font-mono">{advantageMag.toFixed(1)}</span>
                </label>
                <input
                  type="range"
                  min={0.5}
                  max={4.0}
                  step={0.1}
                  value={advantageMag}
                  onChange={(e) => setAdvantageMag(parseFloat(e.target.value))}
                  className="w-full accent-[#818cf8]"
                />
              </div>

              <div>
                <label className="text-xs text-text-secondary mb-1 block">
                  Advantage sign: <span className="text-accent-rlhf font-mono">{advantageSign > 0 ? '+' : '−'}</span>
                </label>
                <div className="flex gap-2">
                  <button
                    onClick={() => setAdvantageSign(1)}
                    className={`flex-1 rounded py-1 text-xs font-mono font-semibold transition-colors ${
                      advantageSign > 0
                        ? 'bg-accent-rlhf text-white'
                        : 'bg-surface border border-white/10 text-text-secondary hover:text-text-primary'
                    }`}
                  >
                    + Positive
                  </button>
                  <button
                    onClick={() => setAdvantageSign(-1)}
                    className={`flex-1 rounded py-1 text-xs font-mono font-semibold transition-colors ${
                      advantageSign < 0
                        ? 'bg-accent-rlhf text-white'
                        : 'bg-surface border border-white/10 text-text-secondary hover:text-text-primary'
                    }`}
                  >
                    − Negative
                  </button>
                </div>
              </div>

              <div>
                <label className="text-xs text-text-secondary mb-1 block">
                  Current ratio r_t: <span className="text-accent-rlhf font-mono">{currentRatio.toFixed(3)}</span>
                </label>
                <input
                  type="range"
                  min={0.2}
                  max={2.5}
                  step={0.001}
                  value={currentRatio}
                  onChange={(e) => setCurrentRatio(parseFloat(e.target.value))}
                  className="w-full accent-[#818cf8]"
                />
                <div className="flex justify-between text-xs text-text-secondary mt-0.5">
                  <span>0.2</span><span>2.5</span>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Computation panel */}
      <Card accentColor="accent-rlhf" className="p-4">
        <h3 className="text-sm font-semibold text-text-primary mb-3">Step-by-step computation</h3>
        <pre className="font-mono text-xs leading-relaxed text-text-secondary whitespace-pre-wrap">
          <span className="text-text-primary">r_t = {currentRatio.toFixed(3)},  A_t = {advantage > 0 ? '+' : ''}{advantage.toFixed(1)}{'\n\n'}</span>
          <span>Unclipped:    r_t × A_t = {currentRatio.toFixed(3)} × {advantage.toFixed(1)} = </span>
          <span className="text-accent-rlhf">{computed.unclipped.toFixed(4)}</span>{'\n'}
          <span>Clipped r_t:  clip({currentRatio.toFixed(3)}, {(1 - epsilon).toFixed(2)}, {(1 + epsilon).toFixed(2)}) = </span>
          <span className="text-accent-rlhf">{computed.clippedRatio.toFixed(4)}</span>{'\n'}
          <span>Clipped term: {computed.clippedRatio.toFixed(4)} × {advantage.toFixed(1)} = </span>
          <span className="text-accent-rlhf">{computed.clipped.toFixed(4)}</span>{'\n'}
          <span>Final (min):  min({computed.unclipped.toFixed(4)}, {computed.clipped.toFixed(4)}) = </span>
          <span className={computed.isClipped ? 'text-red-400' : 'text-green-400'}>
            {computed.final.toFixed(4)}
          </span>
          {computed.isClipped
            ? <span className="text-red-400">  ← clipping active</span>
            : <span className="text-green-400">  ← no clipping</span>}
        </pre>
      </Card>
    </div>
  );

  const metricsTab = (
    <div className="flex flex-col gap-6">
      <Card className="p-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-semibold text-text-primary">Beta (KL Penalty)</h3>
            <p className="text-xs text-text-secondary mt-0.5">
              Higher β → stronger KL penalty → lower KL plateau, slower reward growth
            </p>
          </div>
          <span className="font-mono text-accent-rlhf text-lg font-semibold">{beta.toFixed(3)}</span>
        </div>
        <input
          type="range"
          min={0.01}
          max={0.5}
          step={0.01}
          value={beta}
          onChange={(e) => setBeta(parseFloat(e.target.value))}
          className="w-full accent-[#818cf8]"
        />
        <div className="flex justify-between text-xs text-text-secondary mt-1">
          <span>0.01 (reward hacking risk)</span>
          <span>0.50 (over-constrained)</span>
        </div>
      </Card>
      <TrainingDashboard beta={beta} />
    </div>
  );

  return (
    <div className="rounded-xl bg-surface p-6">
      <Tabs
        tabs={[
          { label: 'Clipping Visualizer', content: clippingTab },
          { label: 'Training Metrics', content: metricsTab },
        ]}
      />
    </div>
  );
}
