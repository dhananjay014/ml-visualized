'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import GridWorldCanvas from './GridWorldCanvas';
import PlayPauseStep from '@/components/controls/PlayPauseStep';
import ParamSlider from '@/components/controls/ParamSlider';
import SpeedControl from '@/components/controls/SpeedControl';
import ResetButton from '@/components/controls/ResetButton';
import { createGridWorld } from '@/lib/utils/grid-world';
import {
  initQLearning,
  qLearningStep,
  QLearningState,
  QLearningParams,
} from '@/lib/algorithms/q-learning';

const world = createGridWorld();

export default function QLearningSimulation() {
  const [simState, setSimState] = useState<QLearningState>(() => initQLearning(world));
  const [params, setParams] = useState<QLearningParams>({ alpha: 0.5, gamma: 0.9, epsilon: 0.3 });
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(2);
  const [showArrows, setShowArrows] = useState(true);
  const [showQValues, setShowQValues] = useState(true);

  const simStateRef = useRef(simState);
  const paramsRef = useRef(params);
  simStateRef.current = simState;
  paramsRef.current = params;

  const handleStep = useCallback(() => {
    setSimState(prev => {
      let next = qLearningStep(prev, world, paramsRef.current);
      if (next.done) {
        // Start new episode
        next = {
          ...initQLearning(world),
          qTable: next.qTable,
          episode: next.episode + 1,
          totalReward: next.totalReward,
        };
      }
      return next;
    });
  }, []);

  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(handleStep, Math.max(50, 1000 / speed));
    return () => clearInterval(interval);
  }, [isPlaying, speed, handleStep]);

  const handleReset = () => {
    setIsPlaying(false);
    setSimState(initQLearning(world));
  };

  const lastEntry = simState.history[simState.history.length - 1];

  return (
    <div className="rounded-2xl border border-white/10 bg-surface p-6">
      <div className="flex flex-col gap-6 lg:flex-row">
        {/* Canvas */}
        <div className="flex flex-col items-center gap-4">
          <GridWorldCanvas
            world={world}
            agentPos={simState.currentPos}
            qTable={simState.qTable}
            showArrows={showArrows}
            showQValues={showQValues}
            size={320}
          />

          {/* Toggle buttons */}
          <div className="flex gap-2">
            <button
              onClick={() => setShowArrows(v => !v)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                showArrows ? 'bg-accent-rl/20 text-accent-rl' : 'bg-white/5 text-text-secondary'
              }`}
            >
              Policy Arrows
            </button>
            <button
              onClick={() => setShowQValues(v => !v)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                showQValues ? 'bg-accent-rl/20 text-accent-rl' : 'bg-white/5 text-text-secondary'
              }`}
            >
              Q-Values
            </button>
          </div>

          {/* Stats */}
          <div className="flex gap-6 text-sm">
            <div className="text-center">
              <div className="text-text-secondary text-xs uppercase tracking-wide">Episode</div>
              <div className="font-mono text-lg text-text-primary">{simState.episode}</div>
            </div>
            <div className="text-center">
              <div className="text-text-secondary text-xs uppercase tracking-wide">Step</div>
              <div className="font-mono text-lg text-text-primary">{simState.stepInEpisode}</div>
            </div>
            <div className="text-center">
              <div className="text-text-secondary text-xs uppercase tracking-wide">Ep. Reward</div>
              <div className="font-mono text-lg text-text-primary">{simState.episodeReward.toFixed(0)}</div>
            </div>
          </div>
        </div>

        {/* Controls & Info */}
        <div className="flex flex-1 flex-col gap-5">
          {/* Playback controls */}
          <div className="flex flex-wrap items-center gap-3">
            <PlayPauseStep
              isPlaying={isPlaying}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onStep={handleStep}
            />
            <ResetButton onReset={handleReset} />
            <SpeedControl speed={speed} onSpeedChange={setSpeed} />
          </div>

          {/* Parameter sliders */}
          <div className="flex flex-col gap-3">
            <ParamSlider
              label="Alpha (α)"
              min={0.01}
              max={1}
              step={0.01}
              value={params.alpha}
              onChange={v => setParams(p => ({ ...p, alpha: v }))}
            />
            <ParamSlider
              label="Gamma (γ)"
              min={0.1}
              max={1}
              step={0.01}
              value={params.gamma}
              onChange={v => setParams(p => ({ ...p, gamma: v }))}
            />
            <ParamSlider
              label="Epsilon (ε)"
              min={0}
              max={1}
              step={0.01}
              value={params.epsilon}
              onChange={v => setParams(p => ({ ...p, epsilon: v }))}
            />
          </div>

          {/* Live computation display */}
          <div className="rounded-xl border border-white/10 bg-black/20 p-4">
            <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-text-secondary">
              Live Computation (last step)
            </div>
            {lastEntry ? (
              <div className="font-mono text-sm space-y-1">
                <div className="text-text-secondary">
                  <span className="text-green-300">Q(s,a)</span>
                  {' = '}
                  <span className="text-yellow-300">{lastEntry.qBefore.toFixed(3)}</span>
                </div>
                <div className="text-text-secondary">
                  TD error: <span className="text-blue-300">r</span>
                  {' + γ·max Q(s\',a\') − Q(s,a)'}
                </div>
                <div className="pl-4 text-text-secondary">
                  {'= '}
                  <span className="text-blue-300">{lastEntry.reward}</span>
                  {' + '}
                  <span className="text-text-primary">{params.gamma.toFixed(2)}</span>
                  {' × ('}
                  <span className="text-text-primary">
                    {((lastEntry.qAfter - lastEntry.qBefore) / params.alpha + lastEntry.qBefore - lastEntry.reward).toFixed(3)}
                  </span>
                  {') − '}
                  <span className="text-yellow-300">{lastEntry.qBefore.toFixed(3)}</span>
                  {' = '}
                  <span className={lastEntry.tdError >= 0 ? 'text-green-300' : 'text-red-300'}>
                    {lastEntry.tdError.toFixed(3)}
                  </span>
                </div>
                <div className="border-t border-white/10 pt-1 text-text-secondary">
                  New Q: <span className="text-green-300 font-semibold">{lastEntry.qAfter.toFixed(3)}</span>
                  <span className="text-text-secondary ml-2">
                    (Δ {(lastEntry.qAfter - lastEntry.qBefore >= 0 ? '+' : '')}{(lastEntry.qAfter - lastEntry.qBefore).toFixed(3)})
                  </span>
                </div>
              </div>
            ) : (
              <div className="text-text-secondary text-sm italic">Press play or step to see updates…</div>
            )}
          </div>

          {/* Legend */}
          <div className="rounded-xl border border-white/10 bg-black/10 p-3">
            <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-text-secondary">Legend</div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-text-secondary">
              <div className="flex items-center gap-2">
                <span className="inline-block h-3 w-3 rounded-sm bg-[#34d399]" /> Start
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-block h-3 w-3 rounded-sm bg-[#facc15]" /> Goal (+10)
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-block h-3 w-3 rounded-sm bg-[#334155]" /> Obstacle
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-block h-3 w-3 rounded-full bg-white" /> Agent
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
