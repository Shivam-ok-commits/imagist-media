# Imagist Media

Production website for **Imagist Media**, a creative and social media agency. The repository directory is `KULDEE`; the public brand is Imagist Media.

The original single-page site has been converted into a maintainable Astro application without changing its visual identity. The page content, interactions, project drawer, filters, feedback deck, and contact form are preserved. A dedicated `/video-work` archive was added as a second static route for the studio's video work.

A `/redesign` staging route previews a candidate cinematic homepage layout (full-bleed hero, featured project grid, video spotlight with modal player). It is `noindex` and excluded from the sitemap; nothing on the live homepage changes until the layout is promoted.

## Architecture decision

The original website was one static HTML page with a single stylesheet and a small interaction layer. It does not need a client-side framework, server rendering, authentication, a database, or an API.

The project therefore uses **Astro 7 with static output** instead of Next.js/React:

- Reusable `.astro` components and a shared layout, with no React runtime shipped to the browser.
- One client-side TypeScript bundle for the existing interactions.
- Astro's built-in image pipeline for responsive, optimized AVIF/WebP output.
- Static HTML, CSS, and JS that can be deployed to any static host.
- A small ESLint/TypeScript check pipeline and a build-output test suite.

No Tailwind layer was added: the existing hand-built CSS design system is the source of truth and is preserved.

## Stack

| Area | Choice |
| --- | --- |
| Framework | Astro 7 (static output) |
| Language | TypeScript, strict Astro config |
| Styling | Existing CSS design system in `src/styles/global.css` |
| Client interactions | Small vanilla TypeScript modules |
| Images | `astro:assets` (`Image` / `Picture`) + Sharp |
| Fonts | Self-hosted WOFF2 (Manrope, Playfair Display, Poppins, Parisienne) |
| Linting | ESLint 10 + `eslint-plugin-astro` + `typescript-eslint` |
| Tests | Node's built-in test runner against `dist/` |
| Node | `>=22.23.4` |

## Getting started

```bash
npm install
npm run dev
```

The development server prints the local URL (normally `http://localhost:4321`).

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Astro development server |
| `npm run build` | Build the static site to `dist/` and generate optimized images |
| `npm run preview` | Preview the built site locally |
| `npm run check` | Run Astro/TypeScript diagnostics |
| `npm run lint` | Run ESLint |
| `npm test` | Verify the built output. Run `npm run build` first. |
| `npm run validate` | Check, lint, build, and test in sequence |

## Project structure

```text
KULDEE/
├── public/
│   ├── fonts/               # self-hosted WOFF2 files
│   ├── og/                  # social share image
│   ├── videos/              # local MP4 video work
│   ├── _headers             # Netlify / Cloudflare Pages headers
│   └── favicon.svg
├── src/
│   ├── assets/images/       # source images (originals are not deployed directly)
│   ├── components/
│   │   ├── layout/          # header, footer, icon sprite, project dialog
│   │   ├── sections/        # hero, approach, case study, portfolio, feedback, services, about, contact
│   │   └── ui/              # reusable project card
│   ├── data/                # site, project, video, service, process and review content
│   ├── layouts/             # document shell, metadata, CSP and font preloads
│   ├── pages/               # /, /redesign (staging preview), /video-work, 404, robots.txt
│   ├── scripts/
│   │   ├── lib/             # shared DOM/accessibility helpers
│   │   └── modules/         # chrome, portfolio, feedback, contact form, magnetic CTA
│   ├── styles/
│   │   ├── fonts.css        # local @font-face declarations
│   │   └── global.css       # preserved design system plus native motion refinements
│   └── types/               # shared content types
├── tests/site.test.mjs      # production-output checks
├── astro.config.mjs
├── eslint.config.mjs
├── tsconfig.json
├── vercel.json
└── package.json
```

## Content maintenance

