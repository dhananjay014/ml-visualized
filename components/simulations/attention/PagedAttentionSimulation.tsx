'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import MemoryAllocatorViz from './MemoryAllocatorViz';

const TABS = ['Memory Allocator', 'Beam Search Sharing', 'Impact'] as const;
type Tab = (typeof TABS)[number];

// ── Beam Search Sharing Panel ─────────────────────────────────────────────────

const BEAMS = [
  { id: 0, label: 'Beam 1', diverge: 'machines', color: '#3b82f6', darkColor: 'rgba(59,130,246,0.2)' },
  { id: 1, label: 'Beam 2', diverge: 'learning', color: '#22c55e', darkColor: 'rgba(34,197,94,0.2)' },
  { id: 2, label: 'Beam 3', diverge: 'systems', color: '#a855f7', darkColor: 'rgba(168,85,247,0.2)' },
];

function BeamSearchPanel() {
  const [writtenBeam, setWrittenBeam] = useState<number | null>(null);
  const [refCount, setRefCount] = useState(3);

  function handleBeamWrite(beamId: number) {
    if (writtenBeam !== null) return;
    setWrittenBeam(beamId);
    setRefCount(2);
  }

  function handleReset() {
    setWrittenBeam(null);
    setRefCount(3);
  }

  return (
    <div className="rounded-2xl border border-white/10 bg-surface p-6 space-y-6">
      <div className="text-sm font-semibold text-accent-attention">
        Beam Search Memory Sharing
      </div>

      <div className="text-xs text-text-secondary/70">
        The shared prompt prefix occupies one physical block. All beams point to it via their page
        tables. Click a beam to simulate a write — copy-on-write creates a new private block.
      </div>

      {/* Diagram */}
      <div className="flex flex-col items-center gap-4">
        {/* Shared block */}
        <div className="relative">
          <div className="rounded-xl border-2 border-accent-attention/60 bg-accent-attention/10 px-8 py-4 text-center min-w-[200px]">
            <div className="text-xs text-text-secondary/60 font-mono mb-1">Physical Block 0</div>
            <div className="text-sm font-semibold text-white font-mono">&ldquo;Tell me about&rdquo;</div>
            <div className="mt-2 text-xs font-mono">
              <span className="text-accent-attention">ref_count: </span>
              <AnimatePresence mode="wait">
                <motion.span
                  key={refCount}
                  initial={{ scale: 1.5, color: '#fbbf24' }}
                  animate={{ scale: 1, color: '#22d3ee' }}
                  className="text-accent-attention font-bold"
                >
                  {refCount}
                </motion.span>
              </AnimatePresence>
            </div>
          </div>

          {/* Memory savings */}
          <div className="absolute -right-32 top-1/2 -translate-y-1/2 text-xs text-text-secondary/60 text-center">
            <div className="font-mono text-green-400 font-semibold">
              {writtenBeam === null ? '1 block' : '2 blocks'}
            </div>
            <div>instead of 3</div>
            <div className="text-green-400/70 mt-0.5">
              {writtenBeam === null ? '67%' : '33%'} savings
            </div>
          </div>
        </div>

        {/* Arrows */}
        <svg width={320} height={40} viewBox="0 0 320 40" className="overflow-visible">
          {BEAMS.map((beam, i) => {
            const x = 40 + i * 120;
            return (
              <g key={beam.id}>
                <line
                  x1={160}
                  y1={0}
                  x2={x}
                  y2={40}
                  stroke={beam.color}
                  strokeWidth={1.5}
                  strokeOpacity={0.6}
                  strokeDasharray={writtenBeam === beam.id ? '4,3' : 'none'}
                />
              </g>
            );
          })}
        </svg>

        {/* Beam blocks */}
        <div className="flex gap-4">
          {BEAMS.map((beam) => {
            const isWritten = writtenBeam === beam.id;
            return (
              <div key={beam.id} className="flex flex-col items-center gap-2">
                <motion.button
                  onClick={() => handleBeamWrite(beam.id)}
                  disabled={writtenBeam !== null}
                  whileHover={writtenBeam === null ? { scale: 1.04 } : {}}
                  whileTap={writtenBeam === null ? { scale: 0.97 } : {}}
                  className="rounded-xl px-4 py-3 text-center min-w-[90px] transition-all cursor-pointer disabled:cursor-default"
                  style={{
                    background: isWritten ? beam.darkColor : 'rgba(255,255,255,0.03)',
                    border: `1.5px solid ${isWritten ? beam.color : 'rgba(255,255,255,0.1)'}`,
                  }}
                >
                  <div className="text-xs text-text-secondary/50 font-mono mb-1">
                    {beam.label}
                  </div>
                  <div
                    className="text-sm font-mono font-semibold"
                    style={{ color: isWritten ? beam.color : '#64748b' }}
                  >
                    {isWritten ? beam.diverge : '(shared)'}
                  </div>
                  {isWritten && (
                    <motion.div
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-xs mt-1 font-mono"
                      style={{ color: beam.color }}
                    >
                      CoW copy
                    </motion.div>
                  )}
                </motion.button>
                {writtenBeam === null && (
                  <div
                    className="text-xs text-text-secondary/40 font-mono cursor-pointer hover:text-text-secondary/70 transition-colors"
                    onClick={() => handleBeamWrite(beam.id)}
                  >
                    click to write
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Info box */}
      <div className="rounded-xl border border-white/10 bg-black/20 p-4 space-y-1 text-xs font-mono text-text-secondary/70">
        <div>
          <span className="text-accent-attention">Shared prefix:</span> 1 block instead of 3 (67%
          savings)
        </div>
        <div className="text-text-secondary/50">
          Copy-on-write: private block created only when a beam diverges
        </div>
      </div>

      <button
        onClick={handleReset}
        className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-text-secondary text-sm hover:bg-white/10 transition-colors"
      >
        Reset
      </button>
    </div>
  );
}

// ── Impact Panel ──────────────────────────────────────────────────────────────

function ImpactPanel() {
  const stats = [
    {
      label: 'KV Cache Waste (traditional)',
      value: '60–80%',
      color: '#f87171',
    },
    {
      label: 'KV Cache Waste (PagedAttention)',
      value: '<4%',
      color: '#4ade80',
    },
    {
      label: 'Throughput improvement',
      value: '2–4×',
      color: '#22d3ee',
    },
  ];

  const users = ['vLLM', 'TensorRT-LLM', 'SGLang', 'TGI (Text Generation Inference)'];

  return (
    <div className="rounded-2xl border border-white/10 bg-surface p-6 space-y-6">
      <div className="text-sm font-semibold text-accent-attention">Impact & Adoption</div>

      <div className="grid gap-3">
        {stats.map((s) => (
          <div
            key={s.label}
            className="rounded-xl border border-white/10 bg-black/20 p-4 flex items-center justify-between"
          >
            <span className="text-sm text-text-secondary">{s.label}</span>
            <span
              className="font-mono font-bold text-xl"
              style={{ color: s.color }}
            >
              {s.value}
            </span>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-accent-attention/20 bg-accent-attention/5 p-4 space-y-2">
        <div className="text-xs font-semibold text-accent-attention uppercase tracking-wide">
          Used by
        </div>
        <div className="flex flex-wrap gap-2">
          {users.map((u) => (
            <span
              key={u}
              className="px-3 py-1 rounded-full text-xs font-medium bg-white/5 border border-white/10 text-text-secondary"
            >
              {u}
            </span>
          ))}
        </div>
      </div>

      <div className="text-xs text-text-secondary/60 border-t border-white/10 pt-3 space-y-1">
        <div>
          PagedAttention was introduced in the vLLM paper (Kwon et al., 2023). The key insight:
          apply OS-style virtual memory paging to the KV cache.
        </div>
        <div className="text-text-secondary/40">
          With &lt;4% waste (only the last partial block per sequence), dramatically more requests
          can be batched simultaneously, improving throughput without changing model weights.
        </div>
      </div>
    </div>
  );
}

// ── Main Export ───────────────────────────────────────────────────────────────

export default function PagedAttentionSimulation() {
  const [activeTab, setActiveTab] = useState<Tab>('Memory Allocator');

  return (
    <div className="space-y-4">
      {/* Tabs */}
      <div className="flex gap-1 border-b border-white/10">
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
        {activeTab === 'Memory Allocator' && <MemoryAllocatorViz />}
        {activeTab === 'Beam Search Sharing' && <BeamSearchPanel />}
        {activeTab === 'Impact' && <ImpactPanel />}
      </div>
    </div>
  );
}
