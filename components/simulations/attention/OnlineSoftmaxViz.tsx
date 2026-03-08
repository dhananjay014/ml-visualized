'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { onlineSoftmaxStep } from '@/lib/algorithms/attention';

const VALUES = [1, 4, 2, 5];
const BLOCK_SIZE = 2;

const { blocks, finalSoftmax } = onlineSoftmaxStep(VALUES, BLOCK_SIZE);

function formatNum(n: number, decimals = 4): string {
  if (!isFinite(n)) return '-∞';
  return n.toFixed(decimals);
}

export default function OnlineSoftmaxViz() {
  const [currentBlock, setCurrentBlock] = useState(-1);

  const block = currentBlock >= 0 && currentBlock < blocks.length ? blocks[currentBlock] : null;

  const maxBlocks = blocks.length; // 2

  function handlePrev() {
    setCurrentBlock((b) => Math.max(-1, b - 1));
  }

  function handleNext() {
    setCurrentBlock((b) => Math.min(maxBlocks, b + 1));
  }

  function handleReset() {
    setCurrentBlock(-1);
  }

  const showFinal = currentBlock >= maxBlocks;

  return (
    <div className="rounded-2xl border border-white/10 bg-surface p-6 space-y-6">
      <div className="text-sm font-semibold text-accent-attention">
        Online Softmax — Step Through
      </div>

      {/* Value cards */}
      <div className="space-y-2">
        <div className="text-xs text-text-secondary/70 font-mono">
          Input values: [1, 4, 2, 5]
        </div>
        <div className="flex gap-3">
          {VALUES.map((v, i) => {
            const blockIdx = Math.floor(i / BLOCK_SIZE);
            const isActive = currentBlock >= 0 && blockIdx === currentBlock;
            const isPast = currentBlock > blockIdx;
            return (
              <motion.div
                key={i}
                animate={{
                  scale: isActive ? 1.08 : 1,
                  borderColor: isActive
                    ? 'rgba(251,191,36,0.8)'
                    : isPast
                    ? 'rgba(34,211,238,0.4)'
                    : 'rgba(255,255,255,0.1)',
                  backgroundColor: isActive
                    ? 'rgba(251,191,36,0.15)'
                    : isPast
                    ? 'rgba(34,211,238,0.07)'
                    : 'rgba(0,0,0,0.2)',
                }}
                transition={{ duration: 0.3 }}
                className="flex flex-col items-center justify-center w-16 h-16 rounded-xl border font-mono text-lg font-bold text-white"
                style={{ borderWidth: 1.5 }}
              >
                <span
                  style={{
                    color: isActive ? '#fbbf24' : isPast ? '#22d3ee' : '#94a3b8',
                  }}
                >
                  {v}
                </span>
                <span className="text-xs font-normal text-text-secondary/40 mt-0.5">
                  x{i + 1}
                </span>
              </motion.div>
            );
          })}
        </div>
        {/* Block labels */}
        <div className="flex gap-3">
          {Array.from({ length: maxBlocks }, (_, bi) => (
            <div
              key={bi}
              className="text-xs text-text-secondary/50 font-mono"
              style={{ width: `${2 * 64 + 12}px` }}
            >
              Block {bi + 1}
            </div>
          ))}
        </div>
      </div>

      {/* Block detail */}
      <AnimatePresence mode="wait">
        {currentBlock === -1 && (
          <motion.div
            key="intro"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="rounded-xl border border-white/10 bg-black/20 p-4 text-sm text-text-secondary/70"
          >
            Press <span className="text-accent-attention font-semibold">Next</span> to begin
            processing blocks one at a time. Online softmax maintains a running maximum (m) and
            sum (l) so the full sequence is never materialized.
          </motion.div>
        )}

        {block && !showFinal && (
          <motion.div
            key={`block-${currentBlock}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 space-y-3"
          >
            <div className="font-semibold text-amber-400 text-sm">
              Block {currentBlock + 1}: values [{block.values.join(', ')}]
            </div>
            <div className="font-mono text-xs space-y-1.5">
              <div className="flex gap-8">
                <div className="space-y-1">
                  <div className="text-text-secondary/50">m_before</div>
                  <motion.div
                    key={`m-before-${currentBlock}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-white"
                  >
                    {formatNum(block.mBefore, 4)}
                  </motion.div>
                </div>
                <div className="text-text-secondary/30 self-end mb-0.5">→</div>
                <div className="space-y-1">
                  <div className="text-amber-400/70">m_after</div>
                  <motion.div
                    key={`m-after-${currentBlock}`}
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="text-amber-300 font-bold"
                  >
                    {formatNum(block.mAfter, 4)}
                  </motion.div>
                </div>
              </div>
              <div className="flex gap-8">
                <div className="space-y-1">
                  <div className="text-text-secondary/50">l_before</div>
                  <motion.div
                    key={`l-before-${currentBlock}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-white"
                  >
                    {formatNum(block.lBefore, 4)}
                  </motion.div>
                </div>
                <div className="text-text-secondary/30 self-end mb-0.5">→</div>
                <div className="space-y-1">
                  <div className="text-amber-400/70">l_after</div>
                  <motion.div
                    key={`l-after-${currentBlock}`}
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="text-amber-300 font-bold"
                  >
                    {formatNum(block.lAfter, 4)}
                  </motion.div>
                </div>
              </div>
              {/* Rescale note for block 2+ */}
              {currentBlock > 0 && (
                <div className="text-text-secondary/60 text-xs border-t border-white/10 pt-2">
                  rescale: old sum × exp(m_prev − m_new) = {formatNum(block.lBefore, 4)} ×{' '}
                  {Math.exp(blocks[currentBlock - 1].mAfter - block.mAfter).toFixed(3)} ={' '}
                  {(block.lBefore * Math.exp(blocks[currentBlock - 1].mAfter - block.mAfter)).toFixed(4)}
                </div>
              )}
            </div>
          </motion.div>
        )}

        {showFinal && (
          <motion.div
            key="final"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="rounded-xl border border-green-500/30 bg-green-500/5 p-4 space-y-4"
          >
            <div className="font-semibold text-green-400 text-sm">
              Final Softmax Probabilities
            </div>
            <div className="space-y-2">
              {finalSoftmax.map((p, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className="font-mono text-xs text-text-secondary/60 w-5">x{i + 1}</span>
                  <div className="flex-1 h-5 bg-black/30 rounded overflow-hidden">
                    <motion.div
                      className="h-full bg-green-500/60 rounded"
                      initial={{ width: 0 }}
                      animate={{ width: `${p * 100}%` }}
                      transition={{ delay: i * 0.1, type: 'spring', stiffness: 120, damping: 18 }}
                    />
                  </div>
                  <span className="font-mono text-xs text-green-300 w-16 text-right">
                    {p.toFixed(4)}
                  </span>
                </div>
              ))}
            </div>
            <div className="text-xs text-green-400/70 border-t border-white/10 pt-2">
              Standard softmax gives identical result ✓
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Controls */}
      <div className="flex gap-3 items-center border-t border-white/10 pt-4">
        <button
          onClick={handlePrev}
          disabled={currentBlock === -1}
          className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-text-secondary text-sm hover:bg-white/10 transition-colors disabled:opacity-30"
        >
          ← Prev
        </button>
        <button
          onClick={handleNext}
          disabled={showFinal}
          className="px-4 py-2 rounded-lg bg-amber-500/20 border border-amber-500/40 text-amber-300 text-sm font-medium hover:bg-amber-500/30 transition-colors disabled:opacity-30"
        >
          Next →
        </button>
        <button
          onClick={handleReset}
          className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-text-secondary text-sm hover:bg-white/10 transition-colors"
        >
          Reset
        </button>
        <span className="text-xs text-text-secondary/50">
          {currentBlock === -1
            ? 'Before start'
            : showFinal
            ? 'Complete'
            : `Block ${currentBlock + 1} / ${maxBlocks}`}
        </span>
      </div>
    </div>
  );
}
