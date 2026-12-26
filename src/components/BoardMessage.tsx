import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useRef } from "react";

/** Short praise over the board, such as "Combo x3". It pops in and fades by itself. */
export function BoardMessage({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);

  useGSAP(() => {
    gsap
      .timeline()
      .to(ref.current, { autoAlpha: 1, duration: 0.1 })
      .to(ref.current, { autoAlpha: 0, duration: 0.3 }, 1);
  });

  return (
    <p
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none invisible absolute inset-x-0 top-1/4 text-center font-title text-4xl text-gold opacity-0 [text-shadow:0.08em_0.08em_0_var(--color-ink)]"
    >
      {text}
    </p>
  );
}
