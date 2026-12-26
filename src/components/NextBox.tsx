import type { PieceName } from "@/game/pieces";
import { PiecePreview } from "./PiecePreview";

export function NextBox({ pieces }: { pieces: readonly PieceName[] }) {
  return (
    <div className="flex flex-col items-center gap-3 border-4 border-frame bg-panel p-2 md:p-4 lg:px-6">
      <h2 className="text-label max-md:sr-only">Next</h2>
      {pieces.map((name, index) => (
        // Phones only have room for the first piece.
        <div key={index} className={index > 0 ? "max-md:hidden" : undefined}>
          <PiecePreview name={name} />
        </div>
      ))}
    </div>
  );
}
