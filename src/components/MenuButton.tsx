import type { ReactNode } from "react";

interface MenuButtonProps {
  children: ReactNode;
  onClick: () => void;
  /** The main choice on a screen is gold. Use it once per screen. */
  main?: boolean;
}

export function MenuButton({ children, onClick, main = false }: MenuButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full px-6 whitespace-nowrap ${
        main ? "pixel-button-main min-h-13 text-2xl" : "pixel-button min-h-11 text-lg"
      }`}
    >
      {children}
    </button>
  );
}
