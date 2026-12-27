import { expect, it } from 'vitest'
import { countWords, fileName, toHtml } from './markdown'

it('renders markdown, with links in a new tab', () => {
  expect(toHtml('# Hola\n\n**a** [b](https://web.com)')).toBe(
    '<h1>Hola</h1>\n<p><strong>a</strong> <a href="https://web.com" target="_blank" rel="noopener noreferrer">b</a></p>\n',
  )
  expect(toHtml('| a |\n| - |\n| b |')).toContain('<td>b</td>')
})

it('never renders active content', () => {
  const html = toHtml(`<script>alert(1)</script><img src=x onerror=alert(1)><iframe src="https://web.com"></iframe>
<form action="https://web.com"><button>a</button></form><p style="position:fixed" id="root" class="fixed">b</p>

[c](javascript:alert(1)) <svg onload=alert(1)></svg>`)
  expect(html).not.toMatch(/script|onerror|onload|iframe|<form|<button|style=|id=|class=|<svg/)
})

it('names the file after the title, or the host', () => {
  const url = 'https://www.web.com/a'
  expect(fileName('¿Qué es Markdown? / Guía', url)).toBe('que-es-markdown-guia.md')
  expect(fileName('日本語', url)).toBe('www-web-com.md')
  expect(fileName('a'.repeat(200), url)).toHaveLength(83)
})

it('counts words, not markdown symbols', () => {
  expect(countWords('# Hola\n\n- **dos** palabras | --- | y 1.250')).toBe(5)
  expect(countWords('[dos palabras](https://web.com/a-b "Título")')).toBe(2)
  expect(countWords('')).toBe(0)
})
