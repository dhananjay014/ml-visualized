import PageShell from '@/components/layout/PageShell';
import LearningGuide from '@/components/learn/LearningGuide';
import RelatedConcepts from '@/components/learn/RelatedConcepts';
import LoRASimulation from '@/components/simulations/lora/LoRASimulation';
import Equation from '@/components/math/Equation';
import Link from 'next/link';

export default function LoRAPage() {
  return (
    <PageShell
      title="LoRA — Low-Rank Adaptation"
      subtitle="Fine-tune large models by training only tiny adapter matrices"
      accentColor="accent-lora"
    >
      <LearningGuide
        accentColor="accent-lora"
        plainEnglish="LoRA keeps the big pre-trained weights frozen and learns a much smaller update that is factorized into two low-rank matrices."
        whyItMatters="It explains why modern fine-tuning can be cheap enough to do on limited hardware while still preserving the base model."
        mentalModel="Instead of rewriting the whole weight matrix, LoRA writes a compact patch file that can be merged into the original weights later."
        watchFor={[
          "How the adapter path runs in parallel with the frozen base path during the forward pass.",
          "Why rank r controls the tradeoff between expressiveness and parameter count.",
          "How zero-initializing one adapter matrix keeps the model identical to the base model at the start.",
        ]}
        commonConfusion="LoRA does not change what the layer does conceptually. It changes how the weight update is represented so fine-tuning becomes efficient."
      />

      {/* Section 1: Core Insight */}
      <section className="mb-8 prose prose-invert max-w-none">
        <h2>The Core Insight</h2>
        <p>
          Weight updates during fine-tuning have <strong>low intrinsic rank</strong>. Instead of
          updating the full d×k weight matrix (which can have millions of parameters), LoRA
          decomposes the update into two small matrices:
        </p>
        <Equation
          math="W = W_0 + \frac{\alpha}{r}\,B \cdot A, \quad B \in \mathbb{R}^{d \times r},\ A \in \mathbb{R}^{r \times k},\ r \ll \min(d,k)"
          accentColor="accent-lora"
        />
        <div className="mt-2 space-y-1 text-sm text-text-secondary font-mono">
          <div><span className="text-accent-lora">W_0</span> — frozen pre-trained weight matrix (never updated during fine-tuning)</div>
          <div><span className="text-accent-lora">B, A</span> — trainable low-rank matrices (only these accumulate gradients)</div>
          <div><span className="text-accent-lora">r</span> — rank hyperparameter (typically 4–64): controls capacity vs efficiency tradeoff</div>
          <div><span className="text-accent-lora">α</span> — scaling hyperparameter; α/r normalizes the update magnitude</div>
          <div><span className="text-accent-lora">ΔW = B·A</span> — has at most rank r, enforcing the low-rank constraint</div>
        </div>
      </section>

      {/* Section 2: Parameter Efficiency */}
      <section className="mb-8 prose prose-invert max-w-none">
        <h2>Parameter Efficiency</h2>
        <p>
          For a 4096×4096 weight matrix (common in transformer attention layers) with rank r=8:
        </p>
        <Equation
          math="\text{Full params} = d \times k \qquad \text{LoRA params} = (d + k) \times r"
          accentColor="accent-lora"
        />
        <div className="mt-2 space-y-1 text-sm text-text-secondary font-mono">
          <div><span className="text-accent-lora">d=k=4096, r=8</span> — Full = 16.7M params, LoRA = 65.5K params — a 256× reduction</div>
          <div><span className="text-accent-lora">Reduction factor</span> — dk / ((d+k)r) ≈ d/(2r) when d≈k</div>
        </div>
        <p className="mt-4">
          This dramatic reduction means LoRA adapters can be trained on a single GPU, stored
          cheaply (tens of MB vs tens of GB for a full model), and swapped at runtime to serve
          multiple fine-tuned variants from one base model.
        </p>
      </section>

      {/* Section 3: Forward Pass */}
      <section className="mb-8 prose prose-invert max-w-none">
        <h2>Forward Pass: Two Parallel Paths</h2>
        <p>
          During training, the forward pass routes the input through both the frozen base weights
          and the trainable LoRA adapter simultaneously:
        </p>
        <Equation
          math="h = \underbrace{W_0\, x}_{\text{frozen path}} + \underbrace{\frac{\alpha}{r}\,B(Ax)}_{\text{LoRA bypass}}"
          accentColor="accent-lora"
        />
        <div className="mt-2 space-y-1 text-sm text-text-secondary font-mono">
          <div><span className="text-accent-lora">x</span> — input vector (d-dimensional)</div>
          <div><span className="text-accent-lora">W_0·x</span> — the frozen base model computation (no gradient flows here)</div>
          <div><span className="text-accent-lora">A·x</span> — compresses x to r dimensions (the &quot;bottleneck&quot;)</div>
          <div><span className="text-accent-lora">B·(A·x)</span> — expands back to d dimensions</div>
          <div><span className="text-accent-lora">α/r</span> — scaling factor to normalize contribution regardless of rank</div>
        </div>
      </section>

      {/* Section 4: Initialization */}
      <section className="mb-8 prose prose-invert max-w-none">
        <h2>Initialization</h2>
        <p>
          LoRA uses a careful initialization strategy to ensure training begins from the original
          pre-trained model:
        </p>
        <Equation
          math="\text{At init: } B = \mathbf{0} \implies \Delta W = B \cdot A = \mathbf{0}"
          accentColor="accent-lora"
        />
        <div className="mt-2 space-y-1 text-sm text-text-secondary font-mono">
          <div><span className="text-accent-lora">B=0</span> — ensures the model starts identical to the pre-trained checkpoint</div>
          <div><span className="text-accent-lora">A</span> — initialized from Gaussian (non-zero) so gradients can flow from the start</div>
          <div><span className="text-accent-lora">ΔW = B·A</span> — training gradually learns this task-specific delta</div>
        </div>
        <p className="mt-4">
          Since B = 0 at initialization, ΔW = B·A = 0. The model starts identical to the
          pre-trained model. This is crucial — a non-zero ΔW at initialization would corrupt
          the pre-trained representations before training even begins.
        </p>
      </section>

      {/* Section 5: Zero Additional Latency */}
      <section className="mb-8 prose prose-invert max-w-none">
        <h2>Inference: Zero Additional Latency</h2>
        <p>
          One of LoRA&apos;s killer features is that it adds <strong>no inference overhead</strong>.
          After training, the adapter can be merged into the base weights, producing a standard
          weight matrix with the exact same shape as W₀. At inference time, the merged weight is
          used in place of W₀ — the model architecture is unchanged, and no extra matrix
          multiplications are needed.
        </p>
      </section>

      {/* Section 6: Variants */}
      <section className="mb-8 prose prose-invert max-w-none">
        <h2>Variants</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b border-white/10">
                <th className="text-left py-2 pr-6 text-accent-lora">Variant</th>
                <th className="text-left py-2 pr-6 text-text-secondary">Key Idea</th>
                <th className="text-left py-2 text-text-secondary">Benefit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              <tr>
                <td className="py-2 pr-6 font-semibold text-amber-300">QLoRA</td>
                <td className="py-2 pr-6 text-text-secondary">4-bit quantized base model + LoRA adapters in fp16</td>
                <td className="py-2 text-text-secondary">Fine-tune 65B models on a single 48GB GPU</td>
              </tr>
              <tr>
                <td className="py-2 pr-6 font-semibold text-amber-300">LoRA+</td>
                <td className="py-2 pr-6 text-text-secondary">Different learning rates for A (lower) and B (higher)</td>
                <td className="py-2 text-text-secondary">Faster convergence, better accuracy</td>
              </tr>
              <tr>
                <td className="py-2 pr-6 font-semibold text-amber-300">DoRA</td>
                <td className="py-2 pr-6 text-text-secondary">Separate magnitude and direction adaptation</td>
                <td className="py-2 text-text-secondary">Closer to full fine-tuning behavior</td>
              </tr>
              <tr>
                <td className="py-2 pr-6 font-semibold text-amber-300">AdaLoRA</td>
                <td className="py-2 pr-6 text-text-secondary">SVD-based adaptive rank allocation per layer</td>
                <td className="py-2 text-text-secondary">Higher rank where needed, lower where redundant</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Simulation */}
      <section className="mb-8">
        <h2 className="text-xl font-bold text-text-primary mb-4 border-b border-amber-500/30 pb-2">
          Interactive Simulation
        </h2>
        <LoRASimulation />
      </section>

      {/* Links */}
      <section className="mb-8">
        <h2 className="text-xl font-bold text-text-primary mb-4">Related Topics</h2>
        <p className="text-text-secondary text-sm mb-4">
          LoRA is typically applied to the query (Q), key (K), value (V), and output (O)
          projection matrices inside transformer attention layers. Understanding attention
          mechanisms helps clarify why these matrices are the natural target for low-rank
          adaptation.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/attention/multi-head"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-sm font-medium hover:bg-cyan-500/20 transition-colors"
          >
            Multi-Head Attention →
          </Link>
          <Link
            href="/attention/multi-query"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-sm font-medium hover:bg-cyan-500/20 transition-colors"
          >
            Multi-Query Attention →
          </Link>
          <Link
            href="/attention/flash-attention"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-sm font-medium hover:bg-cyan-500/20 transition-colors"
          >
            Flash Attention →
          </Link>
        </div>
      </section>

      <RelatedConcepts
        accentColor="accent-lora"
        items={[
          {
            href: "/attention/multi-head",
            label: "Multi-Head Attention",
            description: "Understand the transformer projection matrices that LoRA usually adapts.",
          },
          {
            href: "/attention/flash-attention",
            label: "Flash Attention",
            description: "Pair efficient fine-tuning with efficient attention to understand two different bottlenecks in modern LLM systems.",
          },
        ]}
      />
    </PageShell>
  );
}
