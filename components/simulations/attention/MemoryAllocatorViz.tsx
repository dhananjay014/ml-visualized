'use client';

import { useState } from 'react';
import { simulatePagedAttention } from '@/lib/algorithms/attention';

const SEQUENCES = [
  { id: 0, tokens: ['The', 'cat', 'sat', 'on'] },
  { id: 1, tokens: ['I', 'love', 'machine', 'learning', 'and', 'AI'] },
  { id: 2, tokens: ['Hello', 'world'] },
];

const BLOCK_SIZE = 4;
const TOTAL_COLS = 8;
const TOTAL_ROWS = 4;
const TOTAL_BLOCKS = TOTAL_COLS * TOTAL_ROWS; // 32

const SEQ_COLORS: Record<number, { bg: string; border: string; text: string; label: string }> = {
  0: { bg: 'rgba(59,130,246,0.35)', border: '#3b82f6', text: '#93c5fd', label: 'Seq A' },
  1: { bg: 'rgba(34,197,94,0.35)', border: '#22c55e', text: '#86efac', label: 'Seq B' },
  2: { bg: 'rgba(168,85,247,0.35)', border: '#a855f7', text: '#d8b4fe', label: 'Seq C' },
};

const WASTED_STYLE = { bg: 'rgba(30,41,59,0.5)', border: '#1e293b', text: '#475569' };
const FREE_STYLE = { bg: 'rgba(15,23,42,0.4)', border: '#0f172a', text: '#334155' };

const MAX_SEQ_LEN = Math.max(...SEQUENCES.map((s) => s.tokens.length)); // 6, pad to next block: 8
const TRADITIONAL_BLOCKS_PER_SEQ = Math.ceil(MAX_SEQ_LEN / BLOCK_SIZE); // 2 blocks each = 8 blocks
// Actually let's use 16 tokens max (4 blocks each) to show more waste as per the spec
const TRAD_MAX = 16; // 4 blocks each
const TRAD_BLOCKS_PER_SEQ = TRAD_MAX / BLOCK_SIZE; // 4 blocks

interface BlockInfo {
  blockIdx: number; // physical index 0..31
  seqId: number | null;
  isWasted: boolean;
  isFree: boolean;
  tokenLabel?: string;
}

function buildTraditional(): BlockInfo[] {
  // Seq A: blocks 0-3 (16 slots, 4 used)
  // Seq B: blocks 4-7 (16 slots, 6 used)
  // Seq C: blocks 8-11 (16 slots, 2 used)
  // Rest: free
  const result: BlockInfo[] = Array.from({ length: TOTAL_BLOCKS }, (_, i) => ({
    blockIdx: i,
    seqId: null,
    isWasted: false,
    isFree: true,
  }));

  SEQUENCES.forEach((seq, si) => {
    const startBlock = si * TRAD_BLOCKS_PER_SEQ;
    const usedBlocks = Math.ceil(seq.tokens.length / BLOCK_SIZE);
    for (let b = 0; b < TRAD_BLOCKS_PER_SEQ; b++) {
      const physIdx = startBlock + b;
      if (physIdx >= TOTAL_BLOCKS) break;
      const isUsed = b < usedBlocks;
      result[physIdx] = {
        blockIdx: physIdx,
        seqId: seq.id,
        isWasted: !isUsed,
        isFree: false,
        tokenLabel: isUsed ? `${SEQ_COLORS[seq.id].label} blk${b}` : 'wasted',
      };
    }
  });

  return result;
}

function buildPaged(): BlockInfo[] {
  // Paged: only allocate actual blocks needed
  // Seq A (4 tokens): 1 block
  // Seq B (6 tokens): 2 blocks
  // Seq C (2 tokens): 1 block
  // Total: 4 blocks used, rest free
  const result: BlockInfo[] = Array.from({ length: TOTAL_BLOCKS }, (_, i) => ({
    blockIdx: i,
    seqId: null,
    isWasted: false,
    isFree: true,
  }));

  const { blocks } = simulatePagedAttention(SEQUENCES, BLOCK_SIZE);

  blocks.forEach((block) => {
    if (block.id < TOTAL_BLOCKS) {
      result[block.id] = {
        blockIdx: block.id,
        seqId: block.sequenceId,
        isWasted: block.tokens.some((t) => t === null),
        isFree: false,
        tokenLabel: block.sequenceId !== null
          ? `${SEQ_COLORS[block.sequenceId].label} b${block.id}`
          : undefined,
      };
    }
  });

  return result;
}

// Traditional waste: 3 seqs * 16 slots = 48 slots, 4+6+2=12 used → 75% waste
const TRAD_TOTAL_SLOTS = SEQUENCES.length * TRAD_MAX; // 48
const TRAD_USED = SEQUENCES.reduce((s, seq) => s + seq.tokens.length, 0); // 12
const TRAD_WASTE_PCT = Math.round(((TRAD_TOTAL_SLOTS - TRAD_USED) / TRAD_TOTAL_SLOTS) * 100);

// Paged waste: 4 blocks * 4 slots = 16 slots, 12 used → 25% waste
const PAGED_TOTAL_SLOTS_VAL = 4 * BLOCK_SIZE; // 16 (4 blocks allocated)
const PAGED_WASTE_PCT = Math.round(((PAGED_TOTAL_SLOTS_VAL - TRAD_USED) / PAGED_TOTAL_SLOTS_VAL) * 100);

const CELL_PX = 52;
const GAP = 4;

