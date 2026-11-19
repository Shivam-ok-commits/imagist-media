import { $, $$ } from "../lib/dom";

interface ModalProject {
  title: string;
  category: string;
  alt: string;
  overview: string;
  objective: string;
  approach: string;
  deliverables: string[];
  img: string;
  srcset: string;
  width: number;
  height: number;
  crop: string;
}

type ModalProjectMap = Record<string, ModalProject>;

const readModalData = (): ModalProjectMap | null => {
  const node = $<HTMLScriptElement>("#project-modal-data");
  if (!node?.textContent) return null;

  try {
    return JSON.parse(node.textContent) as ModalProjectMap;
  } catch {
    return null;
  }
};

const initFilters = (): void => {
  const filterButtons = $$<HTMLButtonElement>(".pf-filter");
  const blocks = $$<HTMLElement>(".portfolio-block");
  const live = $("#pf-live");

  if (!filterButtons.length || !blocks.length) return;

  let activeFilter = "all";
  let timer: number | null = null;

  const applyFilter = (filter: string): void => {
    activeFilter = filter;

    filterButtons.forEach((button) => {
      const active = button.dataset.filter === filter;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });

    blocks.forEach((block) => {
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

    if (timer !== null) window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      blocks.forEach((block) => {
        const match =
          activeFilter === "all" || block.dataset.category === activeFilter;
        if (!match) block.hidden = true;
      });
    }, 300);

    if (live) {
      const button = filterButtons.find((item) => item.dataset.filter === filter);
      const count = Number(button?.dataset.count ?? 0);
      live.textContent = `Showing ${count} ${count === 1 ? "project" : "projects"}.`;
    }
  };

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => applyFilter(button.dataset.filter ?? "all"));
  });
};

const initModal = (): void => {
  const modalData = readModalData();
  const projectModal = $<HTMLDialogElement>("#project-modal");
  const projectClose = $<HTMLButtonElement>("#project-modal-close");
  const mainImage = $<HTMLImageElement>("#pm-main-img");
  const cropA = $<HTMLImageElement>("#pm-crop-a");
  const cropB = $<HTMLImageElement>("#pm-crop-b");
  const category = $("#pm-category");
  const title = $("#project-modal-title");
  const overview = $("#pm-overview");
  const objective = $("#pm-objective");
  const approach = $("#pm-approach");
  const deliverables = $("#pm-deliverables");

  if (
    !modalData ||
    !projectModal ||
    !projectClose ||
    !mainImage ||
    !cropA ||
    !cropB ||
    !category ||
    !title ||
    !overview ||
    !objective ||
    !approach ||
    !deliverables
  ) {
    return;
  }

  let lastTrigger: HTMLButtonElement | null = null;

  const closeProject = (): void => {
    if (projectModal.open) projectModal.close();
  };

  const openProject = (id: string, trigger: HTMLButtonElement): void => {
    const project = modalData[id];
    if (!project) return;

    lastTrigger = trigger;
    mainImage.src = project.img;
    mainImage.srcset = project.srcset;
    mainImage.sizes = "(max-width: 1180px) 90vw, 760px";
    mainImage.alt = project.alt;
    mainImage.setAttribute("width", String(project.width));
    mainImage.setAttribute("height", String(project.height));

    cropA.src = project.crop;
    cropB.src = project.crop;
    cropA.alt = "";
    cropB.alt = "";

    category.textContent = project.category;
    title.textContent = project.title;
    overview.textContent = project.overview;
    objective.textContent = project.objective;
    approach.textContent = project.approach;
    deliverables.replaceChildren(
      ...project.deliverables.map((item) => {
        const listItem = document.createElement("li");
        listItem.textContent = item;
        return listItem;
      })
    );

    document.body.classList.add("pm-open");
    if (!projectModal.open) projectModal.showModal();
    projectClose.focus({ preventScroll: true });
  };

  $$<HTMLButtonElement>("[data-project]").forEach((card) => {
    card.addEventListener("click", () => {
      const id = card.dataset.project;
      if (id) openProject(id, card);
    });
  });

  projectClose.addEventListener("click", closeProject);

  projectModal.addEventListener("cancel", (event) => {
    event.preventDefault();
    closeProject();
  });

  projectModal.addEventListener("click", (event) => {
    if (event.target === projectModal) closeProject();
  });

  projectModal.addEventListener("close", () => {
    document.body.classList.remove("pm-open");
    if (lastTrigger?.isConnected) lastTrigger.focus({ preventScroll: true });
    lastTrigger = null;
  });
};

export const initPortfolio = (): void => {
  initFilters();
  initModal();
};
