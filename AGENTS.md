# AGENTS.md

This file provides guidance to coding agents when working with code in this repository.

## Project

**Web 2 Markdown** converts a web page into editable Markdown with a live preview.
Static site, no backend: Vite 8 + React 19 + TypeScript 7 + Tailwind CSS 4. All visible content is in Spanish.

## Commands

- `pnpm install` — install dependencies
- `pnpm dev` — dev server at localhost:5173
- `pnpm build` — `tsc -b && vite build` into `./dist/`
- `pnpm test` — Vitest (`environment: 'jsdom'`, configured in `vite.config.ts`)
- `pnpm lint` / `pnpm format` / `pnpm format:check` — Oxlint / Prettier

`ci.yml` runs lint, format check, tests and build. `deploy.yml` publishes to GitHub Pages after a
successful `CI` run on `main`.

## Architecture

- `index.css`: every color is a token with a light and a dark value. Never hardcode colors in components.
- `lib/theme.ts` sets the `.dark` class. An inline script in `index.html` does it before first paint.

## Conventions

- Build URLs from `import.meta.env.BASE_URL`: Pages serves under `/web-2-markdown/`.
- The CSP is a meta tag generated at build time in `vite.config.ts`.
- Dependencies are updated by hand: no Dependabot. GitHub Actions are pinned to a commit SHA.
- Conventional Commits, in English and lowercase, without body.
