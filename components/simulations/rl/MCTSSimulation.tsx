'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import {
  createRoot,
  mctsIteration,
  computeUCB1,
  MCTSNode,
  MCTSIterationResult,
} from '@/lib/algorithms/mcts';

// ---- SVG Tree Visualization ----

interface NodeLayout {
  id: string;
  x: number;
  y: number;
  node: MCTSNode;
}

const NODE_R = 26;
const LEVEL_H = 100;

function layoutTree(root: MCTSNode, svgWidth: number): NodeLayout[] {
  const layouts: NodeLayout[] = [];

  function recurse(node: MCTSNode, depth: number, left: number, right: number) {
    const cx = (left + right) / 2;
    const cy = depth * LEVEL_H + 50;
    layouts.push({ id: node.id, x: cx, y: cy, node });

    if (node.children.length > 0) {
      const slotW = (right - left) / node.children.length;
      node.children.forEach((child, i) => {
        recurse(child, depth + 1, left + i * slotW, left + (i + 1) * slotW);
      });
    }
  }

  recurse(root, 0, 0, svgWidth);
  return layouts;
}

function nodeColor(node: MCTSNode): string {
  if (node.visits === 0) return '#334155'; // unvisited
  const rate = node.wins / node.visits;
  // Red (#f87171) -> Green (#4ade80)
  const r = Math.round(248 + (74 - 248) * rate);
  const g = Math.round(113 + (222 - 113) * rate);
  const b = Math.round(113 + (128 - 113) * rate);
  return `rgb(${r},${g},${b})`;
}

function maxDepth(node: MCTSNode): number {
  if (node.children.length === 0) return 0;
  return 1 + Math.max(...node.children.map(maxDepth));
}

interface TreeSVGProps {
  root: MCTSNode;
  lastResult: MCTSIterationResult | null;
  c: number;
}

