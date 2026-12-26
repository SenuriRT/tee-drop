import { connection } from "next/server";
import { getTopScores } from "@/leaderboard/data";

/** The best scores. A Server Component: it reads the database and sends only HTML. */
export async function Leaderboard() {
  // Wait for a visitor, so the list is never frozen at the moment of building.
  await connection();
  const rows = await getTopScores().catch((error: unknown) => {
    console.error("Could not load the leaderboard", error);
    return null;
  });

  if (!rows) return <p className="text-label">The scores can&apos;t be loaded right now.</p>;
  if (rows.length === 0) return <p className="text-label">No scores yet. Be the first!</p>;

  return (
    <ol className="grid w-full grid-cols-1 gap-x-10 gap-y-1 text-lg short:grid-flow-col short:grid-cols-2 short:grid-rows-5">
      {rows.map((row, index) => (
        <li key={row.id} className="flex gap-4">
          <span className="w-6 shrink-0 text-right text-label">{index + 1}</span>
          {/* A very long name ends in dots. Pointing at it shows the rest. */}
          <span title={row.playerName} className={`truncate ${index === 0 ? "text-gold" : ""}`}>
            {row.playerName}
          </span>
          <span className="ml-auto pl-2">{row.score.toLocaleString("en-US")}</span>
        </li>
      ))}
    </ol>
  );
}
