interface PageShellProps {
  title: string;
  subtitle: string;
  accentColor: string;
  children: React.ReactNode;
}

const accentBorderMap: Record<string, string> = {
  "accent-rlhf": "border-accent-rlhf",
  "accent-rl": "border-accent-rl",
  "accent-lora": "border-accent-lora",
  "accent-attention": "border-accent-attention",
};

export default function PageShell({
  title,
  subtitle,
  accentColor,
  children,
}: PageShellProps) {
  const borderClass = accentBorderMap[accentColor] || "border-white";

  return (
    <div className="mx-auto max-w-6xl px-6 py-8 md:px-10 md:py-12">
      <header className="mb-8">
        <h1
          className={`border-b-2 ${borderClass} inline-block pb-2 text-3xl font-bold text-text-primary`}
        >
          {title}
        </h1>
        <p className="mt-3 text-lg text-text-secondary">{subtitle}</p>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-text-secondary">
          Read the summary cards first, then use the simulation to connect the equation to the
          behavior. The goal is to build an intuition you can reuse, not to memorize symbols.
        </p>
      </header>
      <div>{children}</div>
    </div>
  );
}
