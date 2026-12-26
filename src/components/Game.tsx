"use client";

import { useState } from "react";
import { PlayScreen } from "./PlayScreen";
import { TitleScreen } from "./TitleScreen";

/** Decides which screen to show. */
export function Game() {
  const [screen, setScreen] = useState<"title" | "play">("title");

  if (screen === "title") return <TitleScreen onStart={() => setScreen("play")} />;
  return <PlayScreen onQuit={() => setScreen("title")} />;
}
