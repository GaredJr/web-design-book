export function prefersReducedMotion() {
  return typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function createManagedLoop(canvas, drawFrame, { maxDpr = 2 } = {}) {
  const reduced = prefersReducedMotion();
  let rafId = 0;
  let visible = true;
  let width = 1;
  let height = 1;
  let dpr = 1;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    const rect = canvas.getBoundingClientRect();
    width = Math.max(1, Math.floor(rect.width));
    height = Math.max(1, Math.floor(rect.height));
    canvas.width = Math.max(1, Math.floor(width * dpr));
    canvas.height = Math.max(1, Math.floor(height * dpr));
  }

  function tick(now) {
    if (!visible || document.hidden) return;
    drawFrame({ time: now * 0.001, width, height, dpr });
    if (!reduced) rafId = requestAnimationFrame(tick);
  }

  const ro = new ResizeObserver(() => {
    resize();
    if (reduced) drawFrame({ time: 0, width, height, dpr });
  });
  const io = new IntersectionObserver(([entry]) => {
    visible = Boolean(entry?.isIntersecting);
    if (visible && !reduced && !document.hidden) rafId = requestAnimationFrame(tick);
    else cancelAnimationFrame(rafId);
  });
  const onVis = () => {
    if (document.hidden) cancelAnimationFrame(rafId);
    else if (visible && !reduced) rafId = requestAnimationFrame(tick);
  };

  ro.observe(canvas);
  io.observe(canvas);
  document.addEventListener('visibilitychange', onVis);
  resize();
  if (reduced) drawFrame({ time: 0, width, height, dpr });
  else rafId = requestAnimationFrame(tick);

  return () => {
    cancelAnimationFrame(rafId);
    ro.disconnect();
    io.disconnect();
    document.removeEventListener('visibilitychange', onVis);
  };
}

export function bindDismissibleOverlay(trigger, panel, { onOpen, onClose } = {}) {
  const setClosed = (restoreFocus) => {
    panel.hidden = true;
    panel.inert = true;
    panel.setAttribute('aria-hidden', 'true');
    trigger.setAttribute('aria-expanded', 'false');
    onClose?.();
    if (restoreFocus) trigger.focus();
  };

  const open = () => {
    panel.hidden = false;
    panel.inert = false;
    panel.setAttribute('aria-hidden', 'false');
    trigger.setAttribute('aria-expanded', 'true');
    onOpen?.();
  };

  const onTriggerClick = () => (panel.hidden ? open() : setClosed(true));
  const onKeyDown = (e) => { if (e.key === 'Escape' && !panel.hidden) setClosed(true); };
  const onDocClick = (e) => {
    if (!panel.hidden && !panel.contains(e.target) && !trigger.contains(e.target)) {
      setClosed(false);
    }
  };

  setClosed(false);
  trigger.addEventListener('click', onTriggerClick);
  document.addEventListener('keydown', onKeyDown);
  document.addEventListener('click', onDocClick);

  return {
    open,
    close: () => setClosed(true),
    destroy() {
      trigger.removeEventListener('click', onTriggerClick);
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('click', onDocClick);
    },
  };
}

export function bindBoundedParallax(stage, { maxDeg = 4.5 } = {}) {
  if (prefersReducedMotion()) return () => {};
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return () => {};
  let rafId = 0;

  const onMove = (e) => {
    cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(() => {
      const r = stage.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / Math.max(1, r.width) - 0.5) * 2;
      const ny = ((e.clientY - r.top) / Math.max(1, r.height) - 0.5) * 2;
      stage.style.transform = `perspective(900px) rotateX(${(-ny * maxDeg).toFixed(2)}deg) rotateY(${(nx * maxDeg).toFixed(2)}deg)`;
    });
  };
  const onLeave = () => {
    cancelAnimationFrame(rafId);
    stage.style.transform = '';
  };

  stage.addEventListener('pointermove', onMove);
  stage.addEventListener('pointerleave', onLeave);
  return () => {
    cancelAnimationFrame(rafId);
    stage.removeEventListener('pointermove', onMove);
    stage.removeEventListener('pointerleave', onLeave);
  };
}
