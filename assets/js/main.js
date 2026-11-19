/* ============================================================
   imagist media — interaction layer
   Vanilla JS, no dependencies.
   ------------------------------------------------------------
   01. Config
   02. Header, progress & active section
   03. Mobile menu
   04. Scroll reveals
   05. Service pre-selection
   06. Contact form (Web3Forms / mailto fallback)
   07. Portfolio filters & project modal
============================================================ */

(() => {
  "use strict";

  /* ----------------------------------------------------------
     01. Config
     ----------------------------------------------------------
     The form posts to Web3Forms, which needs a free access key
     tied to the inbox that should receive enquiries.
     Get one at https://web3forms.com (email only, ~30 seconds)
     and paste it below. Until then the form falls back to
     opening the visitor's mail app with the brief pre-written.
  ---------------------------------------------------------- */
  const FORM = {
    endpoint: "https://api.web3forms.com/submit",
    accessKey: "",
    fallbackEmail: "hello@imagist.media",
  };

  const $ = (selector, context = document) => context.querySelector(selector);
  const $$ = (selector, context = document) => [...context.querySelectorAll(selector)];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const lenis = window.Lenis
    ? new window.Lenis({
        autoRaf: true,
        anchors: true,
        stopInertiaOnNavigate: true,
        prevent: (node) => node instanceof Element && Boolean(node.closest(".project-modal")),
      })
    : null;

  /* ----------------------------------------------------------
     02. Header, progress & active section
  ---------------------------------------------------------- */
  const header = $("#site-header");
  const pageSections = $$("main > section[id]");
  const navLinks = $$(".nav-link");
  let activeId = "";

  const updateActiveSection = () => {
    if (!pageSections.length) return;

    const line = window.innerHeight * 0.35;
    let current = pageSections[0].id;

    pageSections.forEach((section) => {
      if (section.getBoundingClientRect().top <= line) current = section.id;
    });

    if (current === activeId) return;
    activeId = current;

    navLinks.forEach((link) => {
      link.toggleAttribute("aria-current", link.hash === `#${current}`);
      if (link.hash === `#${current}`) link.setAttribute("aria-current", "location");
    });
  };

  const updateHeader = () => {
    const y = window.scrollY;
    header?.classList.toggle("is-scrolled", y > 24);
  };

  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(() => {
      updateHeader();
      updateActiveSection();
      ticking = false;
    });
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  updateHeader();
  updateActiveSection();

  /* ----------------------------------------------------------
     03. Mobile menu
  ---------------------------------------------------------- */
  const toggle = $("#menu-toggle");
  const nav = $("#primary-nav");
  const menuBackground = [$("#main"), $(".site-footer")];
  let menuOpen = false;

  const setMenu = (open, { returnFocus = false } = {}) => {
    if (!toggle || !nav) return;
    menuOpen = open;

    document.body.classList.toggle("menu-open", open);
    if (open) {
      lenis?.stop();
    } else {
      lenis?.start();
    }
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");

    menuBackground.forEach((node) => {
      if (node) node.toggleAttribute("inert", open);
    });

    if (open) {
      window.setTimeout(() => {
        if (menuOpen) $(".nav-link", nav)?.focus({ preventScroll: true });
      }, 160);
    } else if (returnFocus) {
      toggle.focus({ preventScroll: true });
    }
  };

  toggle?.addEventListener("click", () => setMenu(!menuOpen));

  nav?.addEventListener("click", (event) => {
    if (event.target.closest("a") && menuOpen) setMenu(false);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuOpen) setMenu(false, { returnFocus: true });
  });

  window.matchMedia("(min-width: 1025px)").addEventListener?.("change", (event) => {
    if (event.matches && menuOpen) setMenu(false);
  });

  /* ----------------------------------------------------------
     04. Scroll reveals
  ---------------------------------------------------------- */
  const revealItems = $$(".reveal");

  // Hero content is above the fold — reveal it without waiting.
  window.requestAnimationFrame(() => {
    $$(".hero .reveal").forEach((el) => el.classList.add("is-visible"));
  });

  if (!("IntersectionObserver" in window) || reduceMotion.matches) {
    revealItems.forEach((el) => el.classList.add("is-visible"));
  } else {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -6% 0px" }
    );

    revealItems.forEach((el) => observer.observe(el));
  }

  /* ----------------------------------------------------------
     05. Service pre-selection
     Clicking a service card carries it into the contact form.
  ---------------------------------------------------------- */
  const serviceSelect = $("#service");

  $$("[data-service]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const wanted = trigger.getAttribute("data-service");
      if (!wanted || !serviceSelect) return;

      const match = [...serviceSelect.options].find(
        (option) => option.value === wanted || option.textContent.trim() === wanted
      );
      if (!match) return;

      serviceSelect.value = match.value;
      serviceSelect.classList.add("is-prefilled");
      window.setTimeout(() => serviceSelect.classList.remove("is-prefilled"), 1800);
    });
  });

  /* ----------------------------------------------------------
     06. Contact form
  ---------------------------------------------------------- */
  const form = $("#contact-form");
  const status = $("#form-status");
  const submitButton = $("#form-submit");

  const say = (message, tone = "") => {
    if (!status) return;
    status.textContent = message;
    status.classList.toggle("is-error", tone === "error");
    status.classList.toggle("is-success", tone === "success");
  };

  const fieldValues = () => ({
    name: $("#name")?.value.trim() || "",
    email: $("#email")?.value.trim() || "",
    service: serviceSelect?.value || "",
    message: $("#message")?.value.trim() || "",
  });

  const openMailFallback = (values) => {
    const subject = `Project enquiry — ${values.service} / ${values.name}`;
    const body = [
      `Name: ${values.name}`,
      `Email: ${values.email}`,
      `Service: ${values.service}`,
      "",
      "Project brief:",
      values.message,
      "",
      "— Sent from imagist.media",
    ].join("\n");

    window.location.href = `mailto:${FORM.fallbackEmail}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;
  };

  if (form) {
    form.addEventListener("submit", async (event) => {
      event.preventDefault();

      // Honeypot — silently accept and discard bot submissions.
      const trap = form.querySelector('[name="company"]');
      if (trap && trap.value.trim() !== "") {
        say("Thanks — your brief is on its way.", "success");
        form.reset();
        return;
      }

      if (!form.checkValidity()) {
        form.reportValidity();
        $$("input, select, textarea", form).forEach((field) => {
          field.classList.toggle("is-invalid", !field.checkValidity());
        });
        say("Please check the highlighted fields and try again.", "error");
        return;
      }

      const values = fieldValues();
      $$(".is-invalid", form).forEach((field) => field.classList.remove("is-invalid"));

      // No key configured yet: hand off to the visitor's mail client.
      if (!FORM.accessKey) {
        say(
          `This form isn't connected to an inbox yet — opening your mail app instead. You can also write to ${FORM.fallbackEmail}.`
        );
        openMailFallback(values);
        return;
      }

      const originalLabel = submitButton?.innerHTML;
      if (submitButton) {
        submitButton.disabled = true;
        submitButton.textContent = "Sending…";
      }
      say("Sending your brief…");

      try {
        const response = await fetch(FORM.endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            access_key: FORM.accessKey,
            subject: `imagist.media — ${values.service} enquiry from ${values.name}`,
            from_name: `${values.name} via imagist.media`,
            replyto: values.email,
            name: values.name,
            email: values.email,
            service: values.service,
            message: values.message,
            botcheck: "",
          }),
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "The form service rejected the submission.");
        }

        form.reset();
        say("Thank you — your brief is in. We reply within one business day.", "success");
      } catch (error) {
        say(
          `That didn't send (${error.message}). Please email ${FORM.fallbackEmail} directly and we'll pick it up there.`,
          "error"
        );
      } finally {
        if (submitButton) {
          submitButton.disabled = false;
          submitButton.innerHTML = originalLabel;
        }
      }
    });

    form.addEventListener("input", (event) => {
      if (status?.textContent) say("");
      event.target.classList?.remove("is-invalid");
    });
  }

  /* ----------------------------------------------------------
     07. Portfolio filters & project modal
  ---------------------------------------------------------- */
  const PROJECTS = {
    g4: {
      title: "Yummie Yard — Restaurant Signage",
      img: "assets/images/portfolio/graphic-design-01.jpg",
      overview: "A restaurant signage system for Yummie Yard, built around a bilingual wordmark and pizza-led food photography.",
      objective: "Create a storefront lightbox that reads clearly from a distance while keeping the restaurant's playful character.",
      approach: "A warm cream ground, oversized red lettering, a circular badge and a clear bilingual hierarchy make the sign legible across its full width.",
      deliverables: ["Exterior signage", "Bilingual wordmark", "Logo badge", "Print-ready artwork"],
    },
    g5: {
      title: "Rables-DSR — Pharmaceutical Packaging",
      img: "assets/images/portfolio/graphic-design-02.jpg",
      overview: "Prescription packaging for Rubasca's Rables-DSR capsules, combining a warm coral gradient with a structured information panel.",
      objective: "Give the product a clear, trustworthy shelf presence while keeping dosage and safety information easy to read.",
      approach: "A coral-to-ivory carton face is balanced by a clinical type system, product details and a foil blister pack mockup.",
      deliverables: ["Carton design", "Information panel", "Blister mockup", "Print artwork"],
    },
    g6: {
      title: "Stelora — Premium Rice Packaging",
      img: "assets/images/portfolio/graphic-design-03.jpg",
      overview: "A premium pouch system for Stelora's Gobindobhog rice, pairing deep emerald foil with gold heritage detailing.",
      objective: "Elevate a regional aromatic rice into a premium pantry product with strong shelf presence.",
      approach: "A dark emerald pouch, gold serif wordmark, product window and structured back panel balance provenance, appetite appeal and preparation details.",
      deliverables: ["Pouch design", "Front panel", "Back panel", "3D mockup"],
    },
    s1: {
      title: "Casa Verde — Hospitality Feed",
      img: "assets/images/portfolio/social-media-01.jpg",
      overview: "A nine-post hospitality feed concept built around stillness, texture and open light.",
      objective: "Show how a considered social system can make a small property feel like a destination.",
      approach: "Earth tones, unhurried typography and a repeating grid give every post a place in the same visual world.",
      deliverables: ["Feed direction", "9-post grid", "Story templates", "Highlight covers"],
    },
    s2: {
      title: "Morning Tide — Café Campaign",
      img: "assets/images/portfolio/social-media-02.jpg",
      overview: "A café campaign concept designed to carry a daily ritual across an entire feed.",
      objective: "Turn a neighbourhood café into the start of a routine, not an occasional stop.",
      approach: "A warm palette, menu-led posts and a consistent grid build recognition without relying on daily photography.",
      deliverables: ["Campaign grid", "Menu posts", "Story templates", "Caption direction"],
    },
    s3: {
      title: "Northfield — Education Content",
      img: "assets/images/portfolio/social-media-03.jpg",
      overview: "A social content system concept for an admissions season, built on clarity and credibility.",
      objective: "Give a school a confident social voice that feels consistent across announcements and student stories.",
      approach: "A tight burgundy and cream palette, editorial type and repeatable post formats keep the feed calm and recognisable.",
      deliverables: ["Content system", "Admissions posts", "Faculty features", "Story set"],
    },
    b1: {
      title: "Marea — Resort Identity",
      img: "assets/images/portfolio/branding-01.jpg",
      overview: "A resort identity concept that pairs a soft monogram with a restrained coastal palette.",
      objective: "Create an identity that can hold a website, print suite and in-room details without losing its calm.",
      approach: "A circular monogram, warm sand tones and a classic serif create a system that feels established rather than trend-led.",
      deliverables: ["Logo system", "Colour palette", "Typography", "Brand applications"],
    },
    b2: {
      title: "Oak & Ash — Packaging System",
      img: "assets/images/portfolio/branding-02.jpg",
      overview: "A packaging concept for a small-batch coffee and pantry brand.",
      objective: "Make the range feel handmade and premium across very different pack formats.",
      approach: "Parchment paper, a single caramel accent and a consistent typographic lockup unify bags, boxes and jars.",
      deliverables: ["Packaging system", "Label suite", "Colour & type", "Print applications"],
    },
    b3: {
      title: "Halo Studio — Brand Guidelines",
      img: "assets/images/portfolio/branding-03.jpg",
      overview: "A brand guidelines concept showing how a simple identity scales across print and digital.",
      objective: "Document the identity clearly enough for any collaborator to apply it consistently.",
      approach: "A concise guideline spread covers logo construction, colour ratios and a type scale, with a warm neutral system that stays flexible.",
      deliverables: ["Logo construction", "Colour system", "Type scale", "Brand guidelines"],
    },
  };

  const FILTER_COUNTS = { all: 9, graphic: 3, social: 3, branding: 3 };
  const filterButtons = $$(".pf-filter");
  const portfolioBlocks = $$(".portfolio-block");
  const pfLive = $("#pf-live");
  let activeFilter = "all";
  let filterTimer = null;

  const applyFilter = (filter) => {
    activeFilter = filter;

    filterButtons.forEach((button) => {
      const active = button.dataset.filter === filter;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });

    portfolioBlocks.forEach((block) => {
      const match = filter === "all" || block.dataset.category === filter;
      if (match) {
        block.hidden = false;
        block.classList.add("is-fading");
        window.requestAnimationFrame(() => {
          window.requestAnimationFrame(() => block.classList.remove("is-fading"));
        });
      } else {
        block.classList.add("is-fading");
      }
    });

    window.clearTimeout(filterTimer);
    filterTimer = window.setTimeout(() => {
      portfolioBlocks.forEach((block) => {
        const match = activeFilter === "all" || block.dataset.category === activeFilter;
        if (!match) block.hidden = true;
      });
    }, 300);

    if (pfLive) {
      const count = FILTER_COUNTS[filter] ?? 0;
      pfLive.textContent = `Showing ${count} ${count === 1 ? "project" : "projects"}.`;
    }
  };

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => applyFilter(button.dataset.filter));
  });

  const projectModal = $("#project-modal");
  const projectClose = $("#project-modal-close");
  const pmMain = $("#pm-main-img");
  const pmCropA = $("#pm-crop-a");
  const pmCropB = $("#pm-crop-b");
  const pmCategory = $("#pm-category");
  const pmTitle = $("#project-modal-title");
  const pmOverview = $("#pm-overview");
  const pmObjective = $("#pm-objective");
  const pmApproach = $("#pm-approach");
  const pmDeliverables = $("#pm-deliverables");
  let lastProjectTrigger = null;

  const closeProject = () => {
    if (!projectModal?.open) return;
    const allowed = projectModal.dispatchEvent(
      new CustomEvent("project:beforeclose", { cancelable: true })
    );
    if (!allowed) return;
    projectModal.close();
  };

  const openProject = (id, trigger) => {
    const project = PROJECTS[id];
    if (!project || !projectModal) return;

    lastProjectTrigger = trigger;
    const triggerImg = trigger?.querySelector("img");
    const blockTitle = trigger
      ?.closest(".portfolio-block")
      ?.querySelector(".pf-block-title h3")
      ?.textContent.trim();
    const cardLabel = trigger?.querySelector(".project-cat")?.textContent.trim();

    pmMain.src = project.img;
    pmMain.alt = triggerImg?.alt || project.title;
    pmCropA.src = project.img;
    pmCropB.src = project.img;
    pmCategory.textContent = [blockTitle, cardLabel].filter(Boolean).join(" / ");
    pmTitle.textContent = project.title;
    pmOverview.textContent = project.overview;
    pmObjective.textContent = project.objective;
    pmApproach.textContent = project.approach;
    pmDeliverables.replaceChildren(
      ...project.deliverables.map((item) => {
        const li = document.createElement("li");
        li.textContent = item;
        return li;
      })
    );

    document.body.classList.add("pm-open");
    lenis?.stop();
    projectModal.showModal();
    projectModal.dispatchEvent(new CustomEvent("project:open"));
    projectClose?.focus({ preventScroll: true });
  };

  $$(".project-card[data-project]").forEach((card) => {
    card.addEventListener("click", () => openProject(card.dataset.project, card));
  });

  projectClose?.addEventListener("click", closeProject);

  projectModal?.addEventListener("cancel", (event) => {
    event.preventDefault();
    closeProject();
  });

  projectModal?.addEventListener("click", (event) => {
    if (event.target === projectModal) closeProject();
  });

  projectModal?.addEventListener("close", () => {
    document.body.classList.remove("pm-open");
    lenis?.start();
    lastProjectTrigger?.focus({ preventScroll: true });
    lastProjectTrigger = null;
  });

  /* ----------------------------------------------------------
     08. Client feedback
  ---------------------------------------------------------- */
  const REVIEWS = [
    {
      label: "Client note",
      quote: [
        "I wanted to reach out and personally thank you for all the incredible work you've put into our campaigns over the past few months.",
      ],
      name: "Client Partner",
      role: "",
    },
    {
      label: "Client note",
      quote: [
        "We look forward to continuing this partnership and achieving even bigger milestones together.",
      ],
      name: "Client Partner",
      role: "",
    },
  ];

  const feedbackSection = $("#client-feedback");
  const feedbackScene = $("#feedback-scene");
  const feedbackDeck = $("#feedback-deck");
  const feedbackIndicators = $("#feedback-indicators");
  const feedbackLive = $("#feedback-live");
  const feedbackPrev = $("#feedback-prev");
  const feedbackNext = $("#feedback-next");

  if (feedbackSection && feedbackScene && feedbackDeck && feedbackIndicators) {
    const cards = [];
    const indicators = [];
    const turnDuration = 860;
    let activeReview = 0;
    let turning = false;

    const padIndex = (value) => String(value).padStart(2, "0");
    const reviewLabel = (index) => REVIEWS[index].name;

    const buildCard = (review, index) => {
      const card = document.createElement("article");
      card.className = "fb-card";
      card.dataset.reviewIndex = String(index);
      card.setAttribute("aria-roledescription", "review");
      card.setAttribute("aria-label", `Review ${index + 1} of ${REVIEWS.length}`);

      const meta = document.createElement("header");
      meta.className = "fb-card-meta";

      const label = document.createElement("span");
      label.className = "fb-card-label";
      label.textContent = review.label;

      const counter = document.createElement("span");
      counter.className = "fb-card-counter";
      counter.textContent = `${padIndex(index + 1)} / ${padIndex(REVIEWS.length)}`;

      meta.append(label, counter);

      const openMark = document.createElement("span");
      openMark.className = "fb-quote-mark fb-quote-mark--open";
      openMark.setAttribute("aria-hidden", "true");
      openMark.textContent = "\u201C";

      const quote = document.createElement("blockquote");
      quote.className = "fb-card-quote";
      review.quote.forEach((paragraph) => {
        const p = document.createElement("p");
        p.textContent = paragraph;
        quote.append(p);
      });

      const closeMark = document.createElement("span");
      closeMark.className = "fb-quote-mark fb-quote-mark--close";
      closeMark.setAttribute("aria-hidden", "true");
      closeMark.textContent = "\u201D";

      const foot = document.createElement("footer");
      foot.className = "fb-card-foot";

      const attribution = document.createElement("span");
      attribution.className = "fb-attribution";

      const name = document.createElement("span");
      name.className = "fb-card-name";
      name.textContent = review.name;
      attribution.append(name);

      if (review.role) {
        const role = document.createElement("span");
        role.className = "fb-card-role";
        role.textContent = review.role;
        attribution.append(role);
      }

      const isLastCard = index === REVIEWS.length - 1;
      const turn = document.createElement("span");
      turn.className = "fb-card-turn";
      turn.setAttribute("aria-hidden", "true");
      turn.append(document.createTextNode(isLastCard ? "Previous review" : "Next review"));

      const turnIcon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      turnIcon.setAttribute("class", "icon");
      turnIcon.setAttribute("aria-hidden", "true");
      const turnUse = document.createElementNS("http://www.w3.org/2000/svg", "use");
      turnUse.setAttribute("href", isLastCard ? "#i-arrow-left" : "#i-arrow-right");
      turnIcon.append(turnUse);
      turn.append(turnIcon);

      foot.append(attribution, turn);

      const content = document.createElement("div");
      content.className = "fb-card-content";
      content.append(meta, quote, foot);

      const hit = document.createElement("button");
      hit.className = "fb-card-hit";
      hit.type = "button";

      card.append(openMark, content, closeMark, hit);
      return card;
    };

    const buildIndicator = (index) => {
      const button = document.createElement("button");
      button.className = "fb-dot";
      button.type = "button";
      button.dataset.reviewTarget = String(index);
      button.setAttribute("aria-label", `Show review ${index + 1}: ${reviewLabel(index)}`);
      const line = document.createElement("span");
      line.setAttribute("aria-hidden", "true");
      button.append(line);
      return button;
    };

    REVIEWS.forEach((review, index) => {
      const card = buildCard(review, index);
      feedbackDeck.append(card);
      cards.push(card);

      const indicator = buildIndicator(index);
      feedbackIndicators.append(indicator);
      indicators.push(indicator);
    });

    const syncIndicators = () => {
      indicators.forEach((indicator, index) => {
        if (index === activeReview) {
          indicator.setAttribute("aria-current", "true");
        } else {
          indicator.removeAttribute("aria-current");
        }
      });
    };

    const syncUi = () => {
      cards.forEach((card, index) => {
        const isActive = index === activeReview;
        const hit = card.querySelector(".fb-card-hit");
        card.classList.toggle("is-active", isActive);
        card.setAttribute("aria-hidden", String(!isActive));
        card.inert = !isActive;

        if (hit) {
          hit.tabIndex = isActive ? 0 : -1;
          if (isActive) {
            hit.setAttribute(
              "aria-label",
              index === REVIEWS.length - 1 ? "Show previous review" : "Show next review"
            );
          } else {
            hit.removeAttribute("aria-label");
          }
        }
      });

      syncIndicators();

      if (feedbackLive) {
        const review = REVIEWS[activeReview];
        feedbackLive.textContent = `Review ${activeReview + 1} of ${REVIEWS.length}, ${padIndex(
          activeReview + 1
        )} / ${padIndex(REVIEWS.length)}: ${review.name}.`;
      }
    };

    const turnTo = (target) => {
      if (turning || target === activeReview || target < 0 || target >= REVIEWS.length) return;

      const outgoing = cards[activeReview];
      const incoming = cards[target];
      const focusWasInCard = outgoing.contains(document.activeElement);

      if (reduceMotion.matches) {
        activeReview = target;
        syncUi();
        if (focusWasInCard) {
          incoming.querySelector(".fb-card-hit")?.focus({ preventScroll: true });
        }
        return;
      }

      turning = true;
      feedbackScene.classList.add("is-turning");
      feedbackScene.setAttribute("aria-busy", "true");

      const outgoingHit = outgoing.querySelector(".fb-card-hit");
      if (outgoingHit) outgoingHit.tabIndex = -1;

      incoming.classList.add("is-active", "is-entering");
      incoming.removeAttribute("aria-hidden");
      incoming.inert = false;
      outgoing.classList.add("is-leaving");

      window.setTimeout(() => {
        activeReview = target;
        outgoing.classList.remove("is-active", "is-leaving");
        incoming.classList.remove("is-entering");
        turning = false;
        feedbackScene.classList.remove("is-turning");
        feedbackScene.removeAttribute("aria-busy");
        syncUi();
        if (
          focusWasInCard &&
          (outgoing.contains(document.activeElement) || document.activeElement === document.body)
        ) {
          incoming.querySelector(".fb-card-hit")?.focus({ preventScroll: true });
        }
      }, turnDuration);
    };

    indicators.forEach((indicator) => {
      indicator.addEventListener("click", () => {
        const target = Number(indicator.dataset.reviewTarget);
        turnTo(target);
      });
    });

    cards.forEach((card) => {
      card.querySelector(".fb-card-hit")?.addEventListener("click", () => {
        const target = (activeReview + 1) % REVIEWS.length;
        turnTo(target);
      });
    });

    feedbackPrev?.addEventListener("click", () => {
      turnTo((activeReview - 1 + REVIEWS.length) % REVIEWS.length);
    });

    feedbackNext?.addEventListener("click", () => {
      turnTo((activeReview + 1) % REVIEWS.length);
    });

    feedbackSection.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      if (event.altKey || event.ctrlKey || event.metaKey) return;

      event.preventDefault();
      const step = event.key === "ArrowRight" ? 1 : -1;
      turnTo((activeReview + step + REVIEWS.length) % REVIEWS.length);
    });

    syncUi();
  }
})();
