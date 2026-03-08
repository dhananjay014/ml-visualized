import { softmax } from "../utils/softmax";

export interface ACParams {
  alphaActor: number;
  alphaCritic: number;
  gamma: number;
}

export interface ACStepResult {
  stateFeature: number;
  action: number;
  reward: number;
  nextFeature: number;
  criticValue: number;
  criticTarget: number;
  advantage: number;
  policyBefore: number[];
  policyAfter: number[];
  actorWeightsBefore: number[];
  actorWeightsAfter: number[];
  criticWeightBefore: number;
  criticWeightAfter: number;
}

export interface ACState {
  actorWeights: number[]; // 2 weights for 2-action softmax
  criticWeight: number; // single linear weight for value
  history: ACStepResult[];
}

export function initActorCritic(): ACState {
  return {
    actorWeights: [0.3, -0.2],
    criticWeight: 0.5,
    history: [],
  };
}

function computeValue(criticWeight: number, stateFeature: number): number {
  return criticWeight * stateFeature;
}

function computeActorPolicy(
  actorWeights: number[],
  stateFeature: number
): number[] {
  // Logits = actorWeights * stateFeature
  const logits = actorWeights.map(w => w * stateFeature);
  return softmax(logits);
}

export function actorCriticStep(
  state: ACState,
  stateFeature: number,
  reward: number,
  nextFeature: number,
  params: ACParams
): { newState: ACState; stepResult: ACStepResult } {
  const { alphaActor, alphaCritic, gamma } = params;

  // Compute critic values
  const criticValue = computeValue(state.criticWeight, stateFeature);
  const criticNextValue = computeValue(state.criticWeight, nextFeature);
  const criticTarget = reward + gamma * criticNextValue;
  const advantage = criticTarget - criticValue;

  // Policy before update
  const policyBefore = computeActorPolicy(state.actorWeights, stateFeature);

  // Sample action from current policy
  const r = Math.random();
  let cumulative = 0;
  let action = policyBefore.length - 1;
  for (let i = 0; i < policyBefore.length; i++) {
    cumulative += policyBefore[i];
    if (r < cumulative) {
      action = i;
      break;
    }
  }

  // Actor update: theta_i += alphaActor * advantage * d log pi(a) / d theta_i
  // For softmax with linear features: d log pi(a) / d theta_i = stateFeature * (1(i==a) - pi(i))
  const actorWeightsBefore = [...state.actorWeights];
  const newActorWeights = state.actorWeights.map((w, i) => {
    const logProbGrad =
      stateFeature * ((i === action ? 1 : 0) - policyBefore[i]);
    return w + alphaActor * advantage * logProbGrad;
  });

  // Critic update: w += alphaCritic * advantage * stateFeature
  const criticWeightBefore = state.criticWeight;
  const newCriticWeight =
    state.criticWeight + alphaCritic * advantage * stateFeature;

  // Policy after update
  const policyAfter = computeActorPolicy(newActorWeights, stateFeature);

  const stepResult: ACStepResult = {
    stateFeature,
    action,
    reward,
    nextFeature,
    criticValue,
    criticTarget,
    advantage,
    policyBefore,
    policyAfter,
    actorWeightsBefore,
    actorWeightsAfter: [...newActorWeights],
    criticWeightBefore,
    criticWeightAfter: newCriticWeight,
  };

  const newState: ACState = {
    actorWeights: newActorWeights,
    criticWeight: newCriticWeight,
    history: [...state.history, stepResult],
  };

  return { newState, stepResult };
}
