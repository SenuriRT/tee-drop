import gsap from "gsap";
import type { Mood, Move } from "./moves";

/** Switches between two looks forever, without anything in between, like old game sprites. */
function flip(target: string, a: gsap.TweenVars, b: gsap.TweenVars, seconds: number) {
  gsap
    .timeline({ repeat: -1 })
    .set(target, a)
    .set(target, b, seconds)
    .to({}, { duration: seconds });
}

function hop(height: number, seconds: number, times: number) {
  gsap.to(".tee", {
    y: -height,
    duration: seconds,
    repeat: times * 2 - 1,
    yoyo: true,
    ease: "power2.out",
    snap: { y: 1 },
  });
}

function blink() {
  gsap
    .timeline({ repeat: -1 })
    .set(".tee-eyes", { autoAlpha: 0 }, 2.8)
    .set(".tee-lids", { autoAlpha: 1 }, 2.8)
    .set(".tee-eyes", { autoAlpha: 1 }, 2.94)
    .set(".tee-lids", { autoAlpha: 0 }, 2.94);
}

/** Front, side, back, side, twice around. */
function spin() {
  const turn = gsap.timeline({ repeat: 1 });
  ["front", "side", "back", "side"].forEach((view, i) => {
    turn.set(".tee-view", { autoAlpha: 0 }, i * 0.15);
    turn.set(`.tee-${view}`, { autoAlpha: 1 }, i * 0.15);
  });
  turn.set(".tee-view", { autoAlpha: 0 }, 0.6).set(".tee-front", { autoAlpha: 1 }, 0.6);
}

/**
 * Starts the movement for a move. Distances are in Tee's own pixels. Runs inside
 * useGSAP, which limits the class names to one Tee and undoes everything afterwards.
 */
export function animate(name: Mood | Move, combo: number) {
  switch (name) {
    case "greet":
    case "watch":
      flip(".tee", { y: 0 }, { y: -1 }, 0.7);
      blink();
      break;
    case "wave":
      flip(".tee-right-arm", { y: 0 }, { y: 3 }, 0.25);
      break;
    case "stretch":
      gsap.set(".tee", { y: -2, delay: 0.4 });
      gsap.set(".tee", { y: 0, delay: 1.5 });
      break;
    case "tapFoot":
      flip(".tee-right-foot", { y: 0 }, { y: -1 }, 0.2);
      break;
    case "hum":
      flip(".tee", { x: -1 }, { x: 1 }, 0.3);
      flip(".tee-extra", { y: 0 }, { y: -1 }, 0.3);
      break;
    case "surprised":
      hop(4, 0.12, 1);
      break;
    case "giggle":
      flip(".tee", { x: -1 }, { x: 1 }, 0.08);
      break;
    case "spin":
      spin();
      break;
    case "love":
      flip(".tee-extra", { y: 0 }, { y: -1 }, 0.3);
      break;
    case "dizzy":
      gsap.fromTo(
        ".tee",
        { x: -2 },
        { x: 2, duration: 0.5, repeat: -1, yoyo: true, ease: "sine.inOut", snap: { x: 1 } },
      );
      flip(".tee-glint", { x: 0 }, { x: 2 }, 0.2);
      break;
    case "panic":
      flip(".tee", { x: -0.5 }, { x: 0.5 }, 0.07);
      flip(".tee-extra", { y: 0 }, { y: 2 }, 0.3);
      break;
    case "hop":
      // Longer combos bounce faster and higher.
      hop(Math.min(3 + combo, 8), Math.max(0.07, 0.17 - combo * 0.015), Math.min(1 + combo, 6));
      break;
    case "cheer":
      hop(8, 0.25, 2);
      flip(".tee-extra", { autoAlpha: 1 }, { autoAlpha: 0 }, 0.15);
      break;
    case "levelUp":
      hop(4, 0.2, 2);
      flip(".tee-extra", { autoAlpha: 1 }, { autoAlpha: 0 }, 0.15);
      break;
    case "faint":
      gsap.fromTo(".tee", { y: -7 }, { y: 0, duration: 0.8, ease: "bounce.out", snap: { y: 1 } });
      break;
  }
}
