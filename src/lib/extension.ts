export const INSTALL_URL = 'https://github.com/hectorolisan/web-2-markdown#chrome-extension'

const WEB = 'web-2-markdown-web'
const EXTENSION = 'web-2-markdown-extension'

export type Source = { html: string; url: string }

export function parseUrl(text: string): URL | null {
  const value = text.trim()
  if (!value) return null
  try {
    const url = new URL(/^[a-z][a-z\d+.-]*:/i.test(value) && !/^[^/]+:\d/.test(value) ? value : `https://${value}`)
    const web = url.protocol === 'https:' || url.protocol === 'http:'
    return web && !url.username && !url.password && /\.|^localhost$/.test(url.hostname) ? url : null
  } catch {
    return null
  }
}

type Reply = Source | 'error'

// any script in the page can post messages: check origin and shape
export function parseReply(event: Pick<MessageEvent, 'origin' | 'source' | 'data'>, request: string): Reply | null {
  const { data, origin, source } = event
  if (source !== window || origin !== location.origin || !data || typeof data !== 'object') return null
  const { from, id, type, html, url } = data as Record<string, unknown>
  if (from !== EXTENSION || id !== request) return null
  if (type === 'error') return 'error'
  if (type !== 'page' || typeof html !== 'string' || typeof url !== 'string') return null
  const address = parseUrl(url)
  return address && { html, url: address.href }
}

export const installed = () => document.documentElement.dataset.web2markdown !== undefined

// 'convert' reads an address; 'ready' collects the page sent from the toolbar icon, if any
export function ask(type: 'convert' | 'ready', url = ''): Promise<Source> {
  const id = crypto.randomUUID()
  return new Promise((resolve, reject) => {
    const onMessage = (event: MessageEvent) => {
      const reply = parseReply(event, id)
      if (!reply) return
      removeEventListener('message', onMessage)
      if (reply === 'error') reject(new Error('The extension could not read the page'))
      else resolve(reply)
    }
    addEventListener('message', onMessage)
    window.postMessage({ from: WEB, id, type, url }, location.origin)
  })
}
