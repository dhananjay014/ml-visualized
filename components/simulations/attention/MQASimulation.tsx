'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { computeKVCacheSize } from '@/lib/algorithms/attention';

const NUM_HEADS = 8;

function getConfigLabel(groups: number): string {
  if (groups === 1) return 'MQA';
  if (groups === NUM_HEADS) return 'MHA';
  return 'GQA';
}

// ── Panel 1: Architecture Comparison ─────────────────────────────────────────

function ArchitecturePanel() {
  const [groups, setGroups] = useState(1);

  const label = getConfigLabel(groups);
  const kvCount = groups;
  const queriesPerKV = Math.ceil(NUM_HEADS / kvCount);

  // Layout constants
  const Q_BOX_W = 44;
  const Q_BOX_H = 32;
  const Q_GAP = 8;
  const KV_BOX_W = groups === 1 ? 120 : groups <= 2 ? 80 : 44;
  const KV_BOX_H = 32;
  const ROW_GAP = 80;
  const SVG_W = NUM_HEADS * (Q_BOX_W + Q_GAP) - Q_GAP + 40;
  const SVG_H = Q_BOX_H + ROW_GAP + KV_BOX_H + 24;

  // Q positions
  const qPositions = Array.from({ length: NUM_HEADS }, (_, i) => ({
    x: 20 + i * (Q_BOX_W + Q_GAP),
    y: 8,
    cx: 20 + i * (Q_BOX_W + Q_GAP) + Q_BOX_W / 2,
    cy: 8 + Q_BOX_H,
  }));

  // KV positions
  const kvTotalWidth = kvCount * KV_BOX_W + (kvCount - 1) * 12;
  const kvStartX = (SVG_W - kvTotalWidth) / 2;
  const kvPositions = Array.from({ length: kvCount }, (_, i) => ({
    x: kvStartX + i * (KV_BOX_W + 12),
    y: 8 + Q_BOX_H + ROW_GAP - KV_BOX_H,
    cx: kvStartX + i * (KV_BOX_W + 12) + KV_BOX_W / 2,
    cy: 8 + Q_BOX_H + ROW_GAP - KV_BOX_H,
  }));

  return (
    <div className="rounded-xl border border-white/10 bg-surface p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div className="text-sm font-semibold text-text-primary">Architecture Comparison</div>
        <div
          className={`px-3 py-1 rounded-full text-xs font-bold border ${
            label === 'MQA'
              ? 'bg-yellow-500/20 text-yellow-300 border-yellow-500/40'
              : label === 'MHA'
              ? 'bg-accent-attention/20 text-accent-attention border-accent-attention/40'
              : 'bg-purple-500/20 text-purple-300 border-purple-500/40'
          }`}
        >
          {label}
        </div>
      </div>

      <svg width={SVG_W} height={SVG_H} className="overflow-visible w-full" viewBox={`0 0 ${SVG_W} ${SVG_H}`}>
        {/* Connection lines */}
        {qPositions.map((q, qi) => {
          const kvIdx = Math.floor(qi / queriesPerKV);
          const kv = kvPositions[Math.min(kvIdx, kvPositions.length - 1)];
          const isShared = groups < NUM_HEADS;
          return (
            <line
              key={`conn-${qi}`}
              x1={q.cx}
              y1={q.cy}
              x2={kv.cx}
              y2={kv.cy}
              stroke={isShared ? '#eab308' : '#22d3ee'}
              strokeWidth={1.5}
              strokeOpacity={0.6}
              strokeDasharray={isShared && groups === 1 ? '4,3' : 'none'}
            />
          );
        })}

        {/* Q head boxes */}
        {qPositions.map((q, qi) => (
          <g key={`q-${qi}`}>
            <rect
              x={q.x}
              y={q.y}
              width={Q_BOX_W}
              height={Q_BOX_H}
              rx={4}
              fill="rgba(34,211,238,0.15)"
              stroke="#22d3ee"
              strokeWidth={1}
            />
            <text
              x={q.cx}
              y={q.y + Q_BOX_H / 2}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize="10"
              fontFamily="JetBrains Mono, monospace"
              fill="#22d3ee"
              fontWeight="600"
            >
              Q{qi + 1}
            </text>
          </g>
        ))}

        {/* KV head boxes */}
        {kvPositions.map((kv, ki) => {
          const isShared = groups === 1;
          return (
            <g key={`kv-${ki}`}>
              <rect
                x={kv.x}
                y={kv.y}
                width={KV_BOX_W}
                height={KV_BOX_H}
                rx={4}
                fill={isShared ? 'rgba(234,179,8,0.15)' : 'rgba(168,85,247,0.15)'}
                stroke={isShared ? '#eab308' : '#a855f7'}
                strokeWidth={1}
              />
              <text
                x={kv.cx}
                y={kv.y + KV_BOX_H / 2}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize="10"
                fontFamily="JetBrains Mono, monospace"
                fill={isShared ? '#eab308' : '#a855f7'}
                fontWeight="600"
              >
                {groups === 1 ? 'K/V (shared)' : `K/V ${ki + 1}`}
              </text>
            </g>
          );
        })}

        {/* Labels */}
        <text x={20} y={SVG_H - 4} fontSize="9" fill="#64748b" fontFamily="JetBrains Mono, monospace">
          Query heads (h=8)
        </text>
        <text x={SVG_W - 4} y={SVG_H - 4} fontSize="9" fill="#64748b" textAnchor="end" fontFamily="JetBrains Mono, monospace">
          KV heads ({kvCount})
        </text>
      </svg>

      {/* Slider */}
      <div className="space-y-2">
        <div className="flex justify-between text-xs text-text-secondary">
          <span>KV Heads: {groups}</span>
          <span className="text-text-secondary/60">
            {groups === 1 ? '8× memory savings' : groups === NUM_HEADS ? 'No sharing' : `${NUM_HEADS / groups}× savings`}
          </span>
        </div>
        <input
          type="range"
          min={1}
          max={NUM_HEADS}
          value={groups}
          onChange={(e) => setGroups(Number(e.target.value))}
          className="w-full accent-cyan-400"
        />
        <div className="flex justify-between text-xs text-text-secondary/50">
          <span>MQA (1)</span>
          <span>GQA (2–7)</span>
          <span>MHA (8)</span>
        </div>
      </div>
    </div>
  );
}

