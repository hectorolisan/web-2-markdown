# Web 2 Markdown

Turns any web page into clean **Markdown**, ready to edit and download.
Everything runs in the browser: a companion Chrome extension reads the page and nothing leaves the device.

- **Vite 8** + **React 19** + **TypeScript 7** — static site, no backend.
- **Defuddle** — finds the main content and turns it into Markdown.
- **marked** + **DOMPurify** — live preview, sanitized.
- **Tailwind CSS 4** — design tokens, light/dark mode.
- **Fontsource** — self-hosted fonts; **Lucide** — icons.
- **Vitest** — unit tests; **Oxlint** + **Prettier** — lint and format.
- **pnpm** — package manager.

> Live demo: https://hectorolisan.github.io/web-2-markdown/

## Features

- Drops menus, ads and footers. Keeps headings, lists, tables, code, links and images.
- Markdown on one side, live preview on the other: edit the text before saving it.
- Copy to the clipboard or download as `.md`, named after the page title.
- Light and dark mode.

## Project Structure

```
/
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── Credit.tsx      # Footer credit
│   │   ├── Header.tsx      # Brand and theme button
│   │   ├── Home.tsx        # Address form
│   │   ├── Notice.tsx      # Loading and install cards
│   │   ├── Result.tsx      # Editor, preview, copy and download
│   │   └── ui.tsx          # Shared control styles
│   ├── lib/
│   │   ├── convert.ts      # HTML to Markdown
│   │   ├── extension.ts    # Messages with the extension
│   │   ├── markdown.ts     # Preview, word count, file
│   │   ├── storage.ts      # Safe localStorage access
│   │   └── theme.ts        # Light and dark mode
│   ├── App.tsx
│   ├── index.css           # Design tokens
│   └── main.tsx
├── index.html
└── vite.config.ts
```

## Available Scripts

| Command             | Action                                   |
| :------------------ | :--------------------------------------- |
| `pnpm install`      | Install dependencies                     |
| `pnpm dev`          | Start the dev server at `localhost:5173` |
| `pnpm build`        | Type-check and build into `./dist/`      |
| `pnpm preview`      | Serve the production build               |
| `pnpm test`         | Run the unit tests                       |
| `pnpm lint`         | Run Oxlint                               |
| `pnpm format`       | Format with Prettier                     |
| `pnpm format:check` | Check the format                         |

> You can also use `npm` or `bun` if you prefer.

---

Developed by Héctor Olivares Sánchez.
Inspired by [MD This Page](https://github.com/Ademking/MD-This-Page).
