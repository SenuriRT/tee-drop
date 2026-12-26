import type { ReactNode } from "react";
import { MenuButton } from "./MenuButton";

interface ScoresScreenProps {
  leaderboard: ReactNode;
  onBack: () => void;
}

export function ScoresScreen({ leaderboard, onBack }: ScoresScreenProps) {
  return (
    <div className="grid h-full place-items-center">
      <div className="flex w-full max-w-md flex-col items-center gap-6 border-4 border-frame bg-panel p-6 sm:p-8 short:max-w-2xl short:gap-4 short:p-4">
        <h1 className="font-title text-4xl">Leaderboard</h1>
        {leaderboard}
        <MenuButton main onClick={onBack}>
          Back
        </MenuButton>
      </div>
    </div>
  );
}
