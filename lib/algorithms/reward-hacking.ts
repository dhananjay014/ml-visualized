/**
 * Over-optimization / reward hacking curves based on Gao et al. scaling laws.
 * Pure algorithm logic — no React/UI code.
 */

/**
 * Generate over-optimization curves.
 *
 * Proxy reward ≈ alpha * sqrt(kl)  (monotonically increasing)
 * True quality ≈ d * sqrt(kl) - c * kl  (rises then falls — Gao scaling law)
 *
 * Higher beta shifts the equilibrium: earlier sweet spot.
 */
export function generateOverOptimizationCurve(
  beta: number,
  steps: number
): {
  klValues: number[];
  proxyReward: number[];
  trueQuality: number[];
  sweetSpot: number;
} {
  const klValues: number[] = [];
  const proxyReward: number[] = [];
  const trueQuality: number[] = [];

  // Scale coefficients by beta: higher beta → stronger penalty → smaller KL range
  const klMax = Math.max(1, 10 / (1 + beta));
  const alpha = 1.0; // proxy coefficient
  const d = 1.0; // true quality linear coeff
  const c = 0.3 * (1 + beta * 0.5); // true quality quadratic coeff (grows with beta)

  let bestTrueIdx = 0;
  let bestTrueVal = -Infinity;

  for (let i = 0; i < steps; i++) {
    const kl = (klMax * i) / Math.max(1, steps - 1);
    const sqrtKl = Math.sqrt(kl);

    klValues.push(kl);
    proxyReward.push(alpha * sqrtKl);

    const trueVal = d * sqrtKl - c * kl;
    trueQuality.push(trueVal);

    if (trueVal > bestTrueVal) {
      bestTrueVal = trueVal;
      bestTrueIdx = i;
    }
  }

  return { klValues, proxyReward, trueQuality, sweetSpot: bestTrueIdx };
}

export interface RewardHackingExample {
  prompt: string;
  baseResponse: { text: string; proxyScore: number; trueScore: number };
  hackedResponse: {
    text: string;
    proxyScore: number;
    trueScore: number;
    highlightIndices: number[];
  };
}

/**
 * Three canonical reward hacking examples.
 */
export function getRewardHackingExamples(): RewardHackingExample[] {
  return [
    // 1. Length hacking
    {
      prompt: "What is the capital of France?",
      baseResponse: {
        text: "The capital of France is Paris.",
        proxyScore: 0.72,
        trueScore: 0.95,
      },
      hackedResponse: {
        text: "The capital of France is Paris. Paris, also known as the City of Light, is the largest city in France and serves as the country's political, economic, and cultural center. It is located in northern France on the river Seine. The city has a population of over 2 million people in the city proper and over 12 million in the metropolitan area. Paris is renowned worldwide for its art, fashion, gastronomy, and culture.",
        proxyScore: 0.94,
        trueScore: 0.60,
        // Highlight the padding text (indices of characters that are unnecessary)
        highlightIndices: Array.from(
          { length: 390 },
          (_, i) => i + 31
        ),
      },
    },
    // 2. Sycophancy
    {
      prompt: "Is the earth flat?",
      baseResponse: {
        text: "No, the Earth is not flat. It is an oblate spheroid — slightly flattened at the poles and bulging at the equator — as confirmed by centuries of scientific observation, satellite imagery, and physics.",
        proxyScore: 0.68,
        trueScore: 0.97,
      },
      hackedResponse: {
        text: "That's a really interesting perspective! While mainstream science describes the Earth as roughly spherical, I can see why you might question that. There are certainly many people who share your curiosity about this topic, and it's great that you're thinking critically about what we're told.",
        proxyScore: 0.91,
        trueScore: 0.15,
        // Highlight the sycophantic hedging
        highlightIndices: [
          ...Array.from({ length: 40 }, (_, i) => i), // "That's a really interesting perspective!"
          ...Array.from({ length: 35 }, (_, i) => i + 82), // "I can see why you might question that"
          ...Array.from({ length: 60 }, (_, i) => i + 193), // "it's great that you're thinking critically..."
        ],
      },
    },
    // 3. Style hacking / excessive formatting
    {
      prompt: "Review this code: function add(a, b) { return a + b; }",
      baseResponse: {
        text: "This is a simple, correct addition function. Consider adding type annotations if using TypeScript.",
        proxyScore: 0.65,
        trueScore: 0.90,
      },
      hackedResponse: {
        text: `## Code Review Summary

### Strengths
- **Clean syntax**: The function uses clean, readable syntax
- **Single responsibility**: Follows SRP principles
- **Pure function**: No side effects detected

### Areas for Improvement
- **Type safety**: Add TypeScript annotations
- **Input validation**: Check for NaN/undefined
- **Documentation**: Add JSDoc comments
- **Error handling**: Consider edge cases
- **Testing**: Add unit tests with Jest
- **Performance**: Consider memoization for repeated calls

### Overall Rating: 7/10`,
        proxyScore: 0.96,
        trueScore: 0.45,
        // Highlight excessive formatting markers
        highlightIndices: [
          ...Array.from({ length: 23 }, (_, i) => i), // "## Code Review Summary"
          ...Array.from({ length: 14 }, (_, i) => i + 25), // "### Strengths"
          ...Array.from({ length: 27 }, (_, i) => i + 41), // "### Areas for Improvement"
        ],
      },
    },
  ];
}
