import type { ImageMetadata } from "astro";

export type PortfolioCategory = "graphic" | "social" | "branding";

export interface Project {
  id: string;
  title: string;
  image: ImageMetadata;
  /** Optional portrait (4:5) companion used where the layout crops tall, e.g. the featured grid */
  portraitImage?: ImageMetadata;
  alt: string;
  category: PortfolioCategory;
  categoryTitle: string;
  tag: string;
  clientCategory: string;
  containImage?: boolean;
  overview: string;
  objective: string;
  approach: string;
  deliverables: string[];
}

export interface VideoWork {
  id: string;
  title: string;
  category: string;
  description: string;
  src: string;
  poster: ImageMetadata;
  duration: string;
  year: string;
}

export interface NavLink {
  label: string;
  href: string;
}

export interface SocialLink {
  label: string;
  href: string;
  icon: string;
}

export interface Service {
  number: string;
  title: string;
  description: string;
  icon: string;
  value: string;
}

export interface ProcessStep {
  number: string;
  title: string;
  description: string;
  icon: string;
}

export interface Review {
  label: string;
  quote: string[];
  name: string;
  role?: string;
}

export interface VisionItem {
  number: string;
  title: string;
  description: string;
}
