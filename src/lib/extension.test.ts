import { expect, it } from 'vitest'
import { ask, parseReply, parseUrl } from './extension'

it('accepts web addresses and adds the missing scheme', () => {
  expect(parseUrl(' web.com/a ')?.href).toBe('https://web.com/a')
  expect(parseUrl('localhost:5173')?.href).toBe('https://localhost:5173/')
  expect(parseUrl('http://web.com')?.href).toBe('http://web.com/')
})

it.each(['', 'hola', 'javascript:alert(1)', 'file:///etc/passwd', 'https://user:pass@web.com'])(
  'rejects %s',
  (text) => {
    expect(parseUrl(text)).toBeNull()
  },
)

const data = { from: 'web-2-markdown-extension', id: '1', type: 'page', html: '<p>a</p>', url: 'https://web.com/' }
const event = (change = {}, origin = location.origin, source: Window | null = window) => ({
  origin,
  source,
  data: { ...data, ...change },
})

it('reads the reply of its own request', () => {
  expect(parseReply(event(), '1')).toEqual({ html: '<p>a</p>', url: 'https://web.com/' })
  expect(parseReply(event({ type: 'error' }), '1')).toBe('error')
})

it('ignores forged or malformed replies', () => {
  expect(parseReply(event({}, 'https://evil.com'), '1')).toBeNull()
  expect(parseReply(event({}, location.origin, null), '1')).toBeNull()
  expect(parseReply(event({ from: 'other' }), '1')).toBeNull()
  expect(parseReply(event({ html: 1 }), '1')).toBeNull()
  expect(parseReply(event({ url: 'javascript:alert(1)' }), '1')).toBeNull()
  expect(parseReply(event(), '2')).toBeNull()
})

it('settles with the extension answer', async () => {
  const answer = (change: object) =>
    addEventListener(
      'message',
      (e) =>
        dispatchEvent(
          new MessageEvent('message', {
            origin: location.origin,
            source: window,
            data: { ...data, id: e.data.id, ...change },
          }),
        ),
      { once: true },
    )
  answer({})
  await expect(ask('convert', 'https://web.com')).resolves.toMatchObject({ url: 'https://web.com/' })
  answer({ type: 'error' })
  await expect(ask('convert', 'https://web.com')).rejects.toThrow()
})
