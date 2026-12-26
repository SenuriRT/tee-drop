import { MenuButton } from "./MenuButton";

const CONTROLS = [
  ["Left / Right", "Move"],
  ["Up", "Turn"],
  ["Down", "Drop slowly"],
  ["Space", "Drop now"],
  ["P", "Pause"],
];

export function TitleScreen({ onStart }: { onStart: () => void }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-10">
      <h1 className="text-center font-title text-6xl text-tee sm:text-8xl">Tee Drop</h1>

      <div className="border-4 border-frame bg-panel p-4">
        <MenuButton main onClick={onStart}>
          Press start
        </MenuButton>
      </div>

      <dl className="grid grid-cols-[auto_auto] gap-x-8 gap-y-2">
        {CONTROLS.map(([key, action]) => (
          <div key={key} className="contents">
            <dt className="text-label">{key}</dt>
            <dd>{action}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
