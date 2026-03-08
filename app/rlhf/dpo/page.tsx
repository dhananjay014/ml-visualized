import PageShell from '@/components/layout/PageShell';
import DPOSimulation from '@/components/simulations/rlhf/DPOSimulation';

export default function DPOPage() {
  return (
    <PageShell
      title="DPO — Direct Preference Optimization"
      subtitle="Eliminates the reward model entirely"
      accentColor="accent-rlhf"
    >
      {/* Section 1: The Key Insight */}
      <section className="mb-8 prose prose-invert max-w-none">
        <h2>The Key Insight</h2>
        <p>
          Standard RLHF trains a reward model from human preferences, then runs PPO to optimise the
          policy against that reward model. This is effective but expensive — it requires training
          and serving a separate reward model, running an RL loop, and carefully tuning the KL
          coefficient β.
        </p>
        <p>
          DPO observes that the constrained RL problem — maximise expected reward subject to a KL
          divergence constraint from the reference policy — has a <strong>closed-form solution</strong>.
          The optimal policy can be written directly as:
        </p>
        <pre className="bg-surface p-4 rounded font-mono text-sm text-[#818cf8]">
          π*(y|x) = π_ref(y|x) · exp(r(x,y)/β) / Z(x)
        </pre>
        <p>
          Instead of approximating r(x,y) with a reward model then running RL, DPO rearranges this
          equation to express the reward in terms of the policy ratio, and directly optimises the
          policy on the preference data — <strong>no reward model needed</strong>.
        </p>
      </section>

      {/* Section 2: The Math */}
      <section className="mb-8 prose prose-invert max-w-none">
        <h2>The Math</h2>
        <p>
          Under the <strong>Bradley-Terry preference model</strong>, the probability that humans
          prefer response y_w over y_l is:
        </p>
        <pre className="bg-surface p-4 rounded font-mono text-sm text-[#818cf8]">
          p(y_w ≻ y_l | x) = σ(r(x,y_w) - r(x,y_l))
        </pre>
        <p>
          Crucially, when we substitute the optimal policy expression for r(x,y), the partition
          function Z(x) — which is intractable — <strong>cancels out</strong> in the difference.
          This gives us the DPO loss:
        </p>
        <pre className="bg-surface p-4 rounded font-mono text-sm text-[#818cf8]">
{`L_DPO = -E[log σ(β(log π_θ(y_w|x)/π_ref(y_w|x)
                  - log π_θ(y_l|x)/π_ref(y_l|x)))]`}
        </pre>
        <p>
          This is a standard binary cross-entropy loss — easy to implement, no RL required.
          The model is trained on pairs (y_w, y_l) of preferred and rejected responses.
        </p>
      </section>

      {/* Section 3: Implicit Reward */}
      <section className="mb-8 prose prose-invert max-w-none">
        <h2>Implicit Reward</h2>
        <p>
          Even though DPO trains no explicit reward model, the trained policy implicitly defines one:
        </p>
        <pre className="bg-surface p-4 rounded font-mono text-sm text-[#818cf8]">
          r̂(x, y) = β · log(π_θ(y|x) / π_ref(y|x))
        </pre>
        <p>
          This implicit reward can be extracted after training and used for evaluation, ranking
          candidate responses, or even training a downstream reward model. The β parameter
          controls how sharply the policy rewards deviation from the reference.
        </p>
        <p>
          In the calculator below, you can see the implicit rewards for the winning and losing
          responses updated in real time as you adjust the policy probabilities.
        </p>
      </section>

      {/* Section 4: DPO vs PPO comparison */}
      <section className="mb-8 prose prose-invert max-w-none">
        <h2>DPO vs PPO</h2>
        <p>
          Each approach has distinct trade-offs:
        </p>
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="border-b border-white/10">
              <th className="text-left py-2 pr-4 text-text-secondary font-medium">Criterion</th>
              <th className="text-left py-2 pr-4 text-text-secondary font-medium">PPO</th>
              <th className="text-left py-2 text-text-secondary font-medium">DPO</th>
            </tr>
          </thead>
          <tbody className="text-text-secondary">
            <tr className="border-b border-white/5">
              <td className="py-2 pr-4">Memory</td>
              <td className="py-2 pr-4">High (4 models: policy, ref, RM, critic)</td>
              <td className="py-2">Lower (2 models: policy, ref)</td>
            </tr>
            <tr className="border-b border-white/5">
              <td className="py-2 pr-4">Stability</td>
              <td className="py-2 pr-4">Requires careful tuning of clip ε, β, lr</td>
              <td className="py-2">Stable; behaves like supervised fine-tuning</td>
            </tr>
            <tr className="border-b border-white/5">
              <td className="py-2 pr-4">Data</td>
              <td className="py-2 pr-4">Can generate online (on-policy exploration)</td>
              <td className="py-2">Requires fixed offline preference pairs</td>
            </tr>
            <tr className="border-b border-white/5">
              <td className="py-2 pr-4">Online learning</td>
              <td className="py-2 pr-4">Yes — can adapt to new environments</td>
              <td className="py-2">No — distribution shift is a concern</td>
            </tr>
            <tr>
              <td className="py-2 pr-4">Implementation</td>
              <td className="py-2 pr-4">Complex RL loop, GAE, value head</td>
              <td className="py-2">Simple cross-entropy loss</td>
            </tr>
          </tbody>
        </table>
        <p className="mt-4">
          In practice, DPO is often preferred when high-quality static preference datasets are
          available and compute is limited. PPO shines in online settings where the model can
          explore and collect new preferences dynamically.
        </p>
      </section>

      {/* Interactive Simulation */}
      <section className="mb-8">
        <DPOSimulation />
      </section>

      {/* Related links */}
      <section className="mt-8 border-t border-white/10 pt-6">
        <p className="text-text-secondary text-sm">
          Compare with:{' '}
          <a href="/rlhf/ppo" className="ml-2 text-accent-rlhf hover:underline">
            PPO (Proximal Policy Optimization)
          </a>
          <a href="/rlhf/grpo" className="ml-2 text-accent-rlhf hover:underline">
            GRPO (Group Relative Policy Optimization)
          </a>
        </p>
      </section>
    </PageShell>
  );
}
