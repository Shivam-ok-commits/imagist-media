import { $, $$, reduceMotion } from "../lib/dom";

const TURN_DURATION = 860;

const pad = (value: number): string => String(value).padStart(2, "0");

export const initFeedback = (): void => {
  const section = $("#client-feedback");
  const scene = $("#feedback-scene");
  const cards = $$<HTMLElement>(".fb-card");
  const indicators = $$<HTMLButtonElement>(".fb-dot");
  const live = $("#feedback-live");
  const prev = $<HTMLButtonElement>("#feedback-prev");
  const next = $<HTMLButtonElement>("#feedback-next");

  if (!section || !scene || !cards.length || !indicators.length) return;

  const initialIndex = cards.findIndex((card) => card.classList.contains("is-active"));
  let activeIndex = initialIndex >= 0 ? initialIndex : 0;
  let turning = false;

  const cardName = (index: number): string =>
    cards[index]?.querySelector(".fb-card-name")?.textContent?.trim() ?? "";

  const syncUi = (): void => {
    cards.forEach((card, index) => {
      const isActive = index === activeIndex;
      const hit = card.querySelector<HTMLButtonElement>(".fb-card-hit");

      card.classList.toggle("is-active", isActive);
      card.setAttribute("aria-hidden", String(!isActive));
      card.inert = !isActive;

      if (hit) {
        hit.tabIndex = isActive ? 0 : -1;
        if (isActive) {
          hit.setAttribute(
            "aria-label",
            index === cards.length - 1 ? "Show previous review" : "Show next review"
          );
        } else {
          hit.removeAttribute("aria-label");
        }
      }
    });

    indicators.forEach((indicator, index) => {
      if (index === activeIndex) {
        indicator.setAttribute("aria-current", "true");
      } else {
        indicator.removeAttribute("aria-current");
      }
    });

    if (live) {
      live.textContent = `Review ${activeIndex + 1} of ${cards.length}, ${pad(
        activeIndex + 1
      )} / ${pad(cards.length)}: ${cardName(activeIndex)}.`;
    }
  };

  const turnTo = (target: number): void => {
    if (turning || target === activeIndex || target < 0 || target >= cards.length) return;

    const outgoing = cards[activeIndex];
    const incoming = cards[target];
    const focusWasInCard = outgoing.contains(document.activeElement);

    if (reduceMotion.matches) {
      activeIndex = target;
      syncUi();
      if (focusWasInCard) {
        incoming.querySelector<HTMLButtonElement>(".fb-card-hit")?.focus({ preventScroll: true });
      }
      return;
    }

    turning = true;
    scene.classList.add("is-turning");
    scene.setAttribute("aria-busy", "true");

    const outgoingHit = outgoing.querySelector<HTMLButtonElement>(".fb-card-hit");
    if (outgoingHit) outgoingHit.tabIndex = -1;

    incoming.classList.add("is-active", "is-entering");
    incoming.removeAttribute("aria-hidden");
    incoming.inert = false;
    outgoing.classList.add("is-leaving");

    window.setTimeout(() => {
      activeIndex = target;
      outgoing.classList.remove("is-active", "is-leaving");
      incoming.classList.remove("is-entering");
      turning = false;
      scene.classList.remove("is-turning");
      scene.removeAttribute("aria-busy");
      syncUi();

      if (
        focusWasInCard &&
        (outgoing.contains(document.activeElement) || document.activeElement === document.body)
      ) {
        incoming.querySelector<HTMLButtonElement>(".fb-card-hit")?.focus({ preventScroll: true });
      }
    }, TURN_DURATION);
  };

  indicators.forEach((indicator) => {
    indicator.addEventListener("click", () => {
      turnTo(Number(indicator.dataset.reviewTarget));
    });
  });

  cards.forEach((card, index) => {
    card.querySelector<HTMLButtonElement>(".fb-card-hit")?.addEventListener("click", () => {
      const target =
        index === cards.length - 1
          ? (activeIndex - 1 + cards.length) % cards.length
          : (activeIndex + 1) % cards.length;
      turnTo(target);
    });
  });

  prev?.addEventListener("click", () => {
    turnTo((activeIndex - 1 + cards.length) % cards.length);
  });

  next?.addEventListener("click", () => {
    turnTo((activeIndex + 1) % cards.length);
  });

  section.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    if (event.altKey || event.ctrlKey || event.metaKey) return;

    event.preventDefault();
    const step = event.key === "ArrowRight" ? 1 : -1;
    turnTo((activeIndex + step + cards.length) % cards.length);
  });

  syncUi();
};
