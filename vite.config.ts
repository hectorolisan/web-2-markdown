import { createHash } from 'node:crypto'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import type { Plugin } from 'vite'
import { defineConfig } from 'vitest/config'

// GitHub Pages serves under /<repo>/; locally it is /
const base = `${process.env.PAGES_BASE_PATH ?? ''}/`

// GitHub Pages cannot send headers, so the policy ships as a meta tag
function headTags(): Plugin {
  return {
    name: 'csp-and-preload',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html, { bundle }) {
        // otherwise the fonts wait for the CSS and the text shifts when they arrive
        const fonts = Object.keys(bundle ?? {})
          .filter((file) => /(poppins-latin-\d+|grotesque-latin-wght)-normal.*\.woff2$/.test(file))
          .map((file) => `\n    <link rel="preload" href="${base}${file}" as="font" type="font/woff2" crossorigin />`)
          .join('')
        const hashes = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(
          ([, code]) => `'sha256-${createHash('sha256').update(code).digest('base64')}'`,
        )
        const policy = [
          "default-src 'self'",
          `script-src 'self' ${hashes.join(' ')}`,
          "style-src 'self' 'unsafe-inline'",
          // the preview shows the images of any converted page
          "img-src 'self' data: https: http:",
          "connect-src 'self'",
          "object-src 'none'",
          "base-uri 'none'",
          "form-action 'none'",
        ].join('; ')
        return html.replace(
          '<meta charset="UTF-8" />',
          `<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="${policy}" />${fonts}`,
        )
      },
    },
  }
}

export default defineConfig({
  base,
  // defuddle is one 720 kB chunk, loaded on demand
  build: { chunkSizeWarningLimit: 800 },
  plugins: [react(), tailwindcss(), headTags()],
  test: { environment: 'jsdom' },
})
