'use client';

import { useState, useMemo } from 'react';
import { computeDPOLoss } from '@/lib/algorithms/dpo';

function fmt(n: number, digits = 3): string {
  return (n >= 0 ? '+' : '') + n.toFixed(digits);
}

function PipelineComparison() {
  return (
    <div className="rounded-xl bg-surface p-4">
      <h3 className="text-sm font-semibold text-text-primary mb-4 text-center">Pipeline Comparison</h3>
      <div className="flex gap-6 items-start justify-center">
        {/* Human preferences arrow */}
        <div className="flex flex-col items-center gap-2 mt-8">
          <div className="text-xs text-text-secondary font-medium text-center">Human<br />Preferences</div>
          <svg width={40} height={20}>
            <defs>
              <marker id="arrowhead-r" markerWidth="6" markerHeight="4" refX="6" refY="2" orient="auto">
                <polygon points="0 0, 6 2, 0 4" fill="#818cf8" />
              </marker>
            </defs>
            <line x1={0} y1={10} x2={34} y2={10} stroke="#818cf8" strokeWidth={1.5} markerEnd="url(#arrowhead-r)" />
          </svg>
        </div>

        {/* PPO Box */}
        <div className="flex flex-col items-center gap-1.5">
          <div className="text-xs font-semibold text-accent-rlhf mb-1">RLHF (PPO)</div>
          {[
            { label: 'SFT Model', color: '#334155' },
            { label: 'Reward Model', color: '#1e3a5f' },
            { label: 'PPO Training', color: '#312e81' },
          ].map((stage, i) => (
            <div key={i} className="flex flex-col items-center">
              <div
                className="rounded px-3 py-1.5 text-xs text-center text-text-primary font-medium border border-white/10"
                style={{ background: stage.color, minWidth: 110 }}
              >
                {stage.label}
              </div>
              {i < 2 && (
                <svg width={16} height={12}>
                  <defs>
                    <marker id={`arrow-ppo-${i}`} markerWidth="5" markerHeight="4" refX="5" refY="2" orient="auto">
                      <polygon points="0 0, 5 2, 0 4" fill="#64748b" />
                    </marker>
                  </defs>
                  <line x1={8} y1={0} x2={8} y2={9} stroke="#64748b" strokeWidth={1.5} markerEnd={`url(#arrow-ppo-${i})`} />
                </svg>
              )}
            </div>
          ))}
          <div className="text-xs text-text-secondary mt-1">3 stages</div>
        </div>

        {/* vs label */}
        <div className="flex items-center mt-12 text-text-secondary text-sm font-semibold">vs</div>

        {/* DPO Box */}
        <div className="flex flex-col items-center gap-1.5">
          <div className="text-xs font-semibold text-accent-rlhf mb-1">DPO</div>
          {[
            { label: 'SFT Model', color: '#334155' },
            { label: 'DPO Training', color: '#312e81' },
          ].map((stage, i) => (
            <div key={i} className="flex flex-col items-center">
              <div
                className="rounded px-3 py-1.5 text-xs text-center text-text-primary font-medium border border-white/10"
                style={{ background: stage.color, minWidth: 110 }}
              >
                {stage.label}
              </div>
              {i < 1 && (
                <svg width={16} height={12}>
                  <defs>
                    <marker id={`arrow-dpo-${i}`} markerWidth="5" markerHeight="4" refX="5" refY="2" orient="auto">
                      <polygon points="0 0, 5 2, 0 4" fill="#64748b" />
                    </marker>
                  </defs>
                  <line x1={8} y1={0} x2={8} y2={9} stroke="#64748b" strokeWidth={1.5} markerEnd={`url(#arrow-dpo-${i})`} />
                </svg>
              )}
            </div>
          ))}
          <div className="text-[10px] text-green-400 mt-1">No reward model!</div>
          <div className="text-xs text-text-secondary">2 stages</div>
        </div>
      </div>
    </div>
  );
}

