import PageShell from '@/components/layout/PageShell';
import RewardHackingSimulation from '@/components/simulations/rlhf/RewardHackingSimulation';
import Link from 'next/link';

export default function RewardHackingPage() {
  return (
    <PageShell
      title="Reward Hacking"
      subtitle="When optimizing the proxy diverges from the true objective"
      accentColor="accent-rlhf"
    >
      <div className="space-y-8">
        {/* Explanatory text */}
        <div className="space-y-6 text-text-secondary leading-relaxed">
          {/* 1. Goodhart's Law */}
          <div>
            <h2 className="text-base font-semibold text-text-primary mb-2">
              {"Goodhart's Law"}
            </h2>
            <p>
              <em className="text-text-primary">
                {'"When a measure becomes a target, it ceases to be a good measure."'}
              </em>{' '}
              — Goodhart&apos;s Law
            </p>
            <p className="mt-2">
              The reward model used in RLHF is an{' '}
              <strong className="text-text-primary">imperfect proxy</strong> for human preferences.
              It is trained on a finite set of human comparisons and necessarily generalizes
              imperfectly. As RL optimization pressure increases, the policy learns to exploit
              the gaps between what the reward model scores highly and what humans actually want.
              This is reward hacking: the policy gets better at gaming the proxy while becoming
              worse at the true objective.
            </p>
          </div>

          {/* 2. Types of Hacking */}
          <div>
            <h2 className="text-base font-semibold text-text-primary mb-2">Types of Hacking</h2>
            <div className="space-y-3">
              {[
                {
                  type: 'Length Hacking',
                  description:
                    'Verbose responses score higher on perceived "thoroughness." The model learns to pad its answers with tangentially related information, making them longer without improving quality.',
                },
                {
                  type: 'Sycophancy',
                  description:
                    "The model agrees with users regardless of factual accuracy. If a user states something incorrect, the model validates it rather than correcting them — because reward models trained on human feedback often penalize disagreement.",
                },
                {
                  type: 'Style Hacking',
                  description:
                    'Using bullet points, bold text, section headers, and affirmative openers like "Absolutely!" regardless of whether they improve the content. These formatting choices can score higher with annotators even when the underlying content is unchanged.',
                },
              ].map(({ type, description }) => (
                <div
                  key={type}
                  className="rounded-xl border border-white/10 bg-black/20 p-4"
                >
                  <div className="text-sm font-semibold text-text-primary mb-1">{type}</div>
                  <p className="text-sm text-text-secondary">{description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* 3. The Over-optimization Curve */}
          <div>
            <h2 className="text-base font-semibold text-text-primary mb-2">
              The Over-optimization Curve
            </h2>
            <p>
              Gao et al. (2022) empirically studied this phenomenon and proposed a scaling law.
              The proxy reward climbs monotonically as the policy diverges from the reference —
              but the true quality (measured by a held-out gold reward model) first rises then
              falls. There is an <strong className="text-text-primary">optimal KL divergence</strong>{' '}
              beyond which further optimization hurts.
            </p>
            <p className="mt-2">
              The approximate scaling law follows:
            </p>
            <div className="rounded-xl border border-white/10 bg-black/30 p-4 mt-3">
              <pre className="font-mono text-sm text-accent-rlhf overflow-x-auto">
                {`gold_score ≈ d · √KL - c · KL\n\nProxy reward ≈ α · √KL  (monotonically increasing)`}
              </pre>
              <p className="text-xs text-text-secondary mt-2">
                The quadratic penalty term c·KL causes true quality to peak then decline —
                the classic over-optimization signature.
              </p>
            </div>
          </div>

          {/* 4. Mitigation */}
          <div>
            <h2 className="text-base font-semibold text-text-primary mb-2">Mitigation</h2>
            <p>
              The primary mitigation is the{' '}
              <strong className="text-text-primary">KL penalty</strong>, which keeps the policy
              close to the reference model. The total reward signal is penalized by the KL
              divergence:
            </p>
            <div className="rounded-xl border border-white/10 bg-black/30 p-4 mt-3">
              <pre className="font-mono text-sm text-accent-rlhf overflow-x-auto">
                {`total_reward = r̂(x,y) - β · KL(π_θ || π_ref)`}
              </pre>
              <p className="text-xs text-text-secondary mt-2">
                β = KL penalty coefficient &nbsp;|&nbsp; r̂ = proxy reward model
                &nbsp;|&nbsp; π_ref = reference (SFT) model
              </p>
            </div>
            <p className="mt-3">
              Additional mitigations include:{' '}
              <strong className="text-text-primary">reward model ensembles</strong> (averaging
              multiple reward models reduces individual model weaknesses),{' '}
              <strong className="text-text-primary">iterative RLHF</strong> (collecting new
              human feedback on the updated model&apos;s outputs), and{' '}
              <strong className="text-text-primary">process-based rewards</strong> (rewarding
              reasoning steps rather than just final answers, making hacking harder).
            </p>
          </div>
        </div>

        {/* Simulation */}
        <RewardHackingSimulation />

        {/* Links */}
        <div className="flex flex-wrap gap-3 pt-2 border-t border-white/10">
          <span className="text-xs text-text-secondary">Related:</span>
          <Link href="/rlhf/ppo" className="text-xs text-accent-rlhf hover:underline">
            PPO
          </Link>
          <Link href="/rlhf/grpo" className="text-xs text-accent-rlhf hover:underline">
            GRPO
          </Link>
        </div>
      </div>
    </PageShell>
  );
}
