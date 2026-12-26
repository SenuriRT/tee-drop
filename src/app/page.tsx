import { Suspense } from "react";
import { Game } from "@/components/Game";
import { Leaderboard } from "@/components/Leaderboard";

// This page is still a Server Component. <Game /> is where the browser part begins,
// and the leaderboard is handed to it already filled in by the server.
export default function Home() {
  return (
    <main className="h-dvh p-4">
      <Game
        leaderboard={
          <Suspense fallback={<p className="text-label">Loading scores</p>}>
            <Leaderboard />
          </Suspense>
        }
      />
    </main>
  );
}
