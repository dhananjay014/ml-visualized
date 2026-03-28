import PageShell from '@/components/layout/PageShell';
import LearningGuide from '@/components/learn/LearningGuide';
import RelatedConcepts from '@/components/learn/RelatedConcepts';
import QLearningSimulation from '@/components/simulations/rl/QLearningSimulation';
import Equation from '@/components/math/Equation';

export default function QLearningPage() {
  return (
    <PageShell
      title="Q-Learning"
      subtitle="Off-policy temporal difference learning"
      accentColor="accent-rl"
    >
      <LearningGuide
        accentColor="accent-rl"
        plainEnglish="Q-Learning learns a running score for every state-action pair by asking a simple question after each move: was this move better or worse than I expected?"
        whyItMatters="It is the clearest entry point into reinforcement learning because it exposes the full feedback loop: act, get reward, revise belief, repeat."
        mentalModel="Think of the Q-table as a draft map of the world. Every transition slightly edits one cell of that map using the best future value the agent can currently imagine."
        watchFor={[
          "How the TD error flips sign when the outcome is better or worse than expected.",
          "How epsilon-greedy exploration keeps the agent from getting stuck with an incomplete map.",
          "How the max over next-state actions makes Q-Learning optimistic about the future.",
        ]}
        commonConfusion="Q-Learning does not update toward the action the agent actually took next. It updates toward the best next action it believes is available."
      />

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

        <Equation
          math="Q(s,a) \leftarrow Q(s,a) + \alpha\bigl[r + \gamma \max_{a'} Q(s',a') - Q(s,a)\bigr]"
          accentColor="accent-rl"
        />
        <div className="mt-2 space-y-1 text-sm text-text-secondary font-mono">
          <div><span className="text-accent-rl">Q(s,a)</span> — estimated cumulative reward of taking action a in state s</div>
          <div><span className="text-accent-rl">α</span> — learning rate (0-1): how fast to update estimates</div>
          <div><span className="text-accent-rl">r</span> — immediate reward received after taking action a</div>
          <div><span className="text-accent-rl">γ</span> — discount factor (0-1): how much to value future rewards vs immediate</div>
          <div><span className="text-accent-rl">max_&#123;a&apos;&#125; Q(s&apos;,a&apos;)</span> — best Q-value achievable from the next state s&apos;</div>
          <div><span className="text-accent-rl">[r + γ·max Q(s&apos;,a&apos;) - Q(s,a)]</span> — TD error: difference between target and current estimate</div>
        </div>

        <h3>TD Error</h3>
        <p>
          The term in brackets is the <strong>TD error</strong> — the difference between what we
          expected and what we actually got (plus discounted future value):
        </p>

        <Equation
          math="\delta_t = r + \gamma \max_{a'} Q(s', a') - Q(s, a)"
          accentColor="accent-rl"
        />
        <div className="mt-2 space-y-1 text-sm text-text-secondary font-mono">
          <div><span className="text-accent-rl">δ_t</span> — temporal difference error: positive means we underestimated Q, negative means overestimated</div>
        </div>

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

      <RelatedConcepts
        accentColor="accent-rl"
        items={[
          {
            href: "/rl/sarsa",
            label: "SARSA",
            description: "Compare how on-policy learning updates toward the action the agent will actually take next.",
          },
          {
            href: "/rl/dqn",
            label: "DQN",
            description: "See what changes when the Q-table is replaced with a neural network and replay buffer.",
          },
        ]}
      />
    </PageShell>
  );
}
