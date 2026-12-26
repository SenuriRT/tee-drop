import { COLORS } from "@/game/colors";
import { BLOCK } from "@/game/drawBoard";
import { SHAPES, type PieceName } from "@/game/pieces";

/** Room for the widest piece (4 blocks) and the tallest one (2 blocks). */
const WIDTH = 4 * BLOCK;
const HEIGHT = 2 * BLOCK;

/** Draws one piece, centered, with the same blocks as the board. */
export function PiecePreview({ name }: { name: PieceName }) {
  const rows = SHAPES[name].filter((row) => row.includes(1));
  const { main, light, dark } = COLORS[name];
  const left = (WIDTH - rows[0].length * BLOCK) / 2;
  const top = (HEIGHT - rows.length * BLOCK) / 2;

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      shapeRendering="crispEdges"
      role="img"
      aria-label={`${name} piece`}
      className="w-16 lg:w-24 xl:w-32"
    >
      {rows.flatMap((row, y) =>
        row.map((filled, x) =>
          filled ? (
            <g key={`${x}-${y}`} transform={`translate(${left + x * BLOCK} ${top + y * BLOCK})`}>
              <rect width={BLOCK} height={BLOCK} fill={dark} />
              <rect width={BLOCK - 1} height={BLOCK - 1} fill={light} />
              <rect x={1} y={1} width={BLOCK - 2} height={BLOCK - 2} fill={main} />
            </g>
          ) : null,
        ),
      )}
    </svg>
  );
}
