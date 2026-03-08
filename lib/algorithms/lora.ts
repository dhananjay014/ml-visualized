/**
 * LoRA (Low-Rank Adaptation) matrix decomposition and forward pass.
 * Pure algorithm logic — no React/UI code.
 */

import {
  Matrix,
  Vector,
  matMul,
  matVecMul,
  matAdd,
  matScale,
  zeros,
} from "../utils/matrix";

export interface LoRAState {
  w0: Matrix; // frozen 8x8
  a: Matrix; // r x 8  (down-projection)
  b: Matrix; // 8 x r  (up-projection)
  rank: number;
  alpha: number;
  deltaW: Matrix; // B * A
  wFinal: Matrix; // W0 + (alpha/r) * B * A
}

// Preset frozen weight matrix W0 (8x8) with interesting structure
const PRESET_W0: Matrix = [
  [0.5, 0.1, -0.3, 0.2, 0.4, -0.1, 0.3, 0.0],
  [0.2, 0.6, 0.1, -0.2, 0.3, 0.5, -0.1, 0.2],
  [-0.1, 0.3, 0.7, 0.1, -0.2, 0.2, 0.4, -0.3],
  [0.3, -0.2, 0.2, 0.5, 0.1, -0.3, 0.2, 0.4],
  [0.1, 0.4, -0.1, 0.3, 0.6, 0.2, -0.2, 0.1],
  [-0.2, 0.1, 0.3, -0.1, 0.2, 0.7, 0.1, -0.2],
  [0.4, -0.1, 0.2, 0.1, -0.3, 0.1, 0.5, 0.3],
  [0.0, 0.2, -0.2, 0.4, 0.1, -0.2, 0.3, 0.6],
];

// Preset A matrix (rank x 8) — random-looking initialization
const PRESET_A: Matrix = [
  [0.12, -0.08, 0.15, 0.03, -0.11, 0.07, 0.04, -0.09],
  [-0.05, 0.14, -0.02, 0.1, 0.06, -0.13, 0.11, 0.01],
];

// Preset trained B matrix (8 x rank) — non-zero after training
const PRESET_B_TRAINED: Matrix = [
  [0.2, -0.15],
  [0.1, 0.25],
  [-0.3, 0.05],
  [0.15, 0.2],
  [0.05, -0.1],
  [-0.2, 0.3],
  [0.25, 0.1],
  [0.0, -0.05],
];

/**
 * Initialize LoRA with preset W0, preset A, and zero B.
 */
export function initLoRA(rank: number, alpha: number): LoRAState {
  const d = PRESET_W0.length;
  const w0 = PRESET_W0.map((row) => [...row]);

  // Use preset A if rank matches, otherwise take first `rank` rows or pad
  const a: Matrix = [];
  for (let i = 0; i < rank; i++) {
    if (i < PRESET_A.length) {
      a.push([...PRESET_A[i]]);
    } else {
      // Deterministic fill for extra rows
      a.push(PRESET_A[i % PRESET_A.length].map((v) => v * (0.5 + 0.1 * i)));
    }
  }

  // B starts as zeros (before training)
  const b = zeros(d, rank);

  const deltaW = zeros(d, d);
  const wFinal = w0.map((row) => [...row]);

  return { w0, a, b, rank, alpha, deltaW, wFinal };
}

/**
 * Set B to trained (non-zero) values and recompute deltaW / wFinal.
 */
export function setTrainedWeights(state: LoRAState): LoRAState {
  const d = state.w0.length;

  // Use preset trained B if rank matches
  const b: Matrix = [];
  for (let i = 0; i < d; i++) {
    const row: number[] = [];
    for (let j = 0; j < state.rank; j++) {
      if (i < PRESET_B_TRAINED.length && j < PRESET_B_TRAINED[0].length) {
        row.push(PRESET_B_TRAINED[i][j]);
      } else {
        row.push(0);
      }
    }
    b.push(row);
  }

  const deltaW = matMul(b, state.a);
  const scale = state.alpha / state.rank;
  const wFinal = matAdd(state.w0, matScale(deltaW, scale));

  return { ...state, b, deltaW, wFinal };
}

/**
 * Compute B*A with step-by-step details for each output cell,
 * showing every multiply-accumulate term.
 */
export function computeDeltaW(state: LoRAState): {
  deltaW: Matrix;
  steps: {
    row: number;
    col: number;
    terms: { bVal: number; aVal: number; product: number }[];
    sum: number;
  }[];
} {
  const { b, a, rank } = state;
  const rows = b.length;
  const cols = a[0].length;
  const deltaW = matMul(b, a);

  const steps: {
    row: number;
    col: number;
    terms: { bVal: number; aVal: number; product: number }[];
    sum: number;
  }[] = [];

  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      const terms: { bVal: number; aVal: number; product: number }[] = [];
      for (let k = 0; k < rank; k++) {
        terms.push({
          bVal: b[i][k],
          aVal: a[k][j],
          product: b[i][k] * a[k][j],
        });
      }
      steps.push({
        row: i,
        col: j,
        terms,
        sum: deltaW[i][j],
      });
    }
  }

  return { deltaW, steps };
}

/**
 * Forward pass showing both paths (main + LoRA adapter).
 */
export function computeForwardPass(
  state: LoRAState,
  x: Vector
): {
  mainOutput: Vector;
  loraCompressed: Vector;
  loraExpanded: Vector;
  loraScaled: Vector;
  finalOutput: Vector;
} {
  const { w0, a, b, alpha, rank } = state;

  const mainOutput = matVecMul(w0, x);
  const loraCompressed = matVecMul(a, x); // r-dimensional
  const loraExpanded = matVecMul(b, loraCompressed); // d-dimensional
  const scale = alpha / rank;
  const loraScaled = loraExpanded.map((v) => v * scale);
  const finalOutput = mainOutput.map((v, i) => v + loraScaled[i]);

  return { mainOutput, loraCompressed, loraExpanded, loraScaled, finalOutput };
}

/**
 * Parameter count comparison: full fine-tuning vs LoRA.
 */
export function getParameterCount(
  d: number,
  k: number,
  rank: number
): { full: number; lora: number; reduction: string } {
  const full = d * k;
  const lora = rank * (d + k);
  const ratio = ((lora / full) * 100).toFixed(2);
  return { full, lora, reduction: `${ratio}%` };
}
