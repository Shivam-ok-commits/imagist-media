import type { Project, PortfolioCategory } from "../types/content";
import { getImage } from "astro:assets";

import graphic01 from "../assets/images/portfolio/graphic-design-01.jpg";
import graphic02 from "../assets/images/portfolio/graphic-design-02.jpg";
import graphic03 from "../assets/images/portfolio/graphic-design-03.jpg";
import social01 from "../assets/images/portfolio/social-media-01.jpg";
import social02 from "../assets/images/portfolio/social-media-02.jpg";
import social03 from "../assets/images/portfolio/social-media-03.jpg";
import branding01 from "../assets/images/portfolio/branding-01.jpg";
import branding02 from "../assets/images/portfolio/branding-02.jpg";
import branding03 from "../assets/images/portfolio/branding-03.jpg";

import graphic02Portrait from "../assets/images/portfolio/graphic-design-02-portrait.jpg";
import social01Portrait from "../assets/images/portfolio/social-media-01-portrait.jpg";
import social03Portrait from "../assets/images/portfolio/social-media-03-portrait.jpg";
import branding01Portrait from "../assets/images/portfolio/branding-01-portrait.jpg";

export const projects: Project[] = [
  {
    id: "g4",
    title: "Yummie Yard — Restaurant Signage",
    image: graphic01,
    alt: "Yummie Yard restaurant lightbox sign with a red bilingual wordmark, pizza photography and storefront setting",
    category: "graphic",
    categoryTitle: "Graphic Design",
    tag: "Signage",
    clientCategory: "Food & beverage",
    containImage: true,
    overview:
      "A restaurant signage system for Yummie Yard, built around a bilingual wordmark and pizza-led food photography.",
    objective:
      "Create a storefront lightbox that reads clearly from a distance while keeping the restaurant's playful character.",
    approach:
      "A warm cream ground, oversized red lettering, a circular badge and a clear bilingual hierarchy make the sign legible across its full width.",
    deliverables: ["Exterior signage", "Bilingual wordmark", "Logo badge", "Print-ready artwork"],
  },
  {
    id: "g5",
    title: "Rables-DSR — Pharmaceutical Packaging",
    image: graphic02,
    portraitImage: graphic02Portrait,
    alt: "Rables-DSR pharmaceutical carton by Rubasca with a coral gradient front panel and a blister pack mockup",
    category: "graphic",
    categoryTitle: "Graphic Design",
    tag: "Packaging",
    clientCategory: "Healthcare",
    overview:
      "Prescription packaging for Rubasca's Rables-DSR capsules, combining a warm coral gradient with a structured information panel.",
    objective:
      "Give the product a clear, trustworthy shelf presence while keeping dosage and safety information easy to read.",
    approach:
      "A coral-to-ivory carton face is balanced by a clinical type system, product details and a foil blister pack mockup.",
    deliverables: ["Carton design", "Information panel", "Blister mockup", "Print artwork"],
  },
  {
    id: "g6",
    title: "Stelora — Premium Rice Packaging",
    image: graphic03,
    alt: "Stelora Gobindobhog premium rice pouches in emerald green and gold, shown from the front and back",
    category: "graphic",
    categoryTitle: "Graphic Design",
    tag: "Packaging",
    clientCategory: "Food & beverage",
    overview:
      "A premium pouch system for Stelora's Gobindobhog rice, pairing deep emerald foil with gold heritage detailing.",
    objective:
      "Elevate a regional aromatic rice into a premium pantry product with strong shelf presence.",
    approach:
      "A dark emerald pouch, gold serif wordmark, product window and structured back panel balance provenance, appetite appeal and preparation details.",
    deliverables: ["Pouch design", "Front panel", "Back panel", "3D mockup"],
  },
  {
    id: "s1",
    title: "Casa Verde — Hospitality Feed",
    image: social01,
    portraitImage: social01Portrait,
    alt: "Casa Verde hospitality Instagram feed concept with a nine-post olive and cream grid",
    category: "social",
    categoryTitle: "Social Media",
    tag: "Concept",
    clientCategory: "Hospitality",
    overview:
      "A nine-post hospitality feed concept built around stillness, texture and open light.",
    objective:
      "Show how a considered social system can make a small property feel like a destination.",
    approach:
      "Earth tones, unhurried typography and a repeating grid give every post a place in the same visual world.",
    deliverables: ["Feed direction", "9-post grid", "Story templates", "Highlight covers"],
  },
  {
    id: "s2",
    title: "Morning Tide — Café Campaign",
    image: social02,
    alt: "Morning Tide café campaign feed concept with warm terracotta and a nine-post grid",
    category: "social",
    categoryTitle: "Social Media",
    tag: "Concept",
    clientCategory: "Café campaign",
    overview:
      "A café campaign concept designed to carry a daily ritual across an entire feed.",
    objective:
      "Turn a neighbourhood café into the start of a routine, not an occasional stop.",
    approach:
      "A warm palette, menu-led posts and a consistent grid build recognition without relying on daily photography.",
    deliverables: ["Campaign grid", "Menu posts", "Story templates", "Caption direction"],
  },
  {
    id: "s3",
    title: "Northfield — Education Content",
    image: social03,
    portraitImage: social03Portrait,
    alt: "Northfield education content system concept with burgundy and cream social posts",
    category: "social",
    categoryTitle: "Social Media",
    tag: "Concept",
    clientCategory: "Education",
    overview:
      "A social content system concept for an admissions season, built on clarity and credibility.",
    objective:
      "Give a school a confident social voice that feels consistent across announcements and student stories.",
    approach:
      "A tight burgundy and cream palette, editorial type and repeatable post formats keep the feed calm and recognisable.",
    deliverables: ["Content system", "Admissions posts", "Faculty features", "Story set"],
  },
  {
    id: "b1",
    title: "Marea — Resort Identity",
    image: branding01,
    portraitImage: branding01Portrait,
    alt: "Marea resort brand identity board with a monogram, colour palette and typography",
    category: "branding",
    categoryTitle: "Branding & Identity",
    tag: "Concept",
    clientCategory: "Brand identity",
    overview:
      "A resort identity concept that pairs a soft monogram with a restrained coastal palette.",
    objective:
      "Create an identity that can hold a website, print suite and in-room details without losing its calm.",
    approach:
      "A circular monogram, warm sand tones and a classic serif create a system that feels established rather than trend-led.",
    deliverables: ["Logo system", "Colour palette", "Typography", "Brand applications"],
  },
  {
    id: "b2",
    title: "Oak & Ash — Packaging System",
    image: branding02,
    alt: "Oak & Ash packaging system concept with coffee bag, box and jar on a dark board",
    category: "branding",
    categoryTitle: "Branding & Identity",
    tag: "Concept",
    clientCategory: "Packaging identity",
    overview:
      "A packaging concept for a small-batch coffee and pantry brand.",
    objective:
      "Make the range feel handmade and premium across very different pack formats.",
    approach:
      "Parchment paper, a single caramel accent and a consistent typographic lockup unify bags, boxes and jars.",
    deliverables: ["Packaging system", "Label suite", "Colour & type", "Print applications"],
  },
  {
    id: "b3",
    title: "Halo Studio — Brand Guidelines",
    image: branding03,
    alt: "Halo Studio brand guidelines spread with logo construction, colour swatches and type scale",
    category: "branding",
    categoryTitle: "Branding & Identity",
    tag: "Concept",
    clientCategory: "Identity guidelines",
    overview:
      "A brand guidelines concept showing how a simple identity scales across print and digital.",
    objective:
      "Document the identity clearly enough for any collaborator to apply it consistently.",
    approach:
      "A concise guideline spread covers logo construction, colour ratios and a type scale, with a warm neutral system that stays flexible.",
    deliverables: ["Logo construction", "Colour system", "Type scale", "Brand guidelines"],
  },
];

