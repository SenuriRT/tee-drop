import { ControlsList } from "./ControlsList";
import { GuideSwitch } from "./GuideSwitch";
import { MenuButton } from "./MenuButton";
import { Tee } from "./Tee";

interface TitleScreenProps {
  onStart: () => void;
  onShowScores: () => void;
}

export function TitleScreen({ onStart, onShowScores }: TitleScreenProps) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-8 short:gap-4">
      <div className="flex flex-col items-center">
        {/* Tee stands on the title. */}
        <Tee mood="greet" />
        <h1 className="text-center font-title text-6xl leading-none text-white [text-shadow:0.05em_0.05em_0_var(--color-ink)] sm:text-8xl sm:leading-none">
          Tee Drop
        </h1>
      </div>

      {/* Side by side on wide screens, stacked on phones. */}
      <div className="flex flex-col items-center gap-6 border-4 border-frame bg-panel p-6 sm:flex-row sm:gap-10 sm:p-8 short:p-3">
        <div className="flex flex-col items-center gap-6 sm:order-last short:gap-2">
          <div className="flex w-full flex-col gap-3 short:flex-row">
            <MenuButton main onClick={onStart}>
              Press start
            </MenuButton>
            <MenuButton onClick={onShowScores}>Leaderboard</MenuButton>
          </div>
          <GuideSwitch />
        </div>
        <div className="sm:border-r-4 sm:border-frame/40 sm:pr-10 short:hidden">
          <ControlsList />
        </div>
      </div>
    </div>
  );
}
