import { $, $$, reduceMotion } from "../lib/dom";

const setActiveNav = (current: string): void => {
  $$<HTMLAnchorElement>(".nav-link").forEach((link) => {
    if (link.hash === `#${current}`) {
      link.setAttribute("aria-current", "location");
    } else {
      link.removeAttribute("aria-current");
    }
  });
};

const initScrollUi = (): void => {
  const header = $("#site-header");
  const pageSections = $$<HTMLElement>("main > section[id]");
  const progress = $<HTMLElement>(".motion-progress");

  let activeId = "";
  let ticking = false;

  const updateActiveSection = (): void => {
    if (!pageSections.length) return;

    const line = window.innerHeight * 0.35;
    let current = "";

    pageSections.forEach((section) => {
      if (section.getBoundingClientRect().top <= line) current = section.id;
    });

    if (current === activeId) return;
    activeId = current;
    setActiveNav(current);
  };

  const updateProgress = (): void => {
    if (!progress) return;
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
    progress.style.transform = `scaleX(${ratio})`;
  };

  const update = (): void => {
    header?.classList.toggle("is-scrolled", window.scrollY > 24);
    updateActiveSection();
    updateProgress();
  };

  const onScroll = (): void => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(() => {
      update();
      ticking = false;
    });
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  update();
};

const initMenu = (): void => {
  const toggle = $<HTMLButtonElement>("#menu-toggle");
  const nav = $("#primary-nav");
  const menuBackground = [$("#main"), $(".site-footer")];
  let menuOpen = false;

  const setMenu = (open: boolean, { returnFocus = false } = {}): void => {
    if (!toggle || !nav) return;
    menuOpen = open;

    document.body.classList.toggle("menu-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");

    menuBackground.forEach((node) => {
      if (node) node.toggleAttribute("inert", open);
    });

    if (open) {
      nav.scrollTop = 0;
      window.setTimeout(() => {
        if (menuOpen) $(".nav-link", nav)?.focus({ preventScroll: true });
      }, 160);
    } else if (returnFocus) {
      toggle.focus({ preventScroll: true });
    }
  };

  toggle?.addEventListener("click", () => setMenu(!menuOpen));

  nav?.addEventListener("click", (event) => {
    if ((event.target as Element).closest("a") && menuOpen) {
      setMenu(false, { returnFocus: true });
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuOpen) setMenu(false, { returnFocus: true });
  });

  window.matchMedia("(min-width: 1025px)").addEventListener("change", (event) => {
    if (event.matches && menuOpen) setMenu(false);
  });
};

const initReveal = (): void => {
  const revealItems = $$<HTMLElement>(".reveal");

  window.requestAnimationFrame(() => {
    $$<HTMLElement>(".hero .reveal").forEach((element) => element.classList.add("is-visible"));
  });

  const showAll = (): void => {
    revealItems.forEach((element) => element.classList.add("is-visible"));
  };

  if (!("IntersectionObserver" in window) || reduceMotion.matches) {
    showAll();
  } else {
    const observer = new IntersectionObserver(
      (entries, instance) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          instance.unobserve(entry.target);
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -6% 0px" }
    );

    revealItems.forEach((element) => observer.observe(element));

    reduceMotion.addEventListener("change", (event) => {
      if (!event.matches) return;
      observer.disconnect();
      showAll();
    });
  }
};

export const initChrome = (): void => {
  initScrollUi();
  initMenu();
  initReveal();
};
