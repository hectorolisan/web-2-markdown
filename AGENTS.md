# AGENTS.md

This file provides guidance to coding agents when working with code in this repository.

## Project

**Web 2 Markdown** converts a web page into editable Markdown with a live preview.
Static site, no backend: Vite 8 + React 19 + TypeScript 7 + Tailwind CSS 4 + Defuddle + marked + DOMPurify.
`extension/` holds the companion Chrome extension. All visible content is in Spanish.

## Commands

- `pnpm install` — install dependencies
- `pnpm dev` — dev server at localhost:5173
- `pnpm build` — `tsc -b && vite build` into `./dist/`
- `pnpm test` — Vitest (`environment: 'jsdom'`, configured in `vite.config.ts`)
- `pnpm lint` / `pnpm format` / `pnpm format:check` — Oxlint / Prettier
- `pnpm extension` — pack the committed `extension/` into `web-2-markdown.zip`

`ci.yml` runs lint, format check, tests and build. `deploy.yml` publishes to GitHub Pages after a
successful `CI` run on `main`. `release.yml` publishes the extension as a GitHub Release on a `v*` tag: the tag must
match `version` in `extension/manifest.json` and CI must have passed on that commit.

## Architecture

- A web page cannot read another one, so the HTML always comes from the browser extension.
  `lib/extension.ts` asks for it through `postMessage`: `convert` reads an address, `ready` collects a page
  sent from the toolbar icon. Each request has an id, and replies are checked for origin, id and shape.
- `extension/content.js` is the bridge between the page and `background.js`, which opens the address in a
  background tab, runs `snapshot` in it and closes it. `snapshot` runs inside the foreign page: it cannot use
  anything from outside its own body.
- The extension can read any site, so the web must not be able to misuse it: `content.js` needs a user gesture
  to convert, and `background.js` only answers its own content script in the top frame of the web.
- `App.tsx` holds the state. `job` discards answers to cancelled or older requests.
- `lib/convert.ts` parses the HTML with `DOMParser` (inert, scripts never run) and loads Defuddle on demand.
- `lib/markdown.ts` renders the preview. The text comes from foreign pages: `toHtml` is the only way to
  turn it into HTML, always through DOMPurify.
- `index.css`: every color is a token with a light and a dark value. Never hardcode colors in components.
- `lib/theme.ts` sets the `.dark` class. An inline script in `index.html` does it before first paint.

## Conventions

- The extension has no bundler and no dependencies. Do not add permissions without a reason in the README table.
- Build URLs from `import.meta.env.BASE_URL`: Pages serves under `/web-2-markdown/`.
- The CSP is a meta tag generated at build time in `vite.config.ts`.
- Dependencies are updated by hand: no Dependabot. GitHub Actions are pinned to a commit SHA.
- Conventional Commits, in English and lowercase, without body.
