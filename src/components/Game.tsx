"use client";

import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { NightStation } from "./NightStation";
import { PlayScreen } from "./PlayScreen";
import { ScoresScreen } from "./ScoresScreen";
import { TitleScreen } from "./TitleScreen";

/** Decides which screen to show. The station stays put behind all of them. */
export function Game({ leaderboard }: { leaderboard: ReactNode }) {
  const router = useRouter();
  const [screen, setScreen] = useState<"title" | "play" | "scores">("title");

  function showScores() {
    setScreen("scores");
    // Other people may have saved scores since this page was opened.
    router.refresh();
  }

  return (
    <>
      <NightStation dimmed={screen !== "title"} />
      <div className="relative h-full">
        {screen === "title" && (
          <TitleScreen onStart={() => setScreen("play")} onShowScores={showScores} />
        )}
        {screen === "play" && (
          <PlayScreen onQuit={() => setScreen("title")} onShowScores={showScores} />
        )}
        {screen === "scores" && (
          <ScoresScreen leaderboard={leaderboard} onBack={() => setScreen("title")} />
        )}
      </div>
    </>
  );
}
