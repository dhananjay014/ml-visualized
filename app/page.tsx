"use client";

import Link from "next/link";
import { motion } from "framer-motion";

const starterPaths = [
  {
    title: "Start With RL",
    href: "/rl/q-learning",
    description: "Best first stop if you want the core learning loop: state, action, reward, update.",
    note: "Q-Learning gives you the cleanest reinforcement-learning intuition.",
  },
  {
    title: "Start With Attention",
    href: "/attention/multi-head",
    description: "Best first stop if transformers still feel abstract or overly symbolic.",
    note: "Multi-Head Attention is the base concept for the other attention pages.",
  },
  {
    title: "Start With Fine-Tuning",
    href: "/lora",
    description: "Best first stop if you care about adapting large models efficiently.",
    note: "LoRA is the shortest path from intuition to practical LLM fine-tuning.",
  },
  {
    title: "Start With RLHF",
    href: "/rlhf/ppo",
    description: "Best first stop if you want to understand how preference optimization fits together.",
    note: "PPO shows the full RLHF training loop before the simplified variants.",
  },
];

const topicCards = [
  {
    title: "RLHF",
    description: "How language models are nudged toward human preferences.",
    href: "/rlhf/ppo",
    accent: "#818cf8",
    accentClass: "text-accent-rlhf",
    borderClass: "border-accent-rlhf",
    bestFirstPage: "PPO",
    concepts: ["PPO", "DPO", "GRPO", "Reward Hacking"],
  },
  {
    title: "Reinforcement Learning",
    description: "Agents learning from consequences instead of labels.",
    href: "/rl/q-learning",
    accent: "#34d399",
    accentClass: "text-accent-rl",
    borderClass: "border-accent-rl",
    bestFirstPage: "Q-Learning",
    concepts: ["Q-Learning", "SARSA", "DQN", "REINFORCE", "Actor-Critic", "MCTS"],
  },
  {
    title: "LoRA",
    description: "Why tiny low-rank updates can fine-tune very large models.",
    href: "/lora",
    accent: "#fbbf24",
    accentClass: "text-accent-lora",
    borderClass: "border-accent-lora",
    bestFirstPage: "LoRA",
    concepts: ["Low-Rank Updates", "Parameter Savings", "Merge At Inference"],
  },
  {
    title: "Attention Systems",
    description: "From attention math to the memory optimizations used in production LLMs.",
    href: "/attention/multi-head",
    accent: "#22d3ee",
    accentClass: "text-accent-attention",
    borderClass: "border-accent-attention",
    bestFirstPage: "Multi-Head Attention",
    concepts: ["Multi-Head", "Multi-Query", "Flash Attention", "PagedAttention"],
  },
];

