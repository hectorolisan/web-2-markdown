// bridge between the web and the extension
document.documentElement.dataset.web2markdown = chrome.runtime.getManifest().version

addEventListener('message', async ({ source, origin, data }) => {
  if (source !== window || origin !== location.origin || data?.from !== 'web-2-markdown-web') return
  const { id, type, url } = data
  if (type !== 'convert' && type !== 'ready') return
  // a script cannot fake a user gesture: without one, no page is read
  if (type === 'convert' && !navigator.userActivation.isActive) return
  let reply
  try {
    reply = await chrome.runtime.sendMessage({ type, url: String(url) })
  } catch {
    // extension updated or removed while this tab was open
    reply = { type: 'error' }
  }
  if (reply) postMessage({ from: 'web-2-markdown-extension', id, ...reply }, location.origin)
})
