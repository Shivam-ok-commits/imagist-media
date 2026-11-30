import { $, $$ } from "../lib/dom";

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

export const initFilm = (): void => {
  initVideoModal();
};
