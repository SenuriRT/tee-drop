import { useEffect, useRef, type ReactNode } from "react";

interface GameDialogProps {
  title: string;
  children: ReactNode;
}

/** A box in front of the board, used for pause and game over. */
export function GameDialog({ title, children }: GameDialogProps) {
  const boxRef = useRef<HTMLDivElement>(null);

  // Focus the box, not a button: a player still tapping Space to drop pieces
  // would otherwise press that button by accident.
  useEffect(() => boxRef.current?.focus(), []);

  return (
    <div className="absolute inset-0 grid place-items-center bg-night/75">
      <div
        ref={boxRef}
        role="dialog"
        aria-label={title}
        tabIndex={-1}
        className="flex flex-col items-center gap-6 border-4 border-frame bg-panel p-6 outline-none md:p-8 short:gap-3 short:p-4"
      >
        <h2 className="font-title text-4xl whitespace-nowrap">{title}</h2>
        {children}
      </div>
    </div>
  );
}
