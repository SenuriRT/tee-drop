import { useState, useTransition, type FormEvent } from "react";
import type { SaveResult } from "@/app/actions";
import { cleanName, isName } from "@/leaderboard/rules";
import { MenuButton } from "./MenuButton";

interface SaveScoreProps {
  /** The place on the leaderboard, once the score is saved. */
  place: number | null;
  onSave: (name: string) => Promise<SaveResult>;
  onSaved: (place: number) => void;
}

/** Asks for a name and saves the score under it. */
export function SaveScore({ place, onSave, onSaved }: SaveScoreProps) {
  const [name, setName] = useState("");
  const [failed, setFailed] = useState(false);
  const [isSaving, startSaving] = useTransition();
  const finalName = name.trimEnd();

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!isName(finalName) || isSaving) return;
    setFailed(false);
    startSaving(async () => {
      const result = await onSave(finalName).catch(() => ({ saved: false }) as const);
      if (result.saved) onSaved(result.place);
      else setFailed(true);
    });
  }

  if (place !== null) {
    return (
      <p role="status" className="text-lg text-gold">
        Saved! You&apos;re number {place}.
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex w-64 flex-col items-center gap-2 short:w-80">
      <label htmlFor="player-name" className="text-label short:sr-only">
        Your name
      </label>
      <div className="flex w-full flex-col gap-3 short:flex-row">
        <input
          id="player-name"
          value={name}
          onChange={(event) => setName(cleanName(event.target.value))}
          placeholder="Letters and numbers"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          className="h-13 w-full min-w-0 border-4 border-frame bg-night px-2 text-center text-xl select-text placeholder:text-base placeholder:text-label/70 focus:border-white focus:outline-none"
        />
        <MenuButton main submit disabled={!isName(finalName) || isSaving}>
          {isSaving ? "Saving" : "Save"}
        </MenuButton>
      </div>
      {failed && (
        <p role="alert" className="text-label">
          Sorry, that didn&apos;t save.
        </p>
      )}
    </form>
  );
}
