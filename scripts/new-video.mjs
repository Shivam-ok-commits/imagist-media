import {
  ask,
  askRequired,
  askYesNo,
  copyInto,
  createPrompter,
  readJson,
  slugify,
  uniqueId,
  writeJson,
} from "./content-utils.mjs";

const VIDEOS_JSON = "src/data/videos.json";
const VIDEO_DIR = "public/videos";
const POSTER_DIR = "src/assets/images/video";
const VIDEO_EXTENSIONS = [".mp4"];
const POSTER_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp"];

const prompter = await createPrompter();

try {
  console.log("\nImagist Media — add video work\n");

  const existing = readJson(VIDEOS_JSON);
  const usedIds = new Set(existing.map((video) => video.id));

  const title = await askRequired(prompter, "Video title");
  const category = await ask(prompter, "Category", "Brand Film");
  const id = uniqueId(slugify(title), usedIds);
  const description = await ask(
    prompter,
    "Description",
    `${title} — selected film work.`
  );
  const videoInput = await askRequired(
    prompter,
    `MP4 file name in ${VIDEO_DIR}/ (or a full path to copy it in)`
  );
  const videoFile = copyInto(videoInput, VIDEO_DIR, id, VIDEO_EXTENSIONS);
  const posterInput = await askRequired(
    prompter,
    `Poster file name in ${POSTER_DIR}/ (or a full path to copy it in)`
  );
  const posterFile = copyInto(posterInput, POSTER_DIR, id, POSTER_EXTENSIONS);
  const duration = await ask(prompter, "Duration (m:ss)", "0:30");
  const year = await ask(prompter, "Year", String(new Date().getFullYear()));
  const feature = await askYesNo(
    prompter,
    "Feature this film first on the homepage? (y/N): ",
    false
  );

  const entry = {
    id,
    title,
    category,
    description,
    src: `/videos/${videoFile}`,
    poster: posterFile,
    duration,
    year,
  };

  if (feature) existing.unshift(entry);
  else existing.push(entry);

  writeJson(VIDEOS_JSON, existing);

  console.log(`\nAdded "${title}" as video id "${id}".`);
  console.log(`  Video:   ${VIDEO_DIR}/${videoFile}`);
  console.log(`  Poster:  ${POSTER_DIR}/${posterFile}`);
  console.log(`  Data:    ${VIDEOS_JSON}`);
  console.log(`  Home:    ${feature ? "featured lead" : "listed in the film section"}`);
  console.log("\nRun npm run dev to preview it.");
} catch (error) {
  console.error(`\nCould not add the video: ${error.message}`);
  process.exitCode = 1;
} finally {
  prompter.close();
}
