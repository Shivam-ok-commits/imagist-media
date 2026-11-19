import type { VideoWork } from "../types/content";

import galaGlitzPoster from "../assets/images/video/gala-glitz-events.jpg";
import himalayanPlywoodPoster from "../assets/images/video/himalayan-plywood-showroom.jpg";
import technobytePoster from "../assets/images/video/technobyte-industries.jpg";

// Add a video by dropping the MP4 in public/videos/, adding a poster in
// src/assets/images/video/, then adding one object to the `videos` array.
// The archive page and its count update automatically.

export const videos: VideoWork[] = [
  {
    id: "gala-glitz-events",
    title: "Gala Glitz Events — Event Planning",
    category: "Event Promo",
    description:
      "A presenter-led promo for Gala Glitz Events, covering event planning across Jammu, Kashmir, Punjab, Himachal, Delhi NCR and Goa.",
    src: "/videos/gala-glitz-events.mp4",
    poster: galaGlitzPoster,
    duration: "0:24",
    year: "2026",
  },
  {
    id: "himalayan-plywood-showroom",
    title: "Himalayan Plywood — Showroom Reel",
    category: "Social Media",
    description:
      "A light-hearted showroom reel for Himalayan Plywood, using a familiar customer line to highlight the store's finishes and displays.",
    src: "/videos/himalayan-plywood-showroom.mp4",
    poster: himalayanPlywoodPoster,
    duration: "0:20",
    year: "2026",
  },
  {
    id: "technobyte-industries",
    title: "TechnoByte Industries — Conveyor Systems",
    category: "Brand Film",
    description:
      "A production-floor showcase for TechnoByte Industries, following the stainless conveyor line, control panel and finished units.",
    src: "/videos/technobyte-industries.mp4",
    poster: technobytePoster,
    duration: "0:33",
    year: "2026",
  },
];
