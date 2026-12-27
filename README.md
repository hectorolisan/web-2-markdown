# Web 2 Markdown

Turns any web page into clean **Markdown**, ready to edit and download.
Everything runs in the browser: a companion Chrome extension reads the page and nothing leaves the device.

- **Vite 8** + **React 19** + **TypeScript 7** — static site, no backend.
- **Tailwind CSS 4** — design tokens, light/dark mode.
- **Fontsource** — self-hosted fonts; **Lucide** — icons.
- **Vitest** — unit tests; **Oxlint** + **Prettier** — lint and format.
- **pnpm** — package manager.

> Live demo: https://hectorolisan.github.io/web-2-markdown/

## Project Structure

```
/
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── Credit.tsx      # Footer credit
│   │   ├── Header.tsx      # Brand and theme button
│   │   └── ui.tsx          # Shared control styles
│   ├── lib/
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
