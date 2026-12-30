import type { VideoWork } from "../types/content";
import packagingPoster from "../assets/images/video/sony-bakers-packaging.jpg";

export const sonyBakers = {
  name: "Sony Bakers",
  year: "2026",
  note: "Bakery and gifting client. Packaging film for a personalised celebration box.",
} as const;

export const sonyBakersVideos: VideoWork[] = [
  {
    id: "sony-bakers-packaging",
    title: "Packaging",
    category: "Packaging Film",
    description:
      "The Art of Gifting — a personalised celebration box, wrapped in floral detail and finished with a custom name plaque.",
    src: "/videos/sony-bakers-packaging.mp4",
    poster: packagingPoster,
    duration: "0:28",
    year: "2026",
  },
];
