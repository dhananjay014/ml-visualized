import PageShell from '@/components/layout/PageShell';
import ReinforceSimulation from '@/components/simulations/rl/ReinforceSimulation';
import Link from 'next/link';

export default function PolicyGradientPage() {
  return (
    <PageShell
      title="Policy Gradient (REINFORCE)"
      subtitle="Direct policy optimization via Monte Carlo returns"
      accentColor="accent-rl"
    >
      <div className="space-y-8">
        {/* Explanatory text */}
        <div className="space-y-4 text-text-secondary leading-relaxed">
          <p>
            Value-based methods like Q-learning learn a value function and derive a policy
            indirectly (e.g. act greedily w.r.t. Q-values). Policy gradient methods instead
            parameterise the policy directly as π_θ(a|s) and optimise the expected cumulative
            reward J(θ) = E[Σ r_t] by gradient ascent. This is especially powerful for
            continuous action spaces or stochastic policies where an explicit value function
            is hard to represent.
          </p>
          <p>
            <strong className="text-text-primary">The log-probability trick.</strong> The
            gradient of J(θ) involves an expectation under π_θ, making direct differentiation
            intractable. The REINFORCE identity rewrites it as:
          </p>
          <div className="rounded-xl border border-white/10 bg-black/30 p-4">
            <pre className="font-mono text-sm text-accent-rl overflow-x-auto">
              {`∇_θ J(θ) = E[∇_θ log π_θ(a_t|s_t) · G_t]`}
            </pre>
          </div>
          <p>
            The term ∇_θ log π_θ(a_t|s_t) is called the <em>score function</em>. It points in
            the direction that increases the log-probability of the taken action. Scaling it by
            the return G_t means: if an action led to high cumulative reward, make it more
            probable; if low reward, make it less probable. For a softmax policy over two
            actions, the score function has a simple closed form — the gradient for action
            a is: ∇_θ log π(a|θ) = e_a − π(θ), where e_a is the one-hot vector for action a.
          </p>
          <p>
            <strong className="text-text-primary">Variance and baselines.</strong> REINFORCE
            uses full Monte Carlo returns (entire episode trajectory) to estimate the gradient.
            This is unbiased but has very high variance — the gradient estimate can swing
            wildly between episodes depending on luck. A common fix is to subtract a
            state-dependent baseline b(s_t) from the return. Since the baseline is independent
            of the action, the gradient remains unbiased, but the variance can be reduced
            dramatically. The simplest baseline is the running mean of past returns.
          </p>
          <div className="rounded-xl border border-white/10 bg-black/30 p-5 space-y-3">
            <div className="text-xs font-semibold uppercase tracking-wide text-text-secondary">
              Key Equations
            </div>
            <pre className="font-mono text-sm text-accent-rl overflow-x-auto">
              {`∇_θ J(θ) = E[∇_θ log π_θ(a_t|s_t) · G_t]`}
            </pre>
            <pre className="font-mono text-sm text-accent-rl overflow-x-auto">
              {`With baseline: ∇_θ J(θ) = E[∇_θ log π_θ(a_t|s_t) · (G_t - b(s_t))]`}
            </pre>
            <p className="text-xs text-text-secondary">
              b(s_t) = baseline (e.g. mean return). Subtracting it reduces variance without
              introducing bias.
            </p>
          </div>
        </div>

        {/* Simulation */}
        <ReinforceSimulation />

        {/* Links */}
        <div className="flex flex-wrap gap-3 pt-2 border-t border-white/10">
          <span className="text-xs text-text-secondary">Related:</span>
          <Link
            href="/rl/actor-critic"
            className="text-xs text-accent-rl hover:underline"
          >
            Actor-Critic
          </Link>
          <Link
            href="/rlhf/ppo"
            className="text-xs text-accent-rl hover:underline"
          >
            PPO
          </Link>
        </div>
      </div>
    </PageShell>
  );
}
