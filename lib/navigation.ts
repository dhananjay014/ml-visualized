export interface NavItem {
  label: string;
  href: string;
}

export interface NavGroup {
  title: string;
  accent: string;
  description: string;
  items: NavItem[];
}

export const navigation: NavGroup[] = [
  {
    title: "RLHF",
    accent: "accent-rlhf",
    description: "Start with PPO if you want the full training loop.",
    items: [
      { label: "PPO", href: "/rlhf/ppo" },
      { label: "DPO", href: "/rlhf/dpo" },
      { label: "GRPO", href: "/rlhf/grpo" },
      { label: "Reward Hacking", href: "/rlhf/reward-hacking" },
    ],
  },
  {
    title: "Reinforcement Learning",
    accent: "accent-rl",
    description: "Start with Q-Learning for the basic feedback loop.",
    items: [
      { label: "Q-Learning", href: "/rl/q-learning" },
      { label: "SARSA", href: "/rl/sarsa" },
      { label: "DQN", href: "/rl/dqn" },
      { label: "Policy Gradient", href: "/rl/policy-gradient" },
      { label: "Actor-Critic", href: "/rl/actor-critic" },
      { label: "MCTS", href: "/rl/mcts" },
    ],
  },
  {
    title: "LoRA",
    accent: "accent-lora",
    description: "One page that explains low-rank fine-tuning end to end.",
    items: [{ label: "LoRA", href: "/lora" }],
  },
  {
    title: "Attention",
    accent: "accent-attention",
    description: "Start with Multi-Head before the efficiency variants.",
    items: [
      { label: "Multi-Head", href: "/attention/multi-head" },
      { label: "Multi-Query", href: "/attention/multi-query" },
      { label: "Flash Attention", href: "/attention/flash-attention" },
      { label: "PagedAttention", href: "/attention/paged-attention" },
    ],
  },
];
