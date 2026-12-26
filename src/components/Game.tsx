"use client";

import { useState } from "react";
import { NightStation } from "./NightStation";
import { PlayScreen } from "./PlayScreen";
import { TitleScreen } from "./TitleScreen";

/** Decides which screen to show. The station stays put behind all of them. */
export function Game() {
  const [screen, setScreen] = useState<"title" | "play">("title");

  return (
    <>
      <NightStation dimmed={screen === "play"} />
      <div className="relative h-full">
        {screen === "title" ? (
          <TitleScreen onStart={() => setScreen("play")} />
        ) : (
          <PlayScreen onQuit={() => setScreen("title")} />
        )}
      </div>
    </>
  );
}
