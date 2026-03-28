import PageShell from '@/components/layout/PageShell';
import LearningGuide from '@/components/learn/LearningGuide';
import RelatedConcepts from '@/components/learn/RelatedConcepts';
import SarsaSimulation from '@/components/simulations/rl/SarsaSimulation';
import Equation from '@/components/math/Equation';

export default function SarsaPage() {
  return (
    <PageShell
      title="SARSA"
      subtitle="On-policy temporal difference learning"
      accentColor="accent-rl"
    >
      <LearningGuide
        accentColor="accent-rl"
        plainEnglish="SARSA learns from the move the agent actually takes next, so its updates reflect real exploratory behavior instead of an idealized perfect future."
        whyItMatters="It shows why behavior during training matters. If exploration can be dangerous, an algorithm that accounts for that danger can learn safer policies."
        mentalModel="Imagine an agent walking near a cliff while knowing it sometimes slips into random exploration. SARSA bakes that risk directly into its value estimates."
        watchFor={[
          "How the next chosen action a' appears inside the update instead of a max over actions.",
          "How the learned path stays farther from the cliff because exploration risk is part of the policy.",
          "How SARSA and Q-Learning diverge even when they start from the same experiences.",
        ]}
        commonConfusion="SARSA can look more conservative than Q-Learning because it is evaluating the behavior policy, not the hypothetical optimal policy."
      />

      {/* Introduction */}
      <section className="mb-8 prose prose-invert max-w-none">
        <p>
          SARSA (State-Action-Reward-State-Action) is an <strong>on-policy</strong> temporal
          difference algorithm. Unlike Q-Learning, it updates its Q-values using the action that was
          actually taken in the next state — not the hypothetically optimal one.
        </p>

        <h3>Update Rule</h3>
        <p>
          After taking action a in state s, observing reward r, arriving at s&prime;, and
          choosing next action a&prime; via the current policy:
        </p>

        <Equation
          math="Q(s,a) \leftarrow Q(s,a) + \alpha\bigl[r + \gamma Q(s', a') - Q(s,a)\bigr]"
          accentColor="accent-rl"
        />
        <div className="mt-2 space-y-1 text-sm text-text-secondary font-mono">
          <div><span className="text-accent-rl">Q(s,a)</span> — estimated cumulative reward of taking action a in state s</div>
          <div><span className="text-accent-rl">α</span> — learning rate (0-1): how fast to update estimates</div>
          <div><span className="text-accent-rl">r</span> — immediate reward received after taking action a</div>
          <div><span className="text-accent-rl">γ</span> — discount factor (0-1): how much to value future rewards vs immediate</div>
          <div><span className="text-accent-rl">a&apos;</span> — the action actually taken in state s&apos; (chosen by ε-greedy policy, NOT argmax)</div>
          <div><span className="text-accent-rl">Q(s&apos;,a&apos;)</span> — Q-value of the actual next action (not the max over all actions)</div>
        </div>

        <p className="mt-4">
          The crucial difference from Q-Learning: a&prime; is the action the agent <em>will
          actually take</em>, sampled from the epsilon-greedy policy — not the greedy max.
        </p>

        <h3>On-Policy vs Off-Policy</h3>
        <p>
          Because SARSA uses Q(s&prime;,a&prime;) where a&prime; comes from the same epsilon-greedy
          policy being followed, it is <strong>on-policy</strong>. It learns the value of the policy
          it is currently executing, including its random exploration steps.
        </p>

        <div className="not-prose rounded-xl border border-white/10 bg-black/20 p-4 mt-4 space-y-3">
          <div className="text-xs font-semibold uppercase tracking-wide text-text-secondary">Algorithm Comparison</div>
          <div className="space-y-2 text-sm text-text-secondary font-mono">
            <div>
              <span className="text-accent-rl font-semibold">Q-Learning:</span>{' '}
              uses <span className="text-text-primary">max Q(s&apos;,a&apos;)</span> — assumes optimal future (off-policy)
            </div>
            <div>
              <span className="text-accent-rl font-semibold">SARSA:</span>{' '}
              uses <span className="text-text-primary">Q(s&apos;,a&apos;)</span> where a&apos; ~ ε-greedy — uses actual behavior (on-policy)
            </div>
          </div>
        </div>

        <h3>Why SARSA Is Safer Near Cliffs</h3>
        <p>
          In environments with dangerous states (like the cliff below), SARSA learns to stay away
          from the edge. Because it knows it will occasionally take random actions due to
          epsilon-greedy exploration, it avoids paths where a mistake is catastrophic.
          Q-Learning ignores this — it optimistically assumes future behavior is always greedy.
        </p>
        <p>
          On-policy: the update accounts for the exploration policy, making it safer near cliffs.
        </p>

        <h3>When to Use Each</h3>
        <ul>
          <li>
            <strong>SARSA</strong>: when you care about safe online performance during training, or
            when the exploration policy matters (e.g., real robot control).
          </li>
          <li>
            <strong>Q-Learning</strong>: when you want to find the truly optimal policy and can
            afford risky exploration, or when training in simulation.
          </li>
        </ul>
      </section>

      {/* Simulation */}
      <SarsaSimulation />

      <RelatedConcepts
        accentColor="accent-rl"
        items={[
          {
            href: "/rl/q-learning",
            label: "Q-Learning",
            description: "Compare SARSA's actual-next-action update with the off-policy max backup.",
          },
          {
            href: "/rl/dqn",
            label: "DQN",
            description: "See how these temporal-difference ideas scale once a neural network replaces the table.",
          },
        ]}
      />
    </PageShell>
  );
}
