'use client';

import { useState, useEffect, useRef } from 'react';

const GRID_SIZE = 8;
const TILE_SIZE = 4;
const NUM_TILES = (GRID_SIZE / TILE_SIZE) * (GRID_SIZE / TILE_SIZE); // 4
const COLS_PER_GRID = GRID_SIZE / TILE_SIZE; // 2

const CELL_PX = 30;
const GAP = 2;

function isTileCell(r: number, c: number, tileIdx: number): boolean {
  const tr = Math.floor(tileIdx / COLS_PER_GRID);
  const tc = tileIdx % COLS_PER_GRID;
  return (
    r >= tr * TILE_SIZE &&
    r < (tr + 1) * TILE_SIZE &&
    c >= tc * TILE_SIZE &&
    c < (tc + 1) * TILE_SIZE
  );
}

export default function TilingAnimation() {
  const [tileIdx, setTileIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const tileRow = Math.floor(tileIdx / COLS_PER_GRID);
  const tileCol = tileIdx % COLS_PER_GRID;

  function doStep() {
    setTileIdx((i) => (i + 1) % NUM_TILES);
  }

  function doReset() {
    setTileIdx(0);
    setPlaying(false);
  }

  useEffect(() => {
    if (playing) {
      intervalRef.current = setInterval(doStep, 1500);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [playing]);

  const svgSize = GRID_SIZE * (CELL_PX + GAP) - GAP;

  return (
    <div className="rounded-2xl border border-white/10 bg-surface p-6 space-y-6">
      <div className="text-sm font-semibold text-accent-attention">
        Flash Attention — Tiling Animation
      </div>

      <div className="flex flex-wrap gap-8 items-start">
        {/* Grid */}
        <div className="flex flex-col gap-2">
          <div className="text-xs text-text-secondary/70 font-mono mb-1">
            Full QKᵀ matrix (8×8 = 64 elements)
          </div>
          <svg
            width={svgSize + 4}
            height={svgSize + 4}
            viewBox={`-2 -2 ${svgSize + 4} ${svgSize + 4}`}
          >
            {Array.from({ length: GRID_SIZE }, (_, r) =>
              Array.from({ length: GRID_SIZE }, (_, c) => {
                const inTile = isTileCell(r, c, tileIdx);
                return (
                  <rect
                    key={`${r}-${c}`}
                    x={c * (CELL_PX + GAP)}
                    y={r * (CELL_PX + GAP)}
                    width={CELL_PX}
                    height={CELL_PX}
                    rx={3}
                    fill={inTile ? 'rgba(251,191,36,0.35)' : 'rgba(15,23,42,0.8)'}
                    stroke={inTile ? '#fbbf24' : '#1e293b'}
                    strokeWidth={inTile ? 1.5 : 0.5}
                    style={{ transition: 'fill 0.3s, stroke 0.3s' }}
                  />
                );
              })
            )}
            {/* Tile outline */}
            <rect
              x={tileCol * TILE_SIZE * (CELL_PX + GAP) - 2}
              y={tileRow * TILE_SIZE * (CELL_PX + GAP) - 2}
              width={TILE_SIZE * (CELL_PX + GAP) - GAP + 4}
              height={TILE_SIZE * (CELL_PX + GAP) - GAP + 4}
              rx={5}
              fill="none"
              stroke="#fbbf24"
              strokeWidth={2.5}
              strokeDasharray="6,3"
              style={{ transition: 'x 0.4s ease, y 0.4s ease' }}
            />
          </svg>
          <div className="text-xs font-mono text-amber-400 mt-1">
            SRAM window: 4×4 tile (16 values)
          </div>
        </div>

        {/* Status + Memory panels */}
        <div className="flex flex-col gap-4 min-w-[230px]">
          {/* Status */}
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 space-y-2">
            <div className="text-xs font-semibold text-amber-400 uppercase tracking-wide">
              Current Tile
            </div>
            <div className="font-mono text-sm text-white">
              Processing block (i={tileRow}, j={tileCol})
            </div>
            <div className="font-mono text-xs text-amber-300">
              Q{tileRow + 1} × K{tileCol + 1}ᵀ
            </div>
            <div className="text-xs text-text-secondary/50 mt-1">
              Tile {tileIdx + 1} of {NUM_TILES}
            </div>
          </div>

          {/* Memory panel */}
          <div className="rounded-xl border border-white/10 bg-black/20 p-4 space-y-3">
            <div className="text-xs font-semibold text-text-secondary uppercase tracking-wide">
              Memory Usage
            </div>

            {/* HBM */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-blue-400 font-semibold">HBM (GPU RAM)</span>
                <span className="text-text-secondary/50">O(n)</span>
              </div>
              <div className="text-xs text-text-secondary/60 mb-1">
                O, l, m vectors — no full matrix
              </div>
              <div className="h-4 bg-black/30 rounded overflow-hidden">
                <div className="h-full bg-blue-500/60 rounded" style={{ width: '12.5%' }} />
              </div>
              <div className="text-xs text-text-secondary/40 font-mono">8 values (O vector)</div>
            </div>

            {/* SRAM */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-amber-400 font-semibold">SRAM (on-chip)</span>
                <span className="text-text-secondary/50">tile</span>
              </div>
              <div className="text-xs text-text-secondary/60 mb-1">
                Current tile loaded
              </div>
              <div className="h-4 bg-black/30 rounded overflow-hidden">
                <div className="h-full bg-amber-500/70 rounded" style={{ width: '100%' }} />
              </div>
              <div className="text-xs text-text-secondary/40 font-mono">16 values (4×4 tile)</div>
            </div>

            {/* Comparison */}
            <div className="border-t border-white/10 pt-2 space-y-1">
              <div className="text-xs text-red-400/80 font-mono">
                Standard: O(n²) = 64 values
              </div>
              <div className="text-xs text-green-400/80 font-mono">
                Flash: O(n) = 8 values
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex gap-3 items-center border-t border-white/10 pt-4">
        <button
          onClick={() => setPlaying((p) => !p)}
          className="px-4 py-2 rounded-lg bg-amber-500/20 border border-amber-500/40 text-amber-300 text-sm font-medium hover:bg-amber-500/30 transition-colors"
        >
          {playing ? 'Pause' : 'Play'}
        </button>
        <button
          onClick={() => {
            setPlaying(false);
            doStep();
          }}
          className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-text-secondary text-sm hover:bg-white/10 transition-colors"
        >
          Step →
        </button>
        <button
          onClick={doReset}
          className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-text-secondary text-sm hover:bg-white/10 transition-colors"
        >
          Reset
        </button>
        <span className="text-xs text-text-secondary/50 ml-2">1.5s per step when playing</span>
      </div>
    </div>
  );
}
