import { $, $$ } from "../lib/dom";

const TICKER_INTERVAL = 3600;

const initTicker = (): void => {
  const items = $$<HTMLElement>(".cinema-ticker li");
  if (items.length < 2) return;

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  let index = Math.max(0, items.findIndex((item) => item.classList.contains("is-active")));
  let timer: number | null = null;

  const stop = (): void => {
    if (timer === null) return;
    window.clearInterval(timer);
    timer = null;
  };

  const start = (): void => {
    if (timer !== null || reduce.matches) return;
    timer = window.setInterval(() => {
      items[index]?.classList.remove("is-active");
      index = (index + 1) % items.length;
      items[index]?.classList.add("is-active");
    }, TICKER_INTERVAL);
  };

  reduce.addEventListener("change", () => {
    if (reduce.matches) stop();
    else start();
  });

  start();
};

const initVideoModal = (): void => {
  const modal = $<HTMLDialogElement>("#video-modal");
  const player = $<HTMLVideoElement>("#video-modal-player");
  const caption = $("#video-modal-title");
  const close = $<HTMLButtonElement>("#video-modal-close");

  if (!modal || !player || !caption || !close) return;

  let lastTrigger: HTMLElement | null = null;

  const stopPlayback = (): void => {
    player.pause();
    player.removeAttribute("src");
    player.load();
  };

  const openVideo = (trigger: HTMLElement): void => {
    const src = trigger.dataset.videoSrc;
    if (!src) return;

    lastTrigger = trigger;
    player.src = src;

    const poster = trigger.dataset.videoPoster;
    if (poster) player.poster = poster;

    caption.textContent = trigger.dataset.videoTitle ?? "";
    document.body.classList.add("vm-open");

    if (!modal.open) modal.showModal();
    close.focus({ preventScroll: true });
  };

  const closeVideo = (): void => {
    if (modal.open) modal.close();
  };

  $$<HTMLElement>("[data-video-src]").forEach((trigger) => {
    trigger.addEventListener("click", (event) => {
      event.preventDefault();
      openVideo(trigger);
    });
  });

  close.addEventListener("click", closeVideo);

  modal.addEventListener("cancel", (event) => {
    event.preventDefault();
    closeVideo();
  });

  modal.addEventListener("click", (event) => {
    if (event.target === modal) closeVideo();
  });

  modal.addEventListener("close", () => {
    document.body.classList.remove("vm-open");
    stopPlayback();
    if (lastTrigger?.isConnected) lastTrigger.focus({ preventScroll: true });
    lastTrigger = null;
  });
};

export const initRedesign = (): void => {
  initTicker();
  initVideoModal();
};
