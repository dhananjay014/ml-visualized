import PageShell from '@/components/layout/PageShell';
import LearningGuide from '@/components/learn/LearningGuide';
import RelatedConcepts from '@/components/learn/RelatedConcepts';
import PagedAttentionSimulation from '@/components/simulations/attention/PagedAttentionSimulation';
import Equation from '@/components/math/Equation';

export default function PagedAttentionPage() {
  return (
    <PageShell
      title="PagedAttention"
      subtitle="Virtual memory for the KV cache — eliminate 60-80% memory waste"
      accentColor="accent-attention"
    >
      <LearningGuide
        accentColor="accent-attention"
        plainEnglish="PagedAttention stores the KV cache in fixed-size blocks so requests no longer need one large contiguous reservation in GPU memory."
        whyItMatters="It explains why modern LLM serving stacks can handle more concurrent requests without changing the model itself. The gain comes from smarter cache allocation."
        mentalModel="Treat the KV cache like operating-system virtual memory: logical token positions map to physical blocks through a table, so memory can be packed tightly."
        watchFor={[
          "How fixed-size blocks eliminate most internal fragmentation.",
          "Why only the last block of a sequence can be partially wasted.",
          "How copy-on-write sharing helps beam search and parallel sampling reuse the same prompt prefix.",
        ]}
        commonConfusion="PagedAttention is about serving and memory allocation, not about changing how the attention weights are computed."
      />

      {/* Section 1: The Problem */}
      <section className="mb-8 prose prose-invert max-w-none">
        <h3>The Problem</h3>
        <p>
          LLM inference engines pre-allocate a <strong>contiguous</strong> KV cache reservation for
          each request up to the maximum sequence length. A request that uses 100 tokens out of a
          2048-token maximum wastes 95% of its reservation. Across a batch of requests with varying
          lengths, this fragmentation wastes{' '}
          <strong>60–80% of GPU memory</strong>, directly limiting how many requests can be
          processed simultaneously and therefore capping throughput.
        </p>
        <Equation
          math="\text{Traditional waste} = 1 - \frac{\sum_i |s_i|}{B \cdot L_{\max}}"
          accentColor="accent-attention"
        />
        <div className="mt-2 space-y-1 text-sm text-text-secondary font-mono">
          <div><span className="text-accent-attention">|s_i|</span> — actual length of sequence i</div>
          <div><span className="text-accent-attention">B</span> — batch size (number of sequences)</div>
          <div><span className="text-accent-attention">L_max</span> — maximum sequence length (pre-allocated for every sequence)</div>
          <div><span className="text-accent-attention">In practice</span> — average sequence length is 60–80% below L_max, causing 60–80% waste</div>
        </div>

        {/* Section 2: The Inspiration */}
        <h3>The Inspiration: OS Virtual Memory</h3>
        <p>
          Operating systems solved an identical problem for RAM decades ago with{' '}
          <strong>paging</strong>. Physical memory is divided into fixed-size pages. A page table
          maps a process&apos;s logical addresses to arbitrary physical pages — no contiguous
          allocation required. PagedAttention applies this idea to the KV cache: divide it into
          fixed-size <em>blocks</em>, and maintain a per-sequence page table mapping logical token
          positions to physical blocks. Physical blocks can be scattered non-contiguously anywhere
          in GPU memory.
        </p>
        <Equation
          math="\text{Waste} \leq \frac{b-1}{b} \approx \frac{1}{b}"
          accentColor="accent-attention"
        />
        <div className="mt-2 space-y-1 text-sm text-text-secondary font-mono">
          <div><span className="text-accent-attention">b</span> — block size (tokens per page, typically 16)</div>
          <div><span className="text-accent-attention">Last block</span> — only the last block of each sequence may be partially filled</div>
          <div><span className="text-accent-attention">b=16</span> — worst case waste is 15/16 ≈ 6.25% per sequence (vs 60–80% traditional)</div>
        </div>

        {/* Section 3: Memory Sharing */}
        <h3>Memory Sharing via Copy-on-Write</h3>
        <p>
          Beam search and parallel sampling generate multiple output sequences from the same prompt.
          With a traditional KV cache each beam gets its own full copy of the prompt&apos;s KV pairs.
          With PagedAttention, all beams share the same <em>physical</em> blocks for the shared
          prompt prefix, tracked with a <strong>reference count</strong>. A private copy is made
          only when a beam diverges and writes new tokens — copy-on-write semantics identical to
          modern OS fork implementations.
        </p>

        {/* Section 4: Impact */}
        <h3>Impact</h3>
        <p>
          vLLM (the primary open-source implementation) achieves <strong>2–4× throughput
          improvement</strong> over HuggingFace Transformers serving, purely from better memory
          utilization. Waste drops from 60–80% with traditional allocation to{' '}
          <strong>&lt;4%</strong> (only the last partial block of each sequence may be partially
          empty). This allows far larger batch sizes, amortizing the fixed overhead of each forward
          pass across more tokens. PagedAttention is now implemented in vLLM, TensorRT-LLM, SGLang,
          and Text Generation Inference.
        </p>
      </section>

      {/* Simulation */}
      <PagedAttentionSimulation />

      <RelatedConcepts
        accentColor="accent-attention"
        items={[
          {
            href: "/attention/flash-attention",
            label: "Flash Attention",
            description: "Compare serving-side KV-cache management with kernel-side attention-memory optimization.",
          },
          {
            href: "/attention/multi-query",
            label: "Multi-Query Attention",
            description: "Compare two different ways of shrinking inference memory cost: shared K/V heads versus paged cache allocation.",
          },
        ]}
      />
    </PageShell>
  );
}