export default function DPOSimulation() {
  const [piThetaWin, setPiThetaWin] = useState(0.04);
  const [piRefWin, setPiRefWin] = useState(0.03);
  const [piThetaLose, setPiThetaLose] = useState(0.02);
  const [piRefLose, setPiRefLose] = useState(0.05);
  const [beta, setBeta] = useState(0.1);

  const result = useMemo(
    () => computeDPOLoss(piThetaWin, piRefWin, piThetaLose, piRefLose, beta),
    [piThetaWin, piRefWin, piThetaLose, piRefLose, beta]
  );

  function loadExample() {
    setPiThetaWin(0.04);
    setPiRefWin(0.03);
    setPiThetaLose(0.02);
    setPiRefLose(0.05);
    setBeta(0.1);
  }

  const sliders = [
    {
      label: 'π_θ(y_w|x)',
      value: piThetaWin,
      onChange: setPiThetaWin,
    },
    {
      label: 'π_ref(y_w|x)',
      value: piRefWin,
      onChange: setPiRefWin,
    },
    {
      label: 'π_θ(y_l|x)',
      value: piThetaLose,
      onChange: setPiThetaLose,
    },
    {
      label: 'π_ref(y_l|x)',
      value: piRefLose,
      onChange: setPiRefLose,
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Loss Calculator */}
      <div className="rounded-xl bg-surface p-6">
        <h3 className="text-sm font-semibold text-text-primary mb-4">Interactive DPO Loss Calculator</h3>
        <div className="flex flex-col md:flex-row gap-6">
          {/* Left: Sliders */}
          <div className="flex flex-col gap-4 min-w-[240px]">
            {sliders.map((s) => (
              <div key={s.label}>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-xs font-mono text-text-secondary">{s.label}</label>
                  <span className="text-xs font-mono text-accent-rlhf">{s.value.toFixed(3)}</span>
                </div>
                <input
                  type="range"
                  min={0.01}
                  max={0.20}
                  step={0.001}
                  value={s.value}
                  onChange={(e) => s.onChange(parseFloat(e.target.value))}
                  className="w-full accent-[#818cf8]"
                />
              </div>
            ))}

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-mono text-text-secondary">β</label>
                <span className="text-xs font-mono text-accent-rlhf">{beta.toFixed(3)}</span>
              </div>
              <input
                type="range"
                min={0.05}
                max={1.0}
                step={0.005}
                value={beta}
                onChange={(e) => setBeta(parseFloat(e.target.value))}
                className="w-full accent-[#818cf8]"
              />
              <div className="flex justify-between text-xs text-text-secondary mt-0.5">
                <span>0.05</span><span>1.0</span>
              </div>
            </div>

            <button
              onClick={loadExample}
              className="mt-2 rounded px-3 py-1.5 text-xs font-medium bg-accent-rlhf text-white hover:opacity-90 transition-opacity"
            >
              Load Example
            </button>
          </div>

          {/* Right: Step-by-step computation */}
          <div className="flex-1 rounded-lg bg-background p-4 font-mono text-xs leading-relaxed overflow-auto">
            <div className="text-text-secondary">
              <span className="text-accent-rlhf font-semibold">Step 1: Log-ratios</span>{'\n'}
            </div>
            <div className="mt-1 ml-2 text-text-secondary">
              log(π_θ(y_w)/π_ref(y_w)) = log({piThetaWin.toFixed(3)}/{piRefWin.toFixed(3)}) ={' '}
              <span className={result.logRatioWin >= 0 ? 'text-green-400' : 'text-red-400'}>
                {fmt(result.logRatioWin)}
              </span>
            </div>
            <div className="ml-2 text-text-secondary">
              log(π_θ(y_l)/π_ref(y_l)) = log({piThetaLose.toFixed(3)}/{piRefLose.toFixed(3)}) ={' '}
              <span className={result.logRatioLose >= 0 ? 'text-green-400' : 'text-red-400'}>
                {fmt(result.logRatioLose)}
              </span>
            </div>

            <div className="mt-3 text-text-secondary">
              <span className="text-accent-rlhf font-semibold">Step 2: Difference (margin)</span>
            </div>
            <div className="ml-2 text-text-secondary">
              {fmt(result.logRatioWin)} - ({fmt(result.logRatioLose)}) ={' '}
              <span className="text-[#818cf8]">{result.difference.toFixed(4)}</span>
            </div>

            <div className="mt-3 text-text-secondary">
              <span className="text-accent-rlhf font-semibold">Step 3: Scale by β</span>
            </div>
            <div className="ml-2 text-text-secondary">
              {beta.toFixed(3)} × {result.difference.toFixed(4)} ={' '}
              <span className="text-[#818cf8]">{result.scaledDifference.toFixed(4)}</span>
            </div>

            <div className="mt-3 text-text-secondary">
              <span className="text-accent-rlhf font-semibold">Step 4: Sigmoid</span>
            </div>
            <div className="ml-2 text-text-secondary">
              σ({result.scaledDifference.toFixed(4)}) ={' '}
              <span className="text-[#818cf8]">{result.sigmoidValue.toFixed(4)}</span>
            </div>
            <div className="ml-2 text-text-secondary">
              (probability model prefers y_w)
            </div>

            <div className="mt-3 text-text-secondary">
              <span className="text-accent-rlhf font-semibold">Step 5: Loss</span>
            </div>
            <div className="ml-2">
              -log({result.sigmoidValue.toFixed(4)}) ={' '}
              <span className="text-yellow-400 font-semibold">{result.loss.toFixed(4)}</span>
            </div>

            <div className="mt-4 border-t border-white/10 pt-3 text-text-secondary">
              <span className="text-accent-rlhf font-semibold">Implicit rewards:</span>
            </div>
            <div className="ml-2 text-text-secondary">
              r̂(y_w) = {beta.toFixed(3)} × {result.logRatioWin.toFixed(4)} ={' '}
              <span className={result.implicitRewardWin >= 0 ? 'text-green-400' : 'text-red-400'}>
                {result.implicitRewardWin.toFixed(4)}
              </span>
            </div>
            <div className="ml-2 text-text-secondary">
              r̂(y_l) = {beta.toFixed(3)} × {result.logRatioLose.toFixed(4)} ={' '}
              <span className={result.implicitRewardLose >= 0 ? 'text-green-400' : 'text-red-400'}>
                {result.implicitRewardLose.toFixed(4)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Pipeline comparison */}
      <PipelineComparison />
    </div>
  );
}
