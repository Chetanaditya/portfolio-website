# Studio in Motion

Chetanaditya Neelam’s portfolio as an AI Engineer & Frontend Developer. It features six projects, filterable work, dedicated case studies and a computational contour ribbon.

React and TypeScript generate static HTML with Vite. CSS Modules handle component styles. Browser scripts add navigation, filtering, clipboard actions and canvas motion. The ribbon also has a static SVG fallback.

## Local development

Use Node.js 24 and npm. From the repository root, run

```sh
npm ci
npm run dev
```

## Production build

```sh
npm run build
npm run preview
```

The build generates the ribbon, checks TypeScript and renders the site into `dist/`. Preview serves that directory locally.

## Project structure

- `src/content/` holds profile, background and project data.
- `src/components/` contains page sections, project previews and ribbon geometry.
- `src/styles/` contains global styles and design tokens.
- `src/main.tsx` and `src/projects.ts` handle browser interactions.
- `public/` holds project images, icons, social artwork and optional PDFs.
- `scripts/` contains static rendering and artwork generators.
- `tests/` contains Playwright and accessibility tests.

## Add a project

1. Add a `Project` entry in `src/content/projects.ts` with a unique lowercase, hyphenated slug. Include accurate disciplines, summary, status and case study sections. Use `links: []` when no public links are available.
2. Choose an existing presentation. For screenshot previews, add `<slug>-720.webp` and `<slug>-1440.webp` in `public/projects/`. Add `<slug>-390.webp` if the presentation includes a mobile view. Define the image description and any custom presentation in `src/components/Preview.tsx`.
3. Rebuild to generate the project listing, `/work/<slug>/` page, metadata and sitemap entry.

## Add résumés

Place either or both valid, public-ready PDFs at these exact paths.

- `public/resumes/chetanaditya-neelam-ai-engineering.pdf`
- `public/resumes/chetanaditya-neelam-frontend-development.pdf`

Restart the development server or rebuild after adding or removing files. Missing PDFs stay hidden. Invalid PDFs stop the build.

## Deploy on Vercel

Use the repository root, Node.js 24, `npm ci` for installation, `npm run build` for the build command and `dist` for the output directory. Include development dependencies during the build.

Keep static directory routing and `404.html`. Avoid a catch-all rewrite to the homepage. The production origin in `scripts/render.mjs` is `https://portfolio-websiite.vercel.app`. Change it only if the permanent domain changes.
