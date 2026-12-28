{
  const bar = document.querySelector('.site-bar'), toggle = bar.querySelector('.site-toggle');
  const set = (open) => { bar.classList.toggle('menu-open', open); toggle.setAttribute('aria-expanded', open); };
  toggle.addEventListener('click', () => set(!bar.classList.contains('menu-open')));
  bar.querySelector('.site-menu').addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && bar.classList.contains('menu-open')) { set(false); toggle.focus(); } });
  document.addEventListener('pointerdown', (e) => { if (!bar.contains(e.target)) set(false); });
  bar.addEventListener('focusout', (e) => { if (e.relatedTarget && !bar.contains(e.relatedTarget)) set(false); });
  const head = document.querySelector('.site-head');
  let last = scrollY;
  const follow = () => {
    const y = Math.max(0, Math.min(scrollY, document.documentElement.scrollHeight - innerHeight));
    head.classList.toggle('head-float', y > 24);
    if (y > 24 && Math.abs(y - last) < 8) return;
    head.classList.toggle('head-away', y > last && y > head.offsetHeight && !bar.classList.contains('menu-open'));
    last = y;
  };
  addEventListener('scroll', follow, { passive: true });
  follow();
}
