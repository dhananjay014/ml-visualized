import PageShell from '@/components/layout/PageShell';
import SarsaSimulation from '@/components/simulations/rl/SarsaSimulation';

export default function SarsaPage() {
  return (
    <PageShell
      title="SARSA"
      subtitle="On-policy temporal difference learning"
      accentColor="accent-rl"
    >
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
        <pre className="bg-surface p-4 rounded font-mono text-sm text-blue-300">
          Q(s,a) &larr; Q(s,a) + &alpha; &middot; [r + &gamma; &middot; Q(s&prime;,a&prime;) - Q(s,a)]
        </pre>
        <p>
          The crucial difference from Q-Learning: a&prime; is the action the agent <em>will
          actually take</em>, sampled from the epsilon-greedy policy — not the greedy max.
        </p>

        <h3>On-Policy vs Off-Policy</h3>
        <p>
          Because SARSA uses Q(s&prime;,a&prime;) where a&prime; comes from the same epsilon-greedy
          policy being followed, it is <strong>on-policy</strong>. It learns the value of the policy
          it is currently executing, including its random exploration steps.
        </p>
        <p>
          Q-Learning is off-policy: it uses max Q(s&prime;,a&prime;), learning about the greedy
          policy even while exploring randomly.
        </p>

        <h3>Why SARSA Is Safer Near Cliffs</h3>
        <p>
          In environments with dangerous states (like the cliff below), SARSA learns to stay away
          from the edge. Because it knows it will occasionally take random actions due to
          epsilon-greedy exploration, it avoids paths where a mistake is catastrophic.
          Q-Learning ignores this — it optimistically assumes future behavior is always greedy.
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

      {/* Related algorithms */}
      <section className="mt-8 border-t border-white/10 pt-6">
        <p className="text-text-secondary text-sm">
          Compare with:{' '}
          <a href="/rl/q-learning" className="ml-2 text-accent-rl hover:underline">
            Q-Learning (off-policy)
          </a>
          <a href="/rl/dqn" className="ml-2 text-accent-rl hover:underline">
            DQN (deep Q-networks)
          </a>
        </p>
      </section>
    </PageShell>
  );
}
