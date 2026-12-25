/**
 * choreo-motion.mjs — Zero-dependency page-wide tactile feel & wayfinding engine.
 * Never-blank reveals ([data-reveal]), pointer sheen (--mx/--my),
 * scroll progress (--page-scroll / --band-progress), and scroll-spy ([data-spy-link]).
 */
export function mountChoreoMotion(root = document, options = {}) {
  const doc = root.ownerDocument || document;
  const win = doc.defaultView || window;
  const docEl = doc.documentElement;
  const {
    revealSelector = '[data-reveal]', sheenSelector = '[data-sheen]',
    bandSelector = '[data-band]', spySelector = '[data-spy-link]',
    staggerMs = 45, maxStaggerMs = 280,
  } = options;

  const reducedMq = win.matchMedia ? win.matchMedia('(prefers-reduced-motion: reduce)') : null;
  const coarseMq = win.matchMedia ? win.matchMedia('(pointer: coarse)') : null;
  let reduced = Boolean(reducedMq && reducedMq.matches);
  const coarse = Boolean(coarseMq && coarseMq.matches);
  let observer = null;
  let sheenOff = [];
  let bands = [];
  let spyLinks = [];
  let rafId = 0;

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
    observer = new win.IntersectionObserver(
      (entries) => {
        let i = 0;
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          reveal(entry.target, i++);
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -4% 0px' },
    );
    for (const el of nodes) {
      if (el.getAttribute('data-revealed') !== 'true') observer.observe(el);
    }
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
      sheenOff.push(() => {
        el.removeEventListener('pointermove', onMove);
        el.removeEventListener('pointerleave', onLeave);
      });
    }
  };

  const updateScroll = () => {
    rafId = 0;
    const vh = Math.max(1, win.innerHeight || docEl.clientHeight || 1);
    const maxY = Math.max(1, (docEl.scrollHeight || 0) - vh);
    docEl.style.setProperty('--page-scroll', Math.max(0, Math.min(1, (win.scrollY || 0) / maxY)).toFixed(4));
    for (const b of bands) {
      const r = b.getBoundingClientRect();
      b.style.setProperty('--band-progress', Math.max(0, Math.min(1, (vh - r.top) / Math.max(1, vh + r.height))).toFixed(4));
    }
    if (!spyLinks.length) return;
    const anchorY = vh * 0.34;
    let active = null;
    let best = Infinity;
    for (const item of spyLinks) {
      const r = item.target.getBoundingClientRect();
      if (r.top <= anchorY && r.bottom >= 0) { active = item; break; }
      const d = Math.abs(r.top - anchorY);
      if (d < best) { best = d; active = item; }
    }
    for (const item of spyLinks) {
      if (item === active) { item.link.setAttribute('aria-current', 'location'); item.link.setAttribute('data-active', 'true'); }
      else { item.link.removeAttribute('aria-current'); item.link.removeAttribute('data-active'); }
    }
  };

  const onScroll = () => { if (!rafId) rafId = win.requestAnimationFrame(updateScroll); };
  const refresh = () => {
    bands = Array.from(root.querySelectorAll(bandSelector));
    spyLinks = Array.from(root.querySelectorAll(spySelector))
      .map((link) => {
        const href = link.getAttribute('href') || '';
        const target = href.startsWith('#') && href.length > 1 ? doc.getElementById(href.slice(1)) : null;
        return target ? { link, target } : null;
      })
      .filter(Boolean);
    setupReveals();
    setupSheen();
    updateScroll();
  };
  const onReduced = (e) => { reduced = Boolean(e.matches); refresh(); };

  win.addEventListener('scroll', onScroll, { passive: true });
  win.addEventListener('resize', onScroll, { passive: true });
  if (reducedMq?.addEventListener) reducedMq.addEventListener('change', onReduced);
  refresh();

  return {
    refresh,
    destroy() {
      if (observer) observer.disconnect();
      if (rafId) win.cancelAnimationFrame(rafId);
      clearSheen();
      win.removeEventListener('scroll', onScroll);
      win.removeEventListener('resize', onScroll);
      if (reducedMq?.removeEventListener) reducedMq.removeEventListener('change', onReduced);
    },
  };
}
