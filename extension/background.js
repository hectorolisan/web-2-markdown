const WEB = 'https://hectorolisan.github.io/web-2-markdown/'
const LOAD_LIMIT = 20_000

// pages on their way to a new web tab, by tab id
const waiting = new Map()

// runs inside the page
async function snapshot(settle) {
  if (settle) {
    // apps paint after the load event: wait until the page stops changing
    await new Promise((resolve) => {
      let quiet = setTimeout(resolve, 800)
      new MutationObserver(() => {
        clearTimeout(quiet)
        quiet = setTimeout(resolve, 800)
      }).observe(document, { childList: true, subtree: true, characterData: true })
      setTimeout(resolve, 6000)
    })
  }
  // web components keep their content in shadow roots, which outerHTML leaves out
  const shadowRoots = []
  const collect = (root) => {
    for (const { shadowRoot } of root.querySelectorAll('*')) {
      if (!shadowRoot) continue
      shadowRoots.push(shadowRoot)
      collect(shadowRoot)
    }
  }
  collect(document)
  return { html: document.documentElement.getHTML({ shadowRoots }), url: location.href }
}

async function read(tabId, settle) {
  const [{ result }] = await chrome.scripting.executeScript({ target: { tabId }, func: snapshot, args: [settle] })
  if (!result) throw new Error('No access to the page')
  return { type: 'page', ...result }
}

// resolves on load, or at the limit: slow third parties must not block the content
function loaded(tabId) {
  return new Promise((resolve, reject) => {
    const finish = (settle, value) => {
      clearTimeout(limit)
      chrome.tabs.onUpdated.removeListener(onUpdated)
      chrome.tabs.onRemoved.removeListener(onRemoved)
      settle(value)
    }
    const onUpdated = (id, { status }) => id === tabId && status === 'complete' && finish(resolve)
    const onRemoved = (id) => id === tabId && finish(reject, new Error('Tab closed'))
    const limit = setTimeout(() => finish(resolve), LOAD_LIMIT)
    chrome.tabs.onUpdated.addListener(onUpdated)
    chrome.tabs.onRemoved.addListener(onRemoved)
  })
}

async function convert(url) {
  const { id } = await chrome.tabs.create({ url, active: false })
  try {
    await Promise.all([loaded(id), chrome.tabs.update(id, { muted: true })])
    return await read(id, true)
  } finally {
    await chrome.tabs.remove(id).catch(() => {})
  }
}

chrome.runtime.onMessage.addListener((message, sender, reply) => {
  if (sender.id !== chrome.runtime.id || sender.frameId !== 0 || !sender.url?.startsWith(WEB)) return
  if (message.type === 'ready') {
    reply(waiting.get(sender.tab.id))
    waiting.delete(sender.tab.id)
  }
  if (message.type === 'convert') {
    const web = /^https?:\/\//i.test(message.url)
    const page = web ? convert(message.url) : Promise.reject(new Error('Not a web address'))
    page.then(reply, () => reply({ type: 'error' }))
    // keeps the channel open for the answer
    return true
  }
})

chrome.action.onClicked.addListener(async (tab) => {
  if (tab.url?.startsWith(WEB)) return
  try {
    const page = await read(tab.id, false)
    const web = await chrome.tabs.create({ url: WEB, index: tab.index + 1, windowId: tab.windowId })
    waiting.set(web.id, page)
  } catch {
    await chrome.action.setBadgeText({ tabId: tab.id, text: '!' })
    await chrome.action.setTitle({ tabId: tab.id, title: 'El navegador no permite leer esta página' })
  }
})