function TreeSVG({ root, lastResult, c }: TreeSVGProps) {
  const svgWidth = 520;
  const depth = Math.min(maxDepth(root), 3);
  const svgHeight = (depth + 1) * LEVEL_H + 60;

  const layouts = layoutTree(root, svgWidth);
  const layoutMap = new Map(layouts.map(l => [l.id, l]));

  const selectedSet = new Set(lastResult?.selectedPath ?? []);
  const expandedId = lastResult?.expandedNodeId ?? null;

  function drawEdges(node: MCTSNode, parentLayout: NodeLayout | null) {
    if (!parentLayout) return null;
    const myLayout = layoutMap.get(node.id);
    if (!myLayout) return null;
    const isSelected =
      selectedSet.has(node.id) && selectedSet.has(parentLayout.id);
    return (
      <line
        key={`edge-${node.id}`}
        x1={parentLayout.x}
        y1={parentLayout.y + NODE_R}
        x2={myLayout.x}
        y2={myLayout.y - NODE_R}
        stroke={isSelected ? '#60a5fa' : '#475569'}
        strokeWidth={isSelected ? 2.5 : 1.5}
        strokeOpacity={0.8}
      />
    );
  }

  function collectEdges(node: MCTSNode, parent: MCTSNode | null): React.ReactNode[] {
    const result: React.ReactNode[] = [];
    if (parent) {
      const edge = drawEdges(node, layoutMap.get(parent.id) ?? null);
      if (edge) result.push(edge);
    }
    node.children.forEach(child => {
      result.push(...collectEdges(child, node));
    });
    return result;
  }

  return (
    <svg
      width="100%"
      viewBox={`0 0 ${svgWidth} ${svgHeight}`}
      className="overflow-visible"
    >
      {/* Edges */}
      {collectEdges(root, null)}

      {/* Nodes */}
      {layouts.map(({ id, x, y, node }) => {
        const isSelected = selectedSet.has(id);
        const isExpanded = id === expandedId;
        const r = NODE_R + Math.min(Math.sqrt(node.visits) * 2, 8);
        const fill = nodeColor(node);

        return (
          <g key={id}>
            {/* Glow effect for selected / expanded */}
            {(isSelected || isExpanded) && (
              <circle
                cx={x}
                cy={y}
                r={r + 6}
                fill="none"
                stroke={isExpanded ? '#4ade80' : '#60a5fa'}
                strokeWidth={2.5}
                strokeOpacity={0.7}
              />
            )}

            {/* Node circle */}
            <circle cx={x} cy={y} r={r} fill={fill} stroke="#1e293b" strokeWidth={2} />

            {/* wins/visits */}
            <text
              x={x}
              y={y - 2}
              textAnchor="middle"
              dominantBaseline="middle"
              fill="#0f172a"
              fontSize={11}
              fontWeight="bold"
              fontFamily="JetBrains Mono, monospace"
            >
              {node.visits > 0 ? `${node.wins}/${node.visits}` : '0/0'}
            </text>

            {/* Action label above */}
            {node.action && (
              <text
                x={x}
                y={y - r - 8}
                textAnchor="middle"
                fill="#94a3b8"
                fontSize={10}
                fontFamily="Inter, sans-serif"
              >
                {node.action}
              </text>
            )}

            {/* Root label */}
            {id === 'root' && (
              <text
                x={x}
                y={y - r - 8}
                textAnchor="middle"
                fill="#94a3b8"
                fontSize={10}
                fontFamily="Inter, sans-serif"
              >
                root
              </text>
            )}

            {/* UCB1 below the node */}
            {node.parentId !== null && node.visits > 0 && (
              <text
                x={x}
                y={y + r + 12}
                textAnchor="middle"
                fill="#64748b"
                fontSize={9}
                fontFamily="JetBrains Mono, monospace"
              >
                {`UCB1=${computeUCB1(node.wins, node.visits, layouts.find(l => l.id === node.parentId)?.node.visits ?? 1, c).toFixed(2)}`}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

// ---- Phase Indicator ----

type Phase = 'selection' | 'expansion' | 'simulation' | 'backprop';

const PHASES: { id: Phase; label: string; desc: string; color: string }[] = [
  { id: 'selection', label: 'Selection', desc: 'Traversing tree using UCB1', color: 'bg-blue-500/20 text-blue-400 border-blue-500/40' },
  { id: 'expansion', label: 'Expansion', desc: 'Adding new node', color: 'bg-green-500/20 text-green-400 border-green-500/40' },
  { id: 'simulation', label: 'Simulation', desc: 'Random rollout...', color: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/40' },
  { id: 'backprop', label: 'Backprop', desc: 'Updating wins/visits', color: 'bg-purple-500/20 text-purple-400 border-purple-500/40' },
];

function PhaseIndicator({ active }: { active: Phase | null }) {
  return (
    <div className="flex flex-wrap gap-2">
      {PHASES.map(phase => {
        const isActive = active === phase.id;
        return (
          <div
            key={phase.id}
            className={`rounded-lg border px-3 py-2 text-xs transition-all duration-300 ${
              isActive
                ? phase.color + ' shadow-lg'
                : 'border-white/10 bg-black/10 text-text-secondary opacity-50'
            }`}
          >
            <div className="font-semibold">{phase.label}</div>
            <div className="mt-0.5 opacity-80">{phase.desc}</div>
          </div>
        );
      })}
    </div>
  );
}

// ---- Main Component ----

export default function MCTSSimulation() {
  const [root, setRoot] = useState<MCTSNode>(() => createRoot());
  const [explorationC, setExplorationC] = useState(1.414);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [lastResult, setLastResult] = useState<MCTSIterationResult | null>(null);
  const [iteration, setIteration] = useState(0);
  const [activePhase, setActivePhase] = useState<Phase | null>(null);

  const playRef = useRef(isPlaying);
  playRef.current = isPlaying;

  const rootRef = useRef(root);
  rootRef.current = root;

  const handleStep = useCallback(() => {
    const { root: newRoot, result } = mctsIteration(rootRef.current, explorationC);
    setRoot(newRoot);
    setLastResult(result);
    setIteration(i => i + 1);

    // Animate phases briefly
    setActivePhase('selection');
    setTimeout(() => setActivePhase('expansion'), 200 / speed);
    setTimeout(() => setActivePhase('simulation'), 400 / speed);
    setTimeout(() => setActivePhase('backprop'), 600 / speed);
    setTimeout(() => setActivePhase(null), 900 / speed);
  }, [explorationC, speed]);

  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      handleStep();
    }, Math.max(400, 1200 / speed));
    return () => clearInterval(interval);
  }, [isPlaying, speed, handleStep]);

  const handleReset = () => {
    setRoot(createRoot());
    setLastResult(null);
    setIteration(0);
    setIsPlaying(false);
    setActivePhase(null);
  };

  // UCB1 panel for root's children
  const rootChildren = root.children;
  const rootVisits = root.visits;
  const selectedId = lastResult?.selectedPath[lastResult.selectedPath.length - 1] ?? null;

  return (
    <div className="rounded-2xl border border-white/10 bg-surface p-6 space-y-6">
      {/* Phase Indicator */}
      <PhaseIndicator active={activePhase} />

      {/* Tree Visualization */}
      <div className="rounded-xl border border-white/10 bg-black/20 p-4">
        <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-text-secondary">
          Search Tree — Iteration {iteration}
        </div>
        <div className="overflow-x-auto">
          <TreeSVG root={root} lastResult={lastResult} c={explorationC} />
        </div>
        <div className="mt-2 flex flex-wrap gap-4 text-xs text-text-secondary">
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-3 w-3 rounded-full bg-blue-400/60 border border-blue-400" />
            Selected path
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-3 w-3 rounded-full bg-green-400/60 border border-green-400" />
            Expanded node
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-3 w-3 rounded-full bg-red-400" />
            Low win rate
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-3 w-3 rounded-full bg-green-400" />
            High win rate
          </span>
        </div>
      </div>

      {/* UCB1 Computation Panel */}
      {lastResult && (
        <div className="rounded-xl border border-white/10 bg-black/30 p-5">
          <div className="mb-3 text-xs font-semibold uppercase tracking-wide text-text-secondary">
            UCB1 Computation — Iteration {iteration} &nbsp;|&nbsp; c = {explorationC.toFixed(3)}
          </div>
          <pre className="font-mono text-xs text-text-secondary whitespace-pre-wrap leading-relaxed">
{rootChildren.map(child => {
  const ucb = computeUCB1(child.wins, child.visits, rootVisits, explorationC);
  const isSelected = child.id === selectedId;
  const exploitation = child.visits > 0 ? child.wins / child.visits : 0;
  const exploration =
    child.visits > 0
      ? explorationC * Math.sqrt(Math.log(rootVisits) / child.visits)
      : Infinity;
  return (
    `UCB1(${child.action || child.id}): w=${child.wins}, n=${child.visits}, N=${rootVisits}` +
    (child.visits > 0
      ? `\n  = ${exploitation.toFixed(3)} + ${explorationC.toFixed(3)} × √(ln(${rootVisits})/${child.visits})\n` +
        `  = ${exploitation.toFixed(3)} + ${exploration.toFixed(3)}\n` +
        `  = ${ucb.toFixed(3)}`
      : `\n  = ∞ (unvisited)`) +
    (isSelected ? '  ← SELECTED' : '') +
    '\n'
  );
}).join('\n')}
          </pre>
          <div className="mt-2 text-xs text-text-secondary">
            Last simulation: {lastResult.simulationResult ? '✓ Win' : '✗ Loss'} &nbsp;|&nbsp;
            Expanded: {lastResult.expandedNodeId ?? 'none'}
          </div>
        </div>
      )}

      {/* Controls */}
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs text-text-secondary block mb-1">
              Exploration constant c = {explorationC.toFixed(3)}
            </label>
            <input
              type="range"
              min={0.5}
              max={3.0}
              step={0.01}
              value={explorationC}
              onChange={e => setExplorationC(parseFloat(e.target.value))}
              className="w-full accent-emerald-400"
            />
            <div className="flex justify-between text-xs text-text-secondary mt-0.5">
              <span>0.5 (exploit)</span>
              <span>3.0 (explore)</span>
            </div>
          </div>
          <div>
            <label className="text-xs text-text-secondary block mb-1">
              Speed = {speed}x
            </label>
            <input
              type="range"
              min={1}
              max={5}
              step={1}
              value={speed}
              onChange={e => setSpeed(parseInt(e.target.value))}
              className="w-full accent-emerald-400"
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsPlaying(p => !p)}
            className="rounded-lg bg-accent-rl/20 px-5 py-2 text-sm font-medium text-accent-rl transition-colors hover:bg-accent-rl/30"
          >
            {isPlaying ? 'Pause' : 'Play'}
          </button>
          <button
            onClick={handleStep}
            disabled={isPlaying}
            className="rounded-lg bg-white/5 px-5 py-2 text-sm font-medium text-text-secondary transition-colors hover:bg-white/10 disabled:opacity-40"
          >
            Step
          </button>
          <button
            onClick={handleReset}
            className="rounded-lg bg-white/5 px-5 py-2 text-sm font-medium text-text-secondary transition-colors hover:bg-white/10"
          >
            Reset
          </button>
          <span className="text-xs text-text-secondary">
            Root visits: {root.visits}
          </span>
        </div>
      </div>
    </div>
  );
}
