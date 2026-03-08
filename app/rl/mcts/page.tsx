import PageShell from '@/components/layout/PageShell';
import MCTSSimulation from '@/components/simulations/rl/MCTSSimulation';
import Link from 'next/link';

export default function MCTSPage() {
  return (
    <PageShell
      title="Monte Carlo Tree Search"
      subtitle="Planning via selective tree expansion and simulation"
      accentColor="accent-rl"
    >
      <div className="space-y-8">
        {/* Explanatory text */}
        <div className="space-y-4 text-text-secondary leading-relaxed">
          <p>
            Monte Carlo Tree Search builds a search tree incrementally over many iterations, each
            consisting of four phases. <strong className="text-text-primary">Selection</strong>{' '}
            traverses the tree from the root, choosing children according to the UCB1 score until
            it reaches a node that has unexplored children or is a terminal state. The UCB1 score
            balances exploitation (favoring nodes with high win rates) with exploration (favoring
            less-visited nodes).{' '}
            <strong className="text-text-primary">Expansion</strong> adds one or more children to
            the selected node, representing new actions not yet explored.{' '}
            <strong className="text-text-primary">Simulation</strong> (or rollout) plays the game
            from the new node to completion using a simple policy (often random), producing a win
            or loss signal.{' '}
            <strong className="text-text-primary">Backpropagation</strong> updates the win/visit
            counts of every node on the path from the root to the expanded node, propagating what
            was learned from the simulation.
          </p>
          <p>
            The{' '}
            <strong className="text-text-primary">UCB1 formula</strong> is the heart of MCTS. It
            was originally derived for the multi-armed bandit problem and provides a
            mathematically principled way to resolve the exploration-exploitation tradeoff. The
            first term, w/n, is the empirical win rate — pure exploitation. The second term,
            c&thinsp;√(ln&thinsp;N/n), grows when a node is visited infrequently relative to its
            parent N, ensuring every option is eventually explored. The constant c controls the
            balance: a large c encourages broad exploration, a small c focuses computation on the
            currently best-looking branch.
          </p>
          <p>
            <strong className="text-text-primary">AlphaGo</strong> combined MCTS with deep neural
            networks in two key ways. A policy network P(s, a) was trained on expert human games
            and used to bias the tree expansion toward promising moves, replacing the expensive
            random rollout with an informed prior. A value network V(s) was trained to estimate
            the outcome directly from the board position, replacing or supplementing random
            rollouts entirely. This hybrid allowed AlphaGo to achieve superhuman Go performance in
            2016, defeating world champion Lee Sedol — a milestone once thought decades away.
          </p>
          <p>
            MCTS works without a learned model: it only requires the ability to simulate the
            environment forward. This makes it{' '}
            <strong className="text-text-primary">model-free in one sense</strong> — no reward
            function or transition dynamics need to be modeled analytically. In practice, MCTS
            requires a fast simulator, so it is most naturally applied to games and board puzzles.
            When combined with learned models (as in MuZero), it extends to domains where a
            simulator is not readily available.
          </p>
        </div>

        {/* UCB1 Equation */}
        <div className="rounded-xl border border-white/10 bg-black/30 p-5 space-y-3">
          <div className="text-xs font-semibold uppercase tracking-wide text-text-secondary">
            UCB1 Formula
          </div>
          <pre className="font-mono text-sm text-accent-rl overflow-x-auto leading-relaxed">
{`UCB1(i) = w_i/n_i + c × √(ln(N)/n_i)

AlphaGo: Q(s,a) + c × P(s,a) × √N(s) / (1 + N(s,a))`}
          </pre>
          <p className="text-xs text-text-secondary">
            w_i = wins at node i &nbsp;|&nbsp; n_i = visits at node i &nbsp;|&nbsp;
            N = parent visits &nbsp;|&nbsp; c = exploration constant (default √2 ≈ 1.414)
            <br />
            AlphaGo replaces w/n with Q(s,a) from a value network and weights exploration by the
            policy prior P(s,a).
          </p>
        </div>

        {/* Simulation */}
        <MCTSSimulation />

        {/* Links */}
        <div className="flex flex-wrap gap-3 pt-2 border-t border-white/10">
          <span className="text-xs text-text-secondary">Related:</span>
          <Link href="/rl/dqn" className="text-xs text-accent-rl hover:underline">
            DQN
          </Link>
          <Link href="/rl/actor-critic" className="text-xs text-accent-rl hover:underline">
            Actor-Critic
          </Link>
        </div>
      </div>
    </PageShell>
  );
}