export default function MemoryAllocatorViz() {
  const [mode, setMode] = useState<'traditional' | 'paged'>('traditional');

  const blocks = mode === 'traditional' ? buildTraditional() : buildPaged();

  function getStyle(block: BlockInfo) {
    if (block.isFree) return FREE_STYLE;
    if (block.isWasted) return WASTED_STYLE;
    if (block.seqId !== null) return SEQ_COLORS[block.seqId];
    return FREE_STYLE;
  }

  const tradWasteFill = Math.round((TRAD_WASTE_PCT / 100) * 16);
  const pagedWasteFill = Math.round((PAGED_WASTE_PCT / 100) * 16);

  return (
    <div className="rounded-2xl border border-white/10 bg-surface p-6 space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="text-sm font-semibold text-accent-attention">
          GPU Memory Block Allocator
        </div>
        <button
          onClick={() => setMode((m) => (m === 'traditional' ? 'paged' : 'traditional'))}
          className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${
            mode === 'paged'
              ? 'bg-accent-attention/20 text-accent-attention border-accent-attention/40'
              : 'bg-white/5 text-text-secondary border-white/10 hover:bg-white/10'
          }`}
        >
          {mode === 'traditional' ? 'Switch to PagedAttention →' : '← Switch to Traditional'}
        </button>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-3 text-xs">
        {SEQUENCES.map((seq) => (
          <div key={seq.id} className="flex items-center gap-1.5">
            <div
              className="w-3 h-3 rounded"
              style={{ background: SEQ_COLORS[seq.id].bg, border: `1px solid ${SEQ_COLORS[seq.id].border}` }}
            />
            <span style={{ color: SEQ_COLORS[seq.id].text }}>
              {SEQ_COLORS[seq.id].label} ({seq.tokens.length} tokens)
            </span>
          </div>
        ))}
        {mode === 'traditional' && (
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded" style={{ background: WASTED_STYLE.bg, border: `1px solid ${WASTED_STYLE.border}` }} />
            <span style={{ color: WASTED_STYLE.text }}>Wasted</span>
          </div>
        )}
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded" style={{ background: FREE_STYLE.bg, border: `1px solid ${FREE_STYLE.border}` }} />
          <span style={{ color: FREE_STYLE.text }}>Free</span>
        </div>
      </div>

      {/* Grid */}
      <div
        className="grid overflow-hidden"
        style={{
          gridTemplateColumns: `repeat(${TOTAL_COLS}, ${CELL_PX}px)`,
          gap: `${GAP}px`,
        }}
      >
        {blocks.map((block) => {
          const style = getStyle(block);
          return (
            <div
              key={block.blockIdx}
              className="rounded flex items-center justify-center text-xs font-mono transition-all duration-300"
              style={{
                width: CELL_PX,
                height: CELL_PX - 10,
                background: style.bg,
                border: `1px solid ${style.border}`,
                color: style.text,
                fontSize: 9,
              }}
              title={block.tokenLabel ?? 'free'}
            >
              {block.isFree
                ? ''
                : block.isWasted
                ? '░'
                : block.tokenLabel}
            </div>
          );
        })}
      </div>

      {/* Labels */}
      {mode === 'traditional' ? (
        <div className="space-y-1 text-xs font-mono text-text-secondary/70">
          <div style={{ color: SEQ_COLORS[0].text }}>Seq A: 4/16 tokens used (75% waste)</div>
          <div style={{ color: SEQ_COLORS[1].text }}>Seq B: 6/16 tokens used (62.5% waste)</div>
          <div style={{ color: SEQ_COLORS[2].text }}>Seq C: 2/16 tokens used (87.5% waste)</div>
        </div>
      ) : (
        <div className="text-xs font-mono text-text-secondary/70 space-y-1">
          <div style={{ color: SEQ_COLORS[0].text }}>Seq A: Block 0</div>
          <div style={{ color: SEQ_COLORS[1].text }}>Seq B: Blocks 1, 2</div>
          <div style={{ color: SEQ_COLORS[2].text }}>Seq C: Block 3</div>
          <div className="text-text-secondary/50">No contiguous reservation required.</div>
        </div>
      )}

      {/* Waste counter */}
      <div className="rounded-xl border border-white/10 bg-black/20 p-4 space-y-3">
        <div className="text-xs font-semibold text-text-secondary uppercase tracking-wide">
          Memory Waste
        </div>
        {/* Traditional */}
        <div className="space-y-1">
          <div className="flex justify-between text-xs">
            <span className="text-red-400">Traditional</span>
            <span className="text-red-300 font-mono font-bold">{TRAD_WASTE_PCT}% waste</span>
          </div>
          <div className="font-mono text-xs text-text-secondary/40 flex gap-0.5">
            {Array.from({ length: 16 }, (_, i) => (
              <span key={i} style={{ color: i < 16 - tradWasteFill ? '#3b82f6' : '#334155' }}>
                {i < 16 - tradWasteFill ? '█' : '░'}
              </span>
            ))}
          </div>
        </div>
        {/* Paged */}
        <div className="space-y-1">
          <div className="flex justify-between text-xs">
            <span className="text-green-400">PagedAttention</span>
            <span className="text-green-300 font-mono font-bold">~{PAGED_WASTE_PCT}% waste</span>
          </div>
          <div className="font-mono text-xs text-text-secondary/40 flex gap-0.5">
            {Array.from({ length: 16 }, (_, i) => (
              <span key={i} style={{ color: i < 16 - pagedWasteFill ? '#22c55e' : '#334155' }}>
                {i < 16 - pagedWasteFill ? '█' : '░'}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