- **Portfolio projects** — `src/data/projects.ts`. Add the image to `src/assets/images/portfolio/`, import it, and add one object with the existing fields. The card grid, modal data, filters, counts, and responsive images update automatically.
- **Video work** — `src/data/videos.ts`. Put the MP4 files in `public/videos/`, import the poster images from `src/assets/images/video/`, and add or edit an object in the `videos` array. The dedicated `/video-work` page renders every object in order with its player and description below. The current work is vertical, so 9:16 posters and cuts fit the grid best.
- **Services** — `src/data/services.ts`.
- **Process steps** — `src/data/process.ts`.
- **Client notes** — `src/data/reviews.ts`.
- **Navigation, email, social links** — `src/data/site.ts`.
- **Long-form section copy** — the relevant component in `src/components/sections/`.
- **Styles** — `src/styles/global.css`. The original class names and tokens are intentionally preserved. Add new design tokens rather than hard-coded one-off values.

Images in `src/assets/images/` are source assets. Astro writes optimized variants to `dist/_astro/`; the full-resolution originals are not served. This keeps source quality available while optimizing the deployed site.

### Fonts

The four families from the original site are self-hosted in `public/fonts/` with Latin subset WOFF2 files. `src/styles/fonts.css` declares them. The three above-the-fold files are preloaded in `src/layouts/BaseLayout.astro`.

If the design system is simplified later, update both the `@font-face` declarations and the `--display`, `--body`, and `--script` tokens in `global.css`.

## Environment variables

Copy `.env.example` to `.env` for local configuration. Never commit `.env`.

| Variable | Required | Purpose |
| --- | --- | --- |
| `SITE_URL` | Recommended in production | Canonical origin used for canonical URLs, Open Graph URLs, `robots.txt`, and the sitemap. Defaults to `https://imagist.media`. |
| `PUBLIC_WEB3FORMS_ACCESS_KEY` | Optional | Web3Forms public form key. Without it, the contact form opens the visitor's email client. |

`PUBLIC_WEB3FORMS_ACCESS_KEY` is intentionally public build configuration (the key is used by the browser form). It is not a server secret. Do not place private API keys in `PUBLIC_` variables.

## Contact form behaviour

- Client-side validation runs on submit, blur, and input, with `aria-invalid` and visible error states.
- A hidden honeypot field filters basic bot submissions.
- If `PUBLIC_WEB3FORMS_ACCESS_KEY` is configured, the form posts to Web3Forms with a 15-second timeout and shows sending, success, and error states.
- If no key is configured, the form opens a pre-filled `mailto:` message instead of silently failing.
- There is no server-side form endpoint in this project, so no server-side validation exists. If the form becomes a higher-volume lead channel, add a serverless endpoint or a form provider with server-side validation.

## Performance notes

- The hero collage is rendered through `Picture` with AVIF + WebP fallback, responsive widths, explicit dimensions, `fetchpriority="high"`, and eager loading. The largest generated hero variant is about 154 KB AVIF (from a 1.8 MB PNG source).
- Portfolio images are lazy-loaded, width/height-stable WebP variants with responsive `srcset`.
- Video clips are not fetched on page load: the archive uses `preload="none"` with optimized posters, so a video only loads when the visitor presses play.
- All fonts are same-origin WOFF2 with `font-display: swap`; only three above-the-fold files are preloaded.
- The original Google Fonts CDN request, Lenis runtime, and Motion vendor bundle are no longer shipped. Native CSS transitions, IntersectionObserver reveals, and a small magnetic CTA module provide the existing interaction feel.
- Astro minifies CSS and JS in production. The test suite enforces a gzip budget for the built CSS and JS.
- Built-in Astro CSP support adds a per-page `Content-Security-Policy` meta tag with hashes for inline scripts; inline styles are allowed because the existing design uses style attributes for animation delays.

## Accessibility

- Semantic landmarks, one `h1`, labeled form controls, and visible focus styles are preserved.
- The mobile navigation uses `inert` on background content and restores focus.
- The project dialog is a native `<dialog>`; Escape closes it and focus returns to the opening card.
- The video archive uses native `<video controls>` players with descriptive headings and copy below each video.
- Portfolio filters expose `aria-pressed`; changes are announced through a live region.
- The feedback deck supports keyboard arrows, previous/next controls, and live announcements.
- Reveals, parallax, and magnetic interactions respect `prefers-reduced-motion`; the no-JS fallback keeps revealed content visible.
- Axe-core smoke testing reports no automated violations. Some contrast checks around gradient/pseudo-element backgrounds are reported as "incomplete" and require manual review.

