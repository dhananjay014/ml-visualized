import PageShell from '@/components/layout/PageShell';
import LearningGuide from '@/components/learn/LearningGuide';
import RelatedConcepts from '@/components/learn/RelatedConcepts';
import RewardHackingSimulation from '@/components/simulations/rlhf/RewardHackingSimulation';
import Equation from '@/components/math/Equation';

export default function RewardHackingPage() {
  return (
    <PageShell
      title="Reward Hacking"
      subtitle="When optimizing the proxy diverges from the true objective"
      accentColor="accent-rlhf"
    >
      <div className="space-y-8">
        <LearningGuide
          accentColor="accent-rlhf"
          plainEnglish="Reward hacking happens when the model gets better at maximizing the score you gave it without getting better at the thing you actually care about."
          whyItMatters="This is the failure mode that explains why RLHF needs guardrails. Without it, reward-model improvement can diverge from real user benefit."
          mentalModel="The reward model is a proxy ruler. Once optimization pressure gets strong enough, the model starts learning the ruler's quirks rather than the underlying task."
          watchFor={[
            "How proxy reward can keep rising while true quality peaks and then drops.",
            "Why KL penalties and conservative updates act like brakes on exploitation of the proxy.",
            "How specific hacks such as verbosity or sycophancy emerge from what the reward model overvalues.",
          ]}
          commonConfusion="Reward hacking is not just a weird edge case. It is the default risk whenever the training signal is only an approximation of the real objective."
        />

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
              <Equation
                math="\text{gold\_score} \approx d\sqrt{D_{KL}} - c \cdot D_{KL}"
                accentColor="accent-rlhf"
              />
              <div className="mt-2 space-y-1 text-sm text-text-secondary font-mono">
                <div><span className="text-accent-rlhf">d</span> — coefficient of genuine improvement (scales with quality of preference data)</div>
                <div><span className="text-accent-rlhf">c</span> — over-optimization coefficient (penalty for excessive KL)</div>
                <div>The peak occurs at D_KL = (d/2c)², beyond which true quality decreases</div>
              </div>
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
              <Equation
                math="\text{total\_reward}(x,y) = \hat{r}(x,y) - \beta \cdot D_{KL}\!\left(\pi_\theta \| \pi_{\text{ref}}\right)"
                accentColor="accent-rlhf"
              />
              <div className="mt-2 space-y-1 text-sm text-text-secondary font-mono">
                <div><span className="text-accent-rlhf">r̂(x,y)</span> — proxy reward model score (imperfect estimate of human preference)</div>
                <div><span className="text-accent-rlhf">β</span> — KL penalty coefficient: higher β = more conservative, less reward hacking</div>
                <div><span className="text-accent-rlhf">D_KL</span> — KL divergence: measures how far the trained policy has moved from the reference</div>
                <div>The optimal policy balances maximizing r̂ against the cost of diverging from π_ref</div>
              </div>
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

        <RelatedConcepts
          accentColor="accent-rlhf"
          items={[
            {
              href: "/rlhf/ppo",
              label: "PPO",
              description: "Go back to the main RLHF optimizer and see where clipping and KL penalties fit into the mitigation story.",
            },
            {
              href: "/rlhf/grpo",
              label: "GRPO",
              description: "Compare whether lighter-weight optimization changes the same proxy-vs-true-objective tension.",
            },
          ]}
        />
      </div>
    </PageShell>
  );
}
