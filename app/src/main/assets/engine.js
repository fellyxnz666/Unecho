(() => {
  'use strict';

  const Bridge = window.UnechoBridge;
  if (!Bridge) return;

  // Portado diretamente da Unecho-1.7.sh (sem Shadow DOM, sem Base64, sem worker33.js)
  const wait = (n) => new Promise((r) => setTimeout(r, n));
  const path = () => location.pathname.replace(/\/$/, '');
  const norm = (t) => (t || '').trim().toLowerCase().replace(/\s+/g, ' ');
  const visible = (e) => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility === 'visible' && getComputedStyle(e).opacity !== '0';
  const shown = (e) => {
    if (!e || !e.getBoundingClientRect) return false;
    const r = e.getBoundingClientRect();
    return visible(e) && r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth;
  };
  const all = (q) => [...document.querySelectorAll(q)].filter(shown);
  const one = (a) => (a.length === 1 ? a[0] : null);
  const profile = /^\/@[\w.]+$/;
  const vid = /^\/@[\w.]+\/video\/(\d+)$/;

  const repostName = /^(reposts?|republicados|republicações|republicações de vídeos|repostagens|republicaciones)$/;
  const removeRx = /^(remove (your )?repost|undo repost|remover (a |sua )?republicação|desfazer republicação|remover republicado)$/;
  const addRx = /^(repost|republicar)$/;
  const badgeRx = /^(you reposted|você republicou|republicado por você)$/;
  const controls = 'button,[role=button],[role=menuitem],[data-e2e=share-repost],[data-e2e=video-share-repost]';

  let paused = false;
  let scanning = false;

  const log = (stage, msg = '') => {
    try { Bridge.log(String(stage), String(msg)); } catch (_) {}
  };

  const getJob = () => {
    try {
      const obj = JSON.parse(Bridge.getStateJson() || '{}');
      return obj && Array.isArray(obj.urls) ? obj : null;
    } catch (_) {
      return null;
    }
  };

  const saveJob = (job) => {
    try { Bridge.saveStateJson(JSON.stringify(job)); } catch (_) {}
  };

  const currentUrl = (job) => job.urls[job.i];

  const summaryOf = (job) =>
    `${job.ok || 0} pela tela • ${job.manual || 0} manuais • ${job.likely || 0} prováveis • ${job.doubt || 0} sem confirmação • ${Math.max(0, job.urls.length - (job.i || 0))} restantes`;

  function quiet(e) {
    if (e.target && e.target.tagName === 'VIDEO') {
      e.target.autoplay = false;
      e.target.preload = 'none';
      e.target.muted = true;
      e.target.pause();
    }
  }

  function quietAll() {
    document.querySelectorAll('video').forEach((v) => quiet({ target: v }));
  }

  function owner() {
    const links = document.querySelectorAll('a[href*="/@"]:not([href*="/video/"])');
    const names = new Set();
    for (const a of links) {
      if (
        typeof a.pathname === 'string' &&
        a.origin === location.origin &&
        profile.test(a.pathname.replace(/\/$/, '')) &&
        visible(a) &&
        (
          a.matches('[data-e2e="nav-profile"]') ||
          a.closest('[data-e2e="nav-profile"]') ||
          a.querySelector('[data-e2e="nav-profile"]') ||
          /^(profile|perfil)$/.test(norm(a.innerText || a.getAttribute('aria-label')))
        )
      ) {
        names.add(a.pathname.replace(/\/$/, ''));
      }
    }
    if (
      !names.size &&
      profile.test(path()) &&
      all('[data-e2e=edit-profile-entrance],button').some((e) => /^(edit profile|editar perfil)$/.test(norm(e.innerText)))
    ) {
      return path();
    }
    return one([...names]);
  }

  function barrier() {
    if (all('iframe[src*="captcha"],[id*="captcha" i],[data-e2e*="captcha" i],[role=alertdialog],[aria-modal=true]').length) {
      return 'Verificação ou janela modal aberta.';
    }
    if (all('[role=dialog]').some((d) => /log in|entrar|verify|verifique|captcha|sign in|too many|limite/i.test(d.innerText))) {
      return 'Confira login ou verificação.';
    }
    return '';
  }

  function repostTab() {
    const nodes = document.querySelectorAll('[data-e2e="repost-tab"],[data-e2e="reposts-tab"],[data-e2e="repost-text"],[role="tab"],[role="tablist"] button,main button,main [role="button"]');
    const hits = new Set();
    for (const n of nodes) {
      if (!visible(n)) continue;
      const known = /^reposts?-tab$/.test(n.dataset.e2e || '');
      if (!known && !repostName.test(norm(n.innerText || n.getAttribute('aria-label')))) continue;
      const t = n.closest('[role=tab]') || n.closest('[data-e2e=repost-tab],[data-e2e=reposts-tab]') || n.closest('button') || n;
      if (!known && !t.closest('[role=tab],[role=tablist]') && !/repost-text/.test(n.dataset.e2e || '') && !/^reposts$|^republicados$|^republicações$/.test(norm(n.innerText))) {
        continue;
      }
      hits.add(t);
    }
    return one([...hits]);
  }

  function displayed(n) {
    return !!n && visible(n) && !n.closest('[hidden],[aria-hidden=true]');
  }

  function gridFor(t) {
    const id = t.getAttribute('aria-controls');
    const linked = id && document.getElementById(id);
    if (linked) return displayed(linked) ? linked : null;
    const pick = (sel) => [...document.querySelectorAll(sel)].filter(displayed);
    for (const sel of [
      '[data-e2e="repost-item-list"],[data-e2e="repost-list"],[data-e2e="user-repost-item-list"]',
      '[role=tabpanel]',
      '[data-e2e="user-post-item-list"]',
      'main,[role=main]'
    ]) {
      const list = pick(sel);
      if (list.length) return one(list);
    }
    return null;
  }

  function underline(t) {
    const r = t.getBoundingClientRect();
    if (!r.width || !r.height || !t.parentElement) return null;
    const line = (n) => {
      const s = getComputedStyle(n);
      return parseFloat(s.borderBottomWidth) >= 1.5 && s.borderBottomStyle !== 'none' && s.borderBottomColor !== 'rgba(0, 0, 0, 0)';
    };
    const siblings = [...t.parentElement.children].filter((n) => n !== t && displayed(n));
    if (line(t) && !siblings.some(line)) return true;
    for (const n of siblings) {
      const b = n.getBoundingClientRect();
      if (b.height < 1 || b.height > 5 || b.width < r.width * 0.45 || b.width > r.width * 1.6 || Math.abs(b.top - r.bottom) > 7) continue;
      if (getComputedStyle(n).backgroundColor === 'rgba(0, 0, 0, 0)') continue;
      if (Math.abs(b.left + b.width / 2 - r.left - r.width / 2) < r.width * 0.25) return true;
    }
    return null;
  }

  function state(t) {
    const a = t.getAttribute('aria-selected') ?? t.getAttribute('aria-pressed');
    if (a !== null) return a === 'true';
    if (t.dataset.state === 'inactive' || t.dataset.active === 'false') return false;
    if (
      t.dataset.state === 'active' ||
      t.dataset.state === 'selected' ||
      t.getAttribute('aria-current') === 'page' ||
      t.getAttribute('aria-current') === 'true' ||
      t.dataset.active === 'true' ||
      t.classList.contains('active')
    ) return true;
    const row = t.closest('[role=tablist]') || t.parentElement;
    if (row && [...row.querySelectorAll('[role=tab],[data-e2e$="-tab"]')].some((n) => n !== t && !n.contains(t) && !t.contains(n) && displayed(n) && (n.getAttribute('aria-selected') === 'true' || n.dataset.state === 'active' || n.dataset.active === 'true'))) {
      return false;
    }
    const panel = gridFor(t);
    if (panel && (t.getAttribute('aria-controls') === panel.id || /^(user-)?repost(-item)?-list$/.test(panel.dataset.e2e || ''))) return true;
    return underline(t);
  }

  const cards = (g) =>
    g ? [...g.querySelectorAll('a[href]')].filter((a) => a.origin === location.origin && vid.test(a.pathname.replace(/\/$/, '')) && visible(a) && !a.closest('[hidden],[aria-hidden=true]')) : [];

  async function navigateReposts(expected) {
    if (scanning) return;
    paused = false;
    log('status', 'Localizando seu perfil…');
    let who;
    for (let i = 0; i < 32 && !paused; i++) {
      if (barrier()) {
        log('error', 'Confira login ou aviso do TikTok.');
        return;
      }
      who = owner();
      if (who) break;
      await wait(250);
    }
    if (paused) return;
    if (!who || (expected && who !== expected)) {
      log('error', 'Abra seu perfil e tente novamente.');
      return;
    }
    if (path() !== who) {
      if (expected) {
        log('error', 'O perfil mudou. Leitura cancelada.');
        return;
      }
      Bridge.setPendingReadJson(JSON.stringify({ who, until: Date.now() + 45000 }));
      log('status', 'Abrindo seu perfil…');
      Bridge.navigateTo(who);
      return;
    }
    log('status', 'Abrindo aba Republicados…');
    let clicked = false, previous = new Set(), since = 0, last = '';
    const ready = (g) => displayed(g) && !g.closest('[aria-busy=true]') && !g.querySelector('[aria-busy=true]');
    for (let i = 0; i < 64 && !paused; i++) {
      if (path() !== who || barrier() || owner() !== who) {
        log('error', 'Perfil mudou ou apareceu aviso.');
        return;
      }
      const t = repostTab();
      if (t) {
        const active = state(t), grid = gridFor(t), now = cards(grid);
        if (active !== true && !clicked) {
          previous = new Set(cards(document.querySelector('main,[role=main]') || grid).map((a) => a.pathname));
          clicked = true;
          t.click();
          await wait(250);
          continue;
        }
        const changed = !clicked || !previous.size || (now.length > 0 && now.every((a) => !previous.has(a.pathname)));
        const sig = `${now.length}|${now.slice(0, 5).map((a) => a.pathname).join('|')}`;
        if (ready(grid) && active !== false && now.length) {
          if (!since || last !== sig) { since = Date.now(); last = sig; }
          if (active === true && changed && Date.now() - since >= 500) {
            return scan(who, false);
          }
          if (Date.now() - since >= 1800) {
            return scan(who, true);
          }
        } else {
          since = 0;
        }
      } else {
        since = 0;
      }
      await wait(250);
    }
    log('error', 'Aba Republicados não confirmada.');
  }

  async function scan(who, manual = false) {
    scanning = true;
    log('scan', 'Início da leitura');
    let switched = false;
    const watch = (e) => {
      const tab = e.target.closest?.('[role=tab],[data-e2e$="-tab"],[role=tablist] button');
      if (tab && tab !== repostTab()) switched = true;
    };
    document.addEventListener('click', watch, true);
    try {
      const validGrid = () => {
        if (switched || path() !== who || barrier() || owner() !== who) return null;
        const tab = repostTab();
        if (!tab) return null;
        const active = state(tab);
        if (active === false || (!manual && active !== true)) return null;
        return gridFor(tab);
      };

      let scroll, logged = 0, root, endAt = 0, lastFull = 0;
      const list = new Map(), dirty = new Set(), started = performance.now();
      const observer = new MutationObserver((records) => {
        for (const r of records) {
          if (r.type === 'attributes') dirty.add(r.target);
          else for (const n of r.addedNodes) if (n.nodeType === 1) dirty.add(n);
        }
      });

      try {
        for (;;) {
          if (paused) break;
          const grid = validGrid();
          if (!grid) {
            log('error', barrier() || 'Aba ou perfil mudou.');
            return;
          }
          const before = list.size, now = performance.now();
          if (grid !== root) {
            observer.disconnect();
            root = grid;
            dirty.clear();
            scroll = null;
            endAt = 0;
            lastFull = 0;
            observer.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['href', 'hidden', 'aria-hidden'] });
          }

          const candidates = new Set();
          // Otimização sobre a 1.7: só faz querySelectorAll completo se não houver mutação pendente no fim ou na primeira passada
          if (!lastFull || (endAt && now - endAt >= 3950)) {
            grid.querySelectorAll('a[href]').forEach((a) => candidates.add(a));
            lastFull = now;
          } else {
            for (const n of dirty) {
              if (!grid.contains(n)) continue;
              if (n.matches('a[href]')) candidates.add(n);
              if (n.childElementCount) n.querySelectorAll('a[href]').forEach((a) => candidates.add(a));
            }
          }
          dirty.clear();

          for (const a of candidates) {
            if (typeof a.pathname !== 'string' || a.origin !== location.origin) continue;
            const p = a.pathname.replace(/\/$/, ''), id = vid.exec(p)?.[1];
            if (!id || (list.has(id) && scroll?.isConnected) || !displayed(a)) continue;
            if (!list.has(id)) list.set(id, p);
            if (!scroll?.isConnected) {
              let x = a.parentElement;
              while (x && !(x.scrollHeight > x.clientHeight + 5 && /auto|scroll/.test(getComputedStyle(x).overflowY))) x = x.parentElement;
              scroll = x || document.scrollingElement || document.documentElement;
              scroll.scrollTop = 0;
            }
          }

          if (list.size - logged >= 20 || (!logged && list.size)) {
            logged = list.size;
            log('status', `${logged} vídeos encontrados…`);
          }
          const old = scroll?.scrollTop;
          if (scroll) scroll.scrollTop += Math.max(150, scroll.clientHeight * 0.8);
          const moving = scroll && Math.abs(scroll.scrollTop - old) >= 2;
          if (moving || list.size !== before) endAt = 0;
          else if (!endAt) endAt = now;
          const loading = grid.closest('[aria-busy=true]') || grid.querySelector('[aria-busy=true],[role=progressbar]');
          if (endAt && now - endAt >= 4000 && (!loading || now - endAt >= 12000)) break;
          await wait(moving ? 160 : endAt ? 380 : 220);
        }
      } finally {
        observer.disconnect();
      }

      log('scan', `Fim: ${list.size} vídeos em ${Math.round(performance.now() - started)} ms`);
      Bridge.reportScannedUrls(who, JSON.stringify([...list.values()]));
    } finally {
      scanning = false;
      document.removeEventListener('click', watch, true);
    }
  }

  function marker() {
    return one([...document.querySelectorAll('span,div,p,strong,button')].filter(
      (e) => e.childElementCount < 4 && badgeRx.test(norm(e.textContent)) && ![...e.children].some((c) => badgeRx.test(norm(c.textContent))) && shown(e)
    ));
  }

  function labels(b) {
    return [b.title, b.getAttribute('aria-label'), b.innerText, ...[...b.querySelectorAll('[aria-label],title')].map((e) => e.getAttribute('aria-label') || e.textContent)].map(norm);
  }

  function named(rx) {
    return [...new Set(all(controls).filter((b) => {
      if (b.matches(':disabled,[aria-disabled=true]') || b.closest('aside,[role=complementary]')) return false;
      const text = labels(b);
      return text.some((t) => rx.test(t)) && !text.some((t) => (rx === removeRx ? addRx : removeRx).test(t));
    }).map((b) => b.closest('button,[role=menuitem]') || b))];
  }

  function near(m) {
    if (!m) return null;
    const a = m.getBoundingClientRect();
    return one(all(controls + ',svg').filter((e) => {
      const r = e.getBoundingClientRect();
      return r.left >= a.right - 3 && r.left - a.right < 42 && r.width <= 66 && Math.abs(r.top + r.height / 2 - a.top - a.height / 2) < 17 && !e.matches(':disabled,[aria-disabled=true]');
    }).map((e) => e.closest(controls) || e).filter((e, i, l) => l.indexOf(e) === i));
  }

  function hover(e) {
    if (!e) return;
    const r = e.getBoundingClientRect();
    for (const type of ['pointerover', 'mouseover', 'mouseenter', 'mousemove']) {
      const EventClass = type === 'pointerover' ? PointerEvent : MouseEvent;
      e.dispatchEvent(new EventClass(type, { view: window, bubbles: type !== 'mouseenter', clientX: r.x + r.width / 2, clientY: r.y + r.height / 2 }));
    }
  }

  function tip(rx, b) {
    if (!b) return false;
    const r = b.getBoundingClientRect();
    return [...document.querySelectorAll('[role=tooltip],[class*=tooltip i],span,div')].some((e) => {
      if (e.childElementCount > 2 || !rx.test(norm(e.textContent)) || !shown(e)) return false;
      const t = e.getBoundingClientRect();
      return Math.abs(t.x + t.width / 2 - r.x - r.width / 2) < 46 && Math.abs(t.y + t.height / 2 - r.y - r.height / 2) < 70;
    });
  }

  function target(m) {
    if (!m) return null;
    const choices = named(removeRx);
    if (choices.length) return one(choices);
    const b = near(m);
    return b && tip(removeRx, b) && !labels(b).some((t) => addRx.test(t)) ? b : null;
  }

  function removalNotice() {
    const matches = /^(repost removed|repost successfully removed|republicação removida|republicação removida com sucesso)[.!]?$/i;
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (n.length > 55 || !matches.test(norm(n.nodeValue))) continue;
      const e = n.parentElement;
      if (e && !e.closest('a,button,[contenteditable],[data-e2e*=comment],[data-e2e*=desc]') && matches.test(norm(e.textContent)) && shown(e)) return true;
    }
    return false;
  }

  async function run() {
    const job = getJob();
    if (!job || !job.running || paused) return;
    if (job.phase === 'sent') {
      Bridge.reportUncertain('Último clique incerto no item ' + (job.i + 1) + '.');
      return;
    }
    if (currentUrl(job) !== path()) {
      Bridge.navigateTo(currentUrl(job));
      return;
    }

    document.addEventListener('play', quiet, true);
    quietAll();
    const nav = performance.getEntriesByType('navigation')[0];
    if (nav) log('timing', `ttfb=${Math.round(nav.responseStart)}ms dom=${Math.round(nav.domContentLoadedEventEnd)}ms`);

    const begun = performance.now();
    let last, why = 'Aguardando página', hovered;

    for (let i = 0; i < 35; i++) {
      await wait(last ? 120 : i === 0 ? 40 : i < 4 ? 200 : 480);
      if (paused || path() !== currentUrl(job)) return;
      const reason = barrier();
      if (reason) { log('error', reason); return; }
      const who = owner();
      if (who !== job.who) {
        if (who) { log('error', 'A conta mudou.'); return; }
        why = 'Não identifiquei o perfil.';
        continue;
      }
      const m = marker(), b = target(m);
      if (!b) {
        last = null;
        why = !m ? 'Não identifiquei o selo You reposted.' : 'Selo encontrado sem botão Remove repost.';
        const icon = near(m);
        if (icon && icon !== hovered) { hovered = icon; hover(icon); }
        if (i === 16 && m && !named(removeRx).length) hover(one(all('[data-e2e=share-icon],[data-e2e=browse-share-icon]')));
        continue;
      }
      if (last !== b) { last = b; continue; }

      const previous = named(addRx);
      const svg = b instanceof SVGElement;
      if (!svg && typeof b.click !== 'function') {
        Bridge.reportUncertain('Controle incompatível no item ' + (job.i + 1));
        return;
      }

      const priorPhase = job.phase;
      job.phase = 'sent';
      saveJob(job);
      if (paused || path() !== currentUrl(job) || owner() !== job.who || barrier() || target(marker()) !== b) {
        job.phase = priorPhase;
        saveJob(job);
        return;
      }

      const active = all('video').sort((x, y) => y.clientWidth * y.clientHeight - x.clientWidth * x.clientHeight)[0];
      const source = active?.currentSrc;
      const hadBadge = m.isConnected && shown(m);
      const priorNotice = removalNotice();
      const clickedAt = performance.now();

      if (svg) {
        const box = b.getBoundingClientRect();
        b.dispatchEvent(new MouseEvent('click', {
          bubbles: true, cancelable: true, composed: true, view: window, button: 0, detail: 1,
          clientX: box.left + box.width / 2, clientY: box.top + box.height / 2
        }));
      } else {
        b.click();
      }

      log('click', `Item ${job.i + 1} enviado (${Math.round(clickedAt - begun)} ms)`);
      let stable = 0, gone = 0, notice = false;

      // Correção da Unecho-1.7.sh: observa removalNotice() durante TODO o loop (sem corte j < 6)
      for (let j = 0; j < 22; j++) {
        await wait(j === 0 ? 100 : j < 3 ? 180 : 480);
        if (path() !== currentUrl(job) || barrier() || owner() !== job.who) break;
        if (!notice && !priorNotice && removalNotice()) {
          notice = true;
          log('toast', 'Aviso de remoção detectado');
        }
        if ((j === 6 || j === 12) && b.isConnected) hover(b);

        const after = named(addRx);
        const changed = (after.length === 1 && !previous.includes(after[0])) || (b.isConnected && shown(b) && tip(addRx, b));
        const clearState = !marker() && !named(removeRx).length && !all('[role=tooltip]').some((e) => removeRx.test(norm(e.textContent)));
        stable = changed && clearState ? stable + 1 : 0;

        const sameVideo = active?.isConnected && shown(active) && active.currentSrc === source && !active.error;
        const disappeared = hadBadge && !m.isConnected && !b.isConnected && clearState && sameVideo;
        gone = disappeared ? gone + 1 : 0;

        const notified = notice && gone >= 3;
        if (stable >= 3 || gone >= 9 || notified) {
          const confirmed = stable >= 3 || notified;
          if (confirmed) job.ok = (job.ok || 0) + 1;
          else job.likely = (job.likely || 0) + 1;

          await wait(1000);
          if (path() !== currentUrl(job) || owner() !== job.who || barrier() || marker() || named(removeRx).length) {
            if (confirmed) job.ok--; else job.likely--;
            saveJob(job);
            Bridge.reportUncertain('A tela mudou após a confirmação do item ' + (job.i + 1) + '.');
            return;
          }

          log('ok', `Item ${job.i + 1} concluído (${confirmed ? 'tela' : 'provável'}) em ${Math.round(performance.now() - clickedAt)} ms`);
          job.i++;
          job.phase = 'ready';
          if (job.i >= job.urls.length) {
            Bridge.clearJob(summaryOf(job));
            return;
          }
          saveJob(job);
          if (!paused) Bridge.navigateTo(currentUrl(job));
          return;
        }
      }

      Bridge.reportUncertain('Sem confirmação pela tela no item ' + (job.i + 1) + '.');
      return;
    }

    Bridge.reportUncertain(why + ' Nenhum clique no item ' + (job.i + 1) + '.');
  }

  function advanceWith(field) {
    const job = getJob();
    if (!job) return;
    job[field] = (job[field] || 0) + 1;
    job.i = (job.i || 0) + 1;
    job.phase = 'ready';
    job.running = true;
    paused = false;
    if (job.i >= job.urls.length) {
      Bridge.clearJob(summaryOf(job));
      return;
    }
    saveJob(job);
    Bridge.navigateTo(currentUrl(job));
  }

  window.UnechoEngine = {
    navigateReposts,
    pauseBatch: () => {
      paused = true;
      const job = getJob();
      if (job) {
        job.running = false;
        saveJob(job);
      }
    },
    confirmManualAndNext: () => advanceWith('manual'),
    markDoubtAndNext: () => advanceWith('doubt'),
    onPageReady: () => {
      quietAll();
      const job = getJob();
      if (job && job.running && job.phase === 'ready') {
        run();
        return;
      }
      try {
        const intent = JSON.parse(Bridge.getPendingReadJson() || '{}');
        if (intent && intent.who) {
          Bridge.clearPendingRead();
          if (intent.until > Date.now() && intent.who === path() && profile.test(path())) {
            navigateReposts(intent.who);
          }
        }
      } catch (_) {}
    }
  };
})();
