# AGENTS.md

This file provides guidance to coding agents when working with code in this repository.

## Project

**Web 2 Markdown** converts a web page into editable Markdown with a live preview.
Static site, no backend: Vite 8 + React 19 + TypeScript 7 + Tailwind CSS 4 + Defuddle + marked + DOMPurify.
All visible content is in Spanish.

## Commands

- `pnpm install` — install dependencies
- `pnpm dev` — dev server at localhost:5173
- `pnpm build` — `tsc -b && vite build` into `./dist/`
- `pnpm test` — Vitest (`environment: 'jsdom'`, configured in `vite.config.ts`)
- `pnpm lint` / `pnpm format` / `pnpm format:check` — Oxlint / Prettier

`ci.yml` runs lint, format check, tests and build. `deploy.yml` publishes to GitHub Pages after a
successful `CI` run on `main`.

## Architecture

- A web page cannot read another one, so the HTML always comes from the browser extension.
  `lib/extension.ts` asks for it through `postMessage`: `convert` reads an address, `ready` collects a page
  sent from the toolbar icon. Each request has an id, and replies are checked for origin, id and shape.
- `App.tsx` holds the state. `job` discards answers to cancelled or older requests.
- `lib/convert.ts` parses the HTML with `DOMParser` (inert, scripts never run) and loads Defuddle on demand.
- `lib/markdown.ts` renders the preview. The text comes from foreign pages: `toHtml` is the only way to
  turn it into HTML, always through DOMPurify.
- `index.css`: every color is a token with a light and a dark value. Never hardcode colors in components.
- `lib/theme.ts` sets the `.dark` class. An inline script in `index.html` does it before first paint.

## Conventions

- Build URLs from `import.meta.env.BASE_URL`: Pages serves under `/web-2-markdown/`.
- The CSP is a meta tag generated at build time in `vite.config.ts`.
- Dependencies are updated by hand: no Dependabot. GitHub Actions are pinned to a commit SHA.
- Conventional Commits, in English and lowercase, without body.
