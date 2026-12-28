{
  const box = document.querySelector('.reader'), $ = (c) => box.querySelector('.reader-' + c), links = [...document.querySelectorAll('[data-issue]')];
  const book = $('book'), strip = $('strip'), large = $('large'), slider = box.querySelector('input'), count = box.querySelector('output');
  const [left, right] = book.querySelectorAll('.reader-side'), leaf = $('leaf'), [front, back] = leaf.children;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, one = matchMedia('(max-width: 899px), (max-aspect-ratio: 11/10)');
  let issue, total = 0, page = 1, shown = 0, job = 0, settle = null, ready = {};
  const src = (p, big = '') => `assets/seva/${issue}/${String(p).padStart(2, '0')}${big}.webp`;
  const has = (p) => p >= 1 && p <= total;
  const pair = (s) => [2 * s, 2 * s + 1];
  const load = (p) => { if (has(p) && !ready[p]) { const i = new Image(); i.src = src(p); ready[p] = i.decode().catch(() => { delete ready[p]; }); } return ready[p]; };
  const put = (side, p) => { side.toggleAttribute('data-none', !has(p)); if (has(p)) { const i = side.firstElementChild; i.src = src(p); i.alt = `Page ${p} of ${total}`; } };
  const place = (s) => { book.classList.toggle('first', s === 0); book.classList.toggle('last', !has(2 * s + 1)); };
  const lay = (s) => { settle?.(); const [l, r] = pair(s); put(left, l); put(right, r); leaf.hidden = true; shown = s; place(s); };
  async function turn(s) {
    const mine = ++job, from = shown;
    if (s === from) return;
    if (calm) return lay(s);
    settle?.();
    await Promise.race([Promise.all([...pair(from), ...pair(s)].map(load)), new Promise((r) => setTimeout(r, 1500))]);
    if (mine !== job || !box.open) return;
    const [fl, fr] = pair(from), [tl, tr] = pair(s), on = s > from;
    put(left, on ? fl : tl); put(right, on ? tr : fr);
    put(front, on ? fr : tr); put(back, on ? tl : fl);
    leaf.hidden = false; shown = s; place(s);
    const steps = [{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(-180deg)' }];
    const move = leaf.animate(on ? steps : steps.reverse(), { duration: 700, easing: 'cubic-bezier(.4,.1,.2,1)', fill: 'both' });
    settle = () => { settle = null; move.cancel(); put(left, tl); put(right, tr); leaf.hidden = true; };
    move.onfinish = () => settle?.();
  }
  const zoomed = () => !large.hidden;
  function fill() {
    const list = one.matches ? [page] : pair(page >> 1).filter(has);
    large.replaceChildren(...list.map((p) => Object.assign(new Image(), { src: src(p, '-l'), alt: `Page ${p} of ${total}, large`, draggable: false })));
    [...large.children].forEach((i, k) => { i.style.backgroundImage = `url(${src(list[k])})`; });
  }
  function zoom(on, e) {
    if (on === zoomed()) return;
    const area = one.matches ? strip.children[page - 1].firstElementChild : book, r = area.getBoundingClientRect();
    const wide = one.matches ? r.width : r.width / 2, big = Math.min(1700, Math.max(innerHeight > 500 ? 860 : large.parentElement.clientWidth, wide * 1.9));
    large.hidden = !on;
    $('size').setAttribute('aria-pressed', on);
    $('size').querySelector('span').textContent = on ? 'Zoom out' : 'Zoom in';
    if (!on) return large.replaceChildren();
    large.style.setProperty('--large', `${big}px`);
    fill();
    const box2 = one.matches || (page >> 1 && has((page >> 1) * 2 + 1)) ? r : (page >> 1 ? { left: r.left, top: r.top, width: r.width / 2, height: r.height } : { left: r.left + r.width / 2, top: r.top, width: r.width / 2, height: r.height });
    const x = e ? (e.clientX - box2.left) / box2.width : one.matches ? .5 : 0, y = e ? (e.clientY - box2.top) / box2.height : 0;
    large.scrollTo(x * large.scrollWidth - large.clientWidth / 2, y * large.scrollHeight - large.clientHeight / 2);
  }
  function go(p, jump) {
    p = Math.min(total, Math.max(1, p));
    page = p;
    const s = p >> 1, [l, r] = pair(s), two = !one.matches && has(l) && has(r);
    count.textContent = two ? `Pages ${l}–${r} of ${total}` : `Page ${p} of ${total}`;
    slider.value = p;
    slider.setAttribute('aria-valuetext', count.textContent);
    $('back').setAttribute('aria-disabled', p === 1 || (!one.matches && s === 0));
    $('next').setAttribute('aria-disabled', one.matches ? p === total : !has(r + 1));
    if (one.matches) {
      for (let k = p - 2; k <= p + 2; k++) if (has(k)) { const i = strip.children[k - 1].firstElementChild; if (!i.getAttribute('src')) i.src = src(k); }
      if (jump !== 'swiped') strip.scrollTo({ left: (p - 1) * strip.clientWidth, behavior: jump || calm || zoomed() ? 'instant' : 'smooth' });
    } else {
      if (jump || zoomed()) { job++; lay(s); } else turn(s);
      for (let k = l - 2; k <= r + 2; k++) load(k);
    }
    if (zoomed()) { fill(); large.scrollTo(0, 0); }
  }
  const step = (d) => { if (one.matches) { if (has(page + d)) go(page + d); } else { const s = (page >> 1) + d; if (s >= 0 && 2 * s <= total) go(Math.max(1, 2 * s)); } };
  function open(link) {
    issue = link.dataset.issue; total = +link.dataset.pages; ready = {}; page = 1;
    box.querySelector('h2').textContent = link.dataset.title;
    slider.max = total;
    strip.replaceChildren(...Array.from({ length: total }, (_, i) => { const d = document.createElement('div'); d.append(Object.assign(new Image(), { alt: `Page ${i + 1} of ${total}`, draggable: false })); return d; }));
    box.classList.toggle('single', one.matches);
    book.classList.add('still');
    box.showModal();
    $('next').focus({ focusVisible: false });
    go(1, true);
    requestAnimationFrame(() => requestAnimationFrame(() => book.classList.remove('still')));
  }
  const shut = () => { zoom(false); job++; settle?.(); box.close(); strip.replaceChildren(); };
  let leaving = false;
  const leave = () => { if (leaving) return; if (history.state?.reader) { leaving = true; history.back(); } else { history.replaceState(null, '', location.pathname + location.search); shut(); } };
  const wanted = () => links.find((a) => '#seva-' + a.dataset.issue === location.hash);
  links.forEach((a) => {
    a.addEventListener('click', (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      history.pushState({ reader: true }, '', '#seva-' + a.dataset.issue);
      open(a);
    });
    a.addEventListener('pointerenter', () => { const i = a.querySelector('[data-src]'); if (i) { i.src = i.dataset.src; i.removeAttribute('data-src'); } });
  });
  addEventListener('popstate', () => { const a = wanted(); if (a && !box.open) open(a); else if (!a && (box.open || leaving)) shut(); leaving = false; });
  if (wanted()) open(wanted());
  $('back').addEventListener('click', () => step(-1));
  $('next').addEventListener('click', () => step(1));
  $('close').addEventListener('click', leave);
  $('size').addEventListener('click', () => zoom(!zoomed()));
  slider.addEventListener('input', () => go(+slider.value, true));
  box.addEventListener('cancel', (e) => { e.preventDefault(); if (zoomed()) zoom(false); else leave(); });
  box.addEventListener('close', () => { if (wanted()) leave(); });
  box.addEventListener('keydown', (e) => {
    if (e.target === slider || e.ctrlKey || e.metaKey || e.altKey) return;
    const act = { ArrowRight: () => step(1), ArrowLeft: () => step(-1), PageDown: () => step(1), PageUp: () => step(-1), Home: () => go(1), End: () => go(total), '+': () => zoom(true), '=': () => zoom(true), '-': () => zoom(false) }[e.key];
    if (act) { e.preventDefault(); act(); }
  });
  let from = null, swiped = false;
  book.addEventListener('pointerdown', (e) => { from = e.pointerType === 'mouse' ? null : e.clientX; swiped = false; });
  book.addEventListener('pointerup', (e) => { if (from === null) return; const d = e.clientX - from; from = null; if (swiped = Math.abs(d) > 40) step(d < 0 ? 1 : -1); });
  book.addEventListener('click', (e) => { if (!swiped) zoom(true, e); });
  strip.addEventListener('click', (e) => { if (e.target.matches('img')) zoom(true, e); });
  let wait;
  strip.addEventListener('scroll', () => { clearTimeout(wait); wait = setTimeout(() => { const p = Math.round(strip.scrollLeft / strip.clientWidth) + 1; if (one.matches && p !== page && !zoomed()) go(p, 'swiped'); }, 90); }, { passive: true });
  let hold = null, moved = false;
  large.addEventListener('pointerdown', (e) => { moved = false; if (e.pointerType === 'mouse' && e.target.matches('img')) { hold = [e.clientX + large.scrollLeft, e.clientY + large.scrollTop, e.clientX, e.clientY]; large.setPointerCapture(e.pointerId); large.classList.add('held'); } });
  large.addEventListener('pointermove', (e) => { if (!hold) return; if (Math.hypot(e.clientX - hold[2], e.clientY - hold[3]) > 5) moved = true; large.scrollTo(hold[0] - e.clientX, hold[1] - e.clientY); });
  ['pointerup', 'pointercancel'].forEach((n) => large.addEventListener(n, () => { hold = null; large.classList.remove('held'); }));
  large.addEventListener('click', () => { if (!moved) zoom(false); });
  one.addEventListener('change', () => { if (!box.open) return; zoom(false); box.classList.toggle('single', one.matches); go(page, true); });
  addEventListener('resize', () => { if (box.open && one.matches) strip.scrollTo({ left: (page - 1) * strip.clientWidth, behavior: 'instant' }); });
}
