import { $$, finePointer, reduceMotion } from "../lib/dom";

const STRENGTH = 6;

export const initMagnetic = (): void => {
  if (reduceMotion.matches || !finePointer.matches) return;

  $$<HTMLElement>(".btn-outline, .btn-solid").forEach((button) => {
    if (button.dataset.magnetic === "true") return;
    button.dataset.magnetic = "true";

    button.addEventListener("pointermove", (event) => {
      if (reduceMotion.matches || !finePointer.matches) return;
      const rect = button.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width - 0.5) * STRENGTH * 2;
      const y = ((event.clientY - rect.top) / rect.height - 0.5) * STRENGTH * 2;
      button.style.willChange = "transform";
      button.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
    });

    button.addEventListener("pointerleave", () => {
      button.style.transform = "";
      button.style.willChange = "";
    });
  });
};
