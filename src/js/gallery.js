const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

export function initGallery(app) {
  const grid = $('#gallery');
  const box = $('#lightbox');
  if (!grid || !box || typeof box.showModal !== 'function') return;
  const img = $('#lightbox-img');
  let list = [];
  let i = 0;
  let lastFocus = null;

  /* year + theme filters (combined) */
  const state = { year: 'all', cat: 'all' };
  const buttons = $$('[data-gfilter]');
  const apply = () => {
    let shown = 0;
    $$('.gallery__item', grid).forEach((li) => {
      const ok = (state.year === 'all' || li.dataset.year === state.year) && (state.cat === 'all' || li.dataset.cat === state.cat);
      li.hidden = !ok;
      if (ok) shown++;
    });
    const empty = $('#gallery-empty');
    if (empty) empty.hidden = shown > 0;
    app.refresh();
  };
  buttons.forEach((b) =>
    b.addEventListener('click', () => {
      const group = b.dataset.gfilter;
      state[group] = b.dataset.value;
      buttons
        .filter((x) => x.dataset.gfilter === group)
        .forEach((x) => {
          x.classList.toggle('is-active', x === b);
          x.setAttribute('aria-pressed', String(x === b));
        });
      apply();
    })
  );

  /* viewer */
  const visible = () => $$('.gallery__item:not([hidden]) .shot', grid);
  function show(n) {
    i = (n + list.length) % list.length;
    const a = list[i];
    img.src = a.dataset.full;
    img.alt = a.querySelector('img')?.alt || a.dataset.caption || '';
    $('#lightbox-meta').textContent = [a.dataset.date, a.dataset.cat, a.dataset.place].filter(Boolean).join(' · ');
    $('#lightbox-text').textContent = a.dataset.caption;
    $('#lightbox-count').textContent = `${String(i + 1).padStart(2, '0')} / ${String(list.length).padStart(2, '0')}`;
    const single = list.length < 2;
    $('[data-lb="prev"]').hidden = single;
    $('[data-lb="next"]').hidden = single;
    // warm the neighbours
    [list[(i + 1) % list.length], list[(i - 1 + list.length) % list.length]].forEach((x) => x && (new Image().src = x.dataset.full));
  }
  function open(a) {
    list = visible();
    lastFocus = a;
    show(list.indexOf(a));
    if (!box.open) box.showModal();
    app.lenis?.stop();
  }
  grid.addEventListener('click', (e) => {
    const a = e.target.closest('.shot');
    if (!a) return;
    e.preventDefault();
    open(a);
  });
  box.addEventListener('click', (e) => {
    const b = e.target.closest('[data-lb]');
    if (b) {
      if (b.dataset.lb === 'close') box.close();
      if (b.dataset.lb === 'prev') show(i - 1);
      if (b.dataset.lb === 'next') show(i + 1);
    } else if (e.target === box) box.close();
  });
  box.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') show(i - 1);
    if (e.key === 'ArrowRight') show(i + 1);
  });
  let x0 = null;
  box.addEventListener('touchstart', (e) => (x0 = e.touches[0].clientX), { passive: true });
  box.addEventListener('touchend', (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 50) show(i + (dx < 0 ? 1 : -1));
    x0 = null;
  });
  box.addEventListener('close', () => {
    img.removeAttribute('src');
    app.lenis?.start();
    lastFocus?.focus?.({ preventScroll: true });
  });
}
