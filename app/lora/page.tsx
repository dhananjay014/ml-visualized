import PageShell from '@/components/layout/PageShell';
import LoRASimulation from '@/components/simulations/lora/LoRASimulation';
import Link from 'next/link';

export default function LoRAPage() {
  return (
    <PageShell
      title="LoRA — Low-Rank Adaptation"
      subtitle="Fine-tune large models by training only tiny adapter matrices"
      accentColor="accent-lora"
    >
      {/* Section 1: Core Insight */}
      <section className="mb-8 prose prose-invert max-w-none">
        <h2>The Core Insight</h2>
        <p>
          Weight updates during fine-tuning have <strong>low intrinsic rank</strong>. Instead of
          updating the full d×k weight matrix (which can have millions of parameters), LoRA
          decomposes the update into two small matrices:
        </p>
        <pre className="bg-surface p-4 rounded font-mono text-sm text-[#fbbf24]">
          W = W₀ + (α/r) · B · A
        </pre>
        <p>
          Where B ∈ ℝ<sup>d×r</sup>, A ∈ ℝ<sup>r×k</sup>, and r ≪ min(d, k) is the{' '}
          <strong>rank</strong> hyperparameter. <strong>W₀ is frozen</strong> — its weights are
          never updated during fine-tuning. Only A and B are trained. The scaling factor α/r
          controls how much the low-rank update contributes relative to the base weights.
        </p>
      </section>

      {/* Section 2: Parameter Efficiency */}
      <section className="mb-8 prose prose-invert max-w-none">
        <h2>Parameter Efficiency</h2>
        <p>
          For a 4096×4096 weight matrix (common in transformer attention layers) with rank r=8:
        </p>
        <ul>
          <li>
            <strong>Full fine-tuning:</strong> 4096 × 4096 = 16,777,216 parameters
          </li>
          <li>
            <strong>LoRA:</strong> (4096 + 4096) × 8 = 65,536 parameters — a{' '}
            <span className="text-[#fbbf24]">256× reduction</span>
          </li>
        </ul>
        <pre className="bg-surface p-4 rounded font-mono text-sm text-[#fbbf24]">
{`Full params = d × k         = 4096 × 4096 = 16.7M
LoRA params = (d + k) × r  = 8,192 × 8   = 65.5K`}
        </pre>
        <p>
          This dramatic reduction means LoRA adapters can be trained on a single GPU, stored
          cheaply (tens of MB vs tens of GB for a full model), and swapped at runtime to serve
          multiple fine-tuned variants from one base model.
        </p>
      </section>

      {/* Section 3: Initialization */}
      <section className="mb-8 prose prose-invert max-w-none">
        <h2>Initialization</h2>
        <p>
          LoRA uses a careful initialization strategy to ensure training begins from the original
          pre-trained model:
        </p>
        <ul>
          <li>
            <strong>A</strong> is initialized from a Gaussian distribution (random small values)
          </li>
          <li>
            <strong>B</strong> is initialized to <strong>zero</strong>
          </li>
        </ul>
        <p>
          Since B = 0 at initialization, ΔW = B·A = 0. The model starts identical to the
          pre-trained model and gradually learns the low-rank update. This is crucial — a
          non-zero ΔW at initialization would corrupt the pre-trained representations before
          training even begins.
        </p>
      </section>

      {/* Section 4: Zero Additional Latency */}
      <section className="mb-8 prose prose-invert max-w-none">
        <h2>Inference: Zero Additional Latency</h2>
        <p>
          One of LoRA&apos;s killer features is that it adds <strong>no inference overhead</strong>.
          After training, the adapter can be merged into the base weights:
        </p>
        <pre className="bg-surface p-4 rounded font-mono text-sm text-[#fbbf24]">
          W_merged = W₀ + (α/r) · B · A
        </pre>
        <p>
          This produces a standard weight matrix with the exact same shape as W₀. At inference
          time, W_merged is used in place of W₀ — the model architecture is unchanged, and no
          extra matrix multiplications are needed. The adapter cost is paid once at merge time,
          not at every forward pass.
        </p>
      </section>

      {/* Section 5: Variants */}
      <section className="mb-8 prose prose-invert max-w-none">
        <h2>Variants</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b border-white/10">
                <th className="text-left py-2 pr-6 text-[#fbbf24]">Variant</th>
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
    </PageShell>
  );
}
