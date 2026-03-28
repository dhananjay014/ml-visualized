import Card from "@/components/ui/Card";

interface LearningGuideProps {
  accentColor: string;
  plainEnglish: string;
  whyItMatters: string;
  mentalModel: string;
  watchFor: string[];
  commonConfusion?: string;
}

const accentTextMap: Record<string, string> = {
  "accent-rlhf": "text-accent-rlhf",
  "accent-rl": "text-accent-rl",
  "accent-lora": "text-accent-lora",
  "accent-attention": "text-accent-attention",
};

export default function LearningGuide({
  accentColor,
  plainEnglish,
  whyItMatters,
  mentalModel,
  watchFor,
  commonConfusion,
}: LearningGuideProps) {
  const accentTextClass = accentTextMap[accentColor] || "text-text-primary";

  return (
    <section className="mb-8 space-y-4">
      <Card
        accentColor={accentColor}
        className="border border-white/10 bg-gradient-to-br from-white/6 to-white/[0.02]"
      >
        <div className="text-xs font-semibold uppercase tracking-[0.2em] text-text-secondary">
          Start Here
        </div>
        <p className="mt-3 text-base leading-7 text-text-primary sm:text-lg">
          {plainEnglish}
        </p>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="border border-white/10">
          <h2 className={`text-sm font-semibold uppercase tracking-wide ${accentTextClass}`}>
            Why It Matters
          </h2>
          <p className="mt-3 text-sm leading-6 text-text-secondary">{whyItMatters}</p>
        </Card>

        <Card className="border border-white/10">
          <h2 className={`text-sm font-semibold uppercase tracking-wide ${accentTextClass}`}>
            Mental Model
          </h2>
          <p className="mt-3 text-sm leading-6 text-text-secondary">{mentalModel}</p>
        </Card>

        <Card className="border border-white/10">
          <h2 className={`text-sm font-semibold uppercase tracking-wide ${accentTextClass}`}>
            Watch In The Simulation
          </h2>
          <ul className="mt-3 space-y-2 text-sm leading-6 text-text-secondary">
            {watchFor.map((item) => (
              <li key={item} className="flex gap-2">
                <span className={accentTextClass}>•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="border border-white/10">
          <h2 className={`text-sm font-semibold uppercase tracking-wide ${accentTextClass}`}>
            Common Confusion
          </h2>
          <p className="mt-3 text-sm leading-6 text-text-secondary">
            {commonConfusion ||
              "Focus on the direction of change first. Once that clicks, the full equation becomes much easier to interpret."}
          </p>
        </Card>
      </div>
    </section>
  );
}
