import { useEffect, useSyncExternalStore } from "react";

const STORAGE_KEY = "landing-guide";

const listeners = new Set<() => void>();
let isOn: boolean | null = null;

/** The saved choice. The guide is on until the player turns it off. */
function read(): boolean {
  if (isOn === null) {
    try {
      isOn = localStorage.getItem(STORAGE_KEY) !== "off";
    } catch {
      // Some browsers block storage. The switch then works until the page closes.
      isOn = true;
    }
  }
  return isOn;
}

function save(next: boolean) {
  isOn = next;
  try {
    localStorage.setItem(STORAGE_KEY, next ? "on" : "off");
  } catch {
    // Not saved, but still changed for this visit.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Lets the G key flip the switch while playing. */
export function useLandingGuideKey() {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
      if (event.target instanceof HTMLInputElement) return;
      if (event.key.toLowerCase() === "g") save(!read());
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);
}

/** Whether to show where the piece will land, remembered between visits. */
export function useLandingGuide() {
  // The server can't see the player's choice, so the page starts with "on".
  const guide = useSyncExternalStore(subscribe, read, () => true);
  return [guide, save] as const;
}
