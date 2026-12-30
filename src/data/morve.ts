import type { ImageMetadata } from "astro";
import type { VideoWork } from "../types/content";

interface RawMorveVideo {
  id: string;
  title: string;
  category: string;
  description: string;
  src: string;
  poster: string;
  duration: string;
  format: string;
  year: string;
}

export const morve = {
  name: "MORVÉ",
  year: "2026",
  kicker: "Client Spotlight",
  tagline: "A social-first film series.",
  intro:
    "Short-form films made for MORVÉ's social channels — cut vertical, built to be watched on a phone, and finished for the feed.",
  scope:
    "One film system, delivered across the formats MORVÉ publishes in. Every cut is made to work as a standalone piece and as part of a consistent feed.",
} as const;

// Add one object per MORVÉ film. Place the MP4 in public/videos/ and its
// poster in src/assets/images/video/, then reference both here.
const rawVideos: RawMorveVideo[] = [
  {
    id: "morve-bridal-glow",
    title: "MORVÉ — Bridal Glow",
    category: "Bridal Film",
    description:
      "A blush bridal lehenga, mehndi and soft roses — a calm, sunlit portrait of the look.",
    src: "/videos/morve-bridal-glow.mp4",
    poster: "morve-bridal-glow.jpg",
    duration: "0:26",
    format: "9:16",
    year: "2026",
  },
  {
    id: "morve-evening-edit",
    title: "MORVÉ — The Evening Edit",
    category: "Lookbook Film",
    description:
      "An embellished evening gown and an emerald necklace, shot against a dark backdrop.",
    src: "/videos/morve-evening-edit.mp4",
    poster: "morve-evening-edit.jpg",
    duration: "0:34",
    format: "9:16",
    year: "2026",
  },
  {
    id: "morve-brand-reveal",
    title: "MORVÉ — Brand Reveal",
    category: "Brand Film",
    description:
      "Heritage cues, a hand-drawn map and a Māsūm hangtag, closing on the MORVÉ Studio mark.",
    src: "/videos/morve-studio-reveal.mp4",
    poster: "morve-studio-reveal.jpg",
    duration: "0:13",
    format: "9:16",
    year: "2026",
  },
  {
    id: "morve-atelier-hands",
    title: "MORVÉ — Atelier Hands",
    category: "Craft Film",
    description:
      "Lace, sequins and handwork in close-up — the detail that sits inside every MORVÉ piece.",
    src: "/videos/morve-atelier-hands.mp4",
    poster: "morve-atelier-hands.jpg",
    duration: "0:13",
    format: "9:16",
    year: "2026",
  },
  {
    id: "morve-behind-the-seen",
    title: "MORVÉ — Behind the Seen",
    category: "Behind the Scenes",
    description:
      "The site and the fit-out, frame by frame — the unseen work that happens before a store opens.",
    src: "/videos/morve-behind-the-seen.mp4",
    poster: "morve-behind-the-seen.jpg",
    duration: "0:08",
    format: "9:16",
    year: "2026",
  },
  {
    id: "morve-fabric-run",
    title: "MORVÉ — The Fabric Run",
    category: "Social Trend Edit",
    description:
      "A trend-led cut about sourcing fabric — the answer to “how's the bridal brand going?”",
    src: "/videos/morve-fabric-run.mp4",
    poster: "morve-fabric-run.jpg",
    duration: "0:16",
    format: "9:16",
    year: "2026",
  },
  {
    id: "morve-lookbook",
    title: "MORVÉ — The Lookbook",
    category: "Lookbook Film",
    description:
      "The first bridal looks, worn on location beneath the brand's opening statement.",
    src: "/videos/morve-lookbook.mp4",
    poster: "morve-lookbook.jpg",
    duration: "0:24",
    format: "9:16",
    year: "2026",
  },
  {
    id: "morve-launch-teaser",
    title: "MORVÉ — December Countdown",
    category: "Launch Teaser",
    description:
      "Opening day, circled on the calendar — a short teaser to send the date around the feed.",
    src: "/videos/morve-launch-teaser.mp4",
    poster: "morve-launch-teaser.jpg",
    duration: "0:14",
    format: "9:16",
    year: "2026",
  },
];

const videoPosters = import.meta.glob<{ default: ImageMetadata }>(
  "../assets/images/video/*.{jpg,jpeg,png,webp}",
  { eager: true }
);

const posterByFile = new Map(
  Object.entries(videoPosters).map(([filePath, module]) => [
    filePath.split("/").pop() ?? filePath,
    module.default,
  ])
);

const requireText = (value: string, field: string, videoId: string): string => {
  if (typeof value !== "string" || !value.trim()) {
    throw new Error(`MORVÉ video "${videoId}" is missing "${field}".`);
  }
  return value.trim();
};

const resolvePoster = (filename: string, videoId: string): ImageMetadata => {
  const poster = posterByFile.get(filename);
  if (!poster) {
    throw new Error(
      `MORVÉ video "${videoId}" references poster "${filename}", but that file is not in ` +
        `src/assets/images/video/. Add the poster there, then rebuild.`
    );
  }
  return poster;
};

const videoIds = new Set<string>();
const formats = new Set<string>();

export const morveVideos: VideoWork[] = rawVideos.map((raw) => {
  if (videoIds.has(raw.id)) {
    throw new Error(`Duplicate MORVÉ video id "${raw.id}".`);
  }
  videoIds.add(raw.id);
  formats.add(requireText(raw.format, "format", raw.id));

  const src = requireText(raw.src, "src", raw.id);
  if (!src.startsWith("/videos/") || !src.endsWith(".mp4")) {
    throw new Error(
      `MORVÉ video "${raw.id}" has src "${src}". Put the MP4 in public/videos/ ` +
        `and use a path like "/videos/${raw.id}.mp4".`
    );
  }

  return {
    id: requireText(raw.id, "id", raw.id),
    title: requireText(raw.title, "title", raw.id),
    category: requireText(raw.category, "category", raw.id),
    description: requireText(raw.description, "description", raw.id),
    src,
    poster: resolvePoster(raw.poster, raw.id),
    duration: requireText(raw.duration, "duration", raw.id),
    year: requireText(raw.year, "year", raw.id),
  };
});

const pad = (value: number) => String(value).padStart(2, "0");

const toSeconds = (duration: string) => {
  const [minutes, seconds] = duration.split(":").map(Number);
  return (minutes || 0) * 60 + (seconds || 0);
};

const totalSeconds = morveVideos.reduce((total, video) => total + toSeconds(video.duration), 0);
const totalRuntime = totalSeconds
  ? `${Math.floor(totalSeconds / 60)}:${String(totalSeconds % 60).padStart(2, "0")}`
  : "—";

const formatList = [...formats];
const formatValue = formatList.length
  ? formatList.length === 1
    ? formatList[0]
    : pad(formatList.length)
  : "—";

export const morveStats = [
  { label: "Films delivered", value: morveVideos.length ? pad(morveVideos.length) : "—" },
  { label: "Aspect ratio", value: formatValue },
  { label: "Combined runtime", value: totalRuntime },
  { label: "Campaign year", value: morve.year },
] as const;

export const morveDeliverables = [
  "Short-form social films",
  "Vertical 9:16 edits",
  "Poster frames",
  "Feed-ready delivery",
] as const;
