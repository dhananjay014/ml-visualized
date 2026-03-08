export interface MCTSNode {
  id: string;
  action: string;
  wins: number;
  visits: number;
  children: MCTSNode[];
  parentId: string | null;
}

export interface MCTSIterationResult {
  selectedPath: string[]; // node IDs of selection path
  expandedNodeId: string | null;
  simulationResult: boolean; // win or loss
  ucb1Values: Record<string, number>; // node ID -> UCB1 score at selection time
}

export function createRoot(): MCTSNode {
  // Root(N=8), A(w=3,n=4), B(w=1,n=3), C(w=1,n=1)
  return {
    id: "root",
    action: "",
    wins: 5,
    visits: 8,
    parentId: null,
    children: [
      {
        id: "A",
        action: "A",
        wins: 3,
        visits: 4,
        children: [],
        parentId: "root",
      },
      {
        id: "B",
        action: "B",
        wins: 1,
        visits: 3,
        children: [],
        parentId: "root",
      },
      {
        id: "C",
        action: "C",
        wins: 1,
        visits: 1,
        children: [],
        parentId: "root",
      },
    ],
  };
}

export function computeUCB1(
  wins: number,
  visits: number,
  parentVisits: number,
  c: number
): number {
  if (visits === 0) return Infinity;
  return wins / visits + c * Math.sqrt(Math.log(parentVisits) / visits);
}

function findNodeById(root: MCTSNode, id: string): MCTSNode | null {
  if (root.id === id) return root;
  for (const child of root.children) {
    const found = findNodeById(child, id);
    if (found) return found;
  }
  return null;
}

function cloneNode(node: MCTSNode): MCTSNode {
  return {
    id: node.id,
    action: node.action,
    wins: node.wins,
    visits: node.visits,
    parentId: node.parentId,
    children: node.children.map(cloneNode),
  };
}

export function mctsIteration(
  root: MCTSNode,
  c: number
): { root: MCTSNode; result: MCTSIterationResult } {
  const newRoot = cloneNode(root);
  const ucb1Values: Record<string, number> = {};
  const selectedPath: string[] = [];

  // === SELECTION ===
  let current = newRoot;
  selectedPath.push(current.id);

  while (current.children.length > 0) {
    // Compute UCB1 for all children
    for (const child of current.children) {
      ucb1Values[child.id] = computeUCB1(
        child.wins,
        child.visits,
        current.visits,
        c
      );
    }

    // Check if any child is unexpanded (visits === 0)
    const unexpanded = current.children.find(ch => ch.visits === 0);
    if (unexpanded) {
      selectedPath.push(unexpanded.id);
      current = unexpanded;
      break;
    }

    // Select child with highest UCB1
    let bestChild = current.children[0];
    let bestUCB = ucb1Values[bestChild.id];
    for (let i = 1; i < current.children.length; i++) {
      const childUCB = ucb1Values[current.children[i].id];
      if (childUCB > bestUCB) {
        bestUCB = childUCB;
        bestChild = current.children[i];
      }
    }
    selectedPath.push(bestChild.id);
    current = bestChild;
  }

  // === EXPANSION ===
  let expandedNodeId: string | null = null;
  if (current.children.length === 0) {
    // Expand: add two children
    const childId1 = `${current.id}1`;
    const childId2 = `${current.id}2`;
    current.children = [
      {
        id: childId1,
        action: `${current.action || current.id}-1`,
        wins: 0,
        visits: 0,
        children: [],
        parentId: current.id,
      },
      {
        id: childId2,
        action: `${current.action || current.id}-2`,
        wins: 0,
        visits: 0,
        children: [],
        parentId: current.id,
      },
    ];
    expandedNodeId = current.id;
  }

  // === SIMULATION ===
  const simulationResult = Math.random() > 0.5;

  // === BACKPROPAGATION ===
  for (const nodeId of selectedPath) {
    const node = findNodeById(newRoot, nodeId);
    if (node) {
      node.visits += 1;
      if (simulationResult) {
        node.wins += 1;
      }
    }
  }

  return {
    root: newRoot,
    result: {
      selectedPath,
      expandedNodeId,
      simulationResult,
      ucb1Values,
    },
  };
}
