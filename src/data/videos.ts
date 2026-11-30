import type { ImageMetadata } from "astro";
import type { VideoWork } from "../types/content";
import videoData from "./videos.json";

interface RawVideo {
  id: string;
  title: string;
  category: string;
  description: string;
  src: string;
  poster: string;
  duration: string;
  year: string;
}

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
    throw new Error(`Video "${videoId}" is missing "${field}" in videos.json.`);
  }
  return value.trim();
};

const resolvePoster = (filename: string, videoId: string): ImageMetadata => {
  const poster = posterByFile.get(filename);
  if (!poster) {
    throw new Error(
      `Video "${videoId}" references poster "${filename}", but that file is not in ` +
        `src/assets/images/video/. Add the poster there, then rebuild.`
    );
  }
  return poster;
};

const videoIds = new Set<string>();

export const videos: VideoWork[] = (videoData as RawVideo[]).map((raw) => {
  if (videoIds.has(raw.id)) {
    throw new Error(`Duplicate video id "${raw.id}" in videos.json.`);
  }
  videoIds.add(raw.id);

  const src = requireText(raw.src, "src", raw.id);
  if (!src.startsWith("/videos/") || !src.endsWith(".mp4")) {
    throw new Error(
      `Video "${raw.id}" has src "${src}". Put the MP4 in public/videos/ ` +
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
