const N = window.unechoNative
let seq = 0
const calls = new Map()
const timeouts = new Map()

N.onmessage = e => {
  try { const m = JSON.parse(e.data); const cb = calls.get(m.id); if (cb) cb(m) } catch {}
}

const call = o => new Promise((res, rej) => {
  const id = ++seq
  let settled = false
  const end = m => {
    if (settled) return
    settled = true
    clearTimeout(timeouts.get(id))
    timeouts.delete(id)
    calls.delete(id)
    m?.ok ? res(m) : rej(new Error('bridge'))
  }
  const t = setTimeout(end, 5000)
  timeouts.set(id, t)
  calls.set(id, end)
  N.postMessage(JSON.stringify({ ...o, id }))
})

const area = a => ({
  get: async key => {
    const { value } = await call({ op: 'get', area: a, key })
    return value == null ? {} : { [key]: JSON.parse(value) }
  },
  set: async o => {
    for (const [key, v] of Object.entries(o)) {
      await call({ op: 'set', area: a, key, value: JSON.stringify(v) })
    }
  },
  remove: async key => {
    await call({ op: 'remove', area: a, key })
  }
})

let listener
const chrome = {
  saveLog: value => call({ op: 'log', value }),
  storage: {
    local: area('local'),
    session: area('session')
  },
  tabs: { onRemoved: { addListener() {} } },
  runtime: {
    onMessage: {
      addListener: f => { listener = f }
    },
    sendMessage: m => new Promise(r => listener?.(m, { tab: { id: 1 }, frameId: 0, url: location.href }, r))
  }
}
