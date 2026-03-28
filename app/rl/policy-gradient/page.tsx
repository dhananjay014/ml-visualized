import PageShell from '@/components/layout/PageShell';
import LearningGuide from '@/components/learn/LearningGuide';
import RelatedConcepts from '@/components/learn/RelatedConcepts';
import ReinforceSimulation from '@/components/simulations/rl/ReinforceSimulation';
import Equation from '@/components/math/Equation';

export default function PolicyGradientPage() {
  return (
    <PageShell
      title="Policy Gradient (REINFORCE)"
      subtitle="Direct policy optimization via Monte Carlo returns"
      accentColor="accent-rl"
    >
      <div className="space-y-8">
        <LearningGuide
          accentColor="accent-rl"
          plainEnglish="Policy gradient methods stop estimating action values first and instead directly push up the probability of actions that led to good outcomes."
          whyItMatters="This is the cleanest way to understand direct policy optimization, which later shows up again in Actor-Critic, PPO, and RLHF."
          mentalModel="Treat the policy like a distribution you can reshape. Good trajectories tug probability mass toward themselves; bad ones push it away."
          watchFor={[
            "How the return G_t scales the log-probability gradient instead of appearing as a regression target.",
            "Why full-episode returns make REINFORCE unbiased but noisy.",
            "How a baseline changes variance without changing the expected gradient direction.",
          ]}
          commonConfusion="The gradient is not trying to predict rewards directly. It is changing action probabilities in proportion to how good the sampled outcome was."
        />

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
        </div>

        {/* Policy Gradient Theorem */}
        <div className="space-y-3">
          <div className="text-xs font-semibold uppercase tracking-wide text-text-secondary">
            Policy Gradient Theorem
          </div>
          <Equation
            math="\nabla_\theta J(\theta) = \mathbb{E}_\pi\!\left[\sum_{t=0}^{T} \nabla_\theta \log \pi_\theta(a_t \mid s_t) \cdot G_t\right]"
            accentColor="accent-rl"
          />
          <div className="mt-2 space-y-1 text-sm text-text-secondary font-mono">
            <div><span className="text-accent-rl">J(θ)</span> — expected total return under policy π_θ</div>
            <div><span className="text-accent-rl">∇_θ log π_θ(a|s)</span> — score function: gradient of log-probability of taking action a in state s</div>
            <div><span className="text-accent-rl">G_t = Σ_{'{'}{'{'}k≥t{'}'}{'}'}γ^{'{'}{'{'}k-t{'}'}{'}'} r_k</span> — discounted return from time t (Monte Carlo estimate)</div>
            <div><span className="text-accent-rl">Score function trick</span> — ∇_θ E[f(x)] = E[f(x)·∇_θ log p_θ(x)]: allows gradient estimation via sampling</div>
          </div>
        </div>

        <div className="space-y-4 text-text-secondary leading-relaxed">
          <p>
            The term ∇_θ log π_θ(a_t|s_t) is called the <em>score function</em>. It points in
            the direction that increases the log-probability of the taken action. Scaling it by
            the return G_t means: if an action led to high cumulative reward, make it more
            probable; if low reward, make it less probable.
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
        </div>

        {/* With Baseline */}
        <div className="space-y-3">
          <div className="text-xs font-semibold uppercase tracking-wide text-text-secondary">
            Policy Gradient with Baseline
          </div>
          <Equation
            math="\nabla_\theta J(\theta) = \mathbb{E}\!\left[\sum_t \nabla_\theta \log \pi_\theta(a_t \mid s_t)\cdot\bigl(G_t - b(s_t)\bigr)\right]"
            accentColor="accent-rl"
          />
          <div className="mt-2 space-y-1 text-sm text-text-secondary font-mono">
            <div><span className="text-accent-rl">b(s_t)</span> — baseline: any function of state (not action) that does not introduce bias</div>
            <div><span className="text-accent-rl">b(s) = V(s)</span> — common choice: value function, making G_t - V(s_t) an advantage estimate</div>
            <div><span className="text-accent-rl">Subtracting baseline</span> — reduces variance without changing the expected gradient</div>
          </div>
        </div>

        {/* Softmax Policy Gradient */}
        <div className="space-y-3">
          <div className="text-xs font-semibold uppercase tracking-wide text-text-secondary">
            Softmax Policy Gradient (2-action example)
          </div>
          <Equation
            math="\nabla_{\theta_j} \log \pi_\theta(a_i) = \mathbf{1}[j=i] - \pi_\theta(a_j)"
            accentColor="accent-rl"
          />
          <div className="mt-2 space-y-1 text-sm text-text-secondary font-mono">
            <div><span className="text-accent-rl">𝟙[j=i]</span> — indicator: 1 if computing gradient for the taken action, 0 otherwise</div>
            <div><span className="text-accent-rl">π_θ(a_j)</span> — current probability of action j under the softmax policy</div>
          </div>
        </div>

        {/* Simulation */}
        <ReinforceSimulation />

        <RelatedConcepts
          accentColor="accent-rl"
          items={[
            {
              href: "/rl/actor-critic",
              label: "Actor-Critic",
              description: "See how a critic lowers variance by replacing noisy returns with a learned baseline.",
            },
            {
              href: "/rlhf/ppo",
              label: "PPO In RLHF",
              description: "Follow this direct-policy-learning thread into the clipped objective used for language-model fine-tuning.",
            },
          ]}
        />
      </div>
    </PageShell>
  );
}
