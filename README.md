# ML Visualized

Interactive explanations for machine learning concepts that are easier to understand when you can see them change step by step.

This project is a Next.js app focused on:

- Reinforcement learning: `Q-Learning`, `SARSA`, `DQN`, `REINFORCE`, `Actor-Critic`, `MCTS`
- RLHF: `PPO`, `DPO`, `GRPO`, `Reward Hacking`
- LLM efficiency and adaptation: `LoRA`, `Multi-Head Attention`, `Multi-Query Attention`, `Flash Attention`, `PagedAttention`

The repo is structured around one idea: each concept page should help a reader move from plain-English intuition to the actual mechanism.

## What Changed

The app now leans harder into teaching:

- The homepage provides guided starting paths instead of dropping users into a topic grid with no context.
- Every concept page starts with a summary, mental model, and simulation checklist.
- Related links are framed as comparisons so readers can understand differences between neighboring concepts.
- The navigation includes a better hint for where to start in each section.

## Local Development

Install dependencies and run the dev server:

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

Useful commands:

```bash
npm run lint
npm run build
```

## Project Structure

```text
app/                     Route pages for each concept
components/layout/       Shared shell and navigation
components/learn/        Shared teaching scaffolding used across concept pages
components/simulations/  Interactive visualizations
lib/algorithms/          Small algorithm helpers and implementations
lib/navigation.ts        Sidebar structure
```

## How To Extend It

When adding a new concept page, keep the teaching order consistent:

1. Start with a plain-English explanation.
2. Add a compact mental model for the mechanism.
3. Explain the key equation or update rule.
4. Use the simulation to make the moving parts visible.
5. Link to one or two adjacent concepts worth comparing.

If a page is mathematically correct but still hard to follow, the page is not done.
