import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import { loadEnv } from "vite";

const env = loadEnv(process.env.NODE_ENV ?? "production", process.cwd(), "SITE_URL");
const site = process.env.SITE_URL ?? env.SITE_URL ?? "https://imagist.media";

export default defineConfig({
  site,
  output: "static",
  trailingSlash: "never",
  integrations: [
    sitemap({
      // The redesign preview is a noindex staging route; keep it out of the sitemap.
      filter: (page) => !page.includes("/redesign"),
    }),
  ],
  build: {
    format: "directory",
  },
  markdown: {
    syntaxHighlight: false,
  },
  security: {
    csp: {
      styleDirective: {
        resources: ["'self'", "'unsafe-inline'"],
      },
    },
  },
});
