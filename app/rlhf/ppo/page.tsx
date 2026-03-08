import PageShell from '@/components/layout/PageShell';
import PPOSimulation from '@/components/simulations/rlhf/PPOSimulation';

export default function PPOPage() {
  return (
    <PageShell
      title="PPO — Proximal Policy Optimization"
      subtitle="Stable RLHF training with clipped surrogate objective"
      accentColor="accent-rlhf"
    >
      {/* Section 1: The RLHF Pipeline */}
      <section className="mb-8 prose prose-invert max-w-none">
        <h2>The RLHF Pipeline</h2>
        <p>
          Reinforcement Learning from Human Feedback (RLHF) fine-tunes a language model to produce
          outputs humans prefer. The process has three stages:
        </p>
        <ol>
          <li>
            <strong>SFT (Supervised Fine-Tuning):</strong> Train a base model on high-quality
            demonstration data to get a sensible starting point.
          </li>
          <li>
            <strong>Reward Model Training:</strong> Collect human preference labels (which of two
            responses is better?) and train a reward model r(x, y) that scores any response.
          </li>
          <li>
            <strong>PPO Fine-Tuning:</strong> Use PPO to optimise the policy π_θ to maximise
            expected reward while staying close to the SFT model (via KL penalty).
          </li>
        </ol>
        <p>
          PPO is preferred here because of its <strong>trust region</strong> property — it prevents
          catastrophically large policy updates that would destroy the language capabilities built
          during SFT. Unlike vanilla policy gradient, PPO clips the importance-sampling ratio,
          keeping each update step conservative and stable.
        </p>
      </section>

      {/* Section 2: The Clipping Mechanism */}
      <section className="mb-8 prose prose-invert max-w-none">
        <h2>The Clipping Mechanism</h2>
        <p>
          The probability ratio r_t(θ) = π_θ(a|s) / π_old(a|s) measures how much the new policy
          differs from the old one. Without constraints, gradient updates can change the policy
          drastically in a single step, leading to instability.
        </p>
        <p>The clipped surrogate objective is:</p>
        <pre className="bg-surface p-4 rounded font-mono text-sm text-[#818cf8]">
          L^CLIP(θ) = E[min(r_t·Â_t, clip(r_t, 1-ε, 1+ε)·Â_t)]
        </pre>
        <p>
          <strong>Numerical example:</strong> With r_t = 1.667, A_t = +2.0, ε = 0.2:
        </p>
        <ul>
          <li>Unclipped term: 1.667 × 2.0 = 3.333</li>
          <li>Clipped ratio: clip(1.667, 0.80, 1.20) = 1.200</li>
          <li>Clipped term: 1.200 × 2.0 = 2.400</li>
          <li>Final objective: min(3.333, 2.400) = <strong>2.400</strong> ← clipping active</li>
        </ul>
        <p>
          The min ensures the objective is pessimistic — clipping kicks in exactly when the
          ratio tries to stray outside [1−ε, 1+ε], preventing the gradient from rewarding
          overly large policy changes.
        </p>
      </section>

      {/* Section 3: GAE */}
      <section className="mb-8 prose prose-invert max-w-none">
        <h2>GAE for Advantage Estimation</h2>
        <p>
          Rather than using the raw return or a 1-step TD error, PPO uses{' '}
          <strong>Generalised Advantage Estimation (GAE)</strong>, a λ-weighted combination of
          n-step returns:
        </p>
        <pre className="bg-surface p-4 rounded font-mono text-sm text-[#818cf8]">
          Â_t^GAE = Σ(γλ)^k · δ_&#123;t+k&#125;  where δ_t = r_t + γV(s_&#123;t+1&#125;) - V(s_t)
        </pre>
        <p>
          The λ parameter interpolates between high-bias (λ=0, just the value function estimate)
          and high-variance (λ=1, full Monte Carlo returns). Values around λ=0.95 are typical,
          giving low variance advantage estimates without introducing too much bias.
        </p>
      </section>

      {/* Section 4: KL Penalty */}
      <section className="mb-8 prose prose-invert max-w-none">
        <h2>KL Penalty</h2>
        <p>
          To prevent the policy from diverging too far from the reference SFT model, a KL penalty
          is added to the reward:
        </p>
        <pre className="bg-surface p-4 rounded font-mono text-sm text-[#818cf8]">
          total_reward = r(x, y) - β · KL(π_θ || π_ref)
        </pre>
        <p>
          The coefficient β controls the strength of this regularisation:
        </p>
        <ul>
          <li>
            <strong>β too low</strong>: The model can reward-hack — finding degenerate outputs that
            score highly on the reward model but are nonsensical to humans.
          </li>
          <li>
            <strong>β too high</strong>: The policy is over-constrained and stays too close to the
            SFT model, making little improvement on the actual objective.
          </li>
        </ul>
        <p>
          Typical values range from 0.01 to 0.1. Use the Training Metrics tab below to see how β
          affects the KL divergence plateau.
        </p>
      </section>

      {/* Interactive Simulation */}
      <section className="mb-8">
        <PPOSimulation />
      </section>

      {/* Related links */}
      <section className="mt-8 border-t border-white/10 pt-6">
        <p className="text-text-secondary text-sm">
          Compare with:{' '}
          <a href="/rlhf/dpo" className="ml-2 text-accent-rlhf hover:underline">
            DPO (Direct Preference Optimization)
          </a>
          <a href="/rlhf/grpo" className="ml-2 text-accent-rlhf hover:underline">
            GRPO (Group Relative Policy Optimization)
          </a>
          <a href="/rlhf/reward-hacking" className="ml-2 text-accent-rlhf hover:underline">
            Reward Hacking
          </a>
        </p>
      </section>
    </PageShell>
  );
}