## SEO

- Unique title/description, canonical URL, Open Graph, and Twitter card metadata.
- Organization structured data using the existing brand name, email, URL, and social profiles.
- `robots.txt` and a generated sitemap.
- 404 page with `noindex`.
- All content images have meaningful alt text; decorative images use empty alt text.

## Security and headers

`public/_headers` (Netlify/Cloudflare Pages) and `vercel.json` add:

- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy` for camera, microphone, and geolocation
- `Cross-Origin-Opener-Policy` and `Cross-Origin-Resource-Policy`
- HSTS
- Immutable caching for hashed `_astro` assets and fonts, plus one-day caching for replaceable `/videos/` files

Astro generates the page CSP. If you change inline scripts, rebuild and re-check the generated CSP. External resources added later must be added to the CSP directives in `astro.config.mjs`.

## Testing

```bash
npm run validate
```

The production-output test checks:

- Pages, 404, robots, and sitemap exist.
- Metadata, canonical, Open Graph, and Twitter tags are present.
- No Google Fonts or external script/font requests remain.
- Hero image is responsive, prioritized, and AVIF/WebP.
- Images have alt text, dimensions, and lazy loading where appropriate.
- Internal anchors resolve.
- All referenced local assets exist in `dist/`.
- Project drawer JSON is valid and includes every project.
- Video archive page has one `h1`, native players with posters, and every referenced MP4 and poster exists in `dist/`.
- The removed placeholder WhatsApp number is not shipped.
- CSS and JS stay inside their gzip budgets.
- The 404 page is `noindex` and robots points at the sitemap.

Browser smoke testing was also run manually with Playwright against the production build: desktop/mobile layout, menu, filter, project dialog, feedback controls, service prefill, and form validation. No console errors or page errors were observed.

## Deployment

The build is a static `dist/` directory. Do not deploy `node_modules` or `.astro`.

### Netlify / Cloudflare Pages

- Build command: `npm run build`
- Publish directory: `dist`
- Node version: 22.23.4 or newer
- Set `SITE_URL` and, optionally, `PUBLIC_WEB3FORMS_ACCESS_KEY` in the host environment.
- `public/_headers` is emitted to `dist/_headers` and applied automatically by both hosts.

### Vercel

- Import the repository. `vercel.json` sets the build command and output directory.
- Set `SITE_URL` and, optionally, `PUBLIC_WEB3FORMS_ACCESS_KEY`.
- `vercel.json` also defines the security and cache headers.

### Custom domain and HTTPS

1. Add the domain in the hosting provider.
2. Point DNS at the host (follow the provider's DNS records).
3. Wait for the certificate to issue and force HTTPS.
4. Set `SITE_URL` to the final HTTPS origin and redeploy so canonical, sitemap, and Open Graph URLs match.

### GitHub Pages

Static output can be deployed, but `public/_headers` and `vercel.json` are ignored. GitHub Pages also serves project sites under a subpath; set Astro's `base`/`site` config if using a subpath. A custom domain on the root avoids these issues.

## Known limitations

- The contact form is client-side only unless a third-party form endpoint is configured.
- There is no CMS, analytics, advertising pixel, or consent-management layer in the original product; none was added.
- The original "WhatsApp" contact entry used a placeholder number (`+971 50 000 0000`). It was removed rather than shipped as a fake contact channel. Add a real number if required.
- The case study and portfolio disclaimers remain in place; no campaign-performance metrics are claimed.
- The video archive renders every entry on one page. For a very large library, add pagination or grouped sections.
- Videos are served as supplied from `public/videos/`; there is no automatic transcoding, so export web-ready MP4s before uploading.
- `SITE_URL` defaults to `https://imagist.media`; set it explicitly for staging or a different production domain.

## License and assets

The source code and brand content belong to Imagist Media. Fonts are self-hosted from Google Fonts and are distributed under their respective open-source licenses (SIL Open Font License). The photographic and portfolio artwork is original site content and should not be reused outside this project without permission.