export const projectsByCategory = (category: PortfolioCategory) =>
  projects.filter((project) => project.category === category);

export const categoryMeta: Record<PortfolioCategory, { title: string; note: string }> = {
  graphic: {
    title: "Graphic Design",
    note: "Signage, packaging and print-led creative built to work in the real world.",
  },
  social: {
    title: "Social Media",
    note: "Feed systems and campaign concepts built as complete visual identities.",
  },
  branding: {
    title: "Branding & Identity",
    note: "Identity systems, packaging and applications designed to hold together everywhere.",
  },
};

export const filterCounts = {
  all: projects.length,
  graphic: projectsByCategory("graphic").length,
  social: projectsByCategory("social").length,
  branding: projectsByCategory("branding").length,
};

export interface ModalProjectData {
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

/**
 * Builds the JSON payload consumed by the project drawer modal.
 * Pass an id list to build a subset (used by the redesign preview grid).
 */
export const buildProjectModalData = async (
  ids?: readonly string[]
): Promise<Record<string, ModalProjectData>> => {
  const selected = ids ? projects.filter((project) => ids.includes(project.id)) : projects;
  const modalWidths = [800, 1200];
  const modalData: Record<string, ModalProjectData> = {};

  for (const project of selected) {
    const widths = [...new Set(modalWidths.map((width) => Math.min(width, project.image.width)))].sort(
      (a, b) => a - b
    );
    const variants = await Promise.all(
      widths.map((width) =>
        getImage({
          src: project.image,
          width,
          format: "webp",
          quality: 76,
        })
      )
    );
    const largest = variants[variants.length - 1];
    const smallest = variants[0];

    modalData[project.id] = {
      title: project.title,
      category: `${project.categoryTitle} / ${project.clientCategory}`,
      alt: project.alt,
      overview: project.overview,
      objective: project.objective,
      approach: project.approach,
      deliverables: project.deliverables,
      img: largest.src,
      srcset: variants.map((variant, index) => `${variant.src} ${widths[index]}w`).join(", "),
      width: largest.attributes.width,
      height: largest.attributes.height,
      crop: smallest.src,
    };
  }

  return modalData;
};
