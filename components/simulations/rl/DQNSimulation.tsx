'use client';

import { useState } from 'react';
import {
  initDQN,
  forward,
  computeLoss,
  DQNState,
  ForwardResult,
  Transition,
} from '@/lib/algorithms/dqn';
import NeuralNetworkViz from './NeuralNetworkViz';
import ReplayBufferViz from './ReplayBufferViz';

const CAPACITY = 16;
const GAMMA = 0.9;

// Preset states to cycle through
const PRESET_STATES = [
  [1.0, 0.5],
  [0.2, 0.8],
  [0.6, 0.3],
  [0.9, 0.1],
  [0.4, 0.7],
];

interface LossInfo {
  prediction: number;
  targetValue: number;
  tdError: number;
  loss: number;
  sampledTransition: Transition;
}

export default function DQNSimulation() {
  const [dqnState, setDqnState] = useState<DQNState>(() => initDQN());
  const [inputState, setInputState] = useState<number[]>([1.0, 0.5]);
  const [stateIdx, setStateIdx] = useState(0);
  const [lastForward, setLastForward] = useState<ForwardResult | null>(null);
  const [lastLoss, setLastLoss] = useState<LossInfo | null>(null);
  const [lastSampledIndices, setLastSampledIndices] = useState<number[]>([]);

  const handleStep = () => {
    setDqnState(prev => {
      // 1. Forward pass on current inputState
      const fwd = forward(prev.onlineNet, inputState);

      // 2. Choose action (argmax)
      const action = fwd.output[0] >= fwd.output[1] ? 0 : 1;

      // 3. Reward: Left=1.0, Right=0.5
      const reward = action === 0 ? 1.0 : 0.5;

      // 4. Next state: cycle through preset states
      const nextStateIdx = (stateIdx + 1) % PRESET_STATES.length;
      const nextState = PRESET_STATES[nextStateIdx];

      // 5. Add transition
      const newTransition: Transition = {
        state: inputState,
        action,
        reward,
        nextState,
        done: false,
      };

      // Replay buffer (capped at capacity)
      const newBuffer = [...prev.replayBuffer, newTransition].slice(-CAPACITY);

      // 6. Compute loss if buffer large enough
      let lossInfo: LossInfo | null = null;
      const newSampledIndices: number[] = [];

      if (newBuffer.length >= 4) {
        // Sample a random transition
        const sampleIdx = Math.floor(Math.random() * newBuffer.length);
        const sampled = newBuffer[sampleIdx];
        const loss = computeLoss(prev.onlineNet, prev.targetNet, sampled, GAMMA);
        lossInfo = { ...loss, sampledTransition: sampled };
        newSampledIndices.push(sampleIdx);
      }

      setLastForward(fwd);
      setLastLoss(lossInfo);
      setLastSampledIndices(newSampledIndices);

      // Advance input state for next step
      const nextInputIdx = nextStateIdx;
      setInputState(PRESET_STATES[nextInputIdx]);
      setStateIdx(nextInputIdx);

      return {
        ...prev,
        replayBuffer: newBuffer,
        step: prev.step + 1,
      };
    });
  };

  const handleReset = () => {
    setDqnState(initDQN());
    setInputState([1.0, 0.5]);
    setStateIdx(0);
    setLastForward(null);
    setLastLoss(null);
    setLastSampledIndices([]);
  };

  const net = dqnState.onlineNet;
  const action = lastForward
    ? (lastForward.output[0] >= lastForward.output[1] ? 0 : 1)
    : undefined;

  return (
    <div className="rounded-2xl border border-white/10 bg-surface p-6 space-y-6">
      {/* Neural Network Visualization */}
      <div>
        <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-text-secondary">
          Online Network — Forward Pass
        </div>
        <div className="flex justify-center">
          <NeuralNetworkViz
            forwardResult={lastForward}
            w1={net.w1}
            b1={net.b1}
            w2={net.w2}
            b2={net.b2}
            selectedAction={action}
          />
        </div>
      </div>

      {/* Main panels */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Computation panel */}
        <div className="rounded-xl border border-white/10 bg-black/20 p-4">
          <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-text-secondary">
            Step Computation
          </div>
          {lastForward ? (
            <pre className="font-mono text-xs text-text-secondary whitespace-pre-wrap leading-relaxed">
{`Forward pass: state = [${lastForward.input.map(v => v.toFixed(2)).join(', ')}]
Hidden pre-act: [${lastForward.hiddenPreActivation.map(v => v.toFixed(2)).join(', ')}]
Hidden (ReLU):  [${lastForward.hiddenActivation.map(v => v.toFixed(2)).join(', ')}]
Q-values:       Q(Left)=${lastForward.output[0].toFixed(4)}, Q(Right)=${lastForward.output[1].toFixed(4)}
Action chosen:  ${action === 0 ? 'Left' : 'Right'} (argmax)
Reward:         ${action === 0 ? '1.0 (Left)' : '0.5 (Right)'}
${lastLoss ? `
TD Target: r + γ × max Q(s') = ${lastLoss.sampledTransition.reward.toFixed(1)} + ${GAMMA} × ${((lastLoss.targetValue - lastLoss.sampledTransition.reward) / GAMMA).toFixed(4)} = ${lastLoss.targetValue.toFixed(4)}
Prediction: Q(s, ${lastLoss.sampledTransition.action === 0 ? 'Left' : 'Right'}) = ${lastLoss.prediction.toFixed(4)}
TD Error: ${lastLoss.targetValue.toFixed(4)} − ${lastLoss.prediction.toFixed(4)} = ${lastLoss.tdError.toFixed(4)}
Loss: (${lastLoss.tdError.toFixed(4)})² = ${lastLoss.loss.toFixed(4)}` : `
Buffer: ${dqnState.replayBuffer.length}/${CAPACITY} — need 4 to compute loss`}`}
            </pre>
          ) : (
            <p className="text-sm italic text-text-secondary">
              Press Step to run a forward pass...
            </p>
          )}
        </div>

        {/* Replay buffer */}
        <div className="space-y-3">
          <ReplayBufferViz
            buffer={dqnState.replayBuffer}
            capacity={CAPACITY}
            lastSampledIndices={lastSampledIndices}
          />
          <div className="rounded-xl border border-white/10 bg-black/10 p-3 text-xs text-text-secondary">
            <div className="font-semibold text-text-primary mb-1">Step: {dqnState.step}</div>
            <div>Buffer fills with transitions (s, a, r, s&apos;). Once ≥4 entries, a random transition is sampled to compute the TD loss.</div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-3">
        <button
          onClick={handleStep}
          className="rounded-lg bg-accent-rl/20 px-5 py-2 text-sm font-medium text-accent-rl transition-colors hover:bg-accent-rl/30"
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
          Current input: [{inputState.map(v => v.toFixed(2)).join(', ')}]
        </span>
      </div>
    </div>
  );
}
