export const $ = <T extends Element = HTMLElement>(
  selector: string,
  context: ParentNode = document
): T | null => context.querySelector<T>(selector);

export const $$ = <T extends Element = HTMLElement>(
  selector: string,
  context: ParentNode = document
): T[] => [...context.querySelectorAll<T>(selector)];

export const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
export const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

export const onReady = (callback: () => void): void => {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", callback, { once: true });
  } else {
    callback();
  }
};
