import PageShell from '@/components/layout/PageShell';
import MQASimulation from '@/components/simulations/attention/MQASimulation';

export default function MultiQueryAttentionPage() {
  return (
    <PageShell
      title="Multi-Query Attention"
      subtitle="Shared key-value heads for efficient inference"
      accentColor="accent-attention"
    >
      {/* Section 1: The KV Cache Problem */}
      <section className="mb-8 prose prose-invert max-w-none">
        <h3>The KV Cache Problem</h3>
        <p>
          During autoregressive generation each new token must attend to all previous tokens.
          To avoid recomputing K and V for prior tokens at every step, we <em>cache</em> them.
          With standard Multi-Head Attention this KV cache grows to:
        </p>
        <pre className="bg-surface p-4 rounded font-mono text-sm text-cyan-300">
          size = 2 &times; n &times; d_head &times; h &times; L &times; 2 bytes (FP16)
        </pre>
        <p>
          For LLaMA 2 70B (h=64, d_head=128, L=80) at n=4096 tokens that is roughly{' '}
          <strong>10.7 GB</strong> — just for the KV cache, per batch element. At long context
          lengths (32k+) this becomes the dominant memory cost and limits throughput.
        </p>

        {/* Section 2: MQA Solution */}
        <h3>MQA Solution</h3>
        <p>
          Multi-Query Attention (Shazeer, 2019) shares a <strong>single</strong> K matrix and a
          single V matrix across all query heads. Each query head still has its own projection,
          but they all attend the same keys and values. This reduces KV cache by a factor of h:
        </p>
        <pre className="bg-surface p-4 rounded font-mono text-sm text-cyan-300">{`MHA: head_i = Attention(Q_i, K_i, V_i)  — separate K,V per head
MQA: head_i = Attention(Q_i, K, V)       — shared K,V`}</pre>
        <p>
          For LLaMA 2 70B this gives a 64&times; reduction — from 10.7 GB down to{' '}
          <strong>167 MB</strong>. Inference throughput improves significantly because memory
          bandwidth is the bottleneck during decoding.
        </p>

        {/* Section 3: Grouped-Query Attention */}
        <h3>Grouped-Query Attention (GQA)</h3>
        <p>
          GQA (Ainslie et al., 2023) is a middle ground: split the h query heads into{' '}
          <strong>g groups</strong>, each group sharing one K/V pair. With g=8 groups on a
          64-head model, memory is reduced 8&times; to ~1.34 GB while recovering ~99% of MHA
          quality. This makes GQA the preferred choice in modern LLMs:
        </p>
        <pre className="bg-surface p-4 rounded font-mono text-sm text-cyan-300">{`GQA(g=8): 8 KV heads, each shared by 8 query heads
          → 8× smaller KV cache vs MHA`}</pre>
        <p>
          Used by: <strong>LLaMA 2 70B</strong> (g=8), <strong>LLaMA 3</strong> (g=8),{' '}
          <strong>Mistral 7B</strong> (g=8), <strong>Gemma 2</strong>.
        </p>

        {/* Section 4: Quality Tradeoff */}
        <h3>Quality Tradeoff</h3>
        <p>
          Pure MQA causes a small but measurable quality degradation — typically 0.3–0.5% on
          standard benchmarks like MMLU and HellaSwag. GQA with g=8 is empirically nearly
          indistinguishable from MHA on most tasks. Real-world adoption follows this tradeoff:
        </p>
        <ul>
          <li>
            <strong>MQA</strong>: PaLM (Google), Falcon — prioritize maximum throughput
          </li>
          <li>
            <strong>GQA</strong>: LLaMA 2 70B, LLaMA 3, Mistral, Gemma 2 — balance quality and efficiency
          </li>
          <li>
            <strong>MHA</strong>: GPT-4 class models, smaller models where KV cache fits in memory
          </li>
        </ul>
      </section>

      {/* Simulation */}
      <MQASimulation />

      {/* Related links */}
      <section className="mt-8 border-t border-white/10 pt-6">
        <p className="text-text-secondary text-sm">
          Compare with:{' '}
          <a href="/attention/multi-head" className="ml-2 text-accent-attention hover:underline">
            Multi-Head Attention
          </a>
          <a href="/attention/flash" className="ml-2 text-accent-attention hover:underline">
            Flash Attention
          </a>
        </p>
      </section>
    </PageShell>
  );
}
