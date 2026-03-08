'use client';

import { useRef, useEffect } from 'react';
import { GridWorld, stateToIndex, CellType } from '@/lib/utils/grid-world';

export interface GridWorldCanvasProps {
  world: GridWorld;
  agentPos: [number, number];
  qTable: number[][];
  showArrows: boolean;
  showQValues: boolean;
  size?: number;
}

const CELL_COLORS: Record<CellType, string> = {
  start: '#34d399',
  goal: '#facc15',
  obstacle: '#334155',
  cliff: '#f87171',
  empty: '#1e293b',
};

const ARROW_DIRS = ['up', 'down', 'left', 'right'] as const;

function drawArrow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  dir: typeof ARROW_DIRS[number],
  size: number,
  color: string
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2;

  const len = size * 0.3;
  let x1 = cx, y1 = cy, x2 = cx, y2 = cy;
  if (dir === 'up')    { y1 = cy + len / 2; y2 = cy - len / 2; }
  if (dir === 'down')  { y1 = cy - len / 2; y2 = cy + len / 2; }
  if (dir === 'left')  { x1 = cx + len / 2; x2 = cx - len / 2; }
  if (dir === 'right') { x1 = cx - len / 2; x2 = cx + len / 2; }

  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();

  // Arrowhead
  const headLen = size * 0.1;
  const angle = Math.atan2(y2 - y1, x2 - x1);
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(
    x2 - headLen * Math.cos(angle - Math.PI / 6),
    y2 - headLen * Math.sin(angle - Math.PI / 6)
  );
  ctx.lineTo(
    x2 - headLen * Math.cos(angle + Math.PI / 6),
    y2 - headLen * Math.sin(angle + Math.PI / 6)
  );
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export default function GridWorldCanvas({
  world,
  agentPos,
  qTable,
  showArrows,
  showQValues,
  size = 400,
}: GridWorldCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cellSize = size / Math.max(world.width, world.height);
    ctx.clearRect(0, 0, size, size);

    for (let r = 0; r < world.height; r++) {
      for (let c = 0; c < world.width; c++) {
        const x = c * cellSize;
        const y = r * cellSize;
        const cellType = world.grid[r][c];

        // Fill cell
        ctx.fillStyle = CELL_COLORS[cellType];
        ctx.fillRect(x, y, cellSize, cellSize);

        // Border
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1;
        ctx.strokeRect(x, y, cellSize, cellSize);

        const cx = x + cellSize / 2;
        const cy = y + cellSize / 2;
        const stateIdx = stateToIndex(world, [r, c]);

        // Draw Q-values as tiny text
        if (showQValues && qTable[stateIdx] && cellType !== 'obstacle') {
          ctx.font = `${Math.max(8, cellSize * 0.12)}px monospace`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';

          const qVals = qTable[stateIdx];
          const padding = cellSize * 0.18;

          // up (action 0)
          ctx.fillStyle = qVals[0] > 0 ? '#86efac' : qVals[0] < 0 ? '#fca5a5' : '#94a3b8';
          ctx.fillText(qVals[0].toFixed(1), cx, y + padding);

          // down (action 1)
          ctx.fillStyle = qVals[1] > 0 ? '#86efac' : qVals[1] < 0 ? '#fca5a5' : '#94a3b8';
          ctx.fillText(qVals[1].toFixed(1), cx, y + cellSize - padding);

          // left (action 2)
          ctx.fillStyle = qVals[2] > 0 ? '#86efac' : qVals[2] < 0 ? '#fca5a5' : '#94a3b8';
          ctx.fillText(qVals[2].toFixed(1), x + padding * 1.2, cy);

          // right (action 3)
          ctx.fillStyle = qVals[3] > 0 ? '#86efac' : qVals[3] < 0 ? '#fca5a5' : '#94a3b8';
          ctx.fillText(qVals[3].toFixed(1), x + cellSize - padding * 1.2, cy);
        }

        // Draw policy arrow
        if (showArrows && qTable[stateIdx] && cellType !== 'obstacle' && cellType !== 'goal') {
          const qVals = qTable[stateIdx];
          let bestAction = 0;
          let bestVal = qVals[0];
          for (let a = 1; a < qVals.length; a++) {
            if (qVals[a] > bestVal) {
              bestVal = qVals[a];
              bestAction = a;
            }
          }

          if (bestVal > 0) {
            const dir = ARROW_DIRS[bestAction];
            drawArrow(ctx, cx, cy, dir, cellSize, '#4ade80');
          } else if (bestVal === 0) {
            const dir = ARROW_DIRS[bestAction];
            drawArrow(ctx, cx, cy, dir, cellSize, '#64748b');
          }
          // negative: don't show arrow
        }
      }
    }

    // Draw agent
    const [ar, ac] = agentPos;
    const ax = ac * cellSize + cellSize / 2;
    const ay = ar * cellSize + cellSize / 2;
    const radius = cellSize * 0.3;

    // Glow
    ctx.save();
    ctx.shadowColor = 'rgba(255,255,255,0.6)';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(ax, ay, radius, 0, Math.PI * 2);
    ctx.fillStyle = 'white';
    ctx.fill();
    ctx.restore();
  }, [world, agentPos, qTable, showArrows, showQValues, size]);

  const canvasWidth = world.width * (size / Math.max(world.width, world.height));
  const canvasHeight = world.height * (size / Math.max(world.width, world.height));

  return (
    <canvas
      ref={canvasRef}
      width={canvasWidth}
      height={canvasHeight}
      className="rounded-lg border border-white/10"
      style={{ imageRendering: 'pixelated' }}
    />
  );
}
