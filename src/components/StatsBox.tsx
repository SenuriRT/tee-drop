interface StatsBoxProps {
  score: number;
  level: number;
  lines: number;
}

export function StatsBox({ score, level, lines }: StatsBoxProps) {
  return (
    <dl className="grid grid-cols-2 gap-x-4 gap-y-1 border-4 border-frame bg-panel p-3 md:gap-y-4 md:p-4 lg:p-6">
      <div className="col-span-2 flex flex-col">
        <dt className="text-label max-md:sr-only">Score</dt>
        <dd className="text-xl md:text-3xl lg:text-4xl">{score.toLocaleString("en-US")}</dd>
      </div>
      <div className="col-span-2 flex gap-2 md:col-span-1 md:flex-col md:gap-0">
        <dt className="text-label">Level</dt>
        <dd className="md:text-2xl">{level}</dd>
      </div>
      <div className="flex flex-col max-md:hidden">
        <dt className="text-label">Lines</dt>
        <dd className="text-2xl">{lines}</dd>
      </div>
    </dl>
  );
}
