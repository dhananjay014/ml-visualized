"use client";

import Link from "next/link";
import { motion } from "framer-motion";

const cards = [
  {
    title: "RLHF",
    description: "How AI learns from human preferences",
    accent: "#818cf8",
    accentClass: "text-accent-rlhf",
    borderClass: "border-accent-rlhf",
    href: "/rlhf/ppo",
    algorithms: ["PPO", "DPO", "GRPO", "Reward Hacking"],
    icon: "⚡",
  },
  {
    title: "Reinforcement Learning",
    description: "Agents learning by trial and error",
    accent: "#34d399",
    accentClass: "text-accent-rl",
    borderClass: "border-accent-rl",
    href: "/rl/q-learning",
    algorithms: ["Q-Learning", "SARSA", "DQN", "Policy Gradient", "Actor-Critic", "MCTS"],
    icon: "🎯",
  },
  {
    title: "LoRA",
    description: "Efficient fine-tuning through low-rank weight updates",
    accent: "#fbbf24",
    accentClass: "text-accent-lora",
    borderClass: "border-accent-lora",
    href: "/lora",
    algorithms: ["Parameter Reduction Visualization"],
    icon: "🔧",
  },
  {
    title: "Attention Mechanisms",
    description: "How transformers learn to focus",
    accent: "#22d3ee",
    accentClass: "text-accent-attention",
    borderClass: "border-accent-attention",
    href: "/attention/multi-head",
    algorithms: ["Multi-Head", "Multi-Query", "Flash Attention", "PagedAttention"],
    icon: "🔍",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Hero Section */}
      <section className="flex flex-col items-center justify-center px-6 py-24 text-center">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          <h1
            className="text-5xl sm:text-7xl font-bold tracking-tight bg-clip-text text-transparent"
            style={{
              backgroundImage:
                "linear-gradient(135deg, #818cf8, #34d399, #22d3ee, #818cf8)",
              backgroundSize: "300% 300%",
              animation: "gradientShift 6s ease infinite",
            }}
          >
            ML Visualized
          </h1>

          <p className="mt-6 text-lg sm:text-xl text-text-secondary max-w-2xl mx-auto leading-relaxed">
            Interactive simulations of ML algorithms — learn by seeing, not just reading
          </p>

          <p className="mt-3 text-sm text-text-secondary/60 max-w-lg mx-auto">
            Explore reinforcement learning, fine-tuning, and attention mechanisms through
            hands-on interactive visualizations.
          </p>
        </motion.div>
      </section>

      {/* Cards Grid */}
      <section className="flex-1 px-6 pb-16">
        <div className="mx-auto max-w-5xl grid gap-6 sm:grid-cols-2">
          {cards.map((card, i) => (
            <motion.div
              key={card.title}
              initial={{ opacity: 0, y: 32 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.15 + i * 0.1, ease: "easeOut" }}
              whileHover={{ scale: 1.02 }}
              className="group"
            >
              <Link href={card.href} className="block h-full">
                <div
                  className={`relative h-full rounded-xl border-l-4 ${card.borderClass} bg-surface p-6 transition-shadow duration-300 group-hover:shadow-lg overflow-hidden`}
                  style={
                    {
                      "--card-accent": card.accent,
                    } as React.CSSProperties
                  }
                >
                  {/* Subtle top glow on hover */}
                  <div
                    className="pointer-events-none absolute inset-x-0 top-0 h-px opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                    style={{
                      background: `linear-gradient(90deg, transparent, ${card.accent}, transparent)`,
                    }}
                  />
                  {/* Subtle background glow */}
                  <div
                    className="pointer-events-none absolute -top-16 -right-16 h-40 w-40 rounded-full opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-10"
                    style={{ background: card.accent }}
                  />

                  {/* Card header */}
                  <div className="flex items-center gap-3 mb-3">
                    <span
                      className="flex items-center justify-center w-9 h-9 rounded-lg text-lg"
                      style={{ background: `${card.accent}20` }}
                    >
                      {card.icon}
                    </span>
                    <h2 className={`text-lg font-semibold ${card.accentClass}`}>
                      {card.title}
                    </h2>
                  </div>

                  {/* Description */}
                  <p className="text-sm text-text-secondary leading-relaxed mb-4">
                    {card.description}
                  </p>

                  {/* Algorithm chips */}
                  <div className="flex flex-wrap gap-2">
                    {card.algorithms.map((algo) => (
                      <span
                        key={algo}
                        className="inline-block rounded-md px-2.5 py-1 text-xs font-medium transition-colors duration-200"
                        style={{
                          background: `${card.accent}15`,
                          color: card.accent,
                          border: `1px solid ${card.accent}30`,
                        }}
                      >
                        {algo}
                      </span>
                    ))}
                  </div>

                  {/* Explore arrow */}
                  <div
                    className={`mt-5 flex items-center gap-1.5 text-xs font-medium ${card.accentClass} opacity-60 transition-opacity duration-200 group-hover:opacity-100`}
                  >
                    Explore
                    <span className="transition-transform duration-200 group-hover:translate-x-1">
                      →
                    </span>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 px-6 py-6">
        <div className="mx-auto max-w-5xl flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-text-secondary/50">
          <span>Built for ML practitioners</span>
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-text-secondary transition-colors duration-200"
          >
            GitHub →
          </a>
        </div>
      </footer>

      <style jsx global>{`
        @keyframes gradientShift {
          0% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
          100% {
            background-position: 0% 50%;
          }
        }
      `}</style>
    </div>
  );
}
