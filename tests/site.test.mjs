import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import zlib from "node:zlib";

const dist = path.resolve("dist");
const indexPath = path.join(dist, "index.html");
const notFoundPath = path.join(dist, "404.html");
const videoPagePath = path.join(dist, "video-work", "index.html");

const read = (file) => fs.readFileSync(file, "utf8");
const exists = (file) => fs.existsSync(file);

const html = exists(indexPath) ? read(indexPath) : "";
const videoPageHtml = exists(videoPagePath) ? read(videoPagePath) : "";
const cssFile = exists(dist)
  ? fs
      .readdirSync(path.join(dist, "_astro"))
      .find((file) => file.endsWith(".css"))
  : undefined;

const css = cssFile
  ? read(path.join(dist, "_astro", cssFile))
  : "";

const jsFiles = exists(path.join(dist, "_astro"))
  ? fs.readdirSync(path.join(dist, "_astro")).filter((file) => file.endsWith(".js"))
  : [];

test("production build contains the expected pages", () => {
  assert.ok(exists(indexPath), "dist/index.html is missing — run npm run build first");
  assert.ok(exists(notFoundPath), "dist/404.html is missing");
  assert.ok(exists(videoPagePath), "dist/video-work/index.html is missing");
  assert.ok(exists(path.join(dist, "robots.txt")), "dist/robots.txt is missing");
  assert.ok(exists(path.join(dist, "sitemap-index.xml")), "dist/sitemap-index.xml is missing");
});

test("homepage has a single h1 and crawlable metadata", () => {
  assert.equal((html.match(/<h1\b/g) ?? []).length, 1);
  assert.match(html, /<html lang="en"/);
  assert.match(html, /<meta name="description" content="[^"]+"/);
  assert.match(html, /<link rel="canonical" href="https:\/\/[^"]+"/);
  assert.match(html, /<meta property="og:image" content="https:\/\/[^"]+"/);
  assert.match(html, /<meta name="twitter:card" content="summary_large_image"/);
  assert.match(html, /<meta name="robots" content="index, follow"/);
  assert.match(html, /http-equiv="content-security-policy"/);
  assert.match(html, /href="\/video-work"/);

  const jsonLd = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.ok(jsonLd, "structured data is missing");
  assert.doesNotThrow(() => JSON.parse(jsonLd[1]));
});

