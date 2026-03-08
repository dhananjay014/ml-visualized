import PageShell from '@/components/layout/PageShell';
import QLearningSimulation from '@/components/simulations/rl/QLearningSimulation';

export default function QLearningPage() {
  return (
    <PageShell
      title="Q-Learning"
      subtitle="Off-policy temporal difference learning"
      accentColor="accent-rl"
    >
      {/* Introduction */}
      <section className="mb-8 prose prose-invert max-w-none">
        <p>
          Q-Learning is a model-free RL algorithm that learns the value of actions in each state by
          bootstrapping from future estimates. It is <strong>off-policy</strong> — it learns the
          optimal policy regardless of which policy it uses to explore.
        </p>

        <p>
          The key insight: maintain a table of Q-values Q(s,a) representing &ldquo;how good is
          action a in state s&rdquo;. After each step, update this estimate using the Bellman
          equation.
        </p>

        <h3>Update Rule</h3>
        <p>
          After taking action a in state s, receiving reward r, and arriving at state s&prime;:
        </p>
        <pre className="bg-surface p-4 rounded font-mono text-sm text-green-300">
          Q(s,a) &larr; Q(s,a) + &alpha; &middot; [r + &gamma; &middot; max_a&prime; Q(s&prime;,a&prime;) - Q(s,a)]
        </pre>
        <p>
          The term in brackets is the <strong>TD error</strong> — the difference between what we
          expected and what we actually got (plus discounted future value).
        </p>

        <h3>Epsilon-Greedy Exploration</h3>
        <p>
          With probability &epsilon;, take a random action (explore). Otherwise take the greedy
          action argmax Q(s,a) (exploit). This balances exploration vs exploitation.
        </p>

        <h3>Why &ldquo;Off-Policy&rdquo;?</h3>
        <p>
          The update uses max_a&prime; Q(s&prime;,a&prime;) — always assuming the future is optimal.
          This means we&apos;re learning about the optimal policy even while using a suboptimal
          (epsilon-greedy) exploration policy.
        </p>
      </section>

      {/* Simulation */}
      <QLearningSimulation />

      {/* Related algorithms */}
      <section className="mt-8 border-t border-white/10 pt-6">
        <p className="text-text-secondary text-sm">
          Compare with:{' '}
          <a href="/rl/sarsa" className="ml-2 text-accent-rl hover:underline">
            SARSA (on-policy)
          </a>
          <a href="/rl/dqn" className="ml-2 text-accent-rl hover:underline">
            DQN (deep Q-networks)
          </a>
        </p>
      </section>
    </PageShell>
  );
}
