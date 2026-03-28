import PageShell from '@/components/layout/PageShell';
import LearningGuide from '@/components/learn/LearningGuide';
import RelatedConcepts from '@/components/learn/RelatedConcepts';
import FlashAttentionSimulation from '@/components/simulations/attention/FlashAttentionSimulation';
import Equation from '@/components/math/Equation';

export default function FlashAttentionPage() {
  return (
    <PageShell
      title="Flash Attention"
      subtitle="IO-aware exact attention that never materializes the n×n matrix"
      accentColor="accent-attention"
    >
      <LearningGuide
        accentColor="accent-attention"
        plainEnglish="Flash Attention computes the same attention result as standard attention, but it reorganizes the computation so the huge score matrix never has to live in slow GPU memory."
        whyItMatters="It is one of the clearest examples of systems work changing model performance without changing model math. The algorithm is exact; the speedup comes from memory layout and tiling."
        mentalModel="Instead of dumping the whole attention matrix into off-chip memory, process one tile at a time and keep only the running information needed to finish the softmax."
        watchFor={[
          "How tiles move through fast SRAM instead of writing the full n x n score matrix to HBM.",
          "How the running max and running sum preserve numerically stable softmax across tiles.",
          "Why this optimization changes memory traffic far more than it changes FLOP count.",
        ]}
        commonConfusion="Flash Attention does not approximate attention by default. The point is exact attention with a much better memory-access pattern."
      />

      {/* Section 1: The Problem */}
      <section className="mb-8 prose prose-invert max-w-none">
        <h3>The Problem</h3>
        <p>
          Standard attention computes and stores the full n×n matrix in HBM (GPU off-chip memory).
          For n=4096 tokens, this is 4096² × 2 bytes = <strong>32 MB per head</strong> — read and
          written repeatedly across layers. The memory bandwidth, not the number of floating-point
          operations, is the true bottleneck. Modern GPUs are compute-bound only when data can be
          kept on-chip; the long trip to HBM and back drains most of the time budget.
        </p>
        <Equation
          math="\text{Standard attention: } O(n^2) \text{ HBM} \qquad \text{Flash Attention: } O(n) \text{ HBM}"
          accentColor="accent-attention"
        />
        <div className="mt-2 space-y-1 text-sm text-text-secondary font-mono">
          <div><span className="text-accent-attention">O(n²)</span> — must store the full n×n attention matrix in off-chip HBM</div>
          <div><span className="text-accent-attention">O(n)</span> — only stores the output O, running max m, and sum ℓ (all length-n vectors)</div>
          <div><span className="text-accent-attention">n=4096</span> — O(n²) vs O(n) means 16M vs 4K values per head</div>
        </div>

        {/* Section 2: GPU Memory Hierarchy */}
        <h3>GPU Memory Hierarchy</h3>
        <p>
          GPUs have two main memory tiers. <strong>SRAM</strong> (on-chip, ~20 MB, ~192 TB/s
          bandwidth) is fast but tiny. <strong>HBM</strong> (off-chip, ~40–80 GB, ~2 TB/s
          bandwidth) is large but 100× slower. Standard attention forces the entire n×n score
          matrix to live in HBM. Flash Attention keeps data in SRAM by processing in tiles that
          fit entirely on-chip — every byte read from HBM is used fully before writing back.
        </p>

        {/* Section 3: Online Softmax */}
        <h3>Online Softmax Update Rule</h3>
        <p>
          Flash Attention tiles Q, K, and V into blocks. For each Q tile, it iterates over all
          K, V tiles and uses <strong>online softmax</strong> to accumulate into the output
          without ever materializing the full n×n matrix. The key update equations are:
        </p>
        <Equation
          math="m_{\text{new}} = \max(m_{\text{old}},\ \max_j x_j)"
          accentColor="accent-attention"
        />
        <Equation
          math="\ell_{\text{new}} = \ell_{\text{old}} \cdot e^{m_{\text{old}} - m_{\text{new}}} + \sum_j e^{x_j - m_{\text{new}}}"
          accentColor="accent-attention"
        />
        <div className="mt-2 space-y-1 text-sm text-text-secondary font-mono">
          <div><span className="text-accent-attention">m</span> — running maximum of all values seen so far (for numerical stability)</div>
          <div><span className="text-accent-attention">ℓ</span> — running sum of exp(x - m) values (denominator for softmax)</div>
          <div><span className="text-accent-attention">exp(m_old - m_new)</span> — rescaling factor that corrects the old sum when a new max is found</div>
          <div><span className="text-accent-attention">Final result</span> — softmax(x_i) = exp(x_i - m_final) / ℓ_final</div>
        </div>

        {/* Section 4: Impact */}
        <h3>Impact</h3>
        <p>
          Flash Attention is now the <strong>default</strong> in PyTorch via{' '}
          <code>F.scaled_dot_product_attention</code>, Hugging Face Transformers, and virtually
          all modern large language models. Flash Attention-2 achieves ~73% of peak GPU FLOPs
          through improved parallelism and reduced non-matmul operations. Flash Attention-3
          further exploits Hopper architecture features (wgmma, TMA) to reach ~75% utilization on
          H100 GPUs.
        </p>
      </section>

      {/* Simulation */}
      <FlashAttentionSimulation />

      <RelatedConcepts
        accentColor="accent-attention"
        items={[
          {
            href: "/attention/multi-head",
            label: "Multi-Head Attention",
            description: "Return to the base mechanism if you want to separate the attention math from the kernel optimization.",
          },
          {
            href: "/attention/paged-attention",
            label: "PagedAttention",
            description: "Compare a compute-kernel optimization with a serving-time memory-management optimization for the KV cache.",
          },
        ]}
      />
    </PageShell>
  );
}
