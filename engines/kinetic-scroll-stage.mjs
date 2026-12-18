// Kinetic scroll stage choreography engine (compositor-safe, <= 140 lines)
export function mountScrollStage(container, options = {}) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const parallaxEls = Array.from(container.querySelectorAll('[data-kinetic-parallax]'));
  const maskEls = Array.from(container.querySelectorAll('[data-kinetic-mask]'));
  const chapterEls = Array.from(container.querySelectorAll('[data-kinetic-chapter]'));
  const onChapterChange = typeof options.onChapterChange === 'function' ? options.onChapterChange : null;

  if (reduced) {
    container.style.setProperty('--stage-progress', '1');
    for (const el of parallaxEls) el.style.transform = '';
    for (const el of maskEls) { el.style.clipPath = 'none'; el.style.opacity = '1'; }
    for (const el of chapterEls) el.dataset.active = 'true';
    if (onChapterChange && chapterEls.length > 0) onChapterChange(0, chapterEls[0]);
    return { destroy() {} };
  }

  let raf = null;
  let activeIdx = -1;

  const update = () => {
    raf = null;
    const vh = window.innerHeight || 900;
    const rect = container.getBoundingClientRect();
    const total = Math.max(1, rect.height + vh);
    const stageProg = Math.max(0, Math.min(1, (vh - rect.top) / total));
    container.style.setProperty('--stage-progress', stageProg.toFixed(4));

    const maxDrift = vh * 0.12;
    for (const el of parallaxEls) {
      const targetPx = Number.parseFloat(el.dataset.kineticParallax || '0') || 0;
      const clampedPx = Math.max(-maxDrift, Math.min(maxDrift, targetPx));
      const r = el.getBoundingClientRect();
      const itemProg = Math.max(0, Math.min(1, (vh - r.top) / (vh + Math.max(1, r.height))));
      const shift = (itemProg - 0.5) * 2 * clampedPx;
      el.style.setProperty('--item-progress', itemProg.toFixed(4));
      el.style.transform = `translate3d(0, ${shift.toFixed(2)}px, 0)`;
    }

    for (const el of maskEls) {
      const r = el.getBoundingClientRect();
      const reveal = Math.max(0, Math.min(1, (vh - r.top) / (vh * 0.65)));
      const insetBottom = ((1 - reveal) * 18).toFixed(2);
      el.style.setProperty('--item-progress', reveal.toFixed(4));
      el.style.clipPath = reveal >= 0.99 ? 'none' : `inset(0 0 ${insetBottom}% 0)`;
    }

    if (chapterEls.length > 0) {
      const center = vh * 0.45;
      let bestIdx = 0;
      let bestDist = Infinity;
      chapterEls.forEach((el, idx) => {
        const r = el.getBoundingClientRect();
        const dist = Math.abs(r.top + r.height * 0.5 - center);
        if (dist < bestDist) { bestDist = dist; bestIdx = idx; }
      });
      if (bestIdx !== activeIdx) {
        activeIdx = bestIdx;
        chapterEls.forEach((el, i) => { el.dataset.active = String(i === bestIdx); });
        if (onChapterChange) onChapterChange(bestIdx, chapterEls[bestIdx]);
      }
    }
  };

  const schedule = () => {
    if (!raf) raf = window.requestAnimationFrame(update);
  };

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  update();

  return {
    refresh: schedule,
    destroy() {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    },
  };
}
