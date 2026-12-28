const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
{
  const list = document.querySelector('[data-panels]'), all = [...list.children], row = matchMedia('(min-width: 1260px)');
  const set = (li, open) => { li.classList.toggle('open', open); li.querySelector('button').setAttribute('aria-expanded', open); };
  const only = (li) => all.forEach((x) => set(x, x === li));
  let wait;
  all.forEach((li) => {
    li.querySelector('button').addEventListener('click', () => (row.matches ? only(li) : set(li, !li.classList.contains('open'))));
    li.addEventListener('pointerenter', (e) => { if (row.matches && e.pointerType === 'mouse') wait = setTimeout(only, 90, li); });
    li.addEventListener('pointerleave', () => clearTimeout(wait));
  });
  row.addEventListener('change', () => only(list.querySelector('.open') || all[0]));
}
{
  const box = document.querySelector('[data-story]'), items = [...box.querySelectorAll('li')], photos = [...box.querySelectorAll('img')];
  let now = 0;
  const show = (i) => {
    if (i === now) return;
    photos.forEach((p, n) => { p.classList.toggle('was', n === now); p.classList.toggle('on', n === i); });
    items.forEach((p, n) => p.classList.toggle('on', n === i));
    now = i;
  };
  const small = matchMedia('(max-width: 900px)').matches;
  const look = new IntersectionObserver((list) => list.forEach((e) => { if (e.isIntersecting) show(items.indexOf(e.target)); }),
    { rootMargin: small ? '-60% 0px -39% 0px' : '-50% 0px -49% 0px' });
  items.forEach((li) => look.observe(li));
}
if (document.querySelector('[data-slides]')) {
  const list = document.querySelector('[data-slides]'), all = [...list.children], n = all.length, box = list.closest('section');
  const [back, next] = box.querySelectorAll('.turn'), marks = [...box.querySelectorAll('.steer b')];
  const place = (k) => ((k - now + n + (n >> 1)) % n) - (n >> 1);
  let now = 0, timer, over = false, dragged = false;
  const mark = (i) => {
    now = i;
    all.forEach((li, k) => { li.classList.toggle('open', k === i); li.querySelector('button').setAttribute('aria-expanded', k === i); });
    marks.forEach((b, k) => b.classList.toggle('on', k === i));
    const jumps = all.filter((li, k) => Math.abs(place(k) - li.style.getPropertyValue('--p')) > n / 2);
    jumps.forEach((li) => { li.style.transition = 'none'; });
    all.forEach((li, k) => li.style.setProperty('--p', place(k)));
    if (jumps.length) { list.offsetWidth; jumps.forEach((li) => { li.style.transition = ''; }); }
  };
  const go = (i) => mark((i + n) % n);
  const stop = () => clearInterval(timer);
  const by = (d) => () => { stop(); go(now + d); };
  back.addEventListener('click', by(-1));
  next.addEventListener('click', by(1));
  all.forEach((li, i) => {
    const b = li.querySelector('button');
    b.addEventListener('click', () => { stop(); if (!dragged && i !== now) go(i); dragged = false; });
    b.addEventListener('focus', () => { if (b.matches(':focus-visible')) { stop(); if (i !== now) go(i); } });
  });
  list.addEventListener('keydown', (e) => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (d) { e.preventDefault(); stop(); all[(now + d + n) % n].querySelector('button').focus(); go(now + (document.activeElement === all[now].querySelector('button') ? 0 : d)); }
  });
  let from = null;
  const drop = (e) => {
    if (from === null) return;
    const d = e.type === 'pointerup' ? e.clientX - from : 0;
    from = null; list.classList.remove('held'); list.style.removeProperty('--drag');
    if (dragged = Math.abs(d) > 40) go(now - Math.sign(d));
  };
  list.addEventListener('pointerdown', (e) => { stop(); dragged = false; from = e.clientX; });
  addEventListener('pointermove', (e) => { if (from === null) return; list.classList.add('held'); list.style.setProperty('--drag', Math.max(-160, Math.min(160, e.clientX - from)) + 'px'); });
  addEventListener('pointerup', drop);
  addEventListener('pointercancel', drop);
  mark(0);
  if (!still) {
    let left = n;
    box.addEventListener('pointerenter', (e) => { over = e.pointerType === 'mouse'; });
    box.addEventListener('pointerleave', () => { over = false; });
    new IntersectionObserver(([e], me) => {
      if (!e.isIntersecting) return;
      me.disconnect();
      timer = setInterval(() => { if (over || document.hidden) return; go(now + 1); if (!--left) stop(); }, 5000);
    }, { threshold: .5 }).observe(list.parentElement);
  }
}
