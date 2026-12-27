# Web 2 Markdown

Turns any web page into clean **Markdown**, ready to edit and download.
Everything runs in the browser: a companion Chrome extension reads the page and nothing leaves the device.

- **Vite 8** + **React 19** + **TypeScript 7** — static site, no backend.
- **Defuddle** — finds the main content and turns it into Markdown.
- **marked** + **DOMPurify** — live preview, sanitized.
- **Chrome extension (Manifest V3)** — reads the pages, plain JavaScript without a bundler.
- **Tailwind CSS 4** — design tokens, light/dark mode.
- **Fontsource** — self-hosted fonts; **Lucide** — icons.
- **Vitest** — unit tests; **Oxlint** + **Prettier** — lint and format.
- **pnpm** — package manager.

> Live demo: https://hectorolisan.github.io/web-2-markdown/

![cover](./public/cover.webp)

## Features

- Drops menus, ads and footers. Keeps headings, lists, tables, code, links and images.
- Markdown on one side, live preview on the other: edit the text before saving it.
- Copy to the clipboard or download as `.md`, named after the page title.
- Light and dark mode.

## Chrome extension

A web page cannot read another one, so the extension does it. There are two ways to convert a page:

- **From the web**: type the address. The extension opens it in a background tab, reads it and closes the tab.
- **From any page**: click the extension icon. The page opens in the web, already converted. Use this one when the content needs a click or a scroll to appear.

It works with the session of your browser, so it also reads pages behind a login. Until it is published in the Chrome Web Store:

1. Download [`web-2-markdown.zip`](https://github.com/hectorolisan/web-2-markdown/releases/latest/download/web-2-markdown.zip) from the latest release and unzip it in its own folder.
2. Open `chrome://extensions` (or `brave://extensions`, `edge://extensions`) and turn on **Developer mode**.
3. Choose **Load unpacked** and select that folder. Do not delete it: Chrome loads the extension from there.
4. Reload the web if it was open.

| Permission      | Why                                                                                  |
| :-------------- | :----------------------------------------------------------------------------------- |
| `scripting`     | Read the content of the page you convert                                             |
| Access to sites | Read any address you type. No page is read until you click **Convertir** or the icon |

See the [privacy policy](https://hectorolisan.github.io/web-2-markdown/privacy.html).

### Release a new version

1. Raise `version` in `extension/manifest.json`, commit it to `main` and wait for CI.
2. Push a tag with the same version: `git tag v1.0.1 && git push origin v1.0.1`.

`release.yml` checks the tag and publishes `web-2-markdown.zip` as a GitHub Release. The same file is ready for the Chrome Web Store.

## Project Structure

```
/
├── extension/              # Chrome extension, plain JavaScript
│   ├── icons/
│   ├── background.js       # Opens and reads the pages
│   ├── content.js          # Bridge with the web
│   └── manifest.json
├── public/
│   ├── cover.webp
│   ├── favicon.svg
│   └── privacy.html        # Privacy policy of the web and the extension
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

| Command             | Action                                       |
| :------------------ | :------------------------------------------- |
| `pnpm install`      | Install dependencies                         |
| `pnpm dev`          | Start the dev server at `localhost:5173`     |
| `pnpm build`        | Type-check and build into `./dist/`          |
| `pnpm preview`      | Serve the production build                   |
| `pnpm test`         | Run the unit tests                           |
| `pnpm lint`         | Run Oxlint                                   |
| `pnpm format`       | Format with Prettier                         |
| `pnpm format:check` | Check the format                             |
| `pnpm extension`    | Pack the extension into `web-2-markdown.zip` |

> You can also use `npm` or `bun` if you prefer.

---

Developed by Héctor Olivares Sánchez.
Inspired by [MD This Page](https://github.com/Ademking/MD-This-Page).
