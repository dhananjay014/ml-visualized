"use client";

import { useState } from "react";
import PageShell from "@/components/layout/PageShell";
import PlayPauseStep from "@/components/controls/PlayPauseStep";
import ParamSlider from "@/components/controls/ParamSlider";
import SpeedControl from "@/components/controls/SpeedControl";
import ResetButton from "@/components/controls/ResetButton";
import Equation from "@/components/math/Equation";
import InlineMathComponent from "@/components/math/InlineMathComponent";
import LiveComputation from "@/components/math/LiveComputation";
import NumberMorph from "@/components/animations/NumberMorph";
import AnimatedMatrix from "@/components/animations/AnimatedMatrix";
import Card from "@/components/ui/Card";
import Tabs from "@/components/ui/Tabs";

export default function TestPage() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [learningRate, setLearningRate] = useState(0.01);
  const [morphValue, setMorphValue] = useState(3.14);

  const matrixData = [
    [0.1, 0.5, -0.3],
    [0.8, -0.2, 0.4],
    [-0.1, 0.6, 0.9],
  ];

  return (
    <PageShell
      title="Component Test Page"
      subtitle="Testing all shared UI components"
      accentColor="accent-rlhf"
    >
      <div className="space-y-8">
        {/* Controls */}
        <Card accentColor="accent-rlhf">
          <h2 className="mb-4 text-lg font-semibold">Controls</h2>
          <div className="space-y-4">
            <PlayPauseStep
              isPlaying={isPlaying}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onStep={() => console.log("step")}
              onReset={() => setIsPlaying(false)}
            />
            <SpeedControl speed={speed} onSpeedChange={setSpeed} />
            <ParamSlider
              label="Learning Rate"
              min={0.001}
              max={1}
              step={0.001}
              value={learningRate}
              onChange={setLearningRate}
            />
            <ResetButton onReset={() => setLearningRate(0.01)} />
          </div>
        </Card>

        {/* Math */}
        <Card accentColor="accent-rl">
          <h2 className="mb-4 text-lg font-semibold">Math Components</h2>
          <Equation
            math="L_{PPO}(\theta) = \mathbb{E}_t \left[ \min(r_t(\theta) \hat{A}_t, \text{clip}(r_t(\theta), 1-\epsilon, 1+\epsilon) \hat{A}_t) \right]"
            accentColor="accent-rlhf"
          />
          <p className="mt-4 text-text-secondary">
            The PPO objective uses <InlineMathComponent math="\epsilon = 0.2" />{" "}
            as the clipping parameter.
          </p>
          <div className="mt-4">
            <LiveComputation
              steps={[
                { label: "Ratio", math: "r_t(\\theta) = \\frac{\\pi_\\theta(a_t|s_t)}{\\pi_{\\theta_{old}}(a_t|s_t)} = 1.05" },
                { label: "Advantage", math: "\\hat{A}_t = 0.8" },
                { label: "Result", math: "L = 0.84", highlight: true },
              ]}
            />
          </div>
        </Card>

        {/* Animations */}
        <Card accentColor="accent-attention">
          <h2 className="mb-4 text-lg font-semibold">Animation Components</h2>
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <span className="text-text-secondary">Animated number:</span>
              <span className="text-2xl">
                <NumberMorph value={morphValue} decimals={2} />
              </span>
              <button
                onClick={() =>
                  setMorphValue(Math.round(Math.random() * 100) / 10)
                }
                className="rounded-lg bg-surface px-3 py-1.5 text-sm hover:bg-white/10"
              >
                Randomize
              </button>
            </div>
            <AnimatedMatrix
              data={matrixData}
              label="Weight Matrix W"
              rowLabels={["r0", "r1", "r2"]}
              colLabels={["c0", "c1", "c2"]}
            />
          </div>
        </Card>

        {/* Tabs */}
        <Card>
          <h2 className="mb-4 text-lg font-semibold">Tabs Component</h2>
          <Tabs
            tabs={[
              {
                label: "Overview",
                content: (
                  <p className="text-text-secondary">
                    This is the overview tab content.
                  </p>
                ),
              },
              {
                label: "Details",
                content: (
                  <p className="text-text-secondary">
                    This is the details tab content.
                  </p>
                ),
              },
              {
                label: "Code",
                content: (
                  <pre className="font-mono text-sm text-text-secondary">
                    {`const model = train(data, { lr: 0.01 });`}
                  </pre>
                ),
              },
            ]}
          />
        </Card>
      </div>
    </PageShell>
  );
}
