/**
 * Attention mechanism computations: scaled dot-product, multi-head,
 * KV cache sizing, online softmax, and paged attention simulation.
 * Pure algorithm logic — no React/UI code.
 */

import { Matrix, matMul, transpose, zeros } from "../utils/matrix";
import { softmax } from "../utils/softmax";

// ── Scaled Dot-Product Attention ─────────────────────────────────────────────

/**
 * Scaled dot-product attention with all intermediate values.
 * Q, K, V are (seqLen x d_k) matrices.
 */
export function scaledDotProductAttention(
  q: Matrix,
  k: Matrix,
  v: Matrix
): {
  scores: Matrix;
  dK: number;
  scaled: Matrix;
  weights: Matrix;
  output: Matrix;
} {
  const dK = Math.sqrt(k[0].length);
  const scores = matMul(q, transpose(k));
  const scaled = scores.map((row) => row.map((val) => val / dK));
  const weights = scaled.map((row) => softmax(row));
  const output = matMul(weights, v);

  return { scores, dK, scaled, weights, output };
}

// ── Multi-Head Attention ─────────────────────────────────────────────────────

/**
 * Full multi-head attention with per-head intermediates.
 * Generates deterministic preset Q/K/V weight projections internally.
 */
export function multiHeadAttention(
  x: Matrix,
  numHeads: number
): {
  heads: {
    q: Matrix;
    k: Matrix;
    v: Matrix;
    scores: Matrix;
    scaled: Matrix;
    weights: Matrix;
    output: Matrix;
  }[];
  concatenated: Matrix;
  finalOutput: Matrix;
} {
  const seqLen = x.length;
  const dModel = x[0].length;
  const dHead = Math.floor(dModel / numHeads);

  // Deterministic pseudo-random based on position
  function deterministicVal(i: number, j: number, offset: number): number {
    const raw = Math.sin((i + 1) * 13 + (j + 1) * 7 + offset * 31) * 0.5;
    return Math.round(raw * 100) / 100;
  }

  function generateProjection(rows: number, cols: number, offset: number): Matrix {
    const m: Matrix = [];
    for (let i = 0; i < rows; i++) {
      const row: number[] = [];
      for (let j = 0; j < cols; j++) {
        row.push(deterministicVal(i, j, offset));
      }
      m.push(row);
    }
    return m;
  }

  const heads: {
    q: Matrix;
    k: Matrix;
    v: Matrix;
    scores: Matrix;
    scaled: Matrix;
    weights: Matrix;
    output: Matrix;
  }[] = [];

  const allHeadOutputs: Matrix[] = [];

  for (let h = 0; h < numHeads; h++) {
    // Generate Wq, Wk, Wv for this head: dModel x dHead
    const wQ = generateProjection(dModel, dHead, h * 3);
    const wK = generateProjection(dModel, dHead, h * 3 + 1);
    const wV = generateProjection(dModel, dHead, h * 3 + 2);

    const q = matMul(x, wQ);
    const k = matMul(x, wK);
    const v = matMul(x, wV);

    const { scores, scaled, weights, output } = scaledDotProductAttention(q, k, v);

    heads.push({ q, k, v, scores, scaled, weights, output });
    allHeadOutputs.push(output);
  }

  // Concatenate head outputs along the column dimension
  const concatenated: Matrix = [];
  for (let i = 0; i < seqLen; i++) {
    let row: number[] = [];
    for (const headOut of allHeadOutputs) {
      row = row.concat(headOut[i]);
    }
    concatenated.push(row);
  }

  // Simple linear projection back to dModel (identity-like for demo)
  const concatCols = concatenated[0].length;
  const wO = generateProjection(concatCols, dModel, 999);
  const finalOutput = matMul(concatenated, wO);

  return { heads, concatenated, finalOutput };
}

// ── KV Cache Size Calculator ─────────────────────────────────────────────────

function formatBytes(bytes: number): string {
  if (bytes >= 1e9) return `${(bytes / 1e9).toFixed(2)} GB`;
  if (bytes >= 1e6) return `${(bytes / 1e6).toFixed(1)} MB`;
  if (bytes >= 1e3) return `${(bytes / 1e3).toFixed(1)} KB`;
  return `${bytes} B`;
}

/**
 * KV cache memory calculator.
 * Formula: bytes = 2 (K+V) * seqLen * dHead * kvHeads * numLayers * 2 (FP16)
 */
