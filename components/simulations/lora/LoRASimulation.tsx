'use client';

import { useState } from 'react';
import {
  initLoRA,
  setTrainedWeights,
  computeDeltaW,
  computeForwardPass,
  getParameterCount,
  LoRAState,
} from '@/lib/algorithms/lora';
import MatrixDecompositionViz from './MatrixDecompositionViz';
import ForwardPassAnimation from './ForwardPassAnimation';

const TABS = ['Matrix Decomposition', 'Forward Pass', 'Numerical Walkthrough'] as const;
type Tab = (typeof TABS)[number];

const INPUT_VEC = [1.0, 0.5, -0.5, 0.3, 0.8, -0.2, 0.4, 0.1];

function SliderField({
  label,
  value,
  min,
  max,
  onChange,
  accent = 'amber',
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
  accent?: string;
}) {
  return (
    <div className="flex items-center gap-4">
      <label className="text-sm text-text-secondary w-24 shrink-0">
        {label}: <span className="text-amber-400 font-semibold">{value}</span>
      </label>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="flex-1 accent-amber-400"
      />
    </div>
  );
}

export default function LoRASimulation() {
  const [activeTab, setActiveTab] = useState<Tab>('Matrix Decomposition');
  const [rank, setRank] = useState(2);
  const [alpha, setAlpha] = useState(4);
  const [loraState, setLoraState] = useState<LoRAState>(() =>
    setTrainedWeights(initLoRA(2, 4))
  );
  const [showDeltaW, setShowDeltaW] = useState(false);
  const [walkStep, setWalkStep] = useState(0);

  function updateRank(r: number) {
    setRank(r);
    setLoraState(setTrainedWeights(initLoRA(r, alpha)));
    setWalkStep(0);
  }

  function updateAlpha(a: number) {
    setAlpha(a);
    setLoraState(setTrainedWeights(initLoRA(rank, a)));
  }

  // Walkthrough data
  const { steps: deltaWSteps } = computeDeltaW(loraState);
  const forwardPass = computeForwardPass(loraState, INPUT_VEC);
  const step0 = deltaWSteps[0]; // ΔW[0,0]
  const scale = loraState.alpha / loraState.rank;
  const w00 = loraState.w0[0][0];
  const dw00Scaled = (step0?.sum ?? 0) * scale;
  const final00 = w00 + dw00Scaled;

  const walkthroughSteps = [
    {
      title: `Computing ΔW[0,0] = B[0,:] · A[:,0]`,
      lines: [
        `= ${step0?.terms.map(t => `B[0,${step0.terms.indexOf(t)}]×A[${step0.terms.indexOf(t)},0]`).join(' + ')}`,
        `= ${step0?.terms.map(t => `${t.bVal.toFixed(2)} × ${t.aVal.toFixed(2)}`).join(' + ')}`,
        `= ${step0?.terms.map(t => t.product.toFixed(4)).join(' + ')} = ${step0?.sum.toFixed(4)}`,
      ],
    },
    {
      title: `Scale by α/r = ${alpha}/${rank} = ${scale.toFixed(1)}`,
      lines: [
        `Scaled ΔW[0,0] = ${scale.toFixed(1)} × ${step0?.sum.toFixed(4)} = ${dw00Scaled.toFixed(4)}`,
      ],
    },
    {
      title: `Final W[0,0] = W₀[0,0] + Scaled ΔW[0,0]`,
      lines: [
        `= ${w00.toFixed(4)} + ${dw00Scaled.toFixed(4)} = ${final00.toFixed(4)}`,
        `(verifying: loraState.wFinal[0][0] = ${loraState.wFinal[0][0].toFixed(4)})`,
      ],
    },
  ];

  return (
    <div className="space-y-6">
      {/* Tab bar */}
      <div className="flex gap-1 bg-surface rounded-xl p-1 border border-white/10">
        {TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 px-3 py-2 text-sm rounded-lg font-medium transition-colors duration-200 ${
              activeTab === tab
                ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                : 'text-text-secondary hover:text-text-primary hover:bg-white/5'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Controls (shared) */}
      {(activeTab === 'Matrix Decomposition' || activeTab === 'Numerical Walkthrough') && (
        <div className="bg-surface rounded-xl p-4 border border-white/10 space-y-3">
          <div className="text-xs text-text-secondary/60 font-semibold uppercase tracking-wide">Controls</div>
          <SliderField label="Rank (r)" value={rank} min={1} max={8} onChange={updateRank} />
          <SliderField label="Alpha (α)" value={alpha} min={1} max={16} onChange={updateAlpha} />
        </div>
      )}

      {/* Tab 1: Matrix Decomposition */}
      {activeTab === 'Matrix Decomposition' && (
        <div className="space-y-4">
          <label className="flex items-center gap-2 cursor-pointer text-sm text-text-secondary hover:text-text-primary transition-colors">
            <input
              type="checkbox"
              checked={showDeltaW}
              onChange={(e) => setShowDeltaW(e.target.checked)}
              className="accent-amber-400 w-4 h-4"
            />
            Show ΔW = B·A
          </label>
          <MatrixDecompositionViz loraState={loraState} showDeltaW={showDeltaW} />
        </div>
      )}

      {/* Tab 2: Forward Pass */}
      {activeTab === 'Forward Pass' && (
        <div className="space-y-4">
          <div className="bg-surface rounded-xl p-4 border border-white/10 space-y-3">
            <div className="text-xs text-text-secondary/60 font-semibold uppercase tracking-wide">Controls</div>
            <SliderField label="Rank (r)" value={rank} min={1} max={8} onChange={updateRank} />
            <SliderField label="Alpha (α)" value={alpha} min={1} max={16} onChange={updateAlpha} />
          </div>
          <ForwardPassAnimation loraState={loraState} inputVec={INPUT_VEC} />
        </div>
      )}

      {/* Tab 3: Numerical Walkthrough */}
      {activeTab === 'Numerical Walkthrough' && (
        <div className="space-y-4">
          <div className="text-sm text-text-secondary">
            Step-through computation of ΔW[0,0] — the top-left element of the update matrix.
          </div>

          {/* Steps display */}
          <div className="space-y-3">
            {walkthroughSteps.slice(0, walkStep + 1).map((s, idx) => (
              <div
                key={idx}
                className={`bg-surface rounded-xl p-5 border transition-colors duration-300 ${
                  idx === walkStep ? 'border-amber-500/50' : 'border-white/10'
                }`}
              >
                <div className={`font-mono text-sm font-semibold mb-3 ${idx === walkStep ? 'text-amber-400' : 'text-text-secondary'}`}>
                  Step {idx + 1}: {s.title}
                </div>
                <div className="font-mono text-xs space-y-1 pl-2 border-l-2 border-white/10">
                  {s.lines.map((line, li) => (
                    <div key={li} className="text-text-secondary/80">
                      {line}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Navigation */}
          <div className="flex gap-3 items-center">
            <button
              onClick={() => setWalkStep(Math.max(0, walkStep - 1))}
              disabled={walkStep === 0}
              className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-text-secondary text-sm hover:bg-white/10 transition-colors disabled:opacity-30"
            >
              ← Back
            </button>
            <button
              onClick={() => setWalkStep(Math.min(walkthroughSteps.length - 1, walkStep + 1))}
              disabled={walkStep === walkthroughSteps.length - 1}
              className="px-4 py-2 rounded-lg bg-amber-500/20 border border-amber-500/40 text-amber-400 text-sm font-medium hover:bg-amber-500/30 transition-colors disabled:opacity-30"
            >
              Next →
            </button>
            <span className="text-xs text-text-secondary/50">
              Step {walkStep + 1} / {walkthroughSteps.length}
            </span>
          </div>

          {/* Summary of all cells */}
          {walkStep === walkthroughSteps.length - 1 && (
            <div className="bg-surface rounded-xl p-4 border border-white/10">
              <div className="text-xs text-text-secondary/60 font-semibold uppercase tracking-wide mb-3">
                Full ΔW matrix (all {loraState.w0.length * loraState.w0[0].length} cells)
              </div>
              <div className="font-mono text-xs grid grid-cols-2 gap-2 max-h-48 overflow-y-auto">
                {deltaWSteps.slice(0, 8).map((s) => (
                  <div key={`${s.row}-${s.col}`} className="text-text-secondary/70">
                    ΔW[{s.row},{s.col}] = {s.sum.toFixed(4)} → scaled: {(s.sum * scale).toFixed(4)}
                  </div>
                ))}
                {deltaWSteps.length > 8 && (
                  <div className="text-text-secondary/40 col-span-2">
                    … and {deltaWSteps.length - 8} more cells
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
