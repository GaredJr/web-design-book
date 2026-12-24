/**
 * canvas-viz-stage.mjs — Zero-dependency HiDPI 2D <canvas> interactive stage engine.
 * Invariants: dpr <= 2, ResizeObserver, IntersectionObserver + visibilitychange sleep,
 * spring-damped pointer scrub, single static render under prefers-reduced-motion.
 */
export const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const snapPx = (v) => Math.round(v) + 0.5;

export function mountCanvasStage(canvas, options = {}) {
  if (!canvas || typeof canvas.getContext !== 'function') return { destroy() {}, renderOnce() {}, setPaused() {} };
  const ctx = canvas.getContext('2d', { alpha: options.alpha !== false });
  if (!ctx) return { destroy() {}, renderOnce() {}, setPaused() {} };

  const draw = typeof options.draw === 'function' ? options.draw : () => {};
  const onResize = typeof options.onResize === 'function' ? options.onResize : null;
  const maxDpr = clamp(Number(options.maxDpr) || 2, 1, 2);
  const pointerEase = clamp(Number(options.pointerEase) || 0.14, 0.04, 1);

  const mqReduce = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  let reducedMotion = Boolean(mqReduce?.matches);
  let width = 0, height = 0, dpr = 1, rafId = 0;
  let visible = true, docVisible = document.visibilityState !== 'hidden', paused = false, destroyed = false;
  const startMs = performance.now();
  let lastMs = startMs;

  const targetPtr = { x: 0, y: 0, normX: 0.5, normY: 0.5 };
  const pointer = { x: 0, y: 0, normX: 0.5, normY: 0.5, active: false, pressed: false };

  function renderFrame(nowMs, dt) {
    if (destroyed || width <= 0 || height <= 0) return;
    const ease = reducedMotion ? 1 : 1 - Math.pow(1 - pointerEase, Math.max(1, dt * 60));
    pointer.x = lerp(pointer.x, targetPtr.x, ease);
    pointer.y = lerp(pointer.y, targetPtr.y, ease);
    pointer.normX = clamp(pointer.x / width, 0, 1);
    pointer.normY = clamp(pointer.y / height, 0, 1);
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw(ctx, { width, height, dpr, time: (nowMs - startMs) * 0.001, dt, pointer, reducedMotion });
    ctx.restore();
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width || canvas.clientWidth || 300));
    const h = Math.max(1, Math.round(rect.height || canvas.clientHeight || 180));
    const nextDpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    if (w === width && h === height && nextDpr === dpr) return;
    width = w; height = h; dpr = nextDpr;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!pointer.active) { targetPtr.x = pointer.x = width * 0.5; targetPtr.y = pointer.y = height * 0.5; }
    if (onResize) onResize({ width, height, dpr, ctx });
    renderFrame(performance.now(), 0);
  }

  function loop(nowMs) {
    rafId = 0;
    if (destroyed || paused || reducedMotion || !visible || !docVisible) return;
    const dt = clamp((nowMs - lastMs) * 0.001, 0, 0.05);
    lastMs = nowMs;
    renderFrame(nowMs, dt);
    rafId = requestAnimationFrame(loop);
  }

  function syncLoop() {
    const run = !destroyed && !paused && !reducedMotion && visible && docVisible;
    if (run && !rafId) { lastMs = performance.now(); rafId = requestAnimationFrame(loop); }
    else if (!run && rafId) { cancelAnimationFrame(rafId); rafId = 0; }
  }

  function updatePtr(ev) {
    const rect = canvas.getBoundingClientRect();
    targetPtr.x = clamp(ev.clientX - rect.left, 0, rect.width || 1);
    targetPtr.y = clamp(ev.clientY - rect.top, 0, rect.height || 1);
    targetPtr.normX = clamp(targetPtr.x / Math.max(1, rect.width), 0, 1);
    targetPtr.normY = clamp(targetPtr.y / Math.max(1, rect.height), 0, 1);
  }

  const onPtrMove = (ev) => { pointer.active = true; updatePtr(ev); if (reducedMotion || paused) renderFrame(performance.now(), 0); };
  const onPtrDown = (ev) => { pointer.active = true; pointer.pressed = true; updatePtr(ev); if (reducedMotion || paused) renderFrame(performance.now(), 0); };
  const onPtrUp = () => { pointer.pressed = false; };
  const onPtrLeave = () => { pointer.active = false; pointer.pressed = false; };
  const onVis = () => { docVisible = document.visibilityState !== 'hidden'; syncLoop(); };
  const onReduce = (ev) => { reducedMotion = Boolean(ev.matches); syncLoop(); renderFrame(performance.now(), 0); };

  canvas.addEventListener('pointermove', onPtrMove, { passive: true });
  canvas.addEventListener('pointerdown', onPtrDown, { passive: true });
  window.addEventListener('pointerup', onPtrUp, { passive: true });
  canvas.addEventListener('pointerleave', onPtrLeave, { passive: true });
  document.addEventListener('visibilitychange', onVis);
  mqReduce?.addEventListener?.('change', onReduce);

  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
  ro?.observe(canvas);
  const io = typeof IntersectionObserver !== 'undefined'
    ? new IntersectionObserver((e) => {
        visible = Boolean(e[0]?.isIntersecting);
        if (visible) { resize(); renderFrame(performance.now(), 0); }
        syncLoop();
      }, { rootMargin: '60px' })
    : null;
  io?.observe(canvas);

  resize();
  syncLoop();

  return {
    renderOnce: () => renderFrame(performance.now(), 0),
    setPaused(next) { paused = Boolean(next); syncLoop(); },
    destroy() {
      destroyed = true;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = 0; ro?.disconnect(); io?.disconnect();
      canvas.removeEventListener('pointermove', onPtrMove);
      canvas.removeEventListener('pointerdown', onPtrDown);
      window.removeEventListener('pointerup', onPtrUp);
      canvas.removeEventListener('pointerleave', onPtrLeave);
      document.removeEventListener('visibilitychange', onVis);
      mqReduce?.removeEventListener?.('change', onReduce);
    },
  };
}
