'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import GridWorldCanvas from './GridWorldCanvas';
import PlayPauseStep from '@/components/controls/PlayPauseStep';
import ParamSlider from '@/components/controls/ParamSlider';
import SpeedControl from '@/components/controls/SpeedControl';
import ResetButton from '@/components/controls/ResetButton';
import { createCliffWorld } from '@/lib/utils/grid-world';
import {
  initQLearning,
  qLearningStep,
  QLearningState,
  QLearningParams,
} from '@/lib/algorithms/q-learning';
import {
  initSARSA,
  sarsaStep,
  SARSAState,
  SARSAParams,
} from '@/lib/algorithms/sarsa';

const world = createCliffWorld();

export default function SarsaSimulation() {
  const [qlState, setQlState] = useState<QLearningState>(() => initQLearning(world));
  const [sarsaState, setSarsaState] = useState<SARSAState>(() => initSARSA(world));
  const [params, setParams] = useState<QLearningParams & SARSAParams>({
    alpha: 0.5,
    gamma: 0.9,
    epsilon: 0.1,
  });
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(5);
  const [showArrows, setShowArrows] = useState(true);
  const [showQValues, setShowQValues] = useState(false);

  const paramsRef = useRef(params);
  paramsRef.current = params;

  const handleStep = useCallback(() => {
    setQlState(prev => {
      let next = qLearningStep(prev, world, paramsRef.current);
      if (next.done) {
        next = {
          ...initQLearning(world),
          qTable: next.qTable,
          episode: next.episode + 1,
          totalReward: next.totalReward,
        };
      }
      return next;
    });

    setSarsaState(prev => {
      let next = sarsaStep(prev, world, paramsRef.current);
      if (next.done) {
        // Start new SARSA episode — need to pick next action from new start
        const newState = initSARSA(world);
        next = {
          ...newState,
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
    const interval = setInterval(handleStep, Math.max(20, 1000 / speed));
    return () => clearInterval(interval);
  }, [isPlaying, speed, handleStep]);

  const handleReset = () => {
    setIsPlaying(false);
    setQlState(initQLearning(world));
    setSarsaState(initSARSA(world));
  };

  const canvasSize = 480;

  return (
    <div className="rounded-2xl border border-white/10 bg-surface p-6 space-y-6">
      {/* Controls row */}
      <div className="flex flex-wrap items-center gap-3">
        <PlayPauseStep
          isPlaying={isPlaying}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onStep={handleStep}
        />
        <ResetButton onReset={handleReset} />
        <SpeedControl speed={speed} onSpeedChange={setSpeed} />
        <div className="flex gap-2 ml-auto">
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
      </div>

      {/* Shared params */}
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

      {/* Side-by-side canvases */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Q-Learning */}
        <div className="flex flex-col items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-red-400" />
            <h3 className="font-semibold text-text-primary">Q-Learning (off-policy)</h3>
          </div>
          <GridWorldCanvas
            world={world}
            agentPos={qlState.currentPos}
            qTable={qlState.qTable}
            showArrows={showArrows}
            showQValues={showQValues}
            size={canvasSize}
          />
          <div className="flex gap-6 text-sm">
            <div className="text-center">
              <div className="text-text-secondary text-xs uppercase tracking-wide">Episode</div>
              <div className="font-mono text-lg text-text-primary">{qlState.episode}</div>
            </div>
            <div className="text-center">
              <div className="text-text-secondary text-xs uppercase tracking-wide">Step</div>
              <div className="font-mono text-lg text-text-primary">{qlState.stepInEpisode}</div>
            </div>
            <div className="text-center">
              <div className="text-text-secondary text-xs uppercase tracking-wide">Ep. Reward</div>
              <div className="font-mono text-lg text-red-300">{qlState.episodeReward.toFixed(0)}</div>
            </div>
          </div>
        </div>

        {/* SARSA */}
        <div className="flex flex-col items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-blue-400" />
            <h3 className="font-semibold text-text-primary">SARSA (on-policy)</h3>
          </div>
          <GridWorldCanvas
            world={world}
            agentPos={sarsaState.currentPos}
            qTable={sarsaState.qTable}
            showArrows={showArrows}
            showQValues={showQValues}
            size={canvasSize}
          />
          <div className="flex gap-6 text-sm">
            <div className="text-center">
              <div className="text-text-secondary text-xs uppercase tracking-wide">Episode</div>
              <div className="font-mono text-lg text-text-primary">{sarsaState.episode}</div>
            </div>
            <div className="text-center">
              <div className="text-text-secondary text-xs uppercase tracking-wide">Step</div>
              <div className="font-mono text-lg text-text-primary">{sarsaState.stepInEpisode}</div>
            </div>
            <div className="text-center">
              <div className="text-text-secondary text-xs uppercase tracking-wide">Ep. Reward</div>
              <div className="font-mono text-lg text-blue-300">{sarsaState.episodeReward.toFixed(0)}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Explanation note */}
      <div className="rounded-xl border border-yellow-500/20 bg-yellow-500/5 p-4 text-sm text-text-secondary">
        <span className="font-semibold text-yellow-300">Cliff World behavior:</span>{' '}
        <span className="text-red-300">Q-Learning</span> tends to learn the cliff-edge path (shorter but risky — the optimal path if the agent were always greedy).{' '}
        <span className="text-blue-300">SARSA</span> learns a safer path away from the cliff because it accounts for the random exploration actions it will actually take.
        Run many episodes to see the difference emerge.
      </div>

      {/* Legend */}
      <div className="rounded-xl border border-white/10 bg-black/10 p-3">
        <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-text-secondary">Legend</div>
        <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-text-secondary">
          <div className="flex items-center gap-2">
            <span className="inline-block h-3 w-3 rounded-sm bg-[#34d399]" /> Start (bottom-left)
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-block h-3 w-3 rounded-sm bg-[#facc15]" /> Goal (bottom-right, +10)
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-block h-3 w-3 rounded-sm bg-[#f87171]" /> Cliff (−100, reset)
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-block h-3 w-3 rounded-full bg-white" /> Agent
          </div>
        </div>
      </div>
    </div>
  );
}
