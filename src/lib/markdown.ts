import DOMPurify from 'dompurify'
import { marked } from 'marked'

const purify = DOMPurify(window)

purify.addHook('afterSanitizeAttributes', (node) => {
  if (node.tagName !== 'A') return
  node.setAttribute('target', '_blank')
  node.setAttribute('rel', 'noopener noreferrer')
})

// the text comes from foreign pages: never render it unsanitized
export const toHtml = (markdown: string) =>
  purify.sanitize(marked.parse(markdown, { async: false }), {
    USE_PROFILES: { html: true },
    FORBID_TAGS: ['style', 'form', 'button', 'select', 'textarea'],
    FORBID_ATTR: ['style', 'class', 'id', 'name'],
  })

// addresses of links and images are not words
export const countWords = (text: string) =>
  text.replace(/\]\([^)]*\)/g, ']').match(/[\p{L}\p{N}]+(?:['’.,-][\p{L}\p{N}]+)*/gu)?.length ?? 0

export function fileName(title: string, url: string) {
  const slug = (text: string) =>
    text
      .normalize('NFD')
      .replace(/\p{M}/gu, '')
      .toLowerCase()
      .replace(/[^a-z\d]+/g, '-')
      .slice(0, 80)
      .replace(/^-|-$/g, '')
  return `${slug(title) || slug(new URL(url).hostname)}.md`
}

export function download(markdown: string, name: string) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([markdown], { type: 'text/markdown' }))
  link.download = name
  link.click()
  // the browser needs the address until the download starts
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000)
}
