(() => {
  "use strict";

  const MotionLib = window.Motion;
  if (!MotionLib || typeof MotionLib.animate !== "function") return;

  const { animate, inView, scroll } = MotionLib;
  const $ = (selector, context = document) => context.querySelector(selector);
  const $$ = (selector, context = document) => [...context.querySelectorAll(selector)];
  const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const canHover = window.matchMedia("(hover: hover) and (pointer: fine)");
  const shouldReduce = () => reduceQuery.matches;

  const EASE = {
    out: [0.23, 1, 0.32, 1],
    soft: [0.215, 0.61, 0.355, 1],
    away: [0.33, 0.17, 0.67, 0.5],
  };

  const SPRING = {
    press: { type: "spring", stiffness: 550, damping: 30, restSpeed: 10 },
    highlight: { type: "spring", stiffness: 500, damping: 40 },
    entrance: { type: "spring", stiffness: 200, damping: 20 },
    pop: { type: "spring", stiffness: 400, damping: 29 },
    dialog: { type: "spring", stiffness: 150, damping: 25 },
  };

  const TRANSITION = {
    reveal: { duration: 0.3, ease: EASE.out },
    fade: { duration: 0.4, ease: EASE.soft },
    dismiss: { duration: 0.2, ease: EASE.away },
  };

  const SCALE = { press: 0.97, choice: 0.985 };
  const BLUR = { surface: 4 };

  const scopeSelector = (selector) =>
    selector.trim().startsWith(">") ? `:scope ${selector.trim()}` : selector;

  const clearFilterSoon = (el) => {
    window.setTimeout(() => {
      if (el.style.filter === "blur(0px)") el.style.filter = "";
    }, 30);
  };

  const cleanup = (el) => {
    el.style.willChange = "";
    clearFilterSoon(el);
  };

  const animateIn = (el, { y = 0, blur = 0, delay = 0, spring = true, move = true } = {}) => {
    const targets = { opacity: [0, 1] };
    if (move && !shouldReduce()) {
      targets.transform = [`translateY(${y}px) scale(1)`, "translateY(0px) scale(1)"];
    }
    if (blur) targets.filter = [`blur(${blur}px)`, "blur(0px)"];
    const options = spring
      ? { ...SPRING.entrance, delay }
      : { ...TRANSITION.reveal, delay };
    animate(el, targets, { ...options, onComplete: () => cleanup(el) });
  };

  const setInitial = (el, { y = 0, blur = 0, move = true } = {}) => {
    if (move && !shouldReduce()) el.style.transform = `translateY(${y}px)`;
    if (blur) el.style.filter = `blur(${blur}px)`;
    el.style.opacity = "0";
    el.style.willChange = "opacity, transform, filter";
  };

  const revealGroups = (container, items, options = {}) => {
    const list = $$(scopeSelector(items), container);
    if (!list.length) return;

    const inReveal = container.closest(".reveal");
    const startDelay = (options.delay || 0) + (inReveal ? 0.25 : 0);
    const step = options.stagger ?? 0.06;
    let played = false;

    list.forEach((el) => setInitial(el, options));

    const play = () => {
      if (played) return;
      played = true;
      list.forEach((el, index) => {
        animateIn(el, {
          y: options.y ?? 0,
          blur: options.blur ?? 0,
          move: options.move,
          delay: startDelay + index * step,
        });
      });
    };

    const revealNow = () => {
      played = true;
      list.forEach((el) => {
        el.style.opacity = "1";
        el.style.transform = "";
        el.style.filter = "";
        el.style.willChange = "";
      });
    };

    if (options.immediate) play();
    else {
      inView(container, play, {
        amount: options.amount ?? 0.12,
        margin: options.margin ?? "0px 0px -8% 0px",
      });
    }

    container.addEventListener("focusin", revealNow, { once: true });
  };

  const revealFilter = () => {
    if (shouldReduce()) return;
    const enhanced = new WeakSet();
    const enhance = (el) => {
      if (
        enhanced.has(el) ||
        !el.classList.contains("reveal") ||
        !el.classList.contains("is-visible")
      ) {
        return;
      }
      enhanced.add(el);
      animate(
        el,
        { filter: [`blur(${BLUR.surface}px)`, "blur(0px)"] },
        {
          duration: 0.55,
          ease: EASE.out,
          onComplete: () => {
            clearFilterSoon(el);
          },
        }
      );
    };

    $$(".reveal.is-visible").forEach(enhance);
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.type === "attributes") enhance(mutation.target);
      });
    });
    observer.observe(document.body, {
      attributes: true,
      subtree: true,
      attributeFilter: ["class"],
    });
  };

  const states = new WeakMap();
  const stateOf = (el) => {
    let state = states.get(el);
    if (!state) {
      state = { pressed: false, hover: false, lift: 0, magnetX: 0, magnetY: 0, pressScale: SCALE.press };
      states.set(el, state);
    }
    return state;
  };

  const applyTransform = (el, transition) => {
    const state = stateOf(el);
    const reduced = shouldReduce();
    const scale = state.pressed && !reduced ? state.pressScale : 1;
    const x = reduced ? 0 : state.magnetX;
    const y = reduced ? 0 : (state.hover ? state.lift : 0) + state.magnetY;
    animate(el, { transform: `translate(${x}px, ${y}px) scale(${scale})` }, transition);
  };

  const pressable = (el, pressScale = SCALE.press) => {
    if (el.dataset.motionPress === "true") return;
    el.dataset.motionPress = "true";
    const state = stateOf(el);
    state.pressScale = pressScale;

    const down = () => {
      if (shouldReduce() || state.pressed) return;
      state.pressed = true;
      applyTransform(el, SPRING.press);
    };
    const up = () => {
      if (!state.pressed) return;
      state.pressed = false;
      applyTransform(el, SPRING.press);
    };

    el.addEventListener("pointerdown", down);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("pointerleave", up);
    el.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || (event.key === " " && el.tagName === "BUTTON")) down();
    });
    el.addEventListener("keyup", up);
    el.addEventListener("blur", up);
  };

  const bindPress = () => {
    [
      [".btn-outline", SCALE.press],
      [".btn-solid", SCALE.press],
      [".project-card", SCALE.choice],
      [".service", SCALE.choice],
      [".social-link", SCALE.press],
      [".pf-filter", SCALE.press],
      [".fb-nav-btn", SCALE.press],
      [".fb-dot", SCALE.press],
      [".menu-toggle", SCALE.press],
      [".project-modal-close", SCALE.press],
    ].forEach(([selector, scale]) => {
      $$(selector).forEach((el) => pressable(el, scale));
    });

    $$("a.contact-link").forEach((el) => pressable(el, SCALE.choice));
  };

  const bindHover = () => {
    if (!canHover.matches || shouldReduce()) return;

    $$(".project-card").forEach((card) => {
      const state = stateOf(card);
      card.addEventListener("pointerenter", () => {
        state.hover = true;
        state.lift = -4;
        applyTransform(card, SPRING.highlight);
      });
      card.addEventListener("pointerleave", () => {
        state.hover = false;
        state.lift = 0;
        applyTransform(card, SPRING.highlight);
      });
    });

    $$(".service").forEach((el) => {
      const icon = $(".service-icon", el);
      if (!icon) return;
      el.addEventListener("pointerenter", () =>
        animate(icon, { transform: "translate(6px, -2px) rotate(-6deg)" }, SPRING.highlight)
      );
      el.addEventListener("pointerleave", () =>
        animate(icon, { transform: "translate(0px, 0px) rotate(0deg)" }, SPRING.highlight)
      );
    });

    $$("a.contact-link").forEach((el) => {
      const icon = $(".icon", el);
      if (!icon) return;
      el.addEventListener("pointerenter", () =>
        animate(icon, { transform: "translateX(4px)" }, SPRING.highlight)
      );
      el.addEventListener("pointerleave", () =>
        animate(icon, { transform: "translateX(0px)" }, SPRING.highlight)
      );
    });

    $$(".social-link").forEach((el) => {
      const icon = $(".icon", el);
      if (!icon) return;
      el.addEventListener("pointerenter", () =>
        animate(icon, { transform: "rotate(12deg) scale(1.1)" }, SPRING.pop)
      );
      el.addEventListener("pointerleave", () =>
        animate(icon, { transform: "rotate(0deg) scale(1)" }, SPRING.pop)
      );
    });

    const brand = $(".brand");
    const brandDot = $(".brand-dot");
    if (brand && brandDot) {
      brand.addEventListener("pointerenter", () =>
        animate(brandDot, { transform: "scale(1.6)" }, SPRING.pop)
      );
      brand.addEventListener("pointerleave", () =>
        animate(brandDot, { transform: "scale(1)" }, SPRING.pop)
      );
    }

    const closeButton = $("#project-modal-close");
    const closeIcon = closeButton && $(".icon", closeButton);
    if (closeButton && closeIcon) {
      closeButton.addEventListener("pointerenter", () =>
        animate(closeIcon, { transform: "rotate(90deg)" }, SPRING.pop)
      );
      closeButton.addEventListener("pointerleave", () =>
        animate(closeIcon, { transform: "rotate(0deg)" }, SPRING.pop)
      );
    }

    $$(".footer-nav a").forEach((el) => {
      el.addEventListener("pointerenter", () =>
        animate(el, { transform: "translateX(4px)" }, SPRING.highlight)
      );
      el.addEventListener("pointerleave", () =>
        animate(el, { transform: "translateX(0px)" }, SPRING.highlight)
      );
    });

    $$(".step").forEach((el) => {
      const icon = $(".step-icon", el);
      if (!icon) return;
      el.addEventListener("pointerenter", () =>
        animate(icon, { transform: "translateY(-4px)" }, SPRING.highlight)
      );
      el.addEventListener("pointerleave", () =>
        animate(icon, { transform: "translateY(0px)" }, SPRING.highlight)
      );
    });

    [".vision", ".study-principle"].forEach((selector) => {
      $$(selector).forEach((el) => {
        el.addEventListener("pointerenter", () =>
          animate(el, { transform: "translateY(-3px)" }, SPRING.highlight)
        );
        el.addEventListener("pointerleave", () =>
          animate(el, { transform: "translateY(0px)" }, SPRING.highlight)
        );
      });
    });

    [".study-art img", ".contact-art img"].forEach((selector) => {
      $$(selector).forEach((el) => {
        el.addEventListener("pointerenter", () =>
          animate(el, { transform: "scale(1.03)" }, SPRING.highlight)
        );
        el.addEventListener("pointerleave", () =>
          animate(el, { transform: "scale(1)" }, SPRING.highlight)
        );
      });
    });
  };

  const magnetize = (el, strength = 6) => {
    if (!canHover.matches || shouldReduce()) return;
    el.addEventListener("pointermove", (event) => {
      if (shouldReduce()) return;
      const rect = el.getBoundingClientRect();
      const state = stateOf(el);
      state.magnetX = ((event.clientX - rect.left) / rect.width - 0.5) * strength * 2;
      state.magnetY = ((event.clientY - rect.top) / rect.height - 0.5) * strength * 2;
      applyTransform(el, SPRING.highlight);
    });
    el.addEventListener("pointerleave", () => {
      const state = stateOf(el);
      state.magnetX = 0;
      state.magnetY = 0;
      applyTransform(el, SPRING.highlight);
    });
  };

  const bindMagnetic = () => {
    $$(".btn-outline, .btn-solid").forEach((el) => magnetize(el, 6));
  };

  const bindGroups = () => {
    [
      { container: ".steps", items: ".step", y: 26, blur: 2, stagger: 0.07, delay: 0.05 },
      { container: ".services-list", items: "li", y: 24, blur: 2, stagger: 0.05, delay: 0.05 },
      { container: ".vision-grid", items: ".vision", y: 20, blur: 2, stagger: 0.06, delay: 0.05, move: false },
      { container: ".study-principles", items: ".study-principle", y: 16, blur: 1, stagger: 0.05, delay: 0.05, move: false },
      { container: ".study-chips", items: "li", y: 10, blur: 0, stagger: 0.03, delay: 0.05 },
      { container: ".study-steps", items: "li", y: 16, blur: 1, stagger: 0.05, delay: 0.05 },
      { container: ".portfolio-descriptors", items: "li", y: 12, blur: 1, stagger: 0.05, delay: 0.1 },
      { container: ".contact-links", items: "a.contact-link, .contact-link--static", y: 16, blur: 1, stagger: 0.05, delay: 0.1, move: false },
      { container: ".footer-nav", items: "a", y: 12, blur: 0, stagger: 0.04, delay: 0.05, move: false },
      { container: ".footer-socials", items: ".social-link", y: 10, blur: 0, stagger: 0.04, delay: 0.1, move: false },
      { container: ".study-meta", items: "> div", y: 14, blur: 1, stagger: 0.05, delay: 0.05 },
      { container: ".study-close", items: ".study-note", y: 16, blur: 1, stagger: 0.06, delay: 0.05 },
      { container: ".contact-form", items: ".field, .form-foot", y: 14, blur: 0, stagger: 0.05, delay: 0.1 },
      { container: ".feedback-indicators", items: ".fb-dot", y: 8, blur: 0, stagger: 0.04, delay: 0.2, move: false },
      { container: ".portfolio-filterbar", items: ".pf-filter, .pf-filter-icon", y: 10, blur: 0, stagger: 0.04, delay: 0.05, move: false },
    ].forEach(({ container, ...options }) => {
      $$(container).forEach((node) => revealGroups(node, options.items, options));
    });

    $$(".portfolio-block").forEach((block) => {
      revealGroups(block, ".project-card", { y: 20, blur: 2, stagger: 0.06, delay: 0.1, move: false });
    });

    const heroFoot = $(".hero-foot");
    if (heroFoot) {
      revealGroups(heroFoot, "> *", { y: 10, blur: 0, stagger: 0.05, delay: 0.45, immediate: true });
    }

    const footerBrand = $(".footer-brand");
    if (footerBrand) {
      revealGroups(footerBrand, "> *", { y: 14, blur: 1, stagger: 0.05, delay: 0.05 });
    }

    const footerBottom = $(".footer-bottom");
    if (footerBottom) {
      revealGroups(footerBottom, "p, .footer-orn", {
        y: 10,
        blur: 0,
        stagger: 0.05,
        delay: 0.1,
        move: false,
        amount: 0.05,
        margin: "0px",
      });
    }

    $$(".study-disclaimer, .portfolio-disclaimer").forEach((el) => {
      revealGroups(el, ":scope", { y: 12, blur: 0, delay: 0, move: false });
    });

    const header = $(".site-header");
    if (header) {
      revealGroups(header, ".brand, .nav-list li", {
        y: -10,
        blur: 0,
        stagger: 0.04,
        delay: 0.1,
        immediate: true,
      });
      revealGroups(header, ".header-cta, .menu-toggle", {
        y: -10,
        blur: 0,
        stagger: 0.04,
        delay: 0.28,
        immediate: true,
        move: false,
      });
    }
  };

  const bindHero = () => {
    const side = $(".hero-side");
    if (side) {
      setInitial(side, { y: 10 });
      animateIn(side, { y: 10, delay: 0.3 });
    }

    if (shouldReduce()) return;

    const heroArch = $(".hero-arch");
    if (heroArch) {
      const float = animate(
        heroArch,
        { transform: ["translateY(0px)", "translateY(-10px)", "translateY(0px)"] },
        { duration: 7, repeat: Infinity, ease: "easeInOut" }
      );
      const hero = $(".hero");
      let heroVisible = true;
      if (hero) {
        const observer = new IntersectionObserver(
          ([entry]) => {
            heroVisible = entry.isIntersecting;
            if (heroVisible) float.play();
            else float.pause();
          },
          { threshold: 0 }
        );
        observer.observe(hero);
      }
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) float.pause();
        else if (heroVisible) float.play();
      });
    }
  };

  const bindParallax = () => {
    if (shouldReduce()) return;

    const parallax = (selector, from, to) => {
      $$(selector).forEach((el) => {
        el.classList.add("motion-parallax");
        const animation = animate(
          el,
          { transform: [`translateY(${from}px)`, `translateY(${to}px)`] },
          { ease: "linear" }
        );
        scroll(animation, { target: el, offset: ["start end", "end start"] });
      });
    };

    parallax(".hero-plate", 24, -24);
    parallax(".study-art", 24, -24);
    parallax(".contact-art", 24, -24);
    parallax(".portfolio-visual", 20, -20);

    const ring = $(".contact-ring");
    if (ring) {
      const contact = $(".contact");
      const animation = animate(ring, { rotate: [0, 60] }, { ease: "linear" });
      if (contact) scroll(animation, { target: contact, offset: ["start end", "end start"] });
    }

    const servicesStar = $(".services-star");
    if (servicesStar) {
      const services = $(".services");
      const animation = animate(servicesStar, { rotate: [0, 180] }, { ease: "linear" });
      if (services) scroll(animation, { target: services, offset: ["start end", "end start"] });
    }

    const footerOrn = $(".footer-orn");
    if (footerOrn) {
      const footer = $(".site-footer");
      const animation = animate(footerOrn, { rotate: [0, 180] }, { ease: "linear" });
      if (footer) scroll(animation, { target: footer, offset: ["start end", "end start"] });
    }
  };

  const bindStars = () => {
    if (shouldReduce()) return;
    $$(".eyebrow .star, .star--title").forEach((star) => {
      inView(
        star,
        () => {
          animate(star, { rotate: [0, 90] }, { duration: 0.9, ease: EASE.out });
        },
        { amount: 0.4 }
      );
    });
  };

  const bindMenu = () => {
    const nav = $("#primary-nav");
    if (!nav) return;
    const links = $$(".nav-list li", nav);
    const extra = $(".nav-extra", nav);
    let menuOpen = document.body.classList.contains("menu-open");

    const observer = new MutationObserver(() => {
      const open = document.body.classList.contains("menu-open");
      if (open === menuOpen) return;
      menuOpen = open;
      if (!open) return;

      links.forEach((el) => setInitial(el, { y: 14 }));
      if (extra) setInitial(extra, { y: 14 });
      links.forEach((el, index) => animateIn(el, { y: 14, delay: 0.08 + index * 0.045 }));
      if (extra) animateIn(extra, { y: 14, delay: 0.08 + links.length * 0.045 });
    });

    observer.observe(document.body, { attributes: true, attributeFilter: ["class"] });
  };

  const bindFormStatus = () => {
    const status = $("#form-status");
    if (!status) return;

    const observer = new MutationObserver(() => {
      if (!status.textContent.trim()) return;
      status.style.opacity = "0";
      const targets = { opacity: [0, 1] };
      if (!shouldReduce()) {
        status.style.transform = "translateY(8px)";
        targets.transform = ["translateY(8px)", "translateY(0px)"];
      }
      animate(status, targets, {
        ...TRANSITION.reveal,
        onComplete: () => {
          status.style.opacity = "";
          status.style.transform = "";
        },
      });
    });

    observer.observe(status, { childList: true, characterData: true, subtree: true });
  };

  const bindModal = () => {
    const modal = $("#project-modal");
    const panel = modal && $(".project-modal-panel", modal);
    if (!modal || !panel) return;
    let closing = false;

    const animateContent = () => {
      const items = $$(
        ".pm-main, .pm-crops, .pm-eyebrow, .pm-title, .pm-overview, .pm-section, .pm-note",
        panel
      );
      items.forEach((el, index) => {
        el.style.opacity = "0";
        const targets = { opacity: [0, 1] };
        if (!shouldReduce()) {
          el.style.transform = "translateY(10px)";
          targets.transform = ["translateY(10px)", "translateY(0px)"];
        }
        animate(el, targets, {
          ...SPRING.entrance,
          delay: 0.1 + index * 0.045,
          onComplete: () => {
            el.style.opacity = "";
            el.style.transform = "";
            el.style.willChange = "";
          },
        });
      });
    };

    modal.addEventListener("project:open", () => {
      closing = false;
      panel.style.opacity = "0";
      panel.style.filter = `blur(${BLUR.surface}px)`;
      animateContent();
      if (shouldReduce()) {
        panel.style.transform = "";
        animate(panel, { opacity: 1, filter: "blur(0px)" }, { ...TRANSITION.fade });
        return;
      }
      panel.style.transform = "perspective(500px) rotateX(-20deg) scale(0.8)";
      animate(panel, { opacity: 1, filter: "blur(0px)" }, { ...TRANSITION.fade });
      animate(
        panel,
        { transform: "perspective(500px) rotateX(0deg) scale(1)" },
        {
          ...SPRING.dialog,
          onComplete: () => {
            panel.style.transform = "";
            clearFilterSoon(panel);
          },
        }
      );
    });

    modal.addEventListener("project:beforeclose", (event) => {
      if (closing) {
        event.preventDefault();
        return;
      }
      closing = true;
      event.preventDefault();

      const finish = () => {
        closing = false;
        panel.style.opacity = "";
        panel.style.transform = "";
        panel.style.filter = "";
        modal.close();
      };

      if (shouldReduce()) {
        animate(panel, { opacity: 0 }, { ...TRANSITION.dismiss, onComplete: finish });
        return;
      }

      animate(
        panel,
        {
          opacity: 0,
          filter: `blur(${BLUR.surface}px)`,
          transform: "perspective(500px) rotateX(-20deg) scale(0.8)",
        },
        { ...TRANSITION.dismiss, onComplete: finish }
      );
    });
  };

  const bindProgress = () => {
    const bar = document.createElement("div");
    bar.className = "motion-progress";
    bar.setAttribute("aria-hidden", "true");
    document.body.append(bar);
    scroll(animate(bar, { scaleX: [0, 1] }, { ease: "linear" }));
  };

  const bindFocusReveals = () => {
    $$(".reveal").forEach((el) => {
      el.addEventListener(
        "focusin",
        () => {
          if (!el.classList.contains("is-visible")) el.classList.add("is-visible");
        },
        { once: true }
      );
    });
  };

  bindProgress();
  revealFilter();
  bindFocusReveals();
  bindGroups();
  bindHero();
  bindStars();
  bindParallax();
  bindPress();
  bindHover();
  bindMagnetic();
  bindMenu();
  bindFormStatus();
  bindModal();
})();
