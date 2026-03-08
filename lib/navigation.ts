export interface NavItem {
  label: string;
  href: string;
}

export interface NavGroup {
  title: string;
  accent: string;
  items: NavItem[];
}

export const navigation: NavGroup[] = [
  {
    title: "RLHF",
    accent: "accent-rlhf",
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
    items: [{ label: "LoRA", href: "/lora" }],
  },
  {
    title: "Attention",
    accent: "accent-attention",
    items: [
      { label: "Multi-Head", href: "/attention/multi-head" },
      { label: "Multi-Query", href: "/attention/multi-query" },
      { label: "Flash Attention", href: "/attention/flash-attention" },
      { label: "PagedAttention", href: "/attention/paged-attention" },
    ],
  },
];
