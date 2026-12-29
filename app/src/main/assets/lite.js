(() => {
  const start = location.pathname.replace(/\/$/, '')
  let on = false, stopped = false, observer, watch
  const valid = () => location.pathname.replace(/\/$/, '') === start

  function quiet(v) {
    if (!valid()) return
    if (!(v instanceof HTMLVideoElement)) return
    v.autoplay = false
    v.preload = 'none'
    if (!v.paused) { v.pause() }
  }

  function stop() {
    stopped = true
    on = false
    observer?.disconnect()
    watch?.disconnect()
  }

  function begin() {
    if (stopped || on || !valid()) return
    on = true
    document.querySelectorAll('video').forEach(quiet)
    // Observa apenas o container principal de vídeos, não o documento inteiro.
    const root = document.querySelector('main,[role=main]') || document.documentElement
    observer = new MutationObserver(rows => {
      if (!valid()) return stop()
      for (const r of rows) {
        for (const n of r.addedNodes) {
          if (n.nodeType !== 1) continue
          if (n.tagName === 'VIDEO') quiet(n)
          else if (n.childElementCount) n.querySelectorAll('video').forEach(quiet)
        }
      }
    })
    observer.observe(root, { childList: true, subtree: true })
    addEventListener('pagehide', stop, { once: true })
  }

  globalThis.repostsLite = { begin, stop, stats: { long: 0, ms: 0, paused: 0 } }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', begin, { once: true })
  } else {
    begin()
  }
})()
