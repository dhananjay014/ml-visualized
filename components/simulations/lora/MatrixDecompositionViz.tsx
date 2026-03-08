'use client';

import { LoRAState } from '@/lib/algorithms/lora';
import { getParameterCount } from '@/lib/algorithms/lora';

interface MatrixDecompositionVizProps {
  loraState: LoRAState;
  showDeltaW: boolean;
}

function MatrixCell({ value, maxVal, colorClass }: { value: number; maxVal: number; colorClass: string }) {
  const intensity = maxVal > 0 ? 0.3 + 0.7 * (Math.abs(value) / maxVal) : 0.3;
  return (
    <div
      className={`flex items-center justify-center border border-white/10 ${colorClass}`}
      style={{
        width: 36,
        height: 36,
        opacity: intensity,
        fontSize: 9,
        fontFamily: 'var(--font-mono)',
        lineHeight: 1,
      }}
    >
      {value.toFixed(2)}
    </div>
  );
}

function MatrixDisplay({
  label,
  matrix,
  bgClass,
  borderClass,
  labelColor,
}: {
  label: string;
  matrix: number[][];
  bgClass: string;
  borderClass: string;
  labelColor: string;
}) {
  const allVals = matrix.flat().map(Math.abs);
  const maxVal = Math.max(...allVals, 0.001);

  return (
    <div className="flex flex-col items-center gap-2">
      <span className={`text-xs font-semibold font-mono ${labelColor}`}>{label}</span>
      <div className={`border-2 ${borderClass} rounded p-1`}>
        <div className="flex flex-col gap-0.5">
          {matrix.map((row, ri) => (
            <div key={ri} className="flex gap-0.5">
              {row.map((val, ci) => (
                <MatrixCell key={ci} value={val} maxVal={maxVal} colorClass={bgClass} />
              ))}
            </div>
          ))}
        </div>
      </div>
      <span className="text-xs text-text-secondary">
        {matrix.length}×{matrix[0]?.length ?? 0}
      </span>
    </div>
  );
}

export default function MatrixDecompositionViz({ loraState, showDeltaW }: MatrixDecompositionVizProps) {
  const { w0, a, b, rank, alpha } = loraState;
  const d = w0.length;
  const k = w0[0]?.length ?? 8;

  const { full, lora } = getParameterCount(d, k, rank);
  const reduction = (full / lora).toFixed(1);
  const loraPercent = Math.round((lora / full) * 100);

  // Compute ΔW = B·A if needed
  const deltaW: number[][] = [];
  if (showDeltaW) {
    for (let i = 0; i < b.length; i++) {
      const row: number[] = [];
      for (let j = 0; j < a[0].length; j++) {
        let sum = 0;
        for (let r = 0; r < rank; r++) {
          sum += b[i][r] * a[r][j];
        }
        row.push(sum);
      }
      deltaW.push(row);
    }
  }

  const scale = alpha / rank;
  // GPT-scale stats
  const gptFull = 4096 * 4096;
  const gptLora = (4096 + 4096) * 8;
  const gptReduction = Math.round(gptFull / gptLora);

  return (
    <div className="space-y-6">
      {/* Matrices */}
      <div className="flex flex-wrap items-start justify-center gap-6">
        <MatrixDisplay
          label="W₀ (FROZEN)"
          matrix={w0}
          bgClass="bg-blue-900 text-blue-200"
          borderClass="border-blue-500"
          labelColor="text-blue-400"
        />

        <div className="flex flex-col items-center justify-center self-center">
          <span className="text-text-secondary text-lg font-bold">+</span>
          <span className="text-text-secondary/50 text-xs mt-1">α/r={scale.toFixed(1)}×</span>
        </div>

        <MatrixDisplay
          label="B (TRAINABLE)"
          matrix={b}
          bgClass="bg-green-900 text-green-200"
          borderClass="border-green-500"
          labelColor="text-green-400"
        />

        <div className="flex flex-col items-center justify-center self-center">
          <span className="text-text-secondary text-lg font-bold">·</span>
        </div>

        <MatrixDisplay
          label="A (TRAINABLE)"
          matrix={a}
          bgClass="bg-green-900 text-green-200"
          borderClass="border-green-500"
          labelColor="text-green-400"
        />

        {showDeltaW && deltaW.length > 0 && (
          <>
            <div className="flex flex-col items-center justify-center self-center">
              <span className="text-text-secondary text-lg font-bold">=</span>
            </div>
            <MatrixDisplay
              label="ΔW = B·A"
              matrix={deltaW}
              bgClass="bg-purple-900 text-purple-200"
              borderClass="border-purple-500"
              labelColor="text-purple-400"
            />
          </>
        )}
      </div>

      {/* Parameter count bar */}
      <div className="bg-surface rounded-lg p-4 font-mono text-sm space-y-2">
        <div className="text-text-secondary text-xs mb-3 font-semibold uppercase tracking-wide">
          Parameter Efficiency (d=8, k=8)
        </div>
        <div className="flex items-center gap-3">
          <span className="text-text-secondary w-20 text-xs">Full:</span>
          <div className="flex-1 bg-white/10 rounded h-4 overflow-hidden">
            <div className="bg-blue-500 h-full w-full rounded" />
          </div>
          <span className="text-blue-400 text-xs w-28">{full} params (100%)</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-text-secondary w-20 text-xs">LoRA:</span>
          <div className="flex-1 bg-white/10 rounded h-4 overflow-hidden">
            <div
              className="bg-green-500 h-full rounded"
              style={{ width: `${loraPercent}%` }}
            />
          </div>
          <span className="text-green-400 text-xs w-28">{lora} params ({loraPercent}%)</span>
        </div>
        <div className="text-amber-400 text-xs mt-1">
          Reduction: {reduction}× (rank={rank}, α={alpha})
        </div>
        <div className="border-t border-white/10 pt-2 mt-2 text-text-secondary/60 text-xs">
          At GPT scale (4096×4096, r=8): 16.7M → 65.5K ({gptReduction}× reduction)
        </div>
      </div>
    </div>
  );
}
