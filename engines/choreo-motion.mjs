/**
 * choreo-motion.mjs — Zero-dependency page-wide tactile feel & wayfinding engine.
 * Never-blank reveals ([data-reveal]), pointer sheen (--mx/--my),
 * scroll progress (--page-scroll / --band-progress), scroll-spy ([data-spy-link]),
 * and smart floating-dock auto-tuck ([data-auto-dock]).
 */
export function mountChoreoMotion(root = document, options = {}) {
  const doc = root.ownerDocument || document;
  const win = doc.defaultView || window;
  const docEl = doc.documentElement;
  const {
    revealSelector = '[data-reveal]', sheenSelector = '[data-sheen]',
    bandSelector = '[data-band]', spySelector = '[data-spy-link]',
    dockSelector = '[data-auto-dock]', staggerMs = 45, maxStaggerMs = 280,
  } = options;

  const reducedMq = win.matchMedia ? win.matchMedia('(prefers-reduced-motion: reduce)') : null;
  const coarseMq = win.matchMedia ? win.matchMedia('(pointer: coarse)') : null;
  let reduced = Boolean(reducedMq && reducedMq.matches);
  const coarse = Boolean(coarseMq && coarseMq.matches);
  let observer = null, sheenOff = [], bands = [], spyLinks = [], spyTargets = [], docks = [], dockOff = [];
  let rafId = 0, lastY = win.scrollY || 0, downAccum = 0, upAccum = 0;

  const reveal = (el, idx = 0) => {
    const delay = reduced ? 0 : Math.min(Math.max(0, idx) * staggerMs, maxStaggerMs);
    el.style.setProperty('--reveal-delay', `${delay}ms`);
    el.setAttribute('data-revealed', 'true');
  };

  const setupReveals = () => {
    if (observer) { observer.disconnect(); observer = null; }
    const nodes = Array.from(root.querySelectorAll(revealSelector));
    if (!nodes.length) return;
    if (reduced || typeof win.IntersectionObserver !== 'function') {
      nodes.forEach((el) => reveal(el, 0));
      return;
    }
    observer = new win.IntersectionObserver((entries) => {
      let i = 0;
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        reveal(e.target, i++);
        observer.unobserve(e.target);
      }
    }, { threshold: 0.08, rootMargin: '0px 0px -4% 0px' });
    for (const el of nodes) if (el.getAttribute('data-revealed') !== 'true') observer.observe(el);
  };

  const clearSheen = () => { sheenOff.forEach((fn) => fn()); sheenOff = []; };
  const setupSheen = () => {
    clearSheen();
    if (reduced || coarse) return;
    for (const el of root.querySelectorAll(sheenSelector)) {
      const onMove = (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--mx', `${Math.round(e.clientX - r.left)}px`);
        el.style.setProperty('--my', `${Math.round(e.clientY - r.top)}px`);
        el.setAttribute('data-sheen-active', 'true');
      };
      const onLeave = () => el.setAttribute('data-sheen-active', 'false');
      el.addEventListener('pointermove', onMove, { passive: true });
      el.addEventListener('pointerleave', onLeave, { passive: true });
      sheenOff.push(() => { el.removeEventListener('pointermove', onMove); el.removeEventListener('pointerleave', onLeave); });
    }
  };

  const setDockHidden = (dock, hide) => {
    if (hide && dock.contains(doc.activeElement)) return;
    if (hide) dock.setAttribute('data-dock-hidden', 'true');
    else dock.removeAttribute('data-dock-hidden');
  };

  const clearDocks = () => { dockOff.forEach((fn) => fn()); dockOff = []; };
  const setupDocks = () => {
    clearDocks();
    docks = Array.from(root.querySelectorAll(dockSelector));
    for (const d of docks) {
      const onFocus = () => setDockHidden(d, false);
      d.addEventListener('focusin', onFocus);
      dockOff.push(() => d.removeEventListener('focusin', onFocus));
      if (reduced) setDockHidden(d, false);
    }
  };

  const updateScroll = () => {
    rafId = 0;
    const vh = Math.max(1, win.innerHeight || docEl.clientHeight || 1);
    const y = Math.max(0, win.scrollY || docEl.scrollTop || 0);
    const scrollH = docEl.scrollHeight || 0;
    const maxY = Math.max(1, scrollH - vh);
    const atBottom = y + vh >= scrollH - 24;
    docEl.style.setProperty('--page-scroll', Math.max(0, Math.min(1, y / maxY)).toFixed(4));
    for (const b of bands) {
      const r = b.getBoundingClientRect();
      b.style.setProperty('--band-progress', Math.max(0, Math.min(1, (vh - r.top) / Math.max(1, vh + r.height))).toFixed(4));
    }
    const dy = y - lastY;
    lastY = y;
    if (dy > 0) { downAccum += dy; upAccum = 0; } else if (dy < 0) { upAccum -= dy; downAccum = 0; }
    for (const d of docks) {
      if (reduced || y <= 120 || atBottom || upAccum > 16) setDockHidden(d, false);
      else if (downAccum > 48) setDockHidden(d, true);
    }
    if (!spyTargets.length) return;
    const anchorY = Math.max(120, vh * 0.3);
    let activeTarget = atBottom ? spyTargets[spyTargets.length - 1] : spyTargets[0];
    if (!atBottom) for (const t of spyTargets) if (t.getBoundingClientRect().top <= anchorY) activeTarget = t;
    const activeId = activeTarget ? activeTarget.id : '';
    for (const item of spyLinks) {
      if (item.target.id === activeId) { item.link.setAttribute('aria-current', 'location'); item.link.setAttribute('data-active', 'true'); }
      else { item.link.removeAttribute('aria-current'); item.link.removeAttribute('data-active'); }
    }
  };

  const onScroll = () => { if (!rafId) rafId = win.requestAnimationFrame(updateScroll); };
  const refresh = () => {
    bands = Array.from(root.querySelectorAll(bandSelector));
    spyLinks = Array.from(root.querySelectorAll(spySelector))
      .map((link) => { const h = link.getAttribute('href') || ''; const t = h.startsWith('#') && h.length > 1 ? doc.getElementById(h.slice(1)) : null; return t ? { link, target: t } : null; })
      .filter(Boolean);
    const seen = new Set();
    spyTargets = spyLinks.map((i) => i.target).filter((t) => (seen.has(t) ? false : (seen.add(t), true)));
    spyTargets.sort((a, b) => (a.compareDocumentPosition(b) & 4 ? -1 : 1));
    setupReveals(); setupSheen(); setupDocks(); updateScroll();
  };
  const onReduced = (e) => { reduced = Boolean(e.matches); refresh(); };
  win.addEventListener('scroll', onScroll, { passive: true });
  win.addEventListener('resize', onScroll, { passive: true });
  if (reducedMq?.addEventListener) reducedMq.addEventListener('change', onReduced);
  refresh();
  return { refresh, destroy() { if (observer) observer.disconnect(); if (rafId) win.cancelAnimationFrame(rafId); clearSheen(); clearDocks(); win.removeEventListener('scroll', onScroll); win.removeEventListener('resize', onScroll); if (reducedMq?.removeEventListener) reducedMq.removeEventListener('change', onReduced); } };
}
