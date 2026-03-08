import Link from "next/link";
import { navigation } from "@/lib/navigation";

const accentColorMap: Record<string, string> = {
  "accent-rlhf": "text-accent-rlhf",
  "accent-rl": "text-accent-rl",
  "accent-lora": "text-accent-lora",
  "accent-attention": "text-accent-attention",
};

const accentBorderMap: Record<string, string> = {
  "accent-rlhf": "border-accent-rlhf",
  "accent-rl": "border-accent-rl",
  "accent-lora": "border-accent-lora",
  "accent-attention": "border-accent-attention",
};

export default function Home() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-16">
      <h1 className="text-4xl font-bold text-text-primary">ML Visualized</h1>
      <p className="mt-3 text-lg text-text-secondary">
        Interactive visualizations and simulations of machine learning
        algorithms.
      </p>
      <div className="mt-12 grid gap-6 sm:grid-cols-2">
        {navigation.map((group) => (
          <div
            key={group.title}
            className={`rounded-xl border-l-4 ${
              accentBorderMap[group.accent]
            } bg-surface p-6`}
          >
            <h2
              className={`text-lg font-semibold ${
                accentColorMap[group.accent]
              }`}
            >
              {group.title}
            </h2>
            <ul className="mt-3 space-y-1">
              {group.items.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-sm text-text-secondary transition-colors hover:text-text-primary"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
