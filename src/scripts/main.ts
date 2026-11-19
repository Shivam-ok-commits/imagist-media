import { onReady } from "./lib/dom";
import { initChrome } from "./modules/chrome";
import { initContactForm } from "./modules/contact-form";
import { initFeedback } from "./modules/feedback";
import { initMagnetic } from "./modules/magnetic";
import { initPortfolio } from "./modules/portfolio";
import { initRedesign } from "./modules/redesign";

const init = (): void => {
  initChrome();
  initMagnetic();
  initContactForm();
  initPortfolio();
  initFeedback();
  initRedesign();
};

onReady(init);
