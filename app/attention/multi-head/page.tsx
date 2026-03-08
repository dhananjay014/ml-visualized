import PageShell from '@/components/layout/PageShell';
import MHASimulation from '@/components/simulations/attention/MHASimulation';

export default function MultiHeadAttentionPage() {
  return (
    <PageShell
      title="Multi-Head Attention"
      subtitle="Parallel attention heads learning different relationships"
      accentColor="accent-attention"
    >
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
        <pre className="bg-surface p-4 rounded font-mono text-sm text-cyan-300">
          Attention(Q,K,V) = softmax(QK&#7488; / &radic;d_k) &middot; V
        </pre>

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
        <pre className="bg-surface p-4 rounded font-mono text-sm text-cyan-300">
          MultiHead(Q,K,V) = Concat(head&#8321;,&hellip;,head_h) &middot; W&#7512;
        </pre>

        {/* Section 3: Complexity */}
        <h3>Complexity</h3>
        <p>
          Multi-head attention has <strong>O(n&sup2;&middot;d)</strong> time and memory complexity
          per layer, where n is the sequence length. The n&times;n attention matrix is the
          bottleneck — for a 32k-token sequence with d_model=4096, this amounts to roughly 4 GB
          per layer in FP16. This quadratic cost motivates efficient variants like Flash Attention,
          which computes the same result in O(n) memory using tiling.
        </p>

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

      {/* Related links */}
      <section className="mt-8 border-t border-white/10 pt-6">
        <p className="text-text-secondary text-sm">
          Compare with:{' '}
          <a href="/attention/multi-query" className="ml-2 text-accent-attention hover:underline">
            Multi-Query Attention
          </a>
          <a href="/attention/flash" className="ml-2 text-accent-attention hover:underline">
            Flash Attention
          </a>
        </p>
      </section>
    </PageShell>
  );
}
