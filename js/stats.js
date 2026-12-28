if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const box = document.querySelector('.stat-digits'), items = [...box.querySelectorAll('dl > div')];
  items.forEach((item) => {
    const dd = item.querySelector('dd'), text = dd.textContent, show = document.createElement('span'), real = document.createElement('span');
    let place = 0;
    real.className = 'sr'; real.textContent = text; show.ariaHidden = 'true';
    show.innerHTML = [...text].map((c) => {
      if (!/\d/.test(c)) return c;
      let n = 9 + 5 * place++;
      while ((((+c - n) % 10) + 10) % 10 === 0) n++;
      return `<span class="reel" data-n="${n}"><b>${c}</b><i>${Array.from({ length: n + 1 }, (_, k) => `<span>${(((+c - n + k) % 10) + 10) % 10}</span>`).join('')}</i></span>`;
    }).join('');
    dd.replaceChildren(real, show);
  });
  const roll = (item) => item.querySelectorAll('.reel').forEach((r, k) => {
    const strip = r.querySelector('i'), n = +r.dataset.n;
    strip.getAnimations().forEach((a) => a.cancel());
    strip.animate({ transform: ['none', `translateY(${-n / (n + 1) * 100}%)`] }, { duration: 1300 + 260 * k, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'forwards' });
  });
  items.forEach((item) => item.addEventListener('pointerenter', () => roll(item)));
  let away = true;
  new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) away = true;
    else if (away && e.intersectionRatio >= .4) { away = false; items.forEach((item, i) => setTimeout(roll, i * 140, item)); }
  }, { threshold: [0, .4] }).observe(box);
}
