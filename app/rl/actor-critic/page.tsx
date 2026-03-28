import PageShell from '@/components/layout/PageShell';
import LearningGuide from '@/components/learn/LearningGuide';
import RelatedConcepts from '@/components/learn/RelatedConcepts';
import ActorCriticSimulation from '@/components/simulations/rl/ActorCriticSimulation';
import Equation from '@/components/math/Equation';

export default function ActorCriticPage() {
  return (
    <PageShell
      title="Actor-Critic (A2C / A3C)"
      subtitle="Combining policy gradient with value estimation"
      accentColor="accent-rl"
    >
      <div className="space-y-8">
        <LearningGuide
          accentColor="accent-rl"
          plainEnglish="Actor-Critic splits the job in two: the actor chooses actions, and the critic estimates how good the current state is so the actor's updates are less noisy."
          whyItMatters="It explains the standard compromise in modern RL: keep direct policy learning, but borrow bootstrapped value estimates to make training practical."
          mentalModel="Picture a student and a coach. The student acts, the coach gives quick feedback on whether that action beat expectations, and both improve together."
          watchFor={[
            "How the advantage becomes the teaching signal shared between actor and critic.",
            "How the critic update resembles a TD value-learning step.",
            "How this page sits between REINFORCE and PPO in both intuition and math.",
          ]}
          commonConfusion="The critic is not choosing the action. It only estimates value so the actor can update with lower variance."
        />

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

        {/* Advantage Function */}
        <div className="space-y-3">
          <div className="text-xs font-semibold uppercase tracking-wide text-text-secondary">
            Advantage Function
          </div>
          <Equation
            math="A(s,a) = r + \gamma V_\phi(s') - V_\phi(s)"
            accentColor="accent-rl"
          />
          <div className="mt-2 space-y-1 text-sm text-text-secondary font-mono">
            <div><span className="text-accent-rl">A(s,a)</span> — advantage: how much better action a is compared to the average action in state s</div>
            <div><span className="text-accent-rl">V_φ(s)</span> — critic&apos;s estimate of expected return from state s</div>
            <div><span className="text-accent-rl">r + γV_φ(s&apos;)</span> — TD target: immediate reward plus discounted next-state value</div>
            <div><span className="text-accent-rl">r + γV_φ(s&apos;) - V_φ(s)</span> — TD error δ: also equals the advantage under the critic&apos;s estimate</div>
          </div>
        </div>

        {/* Actor Update */}
        <div className="space-y-3">
          <div className="text-xs font-semibold uppercase tracking-wide text-text-secondary">
            Actor Update
          </div>
          <Equation
            math="\theta \leftarrow \theta + \alpha_{\text{actor}}\,\nabla_\theta \log \pi_\theta(a \mid s)\cdot A(s,a)"
            accentColor="accent-rl"
          />
          <div className="mt-2 space-y-1 text-sm text-text-secondary font-mono">
            <div><span className="text-accent-rl">θ</span> — actor (policy) parameters</div>
            <div><span className="text-accent-rl">α_actor</span> — actor learning rate (typically smaller than critic&apos;s)</div>
            <div><span className="text-accent-rl">A(s,a)</span> — advantage: scales the gradient (positive = increase prob, negative = decrease)</div>
          </div>
        </div>

        {/* Critic Update */}
        <div className="space-y-3">
          <div className="text-xs font-semibold uppercase tracking-wide text-text-secondary">
            Critic Update
          </div>
          <Equation
            math="\phi \leftarrow \phi - \alpha_{\text{critic}}\,\nabla_\phi\!\left(r + \gamma V_\phi(s') - V_\phi(s)\right)^2"
            accentColor="accent-rl"
          />
          <div className="mt-2 space-y-1 text-sm text-text-secondary font-mono">
            <div><span className="text-accent-rl">φ</span> — critic (value function) parameters</div>
            <div><span className="text-accent-rl">α_critic</span> — critic learning rate (typically larger: critic must be accurate for actor to learn)</div>
            <div><span className="text-accent-rl">MSE loss</span> — the critic minimizes MSE between its estimate V_φ(s) and the TD target r + γV_φ(s&apos;)</div>
          </div>
        </div>

        {/* Simulation */}
        <ActorCriticSimulation />

        <RelatedConcepts
          accentColor="accent-rl"
          items={[
            {
              href: "/rl/policy-gradient",
              label: "REINFORCE",
              description: "Compare Actor-Critic with the higher-variance Monte Carlo policy-gradient baseline.",
            },
            {
              href: "/rlhf/ppo",
              label: "PPO In RLHF",
              description: "See how clipped policy updates build on the actor-critic intuition in large-model training.",
            },
            {
              href: "/rl/mcts",
              label: "MCTS",
              description: "Switch from learning a policy to explicitly planning over simulated futures.",
            },
          ]}
        />
      </div>
    </PageShell>
  );
}
