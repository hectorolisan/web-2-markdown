import { beforeEach, expect, it, vi } from 'vitest'

const WEB = 'https://hectorolisan.github.io/web-2-markdown/'
const event = () => {
  const listeners = new Set()
  return {
    addListener: (f) => listeners.add(f),
    removeListener: (f) => listeners.delete(f),
    emit: (...args) => [...listeners].map((f) => f(...args)),
  }
}
const snapshot = { html: '<p>a</p>', url: 'https://web.com/' }
let chrome

beforeEach(async () => {
  chrome = {
    runtime: { id: 'ext', onMessage: event() },
    action: { onClicked: event(), setBadgeText: vi.fn(), setTitle: vi.fn() },
    scripting: { executeScript: vi.fn(async () => [{ result: snapshot }]) },
    tabs: {
      onUpdated: event(),
      onRemoved: event(),
      create: vi.fn(async () => ({ id: 101 })),
      update: vi.fn(),
      remove: vi.fn(async () => {}),
    },
  }
  vi.stubGlobal('chrome', chrome)
  vi.resetModules()
  await import('../extension/background.js')
})

const web = (change = {}) => ({ id: 'ext', frameId: 0, url: WEB, tab: { id: 7 }, ...change })
const send = (message, sender = web()) =>
  new Promise((resolve) => {
    const [open] = chrome.runtime.onMessage.emit(message, sender, resolve)
    if (!open) resolve(undefined)
  })
const convert = (url = 'https://web.com') => send({ type: 'convert', url })
const until = (mock) => vi.waitFor(() => expect(mock).toHaveBeenCalled())

it('reads the address in a background tab and closes it', async () => {
  const answer = convert()
  await until(chrome.tabs.update)
  expect(chrome.tabs.create).toHaveBeenCalledWith({ url: 'https://web.com', active: false })
  expect(chrome.scripting.executeScript).not.toHaveBeenCalled()
  chrome.tabs.onUpdated.emit(101, { status: 'complete' })
  expect(await answer).toEqual({ type: 'page', ...snapshot })
  expect(chrome.tabs.remove).toHaveBeenCalledWith(101)
})

it('answers with an error, and closes the tab, when the page cannot be read', async () => {
  chrome.scripting.executeScript.mockRejectedValueOnce(new Error('denied'))
  const answer = convert()
  await until(chrome.tabs.update)
  chrome.tabs.onUpdated.emit(101, { status: 'complete' })
  expect(await answer).toEqual({ type: 'error' })
  expect(chrome.tabs.remove).toHaveBeenCalledWith(101)
})

it('answers with an error when the tab is closed before it loads', async () => {
  const answer = convert()
  await until(chrome.tabs.update)
  chrome.tabs.onRemoved.emit(101)
  expect(await answer).toEqual({ type: 'error' })
})

it('only opens web addresses', async () => {
  expect(await convert('file:///etc/passwd')).toEqual({ type: 'error' })
  expect(await convert('javascript:alert(1)')).toEqual({ type: 'error' })
  expect(chrome.tabs.create).not.toHaveBeenCalled()
})

it('only listens to its own web, in the top frame', async () => {
  const message = { type: 'convert', url: 'https://web.com' }
  await send(message, web({ id: 'other' }))
  await send(message, web({ frameId: 3 }))
  await send(message, web({ url: 'https://hectorolisan.github.io/other/' }))
  expect(chrome.tabs.create).not.toHaveBeenCalled()
})

const tab = { id: 1, index: 0, windowId: 1, url: 'https://web.com/' }

it('hands the page of the toolbar icon to a new web tab, once', async () => {
  chrome.action.onClicked.emit(tab)
  await until(chrome.tabs.create)
  await Promise.resolve()
  const ready = () => send({ type: 'ready' }, web({ tab: { id: 101 } }))
  expect(await ready()).toEqual({ type: 'page', ...snapshot })
  expect(await ready()).toBeUndefined()
})

it('warns on pages the browser refuses to read', async () => {
  chrome.scripting.executeScript.mockRejectedValueOnce(new Error('denied'))
  chrome.action.onClicked.emit(tab)
  await until(chrome.action.setTitle)
  expect(chrome.action.setBadgeText).toHaveBeenCalledWith({ tabId: 1, text: '!' })
  expect(chrome.tabs.create).not.toHaveBeenCalled()
})
