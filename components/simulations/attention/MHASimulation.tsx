'use client';

import { useState } from 'react';
import { multiHeadAttention } from '@/lib/algorithms/attention';
import AttentionHeatmap from './AttentionHeatmap';

// Preset 4x8 input matrix
const INPUT_X = [
  [0.5, -0.3, 0.8, 0.1, -0.5, 0.4, 0.2, -0.1],
  [-0.2, 0.7, -0.1, 0.6, 0.3, -0.4, 0.5, 0.8],
  [0.1, -0.6, 0.4, -0.3, 0.9, 0.2, -0.7, 0.3],
  [0.6, 0.2, -0.5, 0.8, -0.1, 0.7, 0.3, -0.4],
];

const TOKENS = ['tok₁', 'tok₂', 'tok₃', 'tok₄'];

function MatrixGrid({
  matrix,
  label,
  accent = false,
}: {
  matrix: number[][];
  label: string;
  accent?: boolean;
}) {
  const maxAbs = Math.max(...matrix.flat().map(Math.abs), 0.001);
  return (
    <div className="flex flex-col gap-1">
      <div className={`text-xs font-semibold font-mono ${accent ? 'text-accent-attention' : 'text-text-secondary'}`}>
        {label}
      </div>
      <div className="rounded border border-white/10 overflow-hidden">
        {matrix.map((row, ri) => (
          <div key={ri} className="flex">
            {row.map((val, ci) => {
              const intensity = Math.abs(val) / maxAbs;
              const isPositive = val >= 0;
              const bg = isPositive
                ? `rgba(34,211,238,${intensity * 0.5})`
                : `rgba(248,113,113,${intensity * 0.5})`;
              return (
                <div
                  key={ci}
                  className="w-10 h-8 flex items-center justify-center text-xs font-mono text-white border-r border-b border-white/5 last:border-r-0"
                  style={{ backgroundColor: bg }}
                >
                  {val.toFixed(2)}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

const STEP_LABELS = [
  'Input X',
  'Project to Q, K, V',
  'Split into Heads',
  'Compute Scores Q·Kᵀ',
  'Scale by 1/√d_k',
  'Softmax (row-wise)',
  'Output = Weights · V + Concat + Project',
];

export default function MHASimulation() {
  const [step, setStep] = useState(0);
  const [selectedHead, setSelectedHead] = useState(0);
  const [mhaResult] = useState(() => multiHeadAttention(INPUT_X, 2));

  const head = mhaResult.heads[selectedHead];

  function renderStepContent() {
    switch (step) {
      case 0:
        return (
          <div className="space-y-4">
            <p className="text-sm text-text-secondary">
              The input sequence X has shape (4, 8) — 4 tokens, each with d_model=8 features.
              Each row is one token embedding.
            </p>
            <MatrixGrid matrix={INPUT_X} label="X  [4 × 8]" accent />
          </div>
        );

      case 1:
        return (
          <div className="space-y-4">
            <p className="text-sm text-text-secondary">
              Each head projects X through learned weight matrices W_Q, W_K, W_V
              (shape d_model × d_k = 8 × 4) to produce Q, K, V of shape (4, 4).
            </p>
            <div className="flex flex-wrap gap-4">
              <MatrixGrid matrix={head.q} label={`Q [4×4] — Head ${selectedHead + 1}`} accent />
              <MatrixGrid matrix={head.k} label={`K [4×4] — Head ${selectedHead + 1}`} />
              <MatrixGrid matrix={head.v} label={`V [4×4] — Head ${selectedHead + 1}`} />
            </div>
          </div>
        );

      case 2: {
        const head2 = mhaResult.heads[1];
        return (
          <div className="space-y-4">
            <p className="text-sm text-text-secondary">
              With h=2 heads and d_model=8, each head gets d_k = d_model/h = 4 dimensions.
              Head 1 and Head 2 each have their own Q projections — here shown side by side.
            </p>
            <div className="flex flex-wrap gap-6">
              <MatrixGrid matrix={mhaResult.heads[0].q} label="Head 1  Q [4×4]" accent />
              <MatrixGrid matrix={head2.q} label="Head 2  Q [4×4]" />
            </div>
          </div>
        );
      }

      case 3:
        return (
          <div className="space-y-4">
            <p className="text-sm text-text-secondary">
              Scores = Q · Kᵀ gives a (4×4) matrix where entry [i,j] measures
              how much query i attends to key j (before scaling).
            </p>
            <div className="flex flex-wrap gap-4 items-start">
              <MatrixGrid matrix={head.scores} label={`Scores Q·Kᵀ [4×4] — Head ${selectedHead + 1}`} accent />
              <div className="text-xs font-mono text-text-secondary/60 self-center">
                <div>S[i,j] = Q[i,:] · K[j,:]</div>
                <div className="mt-1">S[0,0] ≈ {head.scores[0][0].toFixed(2)}</div>
              </div>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-4">
            <p className="text-sm text-text-secondary">
              Divide by √d_k = √4 = 2 to prevent dot products from growing large
              in high dimensions, which would push softmax into saturation regions.
            </p>
            <div className="flex flex-wrap gap-4 items-start">
              <MatrixGrid matrix={head.scaled} label={`Scaled  [4×4] — Head ${selectedHead + 1}`} accent />
              <div className="rounded border border-white/10 bg-black/20 px-4 py-3 text-xs font-mono text-text-secondary self-start">
                <div className="text-accent-attention font-semibold mb-1">Scale factor</div>
                <div>d_k = 4</div>
                <div>√d_k = 2.0</div>
                <div>Scaled = Scores / 2.0</div>
                <div className="mt-2">
                  Scaled[0,0] = {head.scores[0][0].toFixed(2)} / 2.0 = {head.scaled[0][0].toFixed(2)}
                </div>
              </div>
            </div>
          </div>
        );

      case 5:
        return (
          <div className="space-y-4">
            <p className="text-sm text-text-secondary">
              Apply softmax row-wise so each row sums to 1.0 — these are the attention
              weights: how much each query token attends to each key token.
            </p>
            <div className="flex flex-wrap gap-6 items-start">
              <MatrixGrid matrix={head.weights} label={`Attention Weights [4×4] — Head ${selectedHead + 1}`} accent />
              <div className="text-xs font-mono text-text-secondary/60 self-center space-y-1">
                {head.weights.map((row, ri) => (
                  <div key={ri}>
                    row {ri}: sum = {row.reduce((a, b) => a + b, 0).toFixed(4)}
                  </div>
                ))}
              </div>
            </div>
            <AttentionHeatmap
              weights={head.weights}
              tokens={TOKENS}
              title={`Head ${selectedHead + 1} Attention Weights`}
            />
          </div>
        );

      case 6:
        return (
          <div className="space-y-4">
            <p className="text-sm text-text-secondary">
              Each head computes Output = Weights · V, then all heads are concatenated
              along the feature dimension and projected through W_O back to d_model=8.
            </p>
            <div className="flex flex-wrap gap-4">
              <MatrixGrid matrix={head.output} label={`Head ${selectedHead + 1} Output [4×4]`} />
              <MatrixGrid matrix={mhaResult.concatenated} label="Concatenated [4×8]" />
              <MatrixGrid matrix={mhaResult.finalOutput} label="Final Output [4×8]" accent />
            </div>
          </div>
        );

      default:
        return null;
    }
  }

  return (
    <div className="rounded-2xl border border-white/10 bg-surface p-6 space-y-6">
      {/* Head selector */}
      <div className="flex gap-2 items-center">
        <span className="text-xs text-text-secondary font-semibold uppercase tracking-wide mr-2">
          Active Head:
        </span>
        {[0, 1].map((h) => (
          <button
            key={h}
            onClick={() => setSelectedHead(h)}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              selectedHead === h
                ? 'bg-accent-attention/20 text-accent-attention border border-accent-attention/40'
                : 'bg-white/5 text-text-secondary border border-white/10 hover:bg-white/10'
            }`}
          >
            Head {h + 1}
          </button>
        ))}
      </div>

      {/* Step indicator */}
      <div className="flex flex-wrap gap-1">
        {STEP_LABELS.map((label, i) => (
          <button
            key={i}
            onClick={() => setStep(i)}
            className={`px-2 py-1 rounded text-xs transition-colors ${
              i === step
                ? 'bg-accent-attention/20 text-accent-attention border border-accent-attention/40 font-semibold'
                : 'bg-white/5 text-text-secondary border border-white/10 hover:bg-white/10'
            }`}
          >
            {i + 1}
          </button>
        ))}
      </div>

      {/* Step label */}
      <div className="text-base font-semibold text-accent-attention">
        Step {step + 1}: {STEP_LABELS[step]}
      </div>

      {/* Main content */}
      <div className="min-h-[240px]">{renderStepContent()}</div>

      {/* Navigation */}
      <div className="flex gap-3 items-center border-t border-white/10 pt-4">
        <button
          onClick={() => setStep(Math.max(0, step - 1))}
          disabled={step === 0}
          className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-text-secondary text-sm hover:bg-white/10 transition-colors disabled:opacity-30"
        >
          ← Previous
        </button>
        <button
          onClick={() => setStep(Math.min(STEP_LABELS.length - 1, step + 1))}
          disabled={step === STEP_LABELS.length - 1}
          className="px-4 py-2 rounded-lg bg-accent-attention/20 border border-accent-attention/40 text-accent-attention text-sm font-medium hover:bg-accent-attention/30 transition-colors disabled:opacity-30"
        >
          Next →
        </button>
        <span className="text-xs text-text-secondary/50">
          Step {step + 1} / {STEP_LABELS.length}
        </span>
      </div>

      {/* Attention heatmap for current head (shown always below step 5) */}
      {step < 5 && (
        <div className="border-t border-white/10 pt-4">
          <div className="text-xs text-text-secondary/60 font-semibold uppercase tracking-wide mb-3">
            Head {selectedHead + 1} Attention Weights (preview)
          </div>
          <AttentionHeatmap
            weights={head.weights}
            tokens={TOKENS}
            title={`Head ${selectedHead + 1}`}
          />
        </div>
      )}
    </div>
  );
}
