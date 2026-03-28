import PageShell from '@/components/layout/PageShell';
import LearningGuide from '@/components/learn/LearningGuide';
import RelatedConcepts from '@/components/learn/RelatedConcepts';
import MHASimulation from '@/components/simulations/attention/MHASimulation';
import Equation from '@/components/math/Equation';

export default function MultiHeadAttentionPage() {
  return (
    <PageShell
      title="Multi-Head Attention"
      subtitle="Parallel attention heads learning different relationships"
      accentColor="accent-attention"
    >
      <LearningGuide
        accentColor="accent-attention"
        plainEnglish="Multi-head attention lets each token look at other tokens through several different learned lenses at the same time."
        whyItMatters="It is the foundation for the rest of the attention section. Flash Attention, Multi-Query Attention, and PagedAttention all make more sense once this base mechanism is clear."
        mentalModel="Each head is a specialized pattern detector with its own Q, K, and V projections. The model runs them in parallel and combines their outputs."
        watchFor={[
          "How Q and K create similarity scores, while V carries the information that gets mixed.",
          "Why scaling by sqrt(d_k) keeps the softmax from becoming too sharp.",
          "How multiple heads create multiple attention maps instead of one monolithic view.",
        ]}
        commonConfusion="The heads do not look at different parts of the sequence by rule. They learn different relationship types because they have different projection matrices."
      />

      {/* Section 1: Scaled Dot-Product Attention */}
      <section className="mb-8 prose prose-invert max-w-none">
        <h3>Scaled Dot-Product Attention</h3>
        <p>
          Attention takes three inputs — Query (<strong>Q</strong>), Key (<strong>K</strong>), and
          Value (<strong>V</strong>) matrices — all produced by linear projections of the input.
          The query and key are compared via a dot product to produce raw attention <em>scores</em>.
          These scores are divided by <strong>&radic;d_k</strong> to prevent the dot products from
          growing large in high dimensions, which would push the softmax into saturation regions
          with near-zero gradients. Softmax normalizes each row into a probability distribution,
          and the weighted sum of values produces the output:
        </p>
        <Equation
          math="\text{Attention}(Q, K, V) = \text{softmax}\!\left(\frac{QK^\top}{\sqrt{d_k}}\right) V"
          accentColor="accent-attention"
        />
        <div className="mt-2 space-y-1 text-sm text-text-secondary font-mono">
          <div><span className="text-accent-attention">Q ∈ ℝ^(n×d_k)</span> — query matrix (what each token is looking for)</div>
          <div><span className="text-accent-attention">K ∈ ℝ^(n×d_k)</span> — key matrix (what each token advertises as its content)</div>
          <div><span className="text-accent-attention">V ∈ ℝ^(n×d_v)</span> — value matrix (the actual information each token carries)</div>
          <div><span className="text-accent-attention">d_k</span> — key dimension; √d_k scaling prevents softmax saturation in high dimensions</div>
          <div><span className="text-accent-attention">QK^T</span> — raw attention scores: dot products measuring query-key compatibility</div>
        </div>

        {/* Section 2: Why Multiple Heads */}
        <h3>Why Multiple Heads?</h3>
        <p>
          A single attention head can only express one &ldquo;type&rdquo; of relationship between
          tokens at a time. By running <strong>h</strong> heads in parallel, each with its own
          learned projections, the model can simultaneously capture multiple relationship types —
          head 1 might attend to nearby tokens (syntactic dependencies), while head 2 attends to
          semantically related tokens regardless of distance. The model splits d_model into h
          heads, giving each head d_k = d_model / h dimensions. All head outputs are concatenated
          and projected back:
        </p>
        <Equation
          math="\text{MultiHead}(Q,K,V) = \text{Concat}(\text{head}_1, \ldots, \text{head}_h)\,W^O"
          accentColor="accent-attention"
        />
        <Equation
          math="\text{head}_i = \text{Attention}(QW_i^Q,\, KW_i^K,\, VW_i^V)"
          accentColor="accent-attention"
        />
        <div className="mt-2 space-y-1 text-sm text-text-secondary font-mono">
          <div><span className="text-accent-attention">h</span> — number of heads (splits d_model into h parallel subspaces)</div>
          <div><span className="text-accent-attention">W_i^Q, W_i^K, W_i^V ∈ ℝ^(d_model × d_k)</span> — per-head projection matrices (learned)</div>
          <div><span className="text-accent-attention">W^O ∈ ℝ^(hd_v × d_model)</span> — output projection that combines all head outputs</div>
          <div><span className="text-accent-attention">d_k = d_v = d_model/h</span> — each head operates in a lower-dimensional subspace</div>
        </div>

        {/* Section 3: Complexity */}
        <h3>Complexity</h3>
        <p>
          Multi-head attention has quadratic time and memory complexity per layer, where n is the
          sequence length. The n×n attention matrix is the bottleneck — for a 32k-token sequence
          with d_model=4096, this amounts to roughly 4 GB per layer in FP16. This quadratic cost
          motivates efficient variants like Flash Attention, which computes the same result in O(n)
          memory using tiling.
        </p>
        <Equation
          math="\text{Time: } O(n^2 d) \qquad \text{Memory: } O(n^2 h)"
          accentColor="accent-attention"
        />
        <div className="mt-2 space-y-1 text-sm text-text-secondary font-mono">
          <div><span className="text-accent-attention">n</span> — sequence length; the n² factor is the bottleneck for long sequences</div>
          <div><span className="text-accent-attention">n×n attention matrix</span> — must be computed and stored for each of the h heads</div>
          <div><span className="text-accent-attention">O(n²) memory</span> — what Flash Attention eliminates through tiling</div>
        </div>

        {/* Section 4: Numerical Example */}
        <h3>Numerical Example</h3>
        <p>
          Consider d_model=8, h=2 heads, d_k=4. For the first cell of the score matrix, we
          compute the dot product of row 0 of Q with row 0 of K:
        </p>
        <pre className="bg-surface p-4 rounded font-mono text-sm text-cyan-300">
          S[0,0] = Q[0,:] &middot; K[0,:] &asymp; 0.31
        </pre>
        <p>
          After scaling by 1/&radic;4 = 0.5: Scaled[0,0] &asymp; 0.155. Applying row-wise softmax
          over all 4 positions gives the final attention weights. The simulation below walks through
          all 7 steps with actual computed values.
        </p>
      </section>

      {/* Simulation */}
      <MHASimulation />

      <RelatedConcepts
        accentColor="accent-attention"
        items={[
          {
            href: "/attention/multi-query",
            label: "Multi-Query Attention",
            description: "Compare full multi-head flexibility with the shared-KV variant used to shrink the KV cache.",
          },
          {
            href: "/attention/flash-attention",
            label: "Flash Attention",
            description: "Keep the same exact attention result, but learn how modern kernels avoid materializing the huge score matrix.",
          },
        ]}
      />
    </PageShell>
  );
}
