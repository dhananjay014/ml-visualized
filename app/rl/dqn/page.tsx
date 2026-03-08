import PageShell from '@/components/layout/PageShell';
import DQNSimulation from '@/components/simulations/rl/DQNSimulation';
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
            regression targets. The TD target{' '}
            <code className="rounded bg-white/5 px-1 py-0.5 font-mono text-sm">
              r + γ·max Q(s&apos;,a&apos;;θ)
            </code>{' '}
            uses the same network θ that is being updated. This creates a &quot;moving target&quot;
            problem: every gradient step changes both the prediction and the target simultaneously,
            leading to oscillation or divergence. DQN fixes this by keeping a frozen copy θ⁻
            (updated periodically) solely for computing targets, separating the two roles.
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
        <div className="rounded-xl border border-white/10 bg-black/30 p-5">
          <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-text-secondary">
            Loss Function
          </div>
          <pre className="font-mono text-sm text-accent-rl overflow-x-auto">
            L(θ) = E[(r + γ·maxQ(s&apos;,a&apos;;θ⁻) − Q(s,a;θ))²]
          </pre>
          <p className="mt-3 text-xs text-text-secondary">
            θ = online network weights &nbsp;|&nbsp; θ⁻ = target network weights (frozen) &nbsp;|&nbsp;
            γ = discount factor
          </p>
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