test("no render-blocking third-party font or script requests remain", () => {
  assert.doesNotMatch(html, /fonts\.googleapis\.com/);
  assert.doesNotMatch(html, /fonts\.gstatic\.com/);
  assert.doesNotMatch(html, /<script[^>]+src="https?:\/\//);
  assert.doesNotMatch(html, /<link[^>]+href="https:\/\/fonts\./);
});

test("hero image is responsive, prioritized and uses AVIF/WebP", () => {
  assert.match(html, /<picture>/);
  assert.match(html, /type="image\/avif"/);
  assert.match(html, /hero-collage[^"]+\.avif/);
  assert.match(html, /loading="eager"/);
  assert.match(html, /fetchpriority="high"/);
  assert.doesNotMatch(html, /hero-collage\.png/);
});

test("portfolio and contact images are lazy with dimensions", () => {
  const images = [...html.matchAll(/<img\b[^>]*>/g)].map((match) => match[0]);
  assert.ok(images.length > 10);
  for (const image of images) {
    assert.match(image, /\salt(?:="[^"]*")?(?=\s|>)/, `image is missing alt: ${image}`);
    assert.match(image, /\swidth="/, `image is missing width: ${image}`);
    assert.match(image, /\sheight="/, `image is missing height: ${image}`);
    assert.doesNotMatch(image, /\ssrc=""/, `image has an empty src: ${image}`);
  }
  assert.ok(images.filter((image) => image.includes('loading="lazy"')).length >= 10);
});

test("all internal anchors resolve", () => {
  const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]));
  const anchors = [...html.matchAll(/href="#([^"]+)"/g)].map((match) => match[1]);
  for (const anchor of anchors) {
    assert.ok(ids.has(anchor), `href="#${anchor}" has no matching id`);
  }
});

test("local asset references exist in the production output", () => {
  const references = new Set();
  for (const match of html.matchAll(/(?:src|href)="(\/[^"]+)"/g)) references.add(match[1]);
  for (const match of html.matchAll(/srcset="([^"]+)"/g)) {
    for (const candidate of match[1].split(",")) {
      const url = candidate.trim().split(/\s+/)[0];
      if (url.startsWith("/")) references.add(url);
    }
  }
  for (const match of html.matchAll(/url\((\/[^)]+)\)/g)) references.add(match[1]);
  for (const match of css.matchAll(/url\((\/[^)]+)\)/g)) references.add(match[1]);

  for (const reference of references) {
    const clean = decodeURIComponent(reference.split("#")[0].split("?")[0]);
    assert.ok(exists(path.join(dist, clean)), `missing asset: ${clean}`);
  }
});

test("project drawer data is valid JSON and covers every project", () => {
  const match = html.match(
    /<script type="application\/json" id="project-modal-data">([\s\S]*?)<\/script>/
  );
  assert.ok(match, "project modal data is missing");
  const data = JSON.parse(match[1]);
  assert.equal(Object.keys(data).length, 9);
  for (const project of Object.values(data)) {
    assert.ok(project.title);
    assert.ok(project.img);
    assert.ok(project.srcset);
    assert.ok(Array.isArray(project.deliverables));
  }
});

test("video work page lists every video with a player and description", () => {
  assert.ok(videoPageHtml, "dist/video-work/index.html is missing");
  assert.equal((videoPageHtml.match(/<h1\b/g) ?? []).length, 1);
  assert.match(videoPageHtml, /<title>[^<]*Video Work[^<]*<\/title>/);
  assert.match(videoPageHtml, /<meta name="description" content="[^"]+"/);
  assert.match(videoPageHtml, /<link rel="canonical" href="https:\/\/[^"]+"/);
  assert.match(videoPageHtml, /<meta name="robots" content="index, follow"/);

  const videos = [...videoPageHtml.matchAll(/<video\b[^>]*>/g)].map((match) => match[0]);
  assert.ok(videos.length >= 1);
  for (const video of videos) {
    assert.match(video, /\scontrols(?=\s|>)/, `video is missing controls: ${video}`);
    assert.match(video, /\splaysinline(?=\s|>)/, `video is missing playsinline: ${video}`);
    assert.match(video, /\spreload="none"/, `video is missing preload: ${video}`);
    assert.match(video, /\sposter="[^"]+"/, `video is missing poster: ${video}`);
    assert.match(video, /\saria-label="[^"]+"/, `video is missing aria-label: ${video}`);
  }

  const posters = [...videoPageHtml.matchAll(/\sposter="([^"]+)"/g)].map((match) => match[1]);
  for (const poster of posters) {
    assert.ok(exists(path.join(dist, poster.replace(/^\//, ""))), `missing video poster: ${poster}`);
  }

  const sources = [...videoPageHtml.matchAll(/<source\b[^>]*\ssrc="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(sources.length, videos.length);
  for (const source of sources) {
    assert.ok(source.endsWith(".mp4"));
    assert.ok(exists(path.join(dist, source.replace(/^\//, ""))), `missing video: ${source}`);
  }

  const descriptions = videoPageHtml.match(/class="video-entry-description"/g) ?? [];
  assert.equal(descriptions.length, videos.length);
});

test("the removed placeholder WhatsApp link is not shipped", () => {
  assert.doesNotMatch(html, /971500000000/);
  assert.doesNotMatch(html, /\+971 50 000 0000/);
});

test("CSS and client JavaScript stay within budget", () => {
  assert.ok(cssFile, "no built CSS file found");
  const cssGzip = zlib.gzipSync(css, { level: 9 }).length;
  assert.ok(cssGzip < 35 * 1024, `CSS gzip size ${Math.round(cssGzip / 1024)}KB exceeds 35KB`);

  assert.ok(jsFiles.length > 0, "no client JS bundle found");
  const js = jsFiles.map((file) => read(path.join(dist, "_astro", file))).join("\n");
  const jsGzip = zlib.gzipSync(js, { level: 9 }).length;
  assert.ok(jsGzip < 20 * 1024, `JS gzip size ${Math.round(jsGzip / 1024)}KB exceeds 20KB`);
});

test("404 page is noindex and robots exposes the sitemap", () => {
  const notFound = read(notFoundPath);
  assert.match(notFound, /<meta name="robots" content="noindex, follow"/);
  assert.match(notFound, /Page not found/);

  const robots = read(path.join(dist, "robots.txt"));
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  assert.ok(canonical, "canonical URL is missing");
  const origin = new URL(canonical).origin;
  assert.ok(
    robots.includes(`Sitemap: ${origin}/sitemap-index.xml`),
    "robots.txt does not point at the site sitemap"
  );
});
