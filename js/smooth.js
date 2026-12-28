if (matchMedia('(hover: hover) and (pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  let at = 0, goal = 0, last = 0, moving = false;
  const glide = (now) => {
    if (!moving) return;
    at += (goal - at) * (1 - Math.exp(-Math.min(now - last, 50) / 120));
    last = now;
    if (Math.abs(goal - at) < .5) { at = goal; moving = false; }
    scrollTo({ top: at, behavior: 'instant' });
    if (moving) requestAnimationFrame(glide);
  };
  const scrollsItself = (el) => {
    for (; el && el !== document.body; el = el.parentElement) if (el.scrollHeight > el.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(el).overflowY)) return true;
  };
  addEventListener('wheel', (e) => {
    const wheel = e.wheelDeltaY && e.wheelDeltaY % 120 === 0;
    if (!wheel || e.ctrlKey || e.shiftKey || e.deltaX || e.defaultPrevented || document.querySelector('dialog[open]') || scrollsItself(e.target)) { moving = false; return; }
    e.preventDefault();
    if (!moving) { at = goal = scrollY; }
    goal = Math.max(0, Math.min(goal + (e.deltaMode === 1 ? e.deltaY * 33 : e.deltaY), document.documentElement.scrollHeight - innerHeight));
    if (!moving) { moving = true; last = performance.now(); requestAnimationFrame(glide); }
  }, { passive: false });
  for (const type of ['pointerdown', 'keydown', 'resize']) addEventListener(type, () => { moving = false; });
}
