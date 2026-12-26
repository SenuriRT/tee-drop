import type { PieceName } from "@/game/pieces";
import { PiecePreview } from "./PiecePreview";

export function NextBox({ pieces }: { pieces: readonly PieceName[] }) {
  return (
    <div className="flex h-full flex-col items-center gap-2 border-4 border-frame bg-panel p-3 md:justify-between md:p-6 lg:p-8">
      <h2 className="text-label lg:text-xl">Next</h2>
      {pieces.map((name, index) => (
        // Small screens only have room for the first piece.
        <div key={index} className={index > 0 ? "hidden md:block" : undefined}>
          <PiecePreview name={name} />
        </div>
      ))}
    </div>
  );
}
