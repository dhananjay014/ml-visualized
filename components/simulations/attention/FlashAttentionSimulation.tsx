'use client';

import { useState } from 'react';
import TilingAnimation from './TilingAnimation';
import OnlineSoftmaxViz from './OnlineSoftmaxViz';

const TABS = ['Tiling Animation', 'Online Softmax', 'Memory Comparison'] as const;
type Tab = (typeof TABS)[number];

// Sequence lengths for comparison
const SEQ_LENGTHS = [512, 1024, 2048, 4096];

function MemoryComparisonPanel() {
  // Standard: n² * 2 bytes (FP16) per head per layer
  // Flash: n * 2 bytes (just O, l, m ~ 3n but we show O(n))
  function standardMB(n: number) {
    return (n * n * 2) / 1e6;
  }
  function flashMB(n: number) {
    return (n * 2 * 3) / 1e6; // O, l, m vectors
  }

  const maxStandard = standardMB(4096);

  // Log scale for bar width
  function logBar(val: number, max: number): number {
    if (val <= 0 || max <= 0) return 0;
    return Math.log(val + 1) / Math.log(max + 1);
  }

  return (
    <div className="space-y-6">
      {/* Comparison boxes */}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="rounded-xl border border-red-500/30 bg-red-500/5 p-5 space-y-3">
          <div className="font-semibold text-red-400 text-sm">Standard Attention</div>
          <div className="font-mono text-xs text-text-secondary/70 border border-white/10 rounded p-3 space-y-1">
            <div className="text-white">Full attention matrix: n×n in HBM</div>
            <div className="text-red-300 font-semibold">O(n²) memory</div>
            <div className="text-text-secondary/50 mt-1">
              n=4096: 32 MB per head per layer
            </div>
          </div>
          <div className="text-xs text-text-secondary/50">
            Must read/write n×n matrix repeatedly — bandwidth bottleneck.
          </div>
        </div>

        <div className="rounded-xl border border-green-500/30 bg-green-500/5 p-5 space-y-3">
          <div className="font-semibold text-green-400 text-sm">Flash Attention</div>
          <div className="font-mono text-xs text-text-secondary/70 border border-white/10 rounded p-3 space-y-1">
            <div className="text-white">Only O, l, m vectors in HBM</div>
            <div className="text-green-300 font-semibold">O(n) memory</div>
            <div className="text-text-secondary/50 mt-1">
              n=4096: ~24 KB per head per layer
            </div>
          </div>
          <div className="text-xs text-text-secondary/50">
            Tiles stay in fast SRAM — no large HBM round-trips.
          </div>
        </div>
      </div>

      {/* Bar chart */}
      <div className="rounded-xl border border-white/10 bg-surface p-5 space-y-4">
        <div className="text-xs font-semibold text-text-secondary uppercase tracking-wide">
          Memory at Different Sequence Lengths (log scale)
        </div>
        <div className="space-y-4">
          {SEQ_LENGTHS.map((n) => {
            const stdMB = standardMB(n);
            const faMB = flashMB(n);
            return (
              <div key={n} className="space-y-1.5">
                <div className="text-xs text-text-secondary/70 font-mono">n = {n}</div>
                {/* Standard */}
                <div className="flex items-center gap-2">
                  <span className="text-xs text-red-400/70 w-14 shrink-0">Standard</span>
                  <div className="flex-1 h-5 bg-black/30 rounded overflow-hidden">
                    <div
                      className="h-full bg-red-500/60 rounded"
                      style={{ width: `${logBar(stdMB, maxStandard) * 100}%` }}
                    />
                  </div>
                  <span className="text-xs font-mono text-red-300 w-20 text-right">
                    {stdMB >= 1 ? `${stdMB.toFixed(1)} MB` : `${(stdMB * 1000).toFixed(1)} KB`}
                  </span>
                </div>
                {/* Flash */}
                <div className="flex items-center gap-2">
                  <span className="text-xs text-green-400/70 w-14 shrink-0">Flash</span>
                  <div className="flex-1 h-5 bg-black/30 rounded overflow-hidden">
                    <div
                      className="h-full bg-green-500/60 rounded"
                      style={{ width: `${logBar(faMB, maxStandard) * 100}%` }}
                    />
                  </div>
                  <span className="text-xs font-mono text-green-300 w-20 text-right">
                    {faMB >= 1 ? `${faMB.toFixed(2)} MB` : `${(faMB * 1000).toFixed(1)} KB`}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
        <div className="text-xs text-text-secondary/40 border-t border-white/10 pt-3">
          Standard grows as n² (red explodes). Flash grows as n (green stays tiny).
        </div>
      </div>
    </div>
  );
}

export default function FlashAttentionSimulation() {
  const [activeTab, setActiveTab] = useState<Tab>('Tiling Animation');

  return (
    <div className="space-y-4">
      {/* Tabs */}
      <div className="flex gap-1 border-b border-white/10 pb-0">
        {TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-t-lg text-sm font-medium transition-colors ${
              activeTab === tab
                ? 'bg-accent-attention/15 text-accent-attention border-b-2 border-accent-attention'
                : 'text-text-secondary hover:text-text-primary hover:bg-white/5'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div>
        {activeTab === 'Tiling Animation' && <TilingAnimation />}
        {activeTab === 'Online Softmax' && <OnlineSoftmaxViz />}
        {activeTab === 'Memory Comparison' && <MemoryComparisonPanel />}
      </div>
    </div>
  );
}
