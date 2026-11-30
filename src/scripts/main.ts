import { onReady } from "./lib/dom";
import { initChrome } from "./modules/chrome";
import { initContactForm } from "./modules/contact-form";
import { initFeedback } from "./modules/feedback";
import { initMagnetic } from "./modules/magnetic";
import { initFilm } from "./modules/video-modal";

const init = (): void => {
  initChrome();
  initMagnetic();
  initContactForm();
  initFeedback();
  initFilm();
};

onReady(init);
