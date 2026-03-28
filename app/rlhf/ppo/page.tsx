import PageShell from '@/components/layout/PageShell';
import LearningGuide from '@/components/learn/LearningGuide';
import RelatedConcepts from '@/components/learn/RelatedConcepts';
import PPOSimulation from '@/components/simulations/rlhf/PPOSimulation';
import Equation from '@/components/math/Equation';

export default function PPOPage() {
  return (
    <PageShell
      title="PPO — Proximal Policy Optimization"
      subtitle="Stable RLHF training with clipped surrogate objective"
      accentColor="accent-rlhf"
    >
      <LearningGuide
        accentColor="accent-rlhf"
        plainEnglish="PPO improves a policy in small, controlled steps so the model gets better according to the reward signal without drifting too far in one update."
        whyItMatters="It is the classic RLHF optimization loop. If you understand PPO, the rest of the RLHF stack starts to look like a set of stability mechanisms around direct policy improvement."
        mentalModel="Treat PPO like a safety rail on gradient ascent. The model is allowed to move toward better outputs, but the clip and KL penalty stop it from sprinting off the edge."
        watchFor={[
          "How the probability ratio measures how much the policy changed since the previous snapshot.",
          "How clipping matters only when the update becomes too aggressive.",
          "How the KL term protects useful language behavior learned during supervised fine-tuning.",
        ]}
        commonConfusion="PPO is not trying to freeze the model. It is trying to keep each update local enough that learning stays stable."
      />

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
        <Equation
          math="L^{CLIP}(\theta) = \mathbb{E}_t\left[\min\left(r_t(\theta)\hat{A}_t,\ \text{clip}\!\left(r_t(\theta), 1-\varepsilon, 1+\varepsilon\right)\hat{A}_t\right)\right]"
          accentColor="accent-rlhf"
        />
        <div className="mt-2 space-y-1 text-sm text-text-secondary font-mono">
          <div><span className="text-accent-rlhf">r_t(θ)</span> = π_θ(a_t|s_t) / π_&#123;θ_old&#125;(a_t|s_t) — probability ratio (new vs old policy)</div>
          <div><span className="text-accent-rlhf">Â_t</span> — advantage estimate (positive = better than expected, negative = worse)</div>
          <div><span className="text-accent-rlhf">ε</span> — clip range (typically 0.2), defines the trust region</div>
        </div>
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
        <Equation
          math="\hat{A}_t^{\text{GAE}} = \sum_{k=0}^{T-t}(\gamma\lambda)^k \delta_{t+k}, \quad \delta_t = r_t + \gamma V(s_{t+1}) - V(s_t)"
          accentColor="accent-rlhf"
        />
        <div className="mt-2 space-y-1 text-sm text-text-secondary font-mono">
          <div><span className="text-accent-rlhf">γ</span> — discount factor (0.9-0.99), weights future rewards</div>
          <div><span className="text-accent-rlhf">λ</span> — GAE parameter (0=low variance/high bias, 1=high variance/low bias)</div>
          <div><span className="text-accent-rlhf">δ_t</span> — TD error: difference between predicted and actual value</div>
          <div><span className="text-accent-rlhf">V(s)</span> — value function estimate</div>
        </div>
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
        <Equation
          math="\text{total\_reward}(x,y) = r_\phi(x,y) - \beta \cdot D_{KL}\!\left(\pi_\theta \| \pi_{\text{ref}}\right)"
          accentColor="accent-rlhf"
        />
        <div className="mt-2 space-y-1 text-sm text-text-secondary font-mono">
          <div><span className="text-accent-rlhf">r_φ(x,y)</span> — reward model score for response y to prompt x</div>
          <div><span className="text-accent-rlhf">β</span> — KL penalty coefficient (typically 0.01-0.1)</div>
          <div><span className="text-accent-rlhf">π_ref</span> — reference policy (the SFT model, kept frozen)</div>
          <div><span className="text-accent-rlhf">D_KL</span> — KL divergence, measures how far the policy has moved from the reference</div>
        </div>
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

      <RelatedConcepts
        accentColor="accent-rlhf"
        items={[
          {
            href: "/rlhf/dpo",
            label: "DPO",
            description: "Compare PPO's online RL loop with a direct preference-loss formulation that skips the reward model.",
          },
          {
            href: "/rlhf/grpo",
            label: "GRPO",
            description: "See how PPO-style clipping survives even when the critic is removed and group-relative rewards replace it.",
          },
          {
            href: "/rlhf/reward-hacking",
            label: "Reward Hacking",
            description: "Use this page to understand why PPO needs KL penalties and careful reward design in the first place.",
          },
        ]}
      />
    </PageShell>
  );
}
