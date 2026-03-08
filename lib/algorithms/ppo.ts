/**
 * PPO (Proximal Policy Optimization) clipping logic and training curve generator.
 * Pure algorithm logic — no React/UI code.
 */

/**
 * Compute the clipped surrogate objective for given ratio and advantage.
 * Returns ALL intermediate values for visualization.
 */
export function computeClippedObjective(
  ratio: number,
  advantage: number,
  epsilon: number
): {
  unclipped: number;
  clippedRatio: number;
  clipped: number;
  final: number;
  isClipped: boolean;
} {
  const unclipped = ratio * advantage;
  const clippedRatio = Math.min(Math.max(ratio, 1 - epsilon), 1 + epsilon);
  const clipped = clippedRatio * advantage;
  const final = Math.min(unclipped, clipped);
  const isClipped = Math.abs(ratio - clippedRatio) > 1e-9;

  return { unclipped, clippedRatio, clipped, final, isClipped };
}

/**
 * Generate simulated PPO training metrics over N steps.
 * Uses deterministic seeded noise for reproducibility via simple LCG.
 *
 * - reward: starts ~0.3, climbs to ~0.8 with noise
 * - kl: starts ~0, grows to stabilize around 0.02-0.05
 * - clipFrac: starts ~0.3, decreases to ~0.1
 * - valueLoss: starts high ~1.0, decreases to ~0.2
 */
export function generateTrainingCurve(
  beta: number,
  steps: number
): {
  rewards: number[];
  klDivergence: number[];
  clipFraction: number[];
  valueLoss: number[];
} {
  const rewards: number[] = [];
  const klDivergence: number[] = [];
  const clipFraction: number[] = [];
  const valueLoss: number[] = [];

  // Simple seeded pseudo-random for reproducibility
  let seed = 42;
  function seededRandom(): number {
    seed = (seed * 1664525 + 1013904223) & 0x7fffffff;
    return seed / 0x7fffffff;
  }

  function noise(amplitude: number): number {
    return (seededRandom() - 0.5) * 2 * amplitude;
  }

  // beta influences how aggressively KL is penalised — higher beta → lower KL plateau
  const klPlateau = Math.max(0.01, 0.05 - beta * 0.03);

  for (let i = 0; i < steps; i++) {
    const t = i / Math.max(1, steps - 1); // 0..1

    // Reward: logistic-ish climb from 0.3 to 0.8
    const rewardBase = 0.3 + 0.5 * (1 / (1 + Math.exp(-8 * (t - 0.4))));
    rewards.push(rewardBase + noise(0.03));

    // KL divergence: grows then saturates
    const klBase = klPlateau * (1 - Math.exp(-5 * t));
    klDivergence.push(Math.max(0, klBase + noise(0.005)));

    // Clip fraction: starts ~0.3, decays to ~0.1
    const clipBase = 0.1 + 0.2 * Math.exp(-4 * t);
    clipFraction.push(Math.max(0, clipBase + noise(0.02)));

    // Value loss: starts ~1.0, decays to ~0.2
    const vlBase = 0.2 + 0.8 * Math.exp(-4 * t);
    valueLoss.push(Math.max(0, vlBase + noise(0.04)));
  }

  return { rewards, klDivergence, clipFraction, valueLoss };
}
