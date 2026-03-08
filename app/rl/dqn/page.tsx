import PageShell from '@/components/layout/PageShell';
import DQNSimulation from '@/components/simulations/rl/DQNSimulation';
import Equation from '@/components/math/Equation';
import Link from 'next/link';

export default function DQNPage() {
  return (
    <PageShell
      title="DQN — Deep Q-Network"
      subtitle="Q-learning with neural function approximation"
      accentColor="accent-rl"
    >
      <div className="space-y-8">
        {/* Explanatory text */}
        <div className="space-y-4 text-text-secondary leading-relaxed">
          <p>
            Tabular Q-learning stores a separate Q-value for every (state, action) pair. This
            works fine for grid worlds with a few dozen states, but collapses for real problems:
            an Atari game has on the order of 10^70 possible screen configurations, making a
            table completely infeasible. Deep Q-Networks (DQN) replace the table with a neural
            network Q(s, a; θ) that <em>generalises</em> across similar states, enabling agents
            to learn from raw pixels or continuous sensor readings.
          </p>
          <p>
            <strong className="text-text-primary">Experience replay</strong> stores transitions
            (s, a, r, s&apos;) in a fixed-size circular buffer and samples random mini-batches for
            training. Without replay, consecutive transitions are highly correlated — the network
            would overfit to the most recent trajectory and forget earlier ones. Random sampling
            breaks these temporal correlations, dramatically stabilising training. It also allows
            each transition to be reused many times, improving data efficiency.
          </p>
          <p>
            <strong className="text-text-primary">Target network</strong> stabilises the
            regression targets. The TD target uses the same network θ that is being updated. This
            creates a &quot;moving target&quot; problem: every gradient step changes both the
            prediction and the target simultaneously, leading to oscillation or divergence. DQN
            fixes this by keeping a frozen copy θ⁻ (updated periodically) solely for computing
            targets, separating the two roles.
          </p>
          <p>
            <strong className="text-text-primary">Loss and update.</strong> Given a sampled
            transition, the online network predicts Q(s, a; θ) and the target network provides
            the bootstrap target y = r + γ·max_a&apos; Q(s&apos;, a&apos;; θ⁻). The squared TD error is
            minimised via gradient descent. Because the target is computed with frozen weights,
            the gradient only flows through the online network, giving a well-conditioned
            supervised-regression problem at each step.
          </p>
        </div>

        {/* Loss equation */}
        <div className="space-y-3">
          <div className="text-xs font-semibold uppercase tracking-wide text-text-secondary">
            Loss Function
          </div>
          <Equation
            math="\mathcal{L}(\theta) = \mathbb{E}_{(s,a,r,s') \sim \mathcal{D}}\!\left[\left(r + \gamma \max_{a'} Q(s', a';\, \theta^-) - Q(s, a;\, \theta)\right)^2\right]"
            accentColor="accent-rl"
          />
          <div className="mt-2 space-y-1 text-sm text-text-secondary font-mono">
            <div><span className="text-accent-rl">θ</span> — online network parameters (updated every step by gradient descent)</div>
            <div><span className="text-accent-rl">θ⁻</span> — target network parameters (frozen copy, updated every C steps)</div>
            <div><span className="text-accent-rl">𝒟</span> — experience replay buffer (stores past (s,a,r,s&apos;) transitions)</div>
            <div><span className="text-accent-rl">[r + γ·max Q(s&apos;,a&apos;;θ⁻) - Q(s,a;θ)]</span> — TD error between target and online network</div>
          </div>
        </div>

        {/* Target network update */}
        <div className="space-y-3">
          <div className="text-xs font-semibold uppercase tracking-wide text-text-secondary">
            Target Network Soft Update
          </div>
          <Equation
            math="\theta^- \leftarrow \tau\theta + (1-\tau)\theta^-"
            accentColor="accent-rl"
          />
          <div className="mt-2 space-y-1 text-sm text-text-secondary font-mono">
            <div><span className="text-accent-rl">τ</span> — soft update coefficient (typically 0.001): controls how fast target network tracks online network</div>
            <div><span className="text-accent-rl">Hard update (τ=1)</span> — copies weights every C steps; soft update blends slowly every step</div>
          </div>
        </div>

        {/* Simulation */}
        <DQNSimulation />

        {/* Links */}
        <div className="flex flex-wrap gap-3 pt-2 border-t border-white/10">
          <span className="text-xs text-text-secondary">Related:</span>
          <Link
            href="/rl/q-learning"
            className="text-xs text-accent-rl hover:underline"
          >
            Q-Learning
          </Link>
          <Link
            href="/rl/actor-critic"
            className="text-xs text-accent-rl hover:underline"
          >
            Actor-Critic
          </Link>
        </div>
      </div>
    </PageShell>
  );
}
