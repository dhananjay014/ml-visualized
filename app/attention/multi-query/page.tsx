import PageShell from '@/components/layout/PageShell';
import LearningGuide from '@/components/learn/LearningGuide';
import RelatedConcepts from '@/components/learn/RelatedConcepts';
import MQASimulation from '@/components/simulations/attention/MQASimulation';
import Equation from '@/components/math/Equation';

export default function MultiQueryAttentionPage() {
  return (
    <PageShell
      title="Multi-Query Attention"
      subtitle="Shared key-value heads for efficient inference"
      accentColor="accent-attention"
    >
      <LearningGuide
        accentColor="accent-attention"
        plainEnglish="Multi-Query Attention keeps many query heads but makes them share the same keys and values so decoding uses far less memory."
        whyItMatters="It explains one of the main inference-time optimizations in large language models: reducing KV-cache cost without fully giving up attention quality."
        mentalModel="Think of many readers asking different questions about the same shared memory shelf instead of each reader storing their own copy of the shelf."
        watchFor={[
          "How only K and V are shared while query projections stay separate.",
          "Why the KV cache shrinks with the number of heads you stop duplicating.",
          "How GQA sits between full MHA and full MQA as a quality-efficiency compromise.",
        ]}
        commonConfusion="MQA is mainly an inference optimization. The goal is not to change the attention equation's logic, but to reduce the memory footprint of cached keys and values."
      />

      {/* Section 1: The KV Cache Problem */}
      <section className="mb-8 prose prose-invert max-w-none">
        <h3>The KV Cache Problem</h3>
        <p>
          During autoregressive generation each new token must attend to all previous tokens.
          To avoid recomputing K and V for prior tokens at every step, we <em>cache</em> them.
          With standard Multi-Head Attention this KV cache grows as follows:
        </p>
        <Equation
          math="\text{MHA: } 2 \cdot n \cdot d_k \cdot h \cdot L \cdot 2\text{ bytes} \qquad \text{MQA: } 2 \cdot n \cdot d_k \cdot 1 \cdot L \cdot 2\text{ bytes}"
          accentColor="accent-attention"
        />
        <div className="mt-2 space-y-1 text-sm text-text-secondary font-mono">
          <div><span className="text-accent-attention">n</span> — sequence length (grows during generation)</div>
          <div><span className="text-accent-attention">d_k</span> — head dimension</div>
          <div><span className="text-accent-attention">h</span> — number of query heads</div>
          <div><span className="text-accent-attention">L</span> — number of transformer layers</div>
          <div><span className="text-accent-attention">Factor of 2</span> — for K and V; factor of 2 bytes for FP16</div>
          <div><span className="text-accent-attention">MQA reduces by h×</span> — e.g., 64× for LLaMA 2 70B</div>
        </div>
        <p className="mt-4">
          For LLaMA 2 70B (h=64, d_head=128, L=80) at n=4096 tokens that is roughly{' '}
          <strong>10.7 GB</strong> — just for the KV cache, per batch element. At long context
          lengths (32k+) this becomes the dominant memory cost and limits throughput.
        </p>

        {/* Section 2: MQA Solution */}
        <h3>MQA Solution</h3>
        <p>
          Multi-Query Attention (Shazeer, 2019) shares a <strong>single</strong> K matrix and a
          single V matrix across all query heads. Each query head still has its own projection,
          but they all attend the same keys and values:
        </p>
        <Equation
          math="\text{MHA: head}_i = \text{Attention}(XW_i^Q,\ XW_i^K,\ XW_i^V) \quad \text{separate } K,V \text{ per head}"
          accentColor="accent-attention"
        />
        <Equation
          math="\text{MQA: head}_i = \text{Attention}(XW_i^Q,\ XW^K,\ XW^V) \quad \text{shared } K,V"
          accentColor="accent-attention"
        />
        <div className="mt-2 space-y-1 text-sm text-text-secondary font-mono">
          <div><span className="text-accent-attention">W_i^K, W_i^V</span> — per-head key/value projections in MHA (h sets of matrices)</div>
          <div><span className="text-accent-attention">W^K, W^V</span> — single shared key/value projections in MQA (1 set, reused across all heads)</div>
          <div><span className="text-accent-attention">Q projections</span> — remain per-head in MQA</div>
        </div>
        <p className="mt-4">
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

      <RelatedConcepts
        accentColor="accent-attention"
        items={[
          {
            href: "/attention/multi-head",
            label: "Multi-Head Attention",
            description: "Return to the standard form to see what expressive capacity MQA is trading away.",
          },
          {
            href: "/attention/flash-attention",
            label: "Flash Attention",
            description: "Pair KV-cache savings with an exact kernel optimization that reduces attention memory traffic.",
          },
        ]}
      />
    </PageShell>
  );
}
