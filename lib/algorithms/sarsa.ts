import {
  GridWorld,
  ACTIONS,
  step,
  stateToIndex,
} from "../utils/grid-world";

export interface SARSAParams {
  alpha: number;
  gamma: number;
  epsilon: number;
}

export interface SARSAHistoryEntry {
  pos: [number, number];
  action: number;
  reward: number;
  nextPos: [number, number];
  nextAction: number;
  qBefore: number;
  qAfter: number;
  tdError: number;
}

export interface SARSAState {
  qTable: number[][]; // [stateIndex][actionIndex]
  currentPos: [number, number];
  currentAction: number; // the action chosen for the current state (needed for SARSA)
  episode: number;
  stepInEpisode: number;
  totalReward: number;
  episodeReward: number;
  history: SARSAHistoryEntry[];
  done: boolean;
}

function epsilonGreedyAction(
  qTable: number[][],
  stateIdx: number,
  epsilon: number
): number {
  if (Math.random() < epsilon) {
    return Math.floor(Math.random() * ACTIONS.length);
  }
  const qValues = qTable[stateIdx];
  let bestAction = 0;
  let bestValue = qValues[0];
  for (let a = 1; a < qValues.length; a++) {
    if (qValues[a] > bestValue) {
      bestValue = qValues[a];
      bestAction = a;
    }
  }
  return bestAction;
}

export function initSARSA(world: GridWorld): SARSAState {
  const numStates = world.width * world.height;
  const qTable: number[][] = Array.from({ length: numStates }, () =>
    new Array(ACTIONS.length).fill(0)
  );
  const sIdx = stateToIndex(world, world.startPos);
  const initialAction = epsilonGreedyAction(qTable, sIdx, 1.0); // random first action
  return {
    qTable,
    currentPos: [...world.startPos] as [number, number],
    currentAction: initialAction,
    episode: 0,
    stepInEpisode: 0,
    totalReward: 0,
    episodeReward: 0,
    history: [],
    done: false,
  };
}

export function sarsaStep(
  state: SARSAState,
  world: GridWorld,
  params: SARSAParams
): SARSAState {
  const { alpha, gamma, epsilon } = params;
  const pos = state.currentPos;
  const sIdx = stateToIndex(world, pos);
  const actionIdx = state.currentAction;
  const action = ACTIONS[actionIdx];

  // Execute action
  const { nextPos, reward, done } = step(world, pos, action);
  const nsIdx = stateToIndex(world, nextPos);

  // Choose next action epsilon-greedy (this is the key SARSA difference)
  const nextActionIdx = epsilonGreedyAction(state.qTable, nsIdx, epsilon);

  // SARSA update: Q(s,a) <- Q(s,a) + alpha * [r + gamma * Q(s',a') - Q(s,a)]
  const qBefore = state.qTable[sIdx][actionIdx];
  const nextQ = done ? 0 : state.qTable[nsIdx][nextActionIdx];
  const tdError = reward + gamma * nextQ - qBefore;
  const qAfter = qBefore + alpha * tdError;

  // Clone Q-table and update
  const newQTable = state.qTable.map(row => [...row]);
  newQTable[sIdx][actionIdx] = qAfter;

  const entry: SARSAHistoryEntry = {
    pos,
    action: actionIdx,
    reward,
    nextPos,
    nextAction: nextActionIdx,
    qBefore,
    qAfter,
    tdError,
  };

  return {
    qTable: newQTable,
    currentPos: nextPos,
    currentAction: nextActionIdx,
    episode: state.episode,
    stepInEpisode: state.stepInEpisode + 1,
    totalReward: state.totalReward + reward,
    episodeReward: state.episodeReward + reward,
    history: [...state.history, entry],
    done,
  };
}

export function sarsaEpisode(
  state: SARSAState,
  world: GridWorld,
  params: SARSAParams
): SARSAState {
  const sIdx = stateToIndex(world, world.startPos);
  const initialAction = epsilonGreedyAction(
    state.qTable,
    sIdx,
    params.epsilon
  );

  let current: SARSAState = {
    ...state,
    currentPos: [...world.startPos] as [number, number],
    currentAction: initialAction,
    stepInEpisode: 0,
    episodeReward: 0,
    history: [],
    done: false,
  };

  const maxSteps = 200;
  while (!current.done && current.stepInEpisode < maxSteps) {
    current = sarsaStep(current, world, params);
  }

  return {
    ...current,
    episode: current.episode + 1,
  };
}

export function getPolicy(qTable: number[][]): number[] {
  return qTable.map(qValues => {
    let bestAction = 0;
    let bestValue = qValues[0];
    for (let a = 1; a < qValues.length; a++) {
      if (qValues[a] > bestValue) {
        bestValue = qValues[a];
        bestAction = a;
      }
    }
    return bestAction;
  });
}
