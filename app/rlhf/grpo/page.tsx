import PageShell from '@/components/layout/PageShell';
import LearningGuide from '@/components/learn/LearningGuide';
import RelatedConcepts from '@/components/learn/RelatedConcepts';
import GRPOSimulation from '@/components/simulations/rlhf/GRPOSimulation';
import Equation from '@/components/math/Equation';

export default function GRPOPage() {
  return (
    <PageShell
      title="GRPO — Group Relative Policy Optimization"
      subtitle="Eliminates the value network via group-based advantage"
      accentColor="accent-rlhf"
    >
      <div className="space-y-8">
        <LearningGuide
          accentColor="accent-rlhf"
          plainEnglish="GRPO keeps PPO-style policy updates but estimates advantage by comparing a group of sampled answers against each other instead of training a separate value network."
          whyItMatters="It explains why some recent reasoning-model training recipes can be much lighter than PPO while still using relative reward signals effectively."
          mentalModel="Ask the model the same question several times, score the answers, and let the stronger answers become the baseline for the weaker ones."
          watchFor={[
            "How the group mean and standard deviation turn raw rewards into relative advantages.",
            "Why removing the critic cuts memory and implementation complexity.",
            "How clipping and KL regularization still play the same stabilizing role they do in PPO.",
          ]}
          commonConfusion="GRPO does not mean 'no baseline.' The baseline comes from the sampled group itself rather than from a learned value function."
        />

        {/* Explanatory text */}
        <div className="space-y-6 text-text-secondary leading-relaxed">
          {/* 1. Origin */}
          <div>
            <h2 className="text-base font-semibold text-text-primary mb-2">Origin</h2>
            <p>
              GRPO was used to train{' '}
              <strong className="text-text-primary">DeepSeek-R1</strong>, a frontier reasoning
              model. Its key innovation is eliminating the critic (value network) that PPO requires.
              In standard PPO, a separate value network must be trained to estimate state values — a
              network that is often as large as the policy itself, doubling memory and compute.
              GRPO sidesteps this entirely by using the group of sampled outputs as its own baseline.
            </p>
          </div>

          {/* 2. How It Works */}
          <div>
            <h2 className="text-base font-semibold text-text-primary mb-2">How It Works</h2>
            <p>
              For a given prompt, GRPO samples{' '}
              <strong className="text-text-primary">G outputs</strong> from the current policy.
              Each output is scored by a reward model or a rule-based verifier (e.g., for math,
              the answer is simply checked for correctness). The scores are then{' '}
              <strong className="text-text-primary">normalized within the group</strong> — and the
              normalized score becomes the advantage directly. No value network is needed.
            </p>
            <div className="rounded-xl border border-white/10 bg-black/30 p-4 mt-3">
              <div className="text-xs font-semibold uppercase tracking-wide text-text-secondary mb-2">
                Advantage Formula
              </div>
              <Equation
                math="\hat{A}_i = \frac{R_i - \mu_R}{\sigma_R}"
                accentColor="accent-rlhf"
              />
              <div className="mt-2 space-y-1 text-sm text-text-secondary font-mono">
                <div><span className="text-accent-rlhf">R_i</span> — reward score for the i-th output in the group</div>
                <div><span className="text-accent-rlhf">μ_R</span> = (1/G)·Σ R_i — mean reward over the group</div>
                <div><span className="text-accent-rlhf">σ_R</span> — standard deviation of rewards within the group (population std)</div>
                <div><span className="text-accent-rlhf">G</span> — group size (typically 8-16 outputs sampled per prompt)</div>
              </div>
            </div>
            <p className="mt-3">
              For example, with 8 outputs whose rewards are [1.0, 1.2, 0.8, 0.0, 0.0, 1.2, 1.0,
              0.0]: mean = 0.65, std ≈ 0.534. Each reward is shifted by the mean and divided by the
              std, producing advantages in the range roughly [−1.22, +1.03]. Correct outputs receive
              positive advantages (reinforced), wrong outputs receive negative ones (penalized).
            </p>
          </div>

          {/* 3. The GRPO Objective */}
          <div>
            <h2 className="text-base font-semibold text-text-primary mb-2">The GRPO Objective</h2>
            <p>
              The training objective mirrors PPO clipping but applies the group advantage
              rather than a critic-estimated advantage. A KL penalty term keeps the policy close
              to the reference model (preventing reward hacking).
            </p>
            <div className="rounded-xl border border-white/10 bg-black/30 p-4 mt-3">
              <div className="text-xs font-semibold uppercase tracking-wide text-text-secondary mb-2">
                GRPO Objective
              </div>
              <Equation
                math="J_{\text{GRPO}}(\theta) = \frac{1}{G}\sum_{i=1}^{G}\frac{1}{|y_i|}\sum_{t=1}^{|y_i|}\left[\min\!\left(r_{i,t}(\theta)\hat{A}_i,\ \text{clip}(r_{i,t}(\theta), 1-\varepsilon, 1+\varepsilon)\hat{A}_i\right)\right] - \beta D_{KL}(\pi_\theta \| \pi_{\text{ref}})"
                accentColor="accent-rlhf"
              />
              <div className="mt-2 space-y-1 text-sm text-text-secondary font-mono">
                <div><span className="text-accent-rlhf">r_&#123;i,t&#125;(θ)</span> = π_θ(a_t|...) / π_old(a_t|...) — per-token probability ratio for output i</div>
                <div><span className="text-accent-rlhf">|y_i|</span> — length of the i-th output (normalizes for length)</div>
                <div><span className="text-accent-rlhf">ε</span> — PPO clipping threshold</div>
                <div><span className="text-accent-rlhf">β·D_KL</span> — KL penalty to prevent the policy from drifting too far from the reference</div>
              </div>
            </div>
          </div>

          {/* 4. GRPO vs PPO */}
          <div>
            <h2 className="text-base font-semibold text-text-primary mb-2">GRPO vs PPO</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border border-white/10 rounded-xl overflow-hidden">
                <thead>
                  <tr className="bg-white/5">
                    <th className="text-left px-4 py-2 text-text-secondary font-medium">Property</th>
                    <th className="text-left px-4 py-2 text-text-secondary font-medium">PPO</th>
                    <th className="text-left px-4 py-2 text-green-400 font-medium">GRPO</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {[
                    ['Reward model needed', 'Yes', 'Optional (verifier ok)'],
                    ['Value network', 'Yes', 'No'],
                    ['Models in memory', '4 models', '2 models'],
                    ['Memory usage', '~100%', '~50%'],
                    ['Best for', 'General tasks', 'Verifiable tasks (math/code)'],
                  ].map(([prop, ppo, grpo]) => (
                    <tr key={prop} className="hover:bg-white/5 transition-colors">
                      <td className="px-4 py-2 text-text-secondary">{prop}</td>
                      <td className="px-4 py-2 text-text-primary">{ppo}</td>
                      <td className="px-4 py-2 text-green-400 font-medium">{grpo}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Simulation */}
        <GRPOSimulation />

        <RelatedConcepts
          accentColor="accent-rlhf"
          items={[
            {
              href: "/rlhf/ppo",
              label: "PPO",
              description: "Compare GRPO's group-relative baseline with PPO's learned critic and advantage estimation.",
            },
            {
              href: "/rlhf/dpo",
              label: "DPO",
              description: "Switch from online policy optimization to a direct offline preference objective.",
            },
            {
              href: "/rlhf/reward-hacking",
              label: "Reward Hacking",
              description: "See why even simpler RLHF objectives still need careful reward signals and constraints.",
            },
          ]}
        />
      </div>
    </PageShell>
  );
}
