import type { Source } from './extension'

export type Page = { title: string; url: string; markdown: string }

export async function convert({ html, url }: Source): Promise<Page> {
  // large: loaded with the first page, not with the app
  const { default: Defuddle } = await import('defuddle/full')
  // documents from DOMParser never run scripts
  const page = new DOMParser().parseFromString(html, 'text/html')
  // the extension sends web components as templates: put their content in place
  let shadow
  while ((shadow = page.querySelector<HTMLTemplateElement>('template[shadowrootmode]')))
    shadow.replaceWith(shadow.content)
  const heading = page.querySelector('h1')?.textContent?.trim()
  const named = heading && page.title.includes(heading)
  const { content, title: full } = new Defuddle(page, { url, markdown: true, useAsync: false }).parse()
  // "Markdown - Wikipedia, la enciclopedia libre" -> "Markdown"
  const title = named ? heading : full
  const body = content.trim()
  if (!body) throw new Error('No content found')
  return { title, url, markdown: title && !/^# /.test(body) ? `# ${title}\n\n${body}` : body }
}
