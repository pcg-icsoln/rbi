const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!calm) addEventListener('load', () => {
  const grid = document.querySelector('[data-photos]');
  if (!grid) return;
  const cards = [...grid.children];
  const order = [0, 4, 2, 3, 1, 5];
  let inView = true, step = 0;
  new IntersectionObserver(([e]) => { inView = e.isIntersecting; }).observe(grid);
  setTimeout(() => {
    cards.forEach((c) => { const n = c.lastElementChild; if (n.dataset.srcset) n.srcset = n.dataset.srcset; n.src = n.dataset.src; });
    setInterval(async () => {
      if (!inView || document.hidden) return;
      const card = cards[order[step++ % order.length]], [first, next] = card.children;
      try { await next.decode(); } catch { return; }
      const swap = card.classList.toggle('swap');
      (swap ? first : next).setAttribute('aria-hidden', 'true');
      (swap ? next : first).removeAttribute('aria-hidden');
    }, 950);
  }, 1200);
});
if (!calm) document.querySelectorAll('.facts, .stat-photos').forEach((band) => {
  const running = new WeakMap(), figures = [...band.querySelectorAll('dd')], items = figures.map((dd) => dd.parentElement);
  const parts = (dd) => { const full = dd.dataset.full ||= dd.textContent, end = parseInt(full, 10); return [full, end, 10 ** (String(end).length - 1)]; };
  const count = (dd) => {
    const [full, end, start] = parts(dd), began = performance.now();
    cancelAnimationFrame(running.get(dd));
    const step = (now) => {
      const t = Math.min(1, Math.max(0, now - began) / 1800), at = Math.round(start + (end - start) * (1 - (1 - t) ** 3));
      dd.textContent = t < 1 ? full.replace(end, at) : full;
      if (t < 1) running.set(dd, requestAnimationFrame(step));
    };
    running.set(dd, requestAnimationFrame(step));
  };
  const ready = () => figures.forEach((dd) => { const [full, end, start] = parts(dd); cancelAnimationFrame(running.get(dd)); dd.textContent = full.replace(end, start); });
  const photos = band.matches('.stat-photos');
  let timers = [], waiting = true;
  const stop = () => { timers.forEach(clearTimeout); timers = []; };
  const lit = (test) => items.forEach((x) => x.classList.toggle('lit', test(x)));
  const play = () => {
    if (!photos) { figures.forEach(count); return; }
    stop(); ready();
    timers = items.map((item, i) => setTimeout(() => { item.classList.add('lit'); count(figures[i]); }, 250 + i * 650));
  };
  new IntersectionObserver(([e]) => {
    band.classList.toggle('away', !e.isIntersecting);
    if (!e.isIntersecting) { waiting = true; if (photos) { stop(); lit(() => false); } return; }
    if (!waiting) return;
    if (e.intersectionRatio >= .4) { waiting = false; play(); }
    else ready();
  }, { threshold: [0, .4] }).observe(band);
  items.forEach((item, i) => item.addEventListener('pointerenter', (e) => {
    if (waiting) return;
    count(figures[i]);
    if (!photos) return;
    figures.forEach((dd, k) => { if (k !== i && !items[k].classList.contains('lit')) count(dd); });
    stop();
    lit((x) => x === item);
    if (e.pointerType !== 'mouse') timers = [setTimeout(lit, 2600, () => true)];
  }));
  if (photos) band.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && !waiting) { stop(); lit(() => true); } });
});
const seen = new IntersectionObserver((items) => items.forEach((i) => {
  if (!i.isIntersecting) return;
  i.target.classList.add('on');
  seen.unobserve(i.target);
}), { threshold: .45 });
document.querySelectorAll('[data-tint]').forEach((t) => seen.observe(t));
if (!calm) {
  const canHover = matchMedia('(hover: hover)').matches;
  const play = (card) => {
    if (card.classList.contains('play')) return;
    card.classList.add('play');
    setTimeout(() => {
      card.classList.remove('play');
      if (canHover && card.matches(':hover')) setTimeout(play, 60, card);
    }, 1700);
  };
  const land = new IntersectionObserver((items) => items.forEach(({ isIntersecting, target }) => {
    if (!isIntersecting) return;
    land.unobserve(target);
    target.classList.add('on');
    setTimeout(play, 950, target);
  }), { threshold: .5 });
  document.querySelectorAll('.art').forEach((card) => {
    land.observe(card);
    card.addEventListener('pointerenter', () => { if (card.classList.contains('on')) play(card); });
  });
}
if (!calm) {
  const enter = new IntersectionObserver((items) => items.forEach(({ isIntersecting, target }) => {
    if (!isIntersecting) return;
    enter.unobserve(target);
    target.classList.add('in');
  }), { threshold: .2 });
  document.querySelectorAll('[data-enter]').forEach((el) => enter.observe(el));
}
document.querySelectorAll('[data-work-story]').forEach((box) => {
  const items = [...box.querySelectorAll('li')], photos = [...box.querySelector('.frame').children];
  let current = 0;
  const show = (i) => {
    if (i === current) return;
    photos.forEach((p, n) => { p.classList.toggle('was', n === current); p.classList.toggle('now', n === i); });
    items.forEach((li, n) => li.classList.toggle('now', n === i));
    current = i;
  };
  const small = matchMedia('(max-width: 860px)'), frame = box.querySelector('.frame'), early = 16;
  let before = -1;
  const look = () => {
    const f = frame.getBoundingClientRect(), line = small.matches ? (f.bottom + innerHeight) / 2 : (f.top + f.bottom) / 2;
    const away = items.map((li) => { const r = li.getBoundingClientRect(); return (r.top + r.bottom) / 2 - line; });
    const down = scrollY >= before;
    before = scrollY;
    if (down) show(Math.max(current, away.findLastIndex((d) => d <= early)));
    else { const i = away.findIndex((d) => d >= -early); if (i >= 0) show(Math.min(current, i)); }
  };
  addEventListener('scroll', look, { passive: true });
  look();
});
{
  const rows = [...document.querySelectorAll('[data-index] li')];
  const show = (row) => rows.forEach((r) => r.classList.toggle('on', r === row));
  rows.forEach((row) => {
    row.addEventListener('pointerenter', () => show(row));
    row.addEventListener('focusin', () => show(row));
  });
}
if (document.querySelector('[data-round]')) {
  const box = document.querySelector('[data-round]'), ring = box.querySelector('.ring'), buttons = [...ring.querySelectorAll('button')];
  const photos = [...ring.querySelectorAll('.disc img')], words = [...box.querySelector('.words').children], n = buttons.length;
  const tones = ['#0067C8', '#E02927', '#00A2E0', '#901F93', '#FF7600', '#00ADBB', '#009739'];
  let now = 0, turns = 0, timer;
  const show = (i) => {
    let step = ((i - now) % n + n) % n;
    if (step > n / 2) step -= n;
    turns += step; now = i;
    ring.style.setProperty('--turn', `${turns * 360 / n}deg`);
    ring.style.setProperty('--tone', tones[i]);
    [photos, words].forEach((l) => l.forEach((x, k) => x.classList.toggle('on', k === i)));
    buttons.forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  };
  const stop = () => clearInterval(timer);
  buttons.forEach((b, i) => b.addEventListener('click', () => { stop(); box.querySelector('.words').setAttribute('aria-live', 'polite'); show(i); }));
  if (!calm) {
    let left = n, over = false;
    box.addEventListener('pointerenter', () => { over = true; });
    box.addEventListener('pointerleave', () => { over = false; });
    box.addEventListener('focusin', stop);
    new IntersectionObserver(([e], me) => {
      if (!e.isIntersecting) return;
      me.disconnect();
      timer = setInterval(() => { if (over || document.hidden) return; show((now + 1) % n); if (!--left) stop(); }, 6000);
    }, { threshold: .5 }).observe(ring);
  }
}
document.querySelectorAll('[data-video]').forEach((a) => a.addEventListener('click', (e) => {
  if (e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  document.querySelectorAll('.videos iframe').forEach((f) => f.contentWindow.postMessage('{"event":"command","func":"pauseVideo","args":""}', 'https://www.youtube-nocookie.com'));
  const f = document.createElement('iframe');
  f.src = `https://www.youtube-nocookie.com/embed/${a.dataset.video}?autoplay=1&rel=0&enablejsapi=1`;
  f.title = a.dataset.title;
  f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  f.referrerPolicy = 'strict-origin-when-cross-origin';
  f.addEventListener('load', () => { f.classList.add('ready'); a.remove(); f.focus(); });
  a.inert = true;
  a.after(f);
}));