// ── Panel 2: KV Cache Memory Calculator ──────────────────────────────────────

function MemoryCalculator() {
  const [numHeads, setNumHeads] = useState(64);
  const [dHead, setDHead] = useState(128);
  const [seqLen, setSeqLen] = useState(4096);
  const [numLayers, setNumLayers] = useState(80);

  const result = computeKVCacheSize(numHeads, dHead, seqLen, numLayers);
  const maxBytes = result.mhaBytes;

  // Log scale for bar widths
  const logScale = (bytes: number) => {
    if (bytes <= 0 || maxBytes <= 0) return 0;
    return Math.log(bytes + 1) / Math.log(maxBytes + 1);
  };

  const gqaHeads = Math.max(1, Math.floor(numHeads / 8));

  const bars = [
    { label: 'Multi-Head (MHA)', value: result.mhaBytes, formatted: result.mhaLabel, color: '#22d3ee', scale: logScale(result.mhaBytes) },
    { label: `Grouped (GQA, ${gqaHeads} groups)`, value: result.gqaBytes, formatted: result.gqaLabel, color: '#a855f7', scale: logScale(result.gqaBytes) },
    { label: 'Multi-Query (MQA)', value: result.mqaBytes, formatted: result.mqaLabel, color: '#eab308', scale: logScale(result.mqaBytes) },
  ];

  function applyPreset(preset: 'llama70b' | 'mistral7b') {
    if (preset === 'llama70b') {
      setNumHeads(64); setDHead(128); setSeqLen(4096); setNumLayers(80);
    } else {
      setNumHeads(32); setDHead(128); setSeqLen(4096); setNumLayers(32);
    }
  }

  return (
    <div className="rounded-xl border border-white/10 bg-surface p-5 space-y-5">
      <div className="text-sm font-semibold text-text-primary">KV Cache Memory Calculator</div>

      {/* Presets */}
      <div className="flex gap-2 flex-wrap">
        <button
          onClick={() => applyPreset('llama70b')}
          className="px-3 py-1.5 rounded-lg text-xs font-medium bg-accent-attention/10 text-accent-attention border border-accent-attention/30 hover:bg-accent-attention/20 transition-colors"
        >
          LLaMA 2 70B
        </button>
        <button
          onClick={() => applyPreset('mistral7b')}
          className="px-3 py-1.5 rounded-lg text-xs font-medium bg-white/5 text-text-secondary border border-white/10 hover:bg-white/10 transition-colors"
        >
          Mistral 7B
        </button>
      </div>

      {/* Sliders */}
      <div className="space-y-3">
        {[
          { label: 'Q Heads (h)', value: numHeads, min: 8, max: 128, step: 8, set: setNumHeads },
          { label: 'd_head', value: dHead, min: 32, max: 256, step: 32, set: setDHead },
          { label: 'Seq Length', value: seqLen, min: 512, max: 32768, step: 512, set: setSeqLen },
          { label: 'Layers (L)', value: numLayers, min: 8, max: 128, step: 4, set: setNumLayers },
        ].map(({ label, value, min, max, step, set }) => (
          <div key={label} className="flex items-center gap-3">
            <span className="text-xs text-text-secondary w-28 shrink-0">
              {label}: <span className="text-accent-attention font-semibold">{value}</span>
            </span>
            <input
              type="range"
              min={min}
              max={max}
              step={step}
              value={value}
              onChange={(e) => set(Number(e.target.value))}
              className="flex-1 accent-cyan-400"
            />
          </div>
        ))}
      </div>

      {/* Bar chart */}
      <div className="space-y-3">
        <div className="text-xs text-text-secondary/60 font-semibold uppercase tracking-wide">
          KV Cache Size (log scale)
        </div>
        {bars.map((bar) => (
          <div key={bar.label} className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-text-secondary">{bar.label}</span>
              <span className="font-mono font-semibold" style={{ color: bar.color }}>
                {bar.formatted}
              </span>
            </div>
            <div className="h-6 bg-black/30 rounded overflow-hidden">
              <motion.div
                className="h-full rounded"
                style={{ backgroundColor: bar.color, opacity: 0.7 }}
                animate={{ width: `${bar.scale * 100}%` }}
                transition={{ type: 'spring', stiffness: 120, damping: 20 }}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="text-xs text-text-secondary/50 border-t border-white/10 pt-3">
        Formula: 2 &times; seqLen &times; d_head &times; kvHeads &times; layers &times; 2 bytes (FP16)
      </div>
    </div>
  );
}

// ── Main Export ───────────────────────────────────────────────────────────────

export default function MQASimulation() {
  return (
    <div className="space-y-6">
      <ArchitecturePanel />
      <MemoryCalculator />
    </div>
  );
}
