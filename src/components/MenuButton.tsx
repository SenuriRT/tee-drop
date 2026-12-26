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
      className={`min-h-11 cursor-pointer px-4 outline-gold hover:bg-frame/30 focus-visible:outline-2 ${
        main ? "text-2xl text-gold" : "text-lg text-label"
      }`}
    >
      {children}
    </button>
  );
}
