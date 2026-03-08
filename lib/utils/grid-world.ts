export type CellType = "empty" | "start" | "goal" | "obstacle" | "cliff";
export type Action = "up" | "down" | "left" | "right";
export const ACTIONS: Action[] = ["up", "down", "left", "right"];
export const ACTION_DELTAS: Record<Action, [number, number]> = {
  up: [-1, 0], down: [1, 0], left: [0, -1], right: [0, 1],
};

export interface GridWorld {
  width: number;
  height: number;
  grid: CellType[][];
  startPos: [number, number];
  goalPos: [number, number];
}

export function createGridWorld(): GridWorld {
  // 4x4 grid: start top-left, goal bottom-right, obstacles at (1,1) and (2,3)
  const grid: CellType[][] = [
    ["start", "empty", "empty", "empty"],
    ["empty", "obstacle", "empty", "empty"],
    ["empty", "empty", "empty", "obstacle"],
    ["empty", "empty", "empty", "goal"],
  ];
  return { width: 4, height: 4, grid, startPos: [0, 0], goalPos: [3, 3] };
}

export function createCliffWorld(): GridWorld {
  // 4x12 grid: start bottom-left, goal bottom-right, cliff along bottom row
  const height = 4, width = 12;
  const grid: CellType[][] = Array.from({ length: height }, (_, r) =>
    Array.from({ length: width }, (_, c) => {
      if (r === height - 1 && c === 0) return "start" as CellType;
      if (r === height - 1 && c === width - 1) return "goal" as CellType;
      if (r === height - 1 && c > 0 && c < width - 1) return "cliff" as CellType;
      return "empty" as CellType;
    })
  );
  return { width, height, grid, startPos: [height - 1, 0], goalPos: [height - 1, width - 1] };
}

export function step(
  world: GridWorld,
  pos: [number, number],
  action: Action
): { nextPos: [number, number]; reward: number; done: boolean } {
  const [dr, dc] = ACTION_DELTAS[action];
  const nr = pos[0] + dr, nc = pos[1] + dc;

  // Boundary check
  if (nr < 0 || nr >= world.height || nc < 0 || nc >= world.width) {
    return { nextPos: pos, reward: -1, done: false };
  }

  const cellType = world.grid[nr][nc];

  if (cellType === "obstacle") {
    return { nextPos: pos, reward: -1, done: false };
  }
  if (cellType === "cliff") {
    return { nextPos: world.startPos, reward: -100, done: false };
  }
  if (cellType === "goal") {
    return { nextPos: [nr, nc], reward: 10, done: true };
  }

  return { nextPos: [nr, nc], reward: -1, done: false };
}

export function stateToIndex(world: GridWorld, pos: [number, number]): number {
  return pos[0] * world.width + pos[1];
}

export function indexToState(world: GridWorld, index: number): [number, number] {
  return [Math.floor(index / world.width), index % world.width];
}
