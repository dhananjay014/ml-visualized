import {
  GridWorld,
  ACTIONS,
  step,
  stateToIndex,
} from "../utils/grid-world";

export interface QLearningParams {
  alpha: number;
  gamma: number;
  epsilon: number;
}

export interface QLearningHistoryEntry {
  pos: [number, number];
  action: number;
  reward: number;
  nextPos: [number, number];
  qBefore: number;
  qAfter: number;
  tdError: number;
}

export interface QLearningState {
  qTable: number[][]; // [stateIndex][actionIndex]
  currentPos: [number, number];
  episode: number;
  stepInEpisode: number;
  totalReward: number;
  episodeReward: number;
  history: QLearningHistoryEntry[];
  done: boolean;
}

export function initQLearning(world: GridWorld): QLearningState {
  const numStates = world.width * world.height;
  const qTable: number[][] = Array.from({ length: numStates }, () =>
    new Array(ACTIONS.length).fill(0)
  );
  return {
    qTable,
    currentPos: [...world.startPos] as [number, number],
    episode: 0,
    stepInEpisode: 0,
    totalReward: 0,
    episodeReward: 0,
    history: [],
    done: false,
  };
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

export function qLearningStep(
  state: QLearningState,
  world: GridWorld,
  params: QLearningParams
): QLearningState {
  const { alpha, gamma, epsilon } = params;
  const pos = state.currentPos;
  const sIdx = stateToIndex(world, pos);

  // Epsilon-greedy action selection
  const actionIdx = epsilonGreedyAction(state.qTable, sIdx, epsilon);
  const action = ACTIONS[actionIdx];

  // Execute action
  const { nextPos, reward, done } = step(world, pos, action);
  const nsIdx = stateToIndex(world, nextPos);

  // Q-update: Q(s,a) <- Q(s,a) + alpha * [r + gamma * max_a' Q(s',a') - Q(s,a)]
  const qBefore = state.qTable[sIdx][actionIdx];
  const maxNextQ = done ? 0 : Math.max(...state.qTable[nsIdx]);
  const tdError = reward + gamma * maxNextQ - qBefore;
  const qAfter = qBefore + alpha * tdError;

  // Clone Q-table and update
  const newQTable = state.qTable.map(row => [...row]);
  newQTable[sIdx][actionIdx] = qAfter;

  const entry: QLearningHistoryEntry = {
    pos,
    action: actionIdx,
    reward,
    nextPos,
    qBefore,
    qAfter,
    tdError,
  };

  return {
    qTable: newQTable,
    currentPos: nextPos,
    episode: state.episode,
    stepInEpisode: state.stepInEpisode + 1,
    totalReward: state.totalReward + reward,
    episodeReward: state.episodeReward + reward,
    history: [...state.history, entry],
    done,
  };
}

export function qLearningEpisode(
  state: QLearningState,
  world: GridWorld,
  params: QLearningParams
): QLearningState {
  let current: QLearningState = {
    ...state,
    currentPos: [...world.startPos] as [number, number],
    stepInEpisode: 0,
    episodeReward: 0,
    history: [],
    done: false,
  };

  const maxSteps = 200;
  while (!current.done && current.stepInEpisode < maxSteps) {
    current = qLearningStep(current, world, params);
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
