import PageShell from '@/components/layout/PageShell';
import ActorCriticSimulation from '@/components/simulations/rl/ActorCriticSimulation';
import Link from 'next/link';

export default function ActorCriticPage() {
  return (
    <PageShell
      title="Actor-Critic (A2C / A3C)"
      subtitle="Combining policy gradient with value estimation"
      accentColor="accent-rl"
    >
      <div className="space-y-8">
        {/* Explanatory text */}
        <div className="space-y-4 text-text-secondary leading-relaxed">
          <p>
            Pure policy gradient methods like REINFORCE directly optimise the policy, but they
            suffer from high variance: a single trajectory can be very lucky or very unlucky,
            sending the gradient in the wrong direction. Value-based methods like Q-learning have
            lower variance through bootstrapping, but they don&apos;t directly optimise a policy and
            struggle with continuous or large action spaces.{' '}
            <strong className="text-text-primary">Actor-Critic</strong> combines both ideas: an
            actor outputs a policy π(a|s; θ) and a critic estimates the value V(s; φ), using the
            critic&apos;s estimate to reduce variance while preserving the policy gradient&apos;s direct
            optimisation signal.
          </p>
          <p>
            The key quantity is the{' '}
            <strong className="text-text-primary">advantage function</strong>{' '}
            A(s, a) = r + γV(s&apos;) − V(s). Rather than using the raw discounted return (which
            requires waiting until the episode ends and accumulates variance over many steps), we
            use a one-step bootstrap estimate. The advantage measures whether taking action a in
            state s was better or worse than the average — positive means the actor should push
            that action&apos;s probability up, negative means down. This is much lower variance than
            full Monte Carlo returns.
          </p>
          <p>
            The actor and critic are{' '}
            <strong className="text-text-primary">two separate networks</strong> (or two output
            heads of a shared network). The actor is updated via policy gradient weighted by the
            advantage. The critic is updated to minimise the TD error, essentially regressing
            toward the bootstrapped target r + γV(s&apos;). Because the critic improves its value
            estimates over time, the advantage estimates become more accurate, and the actor&apos;s
            updates become more reliable — a virtuous cycle.
          </p>
          <p>
            <strong className="text-text-primary">A3C (Asynchronous Advantage Actor-Critic)</strong>{' '}
            runs many workers in parallel, each interacting with its own copy of the environment
            and computing local gradients. These gradients are sent asynchronously to a shared
            global network, which applies the update and returns the latest weights. Because
            workers operate on different parts of the environment simultaneously, their experiences
            are naturally decorrelated — no replay buffer is needed. The diversity of exploration
            also tends to produce more robust policies.
          </p>
        </div>

        {/* Equations */}
        <div className="rounded-xl border border-white/10 bg-black/30 p-5 space-y-3">
          <div className="text-xs font-semibold uppercase tracking-wide text-text-secondary">
            Update Equations
          </div>
          <pre className="font-mono text-sm text-accent-rl overflow-x-auto leading-relaxed">
{`Advantage:     A(s,a) = r + γ·V(s') - V(s)

Actor update:  θ ← θ + α_a · ∇log π_θ(a|s) · A(s,a)

Critic update: φ ← φ - α_c · (r + γ·V(s') - V(s))²`}
          </pre>
          <p className="text-xs text-text-secondary">
            θ = actor weights &nbsp;|&nbsp; φ = critic weights &nbsp;|&nbsp;
            γ = discount factor &nbsp;|&nbsp; α_a, α_c = learning rates
          </p>
        </div>

        {/* Simulation */}
        <ActorCriticSimulation />

        {/* Links */}
        <div className="flex flex-wrap gap-3 pt-2 border-t border-white/10">
          <span className="text-xs text-text-secondary">Related:</span>
          <Link href="/rl/policy-gradient" className="text-xs text-accent-rl hover:underline">
            REINFORCE
          </Link>
          <Link href="/rl/ppo" className="text-xs text-accent-rl hover:underline">
            PPO
          </Link>
          <Link href="/rl/mcts" className="text-xs text-accent-rl hover:underline">
            MCTS
          </Link>
        </div>
      </div>
    </PageShell>
  );
}
