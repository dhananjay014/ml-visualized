import { Matrix, Vector, matVecMul } from "../utils/matrix";
import { relu } from "../utils/softmax";

export interface DQNNetwork {
  w1: Matrix;
  b1: Vector; // input(2) -> hidden(2)
  w2: Matrix;
  b2: Vector; // hidden(2) -> output(2)
}

export interface Transition {
  state: Vector;
  action: number;
  reward: number;
  nextState: Vector;
  done: boolean;
}

export interface DQNState {
  onlineNet: DQNNetwork;
  targetNet: DQNNetwork;
  replayBuffer: Transition[];
  step: number;
}

// Forward pass returning ALL intermediate values
export interface ForwardResult {
  input: Vector;
  hiddenPreActivation: Vector;
  hiddenActivation: Vector; // after ReLU
  output: Vector; // Q-values
}

function cloneNetwork(net: DQNNetwork): DQNNetwork {
  return {
    w1: net.w1.map(row => [...row]),
    b1: [...net.b1],
    w2: net.w2.map(row => [...row]),
    b2: [...net.b2],
  };
}

export function initDQN(): DQNState {
  const net: DQNNetwork = {
    w1: [
      [0.5, -0.3],
      [0.2, 0.8],
    ],
    b1: [0.1, 0.0],
    w2: [
      [0.4, -0.1],
      [0.6, 0.3],
    ],
    b2: [0.0, 0.1],
  };
  return {
    onlineNet: net,
    targetNet: cloneNetwork(net),
    replayBuffer: [],
    step: 0,
  };
}

export function forward(net: DQNNetwork, input: Vector): ForwardResult {
  // Hidden layer: h_pre = W1 * input + b1
  const hiddenPreActivation = matVecMul(net.w1, input).map(
    (v, i) => v + net.b1[i]
  );

  // ReLU activation
  const hiddenActivation = hiddenPreActivation.map(relu);

  // Output layer: out = W2 * hidden + b2
  const output = matVecMul(net.w2, hiddenActivation).map(
    (v, i) => v + net.b2[i]
  );

  return {
    input,
    hiddenPreActivation,
    hiddenActivation,
    output,
  };
}

export function computeLoss(
  online: DQNNetwork,
  target: DQNNetwork,
  transition: Transition,
  gamma: number
): {
  prediction: number;
  targetValue: number;
  tdError: number;
  loss: number;
} {
  // Forward pass through online network for current state
  const onlineResult = forward(online, transition.state);
  const prediction = onlineResult.output[transition.action];

  // Compute target: r + gamma * max_a' Q_target(s', a') (0 if done)
  let targetValue: number;
  if (transition.done) {
    targetValue = transition.reward;
  } else {
    const targetResult = forward(target, transition.nextState);
    const maxNextQ = Math.max(...targetResult.output);
    targetValue = transition.reward + gamma * maxNextQ;
  }

  const tdError = targetValue - prediction;
  const loss = tdError * tdError; // MSE loss

  return { prediction, targetValue, tdError, loss };
}
