import PageShell from '@/components/layout/PageShell';
import LearningGuide from '@/components/learn/LearningGuide';
import RelatedConcepts from '@/components/learn/RelatedConcepts';
import DPOSimulation from '@/components/simulations/rlhf/DPOSimulation';
import Equation from '@/components/math/Equation';

export default function DPOPage() {
  return (
    <PageShell
      title="DPO — Direct Preference Optimization"
      subtitle="Eliminates the reward model entirely"
      accentColor="accent-rlhf"
    >
      <LearningGuide
        accentColor="accent-rlhf"
        plainEnglish="DPO trains the model to prefer the chosen answer over the rejected one directly, without first fitting a separate reward model and then running PPO."
        whyItMatters="It is the simplest modern way to understand preference optimization. The page shows how a seemingly complex RLHF objective can collapse into a supervised-style loss."
        mentalModel="Think of DPO as turning pairwise preferences into a tug-of-war between two responses. The winning response is pulled up relative to the losing one and relative to the reference model."
        watchFor={[
          "How the reference policy anchors the update so preferences do not become unconstrained.",
          "How the winning-minus-losing log-ratio replaces an explicit learned reward model.",
          "How the loss is easier to optimize than PPO because it behaves like a standard classification objective.",
        ]}
        commonConfusion="DPO does not ignore reward entirely. It absorbs the reward-model logic into the relative policy-ratio objective."
      />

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
        <Equation
          math="\pi^*(y|x) = \frac{1}{Z(x)}\,\pi_{\text{ref}}(y|x)\,\exp\!\left(\frac{r(x,y)}{\beta}\right)"
          accentColor="accent-rlhf"
        />
        <div className="mt-2 space-y-1 text-sm text-text-secondary font-mono">
          <div><span className="text-accent-rlhf">π*(y|x)</span> — optimal policy that maximizes reward subject to KL constraint</div>
          <div><span className="text-accent-rlhf">Z(x)</span> = Σ_y π_ref(y|x)·exp(r(x,y)/β) — partition function (intractable to compute)</div>
          <div><span className="text-accent-rlhf">r(x,y)</span> — reward for response y given prompt x</div>
          <div><span className="text-accent-rlhf">β</span> — temperature controlling deviation from reference</div>
        </div>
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
        <Equation
          math="p(y_w \succ y_l \mid x) = \sigma\!\left(r(x,y_w) - r(x,y_l)\right)"
          accentColor="accent-rlhf"
        />
        <div className="mt-2 space-y-1 text-sm text-text-secondary font-mono">
          <div><span className="text-accent-rlhf">y_w</span> — preferred (winning) response</div>
          <div><span className="text-accent-rlhf">y_l</span> — rejected (losing) response</div>
          <div><span className="text-accent-rlhf">σ</span> — sigmoid function, maps score difference to probability [0,1]</div>
        </div>
        <p>
          Crucially, when we substitute the optimal policy expression for r(x,y), the partition
          function Z(x) — which is intractable — <strong>cancels out</strong> in the difference.
          This gives us the DPO loss:
        </p>
        <Equation
          math="\mathcal{L}_{\text{DPO}}(\theta) = -\mathbb{E}_{(x,y_w,y_l)}\!\left[\log\sigma\!\left(\beta\left(\log\frac{\pi_\theta(y_w|x)}{\pi_{\text{ref}}(y_w|x)} - \log\frac{\pi_\theta(y_l|x)}{\pi_{\text{ref}}(y_l|x)}\right)\right)\right]"
          accentColor="accent-rlhf"
        />
        <div className="mt-2 space-y-1 text-sm text-text-secondary font-mono">
          <div><span className="text-accent-rlhf">β</span> — controls how strongly the model is penalized for deviating from the reference</div>
          <div><span className="text-accent-rlhf">π_θ(y|x) / π_ref(y|x)</span> — probability ratio: how much the trained policy has moved from reference</div>
          <div>The Z(x) partition function cancels in the difference, making this tractable</div>
        </div>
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
        <Equation
          math="\hat{r}(x,y) = \beta\log\frac{\pi_\theta(y|x)}{\pi_{\text{ref}}(y|x)}"
          accentColor="accent-rlhf"
        />
        <div className="mt-2 space-y-1 text-sm text-text-secondary font-mono">
          <div>The trained DPO policy implicitly defines this reward without ever explicitly learning one</div>
          <div><span className="text-accent-rlhf">β</span> scales the implicit reward — higher β = sharper discrimination</div>
        </div>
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

      <RelatedConcepts
        accentColor="accent-rlhf"
        items={[
          {
            href: "/rlhf/ppo",
            label: "PPO",
            description: "Compare this direct objective with the heavier reward-model-plus-RL pipeline.",
          },
          {
            href: "/rlhf/grpo",
            label: "GRPO",
            description: "See another route to simpler RLHF training that removes the critic instead of removing the RL loop.",
          },
        ]}
      />
    </PageShell>
  );
}
