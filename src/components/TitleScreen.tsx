import { ControlsList } from "./ControlsList";
import { GuideSwitch } from "./GuideSwitch";
import { MenuButton } from "./MenuButton";
import { Tee } from "./Tee";

export function TitleScreen({ onStart }: { onStart: () => void }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-8 short:gap-4">
      <div className="flex flex-col items-center">
        {/* Tee stands on the title. */}
        <Tee mood="greet" />
        <h1 className="text-center font-title text-6xl leading-none text-white [text-shadow:0.05em_0.05em_0_var(--color-ink)] sm:text-8xl sm:leading-none">
          Tee Drop
        </h1>
      </div>

      <div className="flex flex-col items-center gap-6 border-4 border-frame bg-panel p-6 sm:p-8 short:gap-2 short:p-3">
        <MenuButton main onClick={onStart}>
          Press start
        </MenuButton>
        <div className="short:hidden">
          <ControlsList />
        </div>
        <GuideSwitch />
      </div>
    </div>
  );
}
