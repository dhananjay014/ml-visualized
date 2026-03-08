'use client';

import { motion } from 'framer-motion';
import { Transition } from '@/lib/algorithms/dqn';

interface ReplayBufferVizProps {
  buffer: Transition[];
  capacity: number;
  lastSampledIndices: number[];
}

export default function ReplayBufferViz({
  buffer,
  capacity,
  lastSampledIndices,
}: ReplayBufferVizProps) {
  const sampledSet = new Set(lastSampledIndices);

  return (
    <div className="rounded-xl border border-white/10 bg-black/20 p-4">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wide text-text-secondary">
          Replay Buffer
        </span>
        <span className="font-mono text-xs text-text-secondary">
          {buffer.length}/{capacity}
        </span>
      </div>

      <div className="flex flex-wrap gap-1">
        {Array.from({ length: capacity }).map((_, idx) => {
          const transition = buffer[idx];
          const isSampled = sampledSet.has(idx);

          if (!transition) {
            // Empty slot
            return (
              <div
                key={idx}
                className="h-6 w-6 rounded-sm border border-white/20 bg-transparent"
              />
            );
          }

          // Color by action: 0=Left=blue, 1=Right=green
          const bgColor = transition.action === 0
            ? 'bg-blue-500/70'
            : 'bg-green-500/70';

          if (isSampled) {
            return (
              <motion.div
                key={idx}
                className={`h-6 w-6 rounded-sm ${bgColor} border-2`}
                animate={{
                  borderColor: ['#facc15', '#ffffff', '#facc15'],
                  boxShadow: [
                    '0 0 4px #facc15',
                    '0 0 8px #facc15',
                    '0 0 4px #facc15',
                  ],
                }}
                transition={{
                  duration: 1,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              />
            );
          }

          return (
            <div
              key={idx}
              className={`h-6 w-6 rounded-sm ${bgColor} border border-white/10`}
              title={`s=${transition.state.map(v => v.toFixed(1)).join(',')} a=${transition.action === 0 ? 'L' : 'R'} r=${transition.reward}`}
            />
          );
        })}
      </div>

      <div className="mt-3 flex gap-4 text-xs text-text-secondary">
        <div className="flex items-center gap-1.5">
          <span className="inline-block h-3 w-3 rounded-sm bg-blue-500/70" />
          Left
        </div>
        <div className="flex items-center gap-1.5">
          <span className="inline-block h-3 w-3 rounded-sm bg-green-500/70" />
          Right
        </div>
        {lastSampledIndices.length > 0 && (
          <div className="flex items-center gap-1.5">
            <span className="inline-block h-3 w-3 rounded-sm border-2 border-yellow-400 bg-blue-500/70" />
            Sampled
          </div>
        )}
      </div>
    </div>
  );
}
