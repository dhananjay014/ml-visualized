interface CardProps {
  children: React.ReactNode;
  className?: string;
  accentColor?: string;
}

const accentBorderMap: Record<string, string> = {
  "accent-rlhf": "border-l-accent-rlhf",
  "accent-rl": "border-l-accent-rl",
  "accent-lora": "border-l-accent-lora",
  "accent-attention": "border-l-accent-attention",
};

export default function Card({ children, className, accentColor }: CardProps) {
  const borderClass = accentColor
    ? `border-l-4 ${accentBorderMap[accentColor] || ""}`
    : "";

  return (
    <div
      className={`rounded-xl bg-surface p-6 ${borderClass} ${className || ""}`}
    >
      {children}
    </div>
  );
}