export function computeKVCacheSize(
  numHeads: number,
  dHead: number,
  seqLen: number,
  numLayers: number,
  kvHeads?: number
): {
  mhaBytes: number;
  gqaBytes: number;
  mqaBytes: number;
  mhaLabel: string;
  gqaLabel: string;
  mqaLabel: string;
} {
  function cacheBytes(heads: number): number {
    // 2 for K+V, 2 for FP16 bytes per element
    return 2 * seqLen * dHead * heads * numLayers * 2;
  }

  const gqaHeads = kvHeads ?? Math.max(1, Math.floor(numHeads / 8));

  const mhaBytes = cacheBytes(numHeads);
  const gqaBytes = cacheBytes(gqaHeads);
  const mqaBytes = cacheBytes(1);

  return {
    mhaBytes,
    gqaBytes,
    mqaBytes,
    mhaLabel: formatBytes(mhaBytes),
    gqaLabel: formatBytes(gqaBytes),
    mqaLabel: formatBytes(mqaBytes),
  };
}

// ── Online Softmax ───────────────────────────────────────────────────────────

/**
 * Online (safe / streaming) softmax computed block by block.
 *
 * Example: values=[1,4,2,5], blockSize=2
 *   Block1 [1,4]: m=-inf→4, l=0→1.0498
 *   Block2 [2,5]: m=4→5, l=1.0498→1.4360
 *   Final softmax: [0.0124, 0.2559, 0.0347, 0.6966]
 */
export function onlineSoftmaxStep(
  values: number[],
  blockSize: number
): {
  blocks: {
    values: number[];
    mBefore: number;
    lBefore: number;
    mAfter: number;
    lAfter: number;
  }[];
  finalSoftmax: number[];
} {
  const blocks: {
    values: number[];
    mBefore: number;
    lBefore: number;
    mAfter: number;
    lAfter: number;
  }[] = [];

  let m = -Infinity; // running max
  let l = 0; // running sum of exp(x_i - m)

  for (let start = 0; start < values.length; start += blockSize) {
    const blockVals = values.slice(start, start + blockSize);
    const mBefore = m;
    const lBefore = l;

    const blockMax = Math.max(...blockVals);
    const newM = Math.max(m, blockMax);

    // Rescale previous running sum to new max, then add new block
    let newL = l * Math.exp(m - newM);
    for (const v of blockVals) {
      newL += Math.exp(v - newM);
    }

    m = newM;
    l = newL;

    blocks.push({
      values: blockVals,
      mBefore,
      lBefore,
      mAfter: m,
      lAfter: l,
    });
  }

  // Compute final softmax using the global max and sum
  const finalSoftmax = values.map((v) => Math.exp(v - m) / l);

  return { blocks, finalSoftmax };
}

// ── Paged Attention ──────────────────────────────────────────────────────────

export interface PagedBlock {
  id: number;
  sequenceId: number | null;
  tokens: (string | null)[];
  refCount: number;
}

/**
 * Simulate paged attention: allocate fixed-size blocks to variable-length sequences.
 * Computes waste percentage for paged vs traditional (max-length) allocation.
 */
export function simulatePagedAttention(
  sequences: { id: number; tokens: string[] }[],
  blockSize: number
): {
  blocks: PagedBlock[];
  pageTables: Record<number, number[]>;
  totalBlocks: number;
  usedSlots: number;
  totalSlots: number;
  wastePercent: number;
  traditionalWastePercent: number;
} {
  const blocks: PagedBlock[] = [];
  const pageTables: Record<number, number[]> = {};

  let blockId = 0;

  // Find max sequence length for traditional waste calculation
  const maxSeqLen = Math.max(...sequences.map((s) => s.tokens.length));
  const traditionalSlots = sequences.length * maxSeqLen;
  const totalTokens = sequences.reduce((s, seq) => s + seq.tokens.length, 0);

  for (const seq of sequences) {
    const seqBlocks: number[] = [];
    const tokens = seq.tokens;

    for (let start = 0; start < tokens.length; start += blockSize) {
      const chunk = tokens.slice(start, start + blockSize);
      const paddedTokens: (string | null)[] = [...chunk];

      // Pad last block with nulls if needed
      while (paddedTokens.length < blockSize) {
        paddedTokens.push(null);
      }

      blocks.push({
        id: blockId,
        sequenceId: seq.id,
        tokens: paddedTokens,
        refCount: 1,
      });

      seqBlocks.push(blockId);
      blockId++;
    }

    pageTables[seq.id] = seqBlocks;
  }

  const totalBlocks = blocks.length;
  const totalSlots = totalBlocks * blockSize;
  const usedSlots = totalTokens;
  const wastePercent =
    totalSlots > 0 ? ((totalSlots - usedSlots) / totalSlots) * 100 : 0;
  const traditionalWastePercent =
    traditionalSlots > 0
      ? ((traditionalSlots - totalTokens) / traditionalSlots) * 100
      : 0;

  return {
    blocks,
    pageTables,
    totalBlocks,
    usedSlots,
    totalSlots,
    wastePercent,
    traditionalWastePercent,
  };
}
