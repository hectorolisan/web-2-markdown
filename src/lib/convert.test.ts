import { expect, it } from 'vitest'
import { convert } from './convert'

const text = 'Un párrafo con contenido suficiente para que el extractor lo tome como el cuerpo del artículo. '.repeat(4)
const url = 'https://web.com/blog/post'

it('keeps the content and drops the page around it', async () => {
  const html = `<html><head><title>Mi artículo</title></head><body>
    <nav><a href="/">Portada</a><a href="/blog">Blog</a></nav>
    <article><h1>Mi artículo</h1><p>${text}</p><h2>Lista</h2><ul><li>Uno</li><li><strong>Dos</strong></li></ul>
    <p>Más en <a href="/otro">otro artículo</a>. ${text}</p>
    <pre><code class="language-js">const a = 1</code></pre>
    <table><tr><th>A</th><th>B</th></tr><tr><td>1</td><td>2</td></tr></table></article>
    <footer>Aviso legal</footer></body></html>`
  const page = await convert({ html, url })
  expect(page.title).toBe('Mi artículo')
  expect(page.markdown).toMatch(/^# Mi artículo\n/)
  expect(page.markdown.match(/^# /gm)).toHaveLength(1)
  expect(page.markdown).toContain('## Lista')
  expect(page.markdown).toContain('**Dos**')
  expect(page.markdown).toContain('[otro artículo](https://web.com/otro)')
  expect(page.markdown).toContain('```js\nconst a = 1\n```')
  expect(page.markdown).toMatch(/\| A +\| B +\|/)
  expect(page.markdown).not.toContain('Aviso legal')
  expect(page.markdown).not.toContain('Portada')
})

it('drops the site name from the title', async () => {
  const html = `<title>Guía | Mi Sitio de Ejemplo</title><h1>Guía</h1><article><p>${text}</p></article>`
  expect((await convert({ html, url })).title).toBe('Guía')
})

it('keeps the content of web components', async () => {
  const code = '<template shadowrootmode="open"><pre><code>const a = 1</code></pre></template>'
  const nested = `<x-box><template shadowrootmode="open"><x-code>${code}</x-code></template></x-box>`
  const { markdown } = await convert({ html: `<article><p>${text}</p>${nested}<p>${text}</p></article>`, url })
  expect(markdown).toContain('const a = 1')
})

it('fails on a page without content', async () => {
  await expect(convert({ html: '<html><body></body></html>', url })).rejects.toThrow()
})