const howItWorks = [
  {
    title: "Read The Summary First",
    body: "Every concept page now starts with a plain-language summary, a mental model, and a short list of what to watch.",
  },
  {
    title: "Then Manipulate The Simulation",
    body: "Use the controls to connect the equation to visible behavior instead of treating the math as decoration.",
  },
  {
    title: "Compare Neighboring Concepts",
    body: "Each page ends with the next best comparison so you can learn the differences, not just isolated definitions.",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen">
      <section className="px-6 py-20 md:py-24">
        <div className="mx-auto max-w-6xl">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="max-w-4xl"
          >
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-text-secondary">
              Learn ML By Watching It Move
            </p>
            <h1
              className="mt-4 text-5xl font-bold tracking-tight text-transparent sm:text-7xl"
              style={{
                backgroundImage:
                  "linear-gradient(135deg, #818cf8, #34d399, #22d3ee, #fbbf24)",
                backgroundClip: "text",
                WebkitBackgroundClip: "text",
              }}
            >
              ML Visualized
            </h1>
            <p className="mt-6 max-w-3xl text-lg leading-8 text-text-secondary sm:text-xl">
              Interactive explanations for reinforcement learning, RLHF, LoRA, and attention.
              The goal is to make the concepts legible, not just beautiful.
            </p>
            <p className="mt-4 max-w-3xl text-sm leading-6 text-text-secondary">
              If you are new, start with one of the recommended paths below. Each concept page
              follows the same pattern: summary, intuition, equation, simulation, comparison.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/rl/q-learning"
                className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-slate-950 transition-transform hover:-translate-y-0.5"
              >
                Start With Q-Learning
              </Link>
              <Link
                href="/attention/multi-head"
                className="rounded-lg border border-white/15 px-4 py-2 text-sm font-semibold text-text-primary transition-colors hover:border-white/30 hover:bg-white/5"
              >
                Start With Attention
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="px-6 pb-10">
        <div className="mx-auto max-w-6xl">
          <div className="mb-6">
            <h2 className="text-2xl font-semibold text-text-primary">Recommended Starting Points</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-text-secondary">
              Pick the track that matches the question in your head right now.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {starterPaths.map((path, index) => (
              <motion.div
                key={path.title}
                initial={{ opacity: 0, y: 28 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.1 + index * 0.08, ease: "easeOut" }}
              >
                <Link
                  href={path.href}
                  className="block h-full rounded-2xl border border-white/10 bg-surface p-5 transition-colors hover:border-white/20"
                >
                  <h3 className="text-base font-semibold text-text-primary">{path.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-text-secondary">{path.description}</p>
                  <p className="mt-4 text-sm leading-6 text-text-primary">{path.note}</p>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-6 py-10">
        <div className="mx-auto max-w-6xl">
          <div className="mb-6">
            <h2 className="text-2xl font-semibold text-text-primary">How To Use The Site</h2>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {howItWorks.map((item) => (
              <div key={item.title} className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                <h3 className="text-base font-semibold text-text-primary">{item.title}</h3>
                <p className="mt-3 text-sm leading-6 text-text-secondary">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-6 py-10">
        <div className="mx-auto max-w-6xl">
          <div className="mb-6">
            <h2 className="text-2xl font-semibold text-text-primary">Topic Map</h2>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-text-secondary">
              Use these topic cards if you already know the area you want. Each card calls out the
              best first page so you do not have to guess where to enter.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            {topicCards.map((card, index) => (
              <motion.div
                key={card.title}
                initial={{ opacity: 0, y: 32 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.15 + index * 0.1, ease: "easeOut" }}
                whileHover={{ scale: 1.015 }}
                className="group"
              >
                <Link href={card.href} className="block h-full">
                  <div
                    className={`relative h-full overflow-hidden rounded-2xl border-l-4 ${card.borderClass} bg-surface p-6 transition-shadow duration-300 group-hover:shadow-lg`}
                    style={{ "--card-accent": card.accent } as React.CSSProperties}
                  >
                    <div
                      className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full opacity-10 blur-3xl"
                      style={{ background: card.accent }}
                    />

                    <div className="flex items-center justify-between gap-4">
                      <h3 className={`text-xl font-semibold ${card.accentClass}`}>{card.title}</h3>
                      <span
                        className="rounded-full px-3 py-1 text-xs font-semibold"
                        style={{
                          background: `${card.accent}15`,
                          color: card.accent,
                          border: `1px solid ${card.accent}30`,
                        }}
                      >
                        Start with {card.bestFirstPage}
                      </span>
                    </div>

                    <p className="mt-4 text-sm leading-6 text-text-secondary">{card.description}</p>

                    <div className="mt-5 flex flex-wrap gap-2">
                      {card.concepts.map((concept) => (
                        <span
                          key={concept}
                          className="rounded-md px-2.5 py-1 text-xs font-medium"
                          style={{
                            background: `${card.accent}15`,
                            color: card.accent,
                            border: `1px solid ${card.accent}30`,
                          }}
                        >
                          {concept}
                        </span>
                      ))}
                    </div>

                    <div className={`mt-5 text-sm font-medium ${card.accentClass}`}>
                      Open topic →
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-white/5 px-6 py-6">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 text-xs text-text-secondary/60 sm:flex-row">
          <span>Built to make ML concepts easier to reason about.</span>
          <a
            href="https://github.com/dhananjay014/ml-visualized"
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-text-secondary"
          >
            Repository →
          </a>
        </div>
      </footer>
    </div>
  );
}
