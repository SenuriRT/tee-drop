import type { ReactNode } from "react";

interface MenuButtonProps {
  children: ReactNode;
  onClick?: () => void;
  /** The main choice on a screen is gold. Use it once per screen. */
  main?: boolean;
  /** Sends the form it is in. */
  submit?: boolean;
  disabled?: boolean;
}

export function MenuButton({
  children,
  onClick,
  main = false,
  submit = false,
  disabled = false,
}: MenuButtonProps) {
  return (
    <button
      type={submit ? "submit" : "button"}
      onClick={onClick}
      disabled={disabled}
      className={`w-full px-6 whitespace-nowrap disabled:pointer-events-none disabled:opacity-50 ${
        main ? "pixel-button-main min-h-13 text-2xl" : "pixel-button min-h-11 text-lg"
      }`}
    >
      {children}
    </button>
  );
}
