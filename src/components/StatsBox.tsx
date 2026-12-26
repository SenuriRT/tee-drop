interface StatsBoxProps {
  score: number;
  level: number;
  lines: number;
}

export function StatsBox({ score, level, lines }: StatsBoxProps) {
  return (
    <dl className="flex h-full gap-4 border-4 border-frame bg-panel p-3 md:flex-col md:justify-between md:p-6 lg:p-8">
      <Stat label="Score" value={score} />
      <Stat label="Level" value={level} />
      <Stat label="Lines" value={lines} className="hidden md:flex" />
    </dl>
  );
}

interface StatProps {
  label: string;
  value: number;
  className?: string;
}

function Stat({ label, value, className = "flex" }: StatProps) {
  return (
    <div className={`${className} flex-col gap-1`}>
      <dt className="text-label lg:text-xl">{label}</dt>
      <dd className="text-xl md:text-3xl lg:text-4xl">{value.toLocaleString("en-US")}</dd>
    </div>
  );
}
