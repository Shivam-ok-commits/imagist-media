# AGENTS.md

## Project

Imagist Media marketing site. Static Astro application with vanilla TypeScript interactions and a hand-built CSS design system. The repository directory is named `KULDEE`; the product is Imagist Media.

## Commands

Run commands from the repository root.

- `npm install` — install dependencies
- `npm run dev` — local development server
- `npm run build` — production build to `dist/`
- `npm run preview` — serve the production build locally
- `npm run check` — Astro + TypeScript diagnostics
- `npm run lint` — ESLint
- `npm test` — test the built `dist/` output. Run `npm run build` first.
- `npm run validate` — check, lint, build, and test in sequence

## Architecture

- `src/pages/` — Astro routes (`index.astro`, `redesign.astro` (noindex staging preview), `video-work.astro`, `404.astro`, `robots.txt.ts`)
- `src/components/layout/` — header, footer, icon sprite, project dialog
- `src/components/sections/` — one component per page section
- `src/components/ui/` — reusable project card
- `src/data/` — content: projects, services, reviews, process steps, site/nav data
- `src/types/` — shared content types
- `src/scripts/` — client TypeScript, split by feature
- `src/styles/global.css` — the existing design system, preserved from the original site
- `src/styles/fonts.css` — self-hosted font faces
- `src/assets/images/` — source images; Astro generates optimized variants
- `public/fonts/` — self-hosted WOFF2 files
- `public/_headers`, `vercel.json` — static-host security/caching headers

Do not introduce React, Next.js, or a client framework for this page. Astro's static output plus small vanilla modules is intentional.

## Conventions

- Keep the existing visual design and CSS class names unless a change is explicitly requested.
- Add content to the data modules where the UI is repeated; keep one-off copy in section components.
- Import local images from `src/assets/` and render them with `astro:assets` (`Image` / `Picture`). Do not add unoptimized images to `public/` for page content.
- Keep client JS small, progressive, and reduced-motion aware. Do not add animation libraries for simple transforms.
- Preserve semantic HTML, labels, focus states, and the native `<dialog>` behaviour.
- Never commit `.env` files or real access keys.
