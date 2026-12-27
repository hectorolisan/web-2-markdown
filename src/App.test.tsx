import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import App from './App'

const article = `<title>Título</title><article><p>${'Texto de la página convertida. '.repeat(20)}</p></article>`
let requests: { id: string; type: string; url: string }[]
const listen = (e: MessageEvent) => e.data.from === 'web-2-markdown-web' && requests.push(e.data)

const reply = (id: string, data: object) =>
  dispatchEvent(
    new MessageEvent('message', {
      origin: location.origin,
      source: window,
      data: { from: 'web-2-markdown-extension', id, ...data },
    }),
  )
const page = { type: 'page', html: article, url: 'https://web.com/a' }

const submit = (url: string) => {
  fireEvent.change(screen.getByLabelText(/Dirección/), { target: { value: url } })
  fireEvent.click(screen.getByRole('button', { name: 'Convertir' }))
}
const request = (type: string) =>
  vi.waitFor(() => {
    const found = requests.find((r) => r.type === type)
    if (!found) throw new Error('no request')
    return found
  })

beforeEach(() => {
  requests = []
  vi.stubGlobal('matchMedia', () => ({ matches: false }))
  document.documentElement.dataset.web2markdown = '1'
  addEventListener('message', listen)
  render(<App />)
})
afterEach(() => {
  removeEventListener('message', listen)
  cleanup()
})

it('asks for a valid address', () => {
  submit('hola')
  expect(screen.getByRole('alert').textContent).toContain('dirección web válida')
})

it('explains how to install the extension when it is missing', () => {
  delete document.documentElement.dataset.web2markdown
  submit('web.com')
  expect(screen.getByRole('heading', { name: /Instala la extensión/ })).toBeTruthy()
})

it('converts an address into editable markdown with a preview', async () => {
  submit('web.com/a')
  expect(screen.getByText('Leyendo la página…')).toBeTruthy()
  const { id, url } = await request('convert')
  expect(url).toBe('https://web.com/a')
  reply(id, page)
  const editor = await screen.findByRole<HTMLTextAreaElement>('textbox', { name: 'Markdown' })
  expect(editor.value).toMatch(/^# Título\n\nTexto de la página/)
  fireEvent.change(editor, { target: { value: '## Editado' } })
  expect(await screen.findByRole('heading', { name: 'Editado' })).toBeTruthy()
})

it('opens the page sent from the toolbar icon', async () => {
  reply((await request('ready')).id, page)
  expect(await screen.findByRole('textbox', { name: 'Markdown' })).toBeTruthy()
})

it('shows an error when the page cannot be read', async () => {
  submit('web.com')
  reply((await request('convert')).id, { type: 'error' })
  expect(await screen.findByText(/No se ha podido leer/)).toBeTruthy()
})

it('ignores the answer to a cancelled request', async () => {
  submit('web.com')
  const { id } = await request('convert')
  fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }))
  reply(id, page)
  await new Promise((resolve) => setTimeout(resolve, 200))
  expect(screen.queryByRole('textbox', { name: 'Markdown' })).toBeNull()
})
