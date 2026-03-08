import PageShell from '@/components/layout/PageShell';
import FlashAttentionSimulation from '@/components/simulations/attention/FlashAttentionSimulation';

export default function FlashAttentionPage() {
  return (
    <PageShell
      title="Flash Attention"
      subtitle="IO-aware exact attention that never materializes the n×n matrix"
      accentColor="accent-attention"
    >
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

        {/* Section 2: GPU Memory Hierarchy */}
        <h3>GPU Memory Hierarchy</h3>
        <p>
          GPUs have two main memory tiers. <strong>SRAM</strong> (on-chip, ~20 MB, ~192 TB/s
          bandwidth) is fast but tiny. <strong>HBM</strong> (off-chip, ~40–80 GB, ~2 TB/s
          bandwidth) is large but 100× slower. Standard attention forces the entire n×n score
          matrix to live in HBM. Flash Attention keeps data in SRAM by processing in tiles that
          fit entirely on-chip — every byte read from HBM is used fully before writing back.
        </p>

        {/* Section 3: The Algorithm */}
        <h3>The Algorithm</h3>
        <p>
          Flash Attention tiles Q, K, and V into blocks. For each Q tile, it iterates over all
          K, V tiles, computes a tile of the raw attention scores, and uses{' '}
          <strong>online softmax</strong> to accumulate into the output O — all without ever
          materializing the full n×n matrix:
        </p>
        <pre className="bg-surface p-4 rounded font-mono text-sm text-cyan-300">
{`For each Q tile i:
  For each K,V tile j:
    Load Q_i, K_j, V_j into SRAM
    S_ij = Q_i × K_jᵀ  (tile of scores)
    Update running m, l (online softmax)
    Accumulate into output O_i`}
        </pre>
        <p>
          Online softmax maintains a running maximum m and a running sum l. When a new block
          arrives with a higher maximum, the previously accumulated sum is rescaled by
          exp(m_old − m_new) before adding the new block. This ensures numerical stability and
          exact equivalence to standard softmax.
        </p>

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

      {/* Related links */}
      <section className="mt-8 border-t border-white/10 pt-6">
        <p className="text-text-secondary text-sm">
          Related:{' '}
          <a href="/attention/multi-head" className="ml-2 text-accent-attention hover:underline">
            Multi-Head Attention
          </a>
          <a href="/attention/paged-attention" className="ml-2 text-accent-attention hover:underline">
            PagedAttention
          </a>
        </p>
      </section>
    </PageShell>
  );
}
