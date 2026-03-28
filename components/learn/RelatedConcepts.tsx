import Link from "next/link";
import Card from "@/components/ui/Card";

interface RelatedConcept {
  href: string;
  label: string;
  description: string;
}

interface RelatedConceptsProps {
  accentColor: string;
  items: RelatedConcept[];
}

const accentTextMap: Record<string, string> = {
  "accent-rlhf": "text-accent-rlhf",
  "accent-rl": "text-accent-rl",
  "accent-lora": "text-accent-lora",
  "accent-attention": "text-accent-attention",
};

export default function RelatedConcepts({
  accentColor,
  items,
}: RelatedConceptsProps) {
  const accentTextClass = accentTextMap[accentColor] || "text-text-primary";

  return (
    <section className="mt-8 border-t border-white/10 pt-6">
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-text-primary">Continue From Here</h2>
        <p className="mt-1 text-sm text-text-secondary">
          Use the next concept as a comparison, not just another page to read.
        </p>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {items.map((item) => (
          <Link key={item.href} href={item.href} className="block">
            <Card className="h-full border border-white/10 transition-colors hover:border-white/20">
              <div className={`text-sm font-semibold ${accentTextClass}`}>{item.label}</div>
              <p className="mt-2 text-sm leading-6 text-text-secondary">{item.description}</p>
            </Card>
          </Link>
        ))}
      </div>
    </section>
  );
}
