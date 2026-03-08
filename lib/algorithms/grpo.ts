/**
 * GRPO (Group Relative Policy Optimization) group scoring.
 * Pure algorithm logic — no React/UI code.
 */

export interface GRPOOutput {
  text: string;
  reward: number;
  correct: boolean;
  advantage: number;
}

/**
 * Compute group-relative advantages: (r_i - mean) / std.
 */
export function computeGroupAdvantages(rewards: number[]): {
  mean: number;
  std: number;
  advantages: number[];
} {
  const n = rewards.length;
  const mean = rewards.reduce((a, b) => a + b, 0) / n;
  const variance = rewards.reduce((sum, r) => sum + (r - mean) ** 2, 0) / n;
  const std = Math.sqrt(variance);

  const advantages = rewards.map((r) =>
    std > 1e-9 ? (r - mean) / std : 0
  );

  return { mean, std, advantages };
}

/**
 * Return the 8 preset outputs for "What is 24 * 17?"
 * with pre-computed advantages (mean=0.65, std≈0.517, population std).
 */
export function getDefaultOutputs(): GRPOOutput[] {
  const outputs: Omit<GRPOOutput, "advantage">[] = [
    { text: "24*17 = 408", reward: 1.0, correct: true },
    {
      text: "Let me think... 24*17 = 24*10 + 24*7 = 240 + 168 = 408",
      reward: 1.2,
      correct: true,
    },
    { text: "408", reward: 0.8, correct: true },
    { text: "24 * 17 = 388", reward: 0.0, correct: false },
    { text: "I think it's around 400", reward: 0.0, correct: false },
    {
      text: "24*17 = 24*(20-3) = 480 - 72 = 408",
      reward: 1.2,
      correct: true,
    },
    { text: "The answer is 408.", reward: 1.0, correct: true },
    { text: "Hmm, 24 times 17... that's 412", reward: 0.0, correct: false },
  ];

  const rewards = outputs.map((o) => o.reward);
  const { advantages } = computeGroupAdvantages(rewards);

  return outputs.map((o, i) => ({
    ...o,
    advantage: advantages[i],
  }));
}
