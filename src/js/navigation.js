const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

export function initNavigation(app) {
  const sections = $$('#documentary [data-chapter]');
  const links = $$('[data-nav]');
  const readout = $('#chapter-readout-text');
  const bar = $('#progress-bar');
  const menu = $('#menu');
  const menuBtn = $('#menu-toggle');
  let current = '';

  /* ── scrolling ── */
  app.scrollTo = (el, opts = {}) => {
    if (!el) return;
    if (app.lenis) app.lenis.scrollTo(el, { offset: -64, duration: 1.3, immediate: !!opts.immediate });
    else el.scrollIntoView({ behavior: app.reduced || opts.immediate ? 'auto' : 'smooth', block: 'start' });
  };

  const inRecruiter = () => document.body.dataset.mode === 'recruiter';

  function go(id) {
    const el = document.getElementById(id);
    if (!el) return;
    closeMenu();
    const run = () => {
      app.scrollTo(el);
      history.replaceState(history.state, '', '#' + id);
      el.setAttribute('tabindex', '-1');
      el.focus({ preventScroll: true });
    };
    if (inRecruiter()) {
      document.dispatchEvent(new CustomEvent('vz:set-mode', { detail: { mode: 'documentary', then: () => setTimeout(run, 60) } }));
    } else run();
  }

  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-nav]');
    if (!a) return;
    const id = a.getAttribute('href').slice(1);
    if (!document.getElementById(id)) return;
    e.preventDefault();
    go(id);
  });

  /* ── active chapter ── */
  function setActive(id) {
    if (id === current) return;
    current = id;
    const s = sections.find((x) => x.id === id);
    if (s && readout) readout.textContent = `CH ${s.dataset.chapter} // ${s.dataset.title.toUpperCase()}`;
    links.forEach((l) => {
      if (l.getAttribute('href') === '#' + id) l.setAttribute('aria-current', 'true');
      else l.removeAttribute('aria-current');
    });
  }
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((en) => en.isIntersecting && setActive(en.target.id)),
      { rootMargin: '-45% 0px -50% 0px' }
    );
    sections.forEach((s) => io.observe(s));
  }
  setActive('chapter-00');

  /* ── progress bar ── */
  let ticking = false;
  function paint() {
    ticking = false;
    if (inRecruiter()) return;
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
    bar.style.transform = `scaleX(${p})`;
  }
  addEventListener('scroll', () => !ticking && ((ticking = true), requestAnimationFrame(paint)), { passive: true });
  addEventListener('resize', paint);
  paint();

  /* ── mobile menu ── */
  function openMenu() {
    menu.hidden = false;
    menuBtn.setAttribute('aria-expanded', 'true');
    menuBtn.setAttribute('aria-label', 'Close chapter index');
    document.body.classList.add('is-locked');
    app.lenis?.stop();
    $('a', menu)?.focus();
  }
  function closeMenu() {
    if (menu.hidden) return;
    menu.hidden = true;
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-label', 'Open chapter index');
    document.body.classList.remove('is-locked');
    app.lenis?.start();
  }
  menuBtn.addEventListener('click', () => (menu.hidden ? openMenu() : closeMenu()));
  addEventListener('resize', () => innerWidth > 1180 && closeMenu());

  /* ── keyboard ── */
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') return closeMenu();
    if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
    if (inRecruiter() || document.querySelector('dialog[open]') || document.querySelector('.intro-card:not(.is-out)')) return;
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName)) return;
    const i = sections.findIndex((s) => s.id === current);
    if (e.key === 'n' && sections[i + 1]) go(sections[i + 1].id);
    if (e.key === 'p' && sections[i - 1]) go(sections[i - 1].id);
  });

  return { go, setActive };
}
