/**
 * live-dom-workbench.mjs — Zero-dependency interactive DOM product-proof controller.
 * Replaces toy <svg> flowcharts with clickable/filterable rows, synchronized detail
 * panes, keyboard navigation, ARIA states, and a sliding translate3d indicator.
 */
export function mountDomWorkbench(root, options = {}) {
  if (!root || typeof root.querySelectorAll !== 'function') return { select() {}, filter() {}, destroy() {} };

  const items = Array.from(root.querySelectorAll('[data-wb-item]'));
  const panels = Array.from(root.querySelectorAll('[data-wb-panel]'));
  const filterInput = root.querySelector('[data-wb-filter]');
  const indicator = root.querySelector('[data-wb-indicator]');
  const statusEl = root.querySelector('[data-wb-status]');
  const onChange = typeof options.onChange === 'function' ? options.onChange : null;

  const mqReduce = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  let reducedMotion = Boolean(mqReduce?.matches);
  let activeKey = options.initialKey || items[0]?.dataset.wbKey || items[0]?.dataset.wbItem || '';
  let lastQuery = '', destroyed = false;

  const keyOf = (el) => el?.dataset.wbKey || el?.dataset.wbItem || '';
  const visibleItems = () => items.filter((el) => !el.hidden);
  const announce = (msg) => { if (statusEl) statusEl.textContent = msg; };

  function moveIndicator(targetEl, immediate = false) {
    if (!indicator || !targetEl || targetEl.hidden) return;
    const parent = indicator.offsetParent;
    if (!parent) return;
    const pRect = parent.getBoundingClientRect();
    const tRect = targetEl.getBoundingClientRect();
    const x = Math.round(tRect.left - pRect.left + (parent.scrollLeft || 0));
    const y = Math.round(tRect.top - pRect.top + (parent.scrollTop || 0));
    indicator.style.transition = immediate || reducedMotion
      ? 'none'
      : 'transform 220ms cubic-bezier(0.22,1,0.36,1), width 220ms cubic-bezier(0.22,1,0.36,1), height 220ms cubic-bezier(0.22,1,0.36,1)';
    indicator.style.width = `${Math.round(tRect.width)}px`;
    indicator.style.height = `${Math.round(tRect.height)}px`;
    indicator.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    if (immediate || reducedMotion) void indicator.offsetWidth;
  }

  function select(key, opts = {}) {
    if (destroyed) return;
    const match = items.find((el) => keyOf(el) === key && !el.hidden) || visibleItems()[0];
    if (!match) return;
    activeKey = keyOf(match);
    for (const el of items) {
      const isAct = el === match;
      el.setAttribute('aria-selected', String(isAct));
      el.dataset.wbActive = isAct ? 'true' : 'false';
      el.tabIndex = isAct ? 0 : -1;
      if (el.hasAttribute('aria-expanded')) el.setAttribute('aria-expanded', String(isAct));
    }
    for (const panel of panels) {
      const isMatch = keyOf(panel) === activeKey;
      panel.hidden = !isMatch;
      panel.dataset.wbActive = isMatch ? 'true' : 'false';
    }
    moveIndicator(match, Boolean(opts.immediate));
    if (opts.focus) match.focus();
    const label = match.dataset.wbLabel || match.textContent?.trim().slice(0, 60) || activeKey;
    if (!opts.silent) {
      announce(`Selected ${label}`);
      const detail = { key: activeKey, item: match, query: lastQuery };
      root.dispatchEvent(new CustomEvent('workbench:change', { bubbles: true, detail }));
      if (onChange) onChange(detail);
    }
  }

  function filter(rawQuery = '') {
    if (destroyed) return;
    lastQuery = String(rawQuery || '').trim().toLowerCase();
    let count = 0;
    for (const el of items) {
      const hay = `${el.dataset.wbSearch || ''} ${el.textContent || ''}`.toLowerCase();
      const show = !lastQuery || hay.includes(lastQuery);
      el.hidden = !show;
      if (show) count += 1;
    }
    const vis = visibleItems();
    if (vis.length > 0 && !vis.some((el) => keyOf(el) === activeKey)) {
      select(keyOf(vis[0]), { silent: true, immediate: true });
    } else if (vis.length > 0) {
      const cur = vis.find((el) => keyOf(el) === activeKey);
      if (cur) moveIndicator(cur, true);
    }
    announce(`${count} ${count === 1 ? 'entry' : 'entries'} shown`);
  }

  const onClick = (ev) => {
    const item = ev.target.closest?.('[data-wb-item]');
    if (!item || !root.contains(item) || item.hidden) return;
    select(keyOf(item));
  };
  const onKeyDown = (ev) => {
    const item = ev.target.closest?.('[data-wb-item]');
    if (!item || !root.contains(item)) return;
    const vis = visibleItems(), idx = vis.indexOf(item);
    if (idx === -1) return;
    let next = -1;
    if (ev.key === 'ArrowDown' || ev.key === 'ArrowRight') next = (idx + 1) % vis.length;
    else if (ev.key === 'ArrowUp' || ev.key === 'ArrowLeft') next = (idx - 1 + vis.length) % vis.length;
    else if (ev.key === 'Home') next = 0;
    else if (ev.key === 'End') next = vis.length - 1;
    else if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); select(keyOf(item)); return; }
    if (next !== -1) { ev.preventDefault(); select(keyOf(vis[next]), { focus: true }); }
  };
  const onInput = (ev) => filter(ev.target.value);
  const onResize = () => { const cur = items.find((el) => keyOf(el) === activeKey); if (cur) moveIndicator(cur, true); };
  const onReduce = (ev) => { reducedMotion = Boolean(ev.matches); };

  root.addEventListener('click', onClick);
  root.addEventListener('keydown', onKeyDown);
  filterInput?.addEventListener('input', onInput);
  window.addEventListener('resize', onResize, { passive: true });
  mqReduce?.addEventListener?.('change', onReduce);
  if (activeKey) select(activeKey, { silent: true, immediate: true });

  return {
    select,
    filter,
    destroy() {
      destroyed = true;
      root.removeEventListener('click', onClick);
      root.removeEventListener('keydown', onKeyDown);
      filterInput?.removeEventListener('input', onInput);
      window.removeEventListener('resize', onResize);
      mqReduce?.removeEventListener?.('change', onReduce);
    },
  };
}
