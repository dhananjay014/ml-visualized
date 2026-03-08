import { softmax } from "../utils/softmax";

export interface ReinforceState {
  theta: number[]; // policy parameters (2 values for 2 actions)
  episodeHistory: { action: number; reward: number }[];
  episodeReturns: number[]; // G per episode for charting
  gradientNorms: number[]; // gradient magnitude per episode for variance viz
  policy: number[]; // current softmax policy
}

export function initReinforce(): ReinforceState {
  const theta = [1.0, 0.5];
  return {
    theta,
    episodeHistory: [],
    episodeReturns: [],
    gradientNorms: [],
    policy: computePolicy(theta),
  };
}

export function computePolicy(theta: number[]): number[] {
  return softmax(theta);
}

export function sampleAction(policy: number[]): number {
  const r = Math.random();
  let cumulative = 0;
  for (let i = 0; i < policy.length; i++) {
    cumulative += policy[i];
    if (r < cumulative) return i;
  }
  return policy.length - 1;
}

export function computeGradient(
  theta: number[],
  action: number,
  returnVal: number,
  baseline?: number
): {
  gradient: number[];
  logProbGrad: number[];
  scaledGrad: number[];
} {
  const policy = computePolicy(theta);

  // Gradient of log pi(a|theta) w.r.t. theta
  // For softmax: d log pi(a) / d theta_i = 1(i==a) - pi(i)
  const logProbGrad = theta.map((_, i) => (i === action ? 1 : 0) - policy[i]);

  // Scale by (return - baseline)
  const advantage = baseline !== undefined ? returnVal - baseline : returnVal;
  const scaledGrad = logProbGrad.map(g => g * advantage);

  // The gradient for policy gradient ascent is the scaled gradient
  const gradient = scaledGrad;

  return { gradient, logProbGrad, scaledGrad };
}

export function updatePolicy(
  state: ReinforceState,
  alpha: number,
  useBaseline: boolean
): ReinforceState {
  if (state.episodeHistory.length === 0) return state;

  // Compute discounted returns (using gamma=1.0 for simplicity)
  const rewards = state.episodeHistory.map(h => h.reward);
  const totalReturn = rewards.reduce((a, b) => a + b, 0);

  // Baseline: mean of past returns
  const baseline =
    useBaseline && state.episodeReturns.length > 0
      ? state.episodeReturns.reduce((a, b) => a + b, 0) /
        state.episodeReturns.length
      : undefined;

  // Accumulate gradient over all steps
  let totalGradient = new Array(state.theta.length).fill(0);

  for (const step of state.episodeHistory) {
    const { gradient } = computeGradient(
      state.theta,
      step.action,
      totalReturn,
      baseline
    );
    totalGradient = totalGradient.map((g, i) => g + gradient[i]);
  }

  // Gradient ascent
  const newTheta = state.theta.map((t, i) => t + alpha * totalGradient[i]);
  const gradNorm = Math.sqrt(
    totalGradient.reduce((sum, g) => sum + g * g, 0)
  );

  return {
    theta: newTheta,
    episodeHistory: [],
    episodeReturns: [...state.episodeReturns, totalReturn],
    gradientNorms: [...state.gradientNorms, gradNorm],
    policy: computePolicy(newTheta),
  };
}
