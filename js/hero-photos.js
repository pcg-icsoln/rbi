const hero = document.querySelector('[data-hero]');
const slides = [...hero.querySelectorAll('.m-slide')], picks = [...hero.querySelectorAll('.m-pick')];
let now = 0, turn = 0;
async function show(n) {
  const mine = ++turn;
  await slides[n].querySelector('img').decode().catch(() => {});
  if (mine !== turn || n === now) return;
  slides.forEach((s, i) => {
    s.classList.toggle('was', i === now);
    s.classList.toggle('on', i === n);
    if (i === n) s.removeAttribute('aria-hidden'); else s.setAttribute('aria-hidden', 'true');
  });
  now = n;
  picks.forEach((p, i) => (i === n ? p.setAttribute('aria-current', 'true') : p.removeAttribute('aria-current')));
}
hero.querySelector('.m-controls').hidden = false;
picks.forEach((p, i) => {
  p.addEventListener('click', () => show(i));
  p.addEventListener('animationend', () => show((i + 1) % slides.length));
});
new IntersectionObserver(([e]) => hero.classList.toggle('away', !e.isIntersecting)).observe(hero);
