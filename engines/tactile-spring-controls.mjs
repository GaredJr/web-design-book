// Spring physics, accessible rotary dial, and magnetic pointer pull (<= 140 lines)
export function createSpring(initial = 0, { stiffness = 240, damping = 24, mass = 1 } = {}) {
  let pos = initial, vel = 0, target = initial, raf = null, sub = null;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const step = () => {
    const force = -stiffness * (pos - target);
    const acc = (force - damping * vel) / mass;
    vel += acc * 0.016;
    pos += vel * 0.016;
    if (sub) sub(pos);
    if (Math.abs(vel) < 0.002 && Math.abs(pos - target) < 0.002) {
      pos = target; vel = 0; raf = null; if (sub) sub(pos);
      return;
    }
    raf = requestAnimationFrame(step);
  };
  return {
    onChange(fn) { sub = fn; },
    set(next) {
      target = next;
      if (reduced) { pos = next; vel = 0; if (sub) sub(pos); return; }
      if (!raf) raf = requestAnimationFrame(step);
    },
    destroy() { if (raf) cancelAnimationFrame(raf); raf = null; sub = null; },
  };
}

export function mountRotaryDial(el, options = {}) {
  const min = options.min ?? -24;
  const max = options.max ?? 12;
  const step = options.step ?? 0.5;
  const format = options.format || ((v) => `${v > 0 ? '+' : ''}${v.toFixed(1)} dB`);
  const onChange = typeof options.onChange === 'function' ? options.onChange : null;
  let value = options.value ?? 0;
  let ctx = null;

  el.setAttribute('role', 'slider');
  if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '0');
  el.setAttribute('aria-valuemin', String(min));
  el.setAttribute('aria-valuemax', String(max));

  const playClick = () => {
    if (!options.clickSound) return;
    if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (C) ctx = new C(); }
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume();
    const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(1600, t);
    o.frequency.exponentialRampToValueAtTime(420, t + 0.016);
    g.gain.setValueAtTime(0.03, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.018);
    o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + 0.02);
  };

  const apply = (next, silent = false) => {
    const snapped = Math.max(min, Math.min(max, Math.round(next / step) * step));
    if (snapped === value && !silent) return;
    value = Number(snapped.toFixed(4));
    const deg = -135 + ((value - min) / (max - min)) * 270;
    const label = format(value);
    el.style.setProperty('--dial-deg', `${deg.toFixed(2)}deg`);
    el.setAttribute('aria-valuenow', String(value));
    el.setAttribute('aria-valuetext', label);
    if (!silent) playClick();
    if (onChange) onChange(value, deg, label);
  };

  let dragging = false;
  const fromPtr = (e) => {
    const r = el.getBoundingClientRect();
    let deg = (Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180) / Math.PI + 90;
    if (deg > 180) deg -= 360;
    const norm = (Math.max(-135, Math.min(135, deg)) + 135) / 270;
    apply(min + norm * (max - min));
  };

  const onDown = (e) => { dragging = true; el.setPointerCapture(e.pointerId); fromPtr(e); };
  const onMove = (e) => { if (dragging) fromPtr(e); };
  const onUp = () => { dragging = false; };
  const onKey = (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); apply(value + step); }
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); apply(value - step); }
  };

  el.addEventListener('pointerdown', onDown);
  el.addEventListener('pointermove', onMove);
  el.addEventListener('pointerup', onUp);
  el.addEventListener('keydown', onKey);
  apply(value, true);

  return {
    getValue: () => value,
    setValue: (v) => apply(v),
    destroy() {
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', onUp);
      el.removeEventListener('keydown', onKey);
      if (ctx) ctx.close().catch(() => {});
    },
  };
}

export function mountMagnetic(el, { maxOffset = 7 } = {}) {
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (coarse || reduced) return { destroy() {} };

  const sx = createSpring(0, { stiffness: 260, damping: 20 });
  const sy = createSpring(0, { stiffness: 260, damping: 20 });
  let x = 0, y = 0;
  sx.onChange((v) => { x = v; el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`; });
  sy.onChange((v) => { y = v; el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`; });

  const onMove = (e) => {
    const r = el.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / (r.width || 1) - 0.5) * 2;
    const ny = ((e.clientY - r.top) / (r.height || 1) - 0.5) * 2;
    sx.set(Math.max(-maxOffset, Math.min(maxOffset, nx * maxOffset)));
    sy.set(Math.max(-maxOffset, Math.min(maxOffset, ny * maxOffset)));
  };
  const onLeave = () => { sx.set(0); sy.set(0); };

  el.addEventListener('pointermove', onMove);
  el.addEventListener('pointerleave', onLeave);
  return {
    destroy() {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
      sx.destroy(); sy.destroy();
    },
  };
}
