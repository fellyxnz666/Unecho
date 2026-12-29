let lock = Promise.resolve()
const local = chrome.storage.local
const session = chrome.storage.session || chrome.storage.local
let serialLock = Promise.resolve()

chrome.runtime.onMessage.addListener((m, s, reply) => {
  if (!s.tab || s.frameId !== 0 || !s.url?.startsWith('https://www.tiktok.com/')) return
  lock = lock.then(async () => {
    const { job = null } = await local.get('job')
    const { ticket } = await session.get('ticket')
    const tab = s.tab.id
    const rev = job?.rev || ''
    const key = 'unechoOpen:' + tab

    if (m.op === 'openReposts') {
      if (job || m.protocol !== 31 || !/^\/@[\w.]+$/.test(m.who)) return reply({ error: 'FILA_ALTERADA' })
      await session.set({ [key]: { who: m.who, until: Date.now() + 45000 } })
      reply({ pending: true, protocol: 31 }); return
    }
    if (m.op === 'read') {
      const stored = await session.get(key)
      const intent = stored[key]
      if (intent) await session.remove(key)
      const openWho = !job && intent && intent.until > Date.now() && intent.who === new URL(s.url).pathname.replace(/\/$/, '') ? intent.who : null
      const auto = !!(rev && ticket?.rev === rev && ticket.tab === tab && job.urls[job.i] === new URL(s.url).pathname.replace(/\/$/, ''))
      if (ticket?.tab === tab) await session.remove('ticket')
      reply({ job, auto, openWho, canOpen: true, protocol: 31 }); return
    }
    if (m.op !== 'save' || m.protocol !== 31) return reply({ error: 'VERSAO' })
    if (m.rev !== rev) return reply({ error: 'FILA_ALTERADA' })
    await session.remove('ticket')
    const next = m.job
    if (next) {
      next.rev = crypto.randomUUID()
      await local.set({ job: next })
      if (m.go) await session.set({ ticket: { tab, rev: next.rev } })
    } else await local.remove('job')
    reply({ job: next, protocol: 31 })
  }).catch(e => reply({ error: 'STORAGE_' + e.name }))
  return true
})

chrome.tabs.onRemoved.addListener(tab => {
  serialLock = serialLock.then(async () => {
    await session.remove('unechoOpen:' + tab)
    const t = await session.get('ticket')
    if (t.ticket?.tab === tab) await session.remove('ticket')
  }).catch(() => {})
})
