/*
 * Cinematic motion layer (GSAP + ScrollTrigger, optional Lenis).
 * Everything here is progressive enhancement: content is fully visible in the
 * HTML, and if GSAP fails to load or the visitor prefers reduced motion this
 * module simply does nothing.
 */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

export async function initAnimations(app, introDone = Promise.resolve()) {
  if (app.reduced) return null;

  let gsap, ScrollTrigger;
  try {
    ({ gsap } = await import('gsap'));
    ({ ScrollTrigger } = await import('gsap/ScrollTrigger'));
  } catch (err) {
    console.info('[vz] GSAP not available; the site runs without scroll animation.', err);
    return null;
  }

  const HIDDEN = '[data-reveal], [data-mask], .hero__line > span, .hero__portrait, [data-hero-in]';
  try {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });

    /* ── smooth scrolling (desktop pointers only) ── */
    if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
      try {
        const { default: Lenis } = await import('lenis');
        const lenis = new Lenis({ duration: 1.05, smoothWheel: true });
        app.lenis = lenis;
        lenis.on('scroll', ScrollTrigger.update);
        gsap.ticker.add((t) => lenis.raf(t * 1000));
        gsap.ticker.lagSmoothing(0);
        document.documentElement.classList.remove('has-smooth');
      } catch (err) {
        console.info('[vz] Lenis not available; using native scrolling.', err);
      }
    }

    const hero = $('#chapter-00');

    /* ── opening title + portrait reveal ── */
    gsap.set('.hero__line > span', { yPercent: 115 });
    gsap.set('.hero__portrait', { clipPath: 'inset(100% 0% 0% 0%)', scale: 1.05, transformOrigin: '50% 100%' });
    gsap.set('[data-hero-in]', { opacity: 0, y: 20 });
    const heroTl = gsap.timeline({ paused: true, defaults: { ease: 'power4.out' } });
    heroTl
      .to('.hero__line > span', { yPercent: 0, duration: 1.2, stagger: 0.14 })
      .to('.hero__portrait', { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: 1.5, ease: 'power3.out' }, 0.25)
      .to('[data-hero-in]', { opacity: 1, y: 0, duration: 0.9, stagger: 0.1 }, 0.9);
    const playHero = () => heroTl.play();
    introDone.then(playHero);
    setTimeout(playHero, 6000); // never leave the hero hidden

    /* ── scroll-triggered text reveals ── */
    gsap.set('[data-reveal]', { opacity: 0, y: 36 });
    ScrollTrigger.batch('[data-reveal]', {
      start: 'top 90%',
      once: true,
      onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 0.9, stagger: 0.08, ease: 'power3.out', overwrite: true })
    });

    /* ── image masking ── */
    $$('[data-mask]').forEach((el) => {
      gsap.set(el, { clipPath: 'inset(0% 0% 100% 0%)' });
      gsap.to(el, {
        clipPath: 'inset(0% 0% 0% 0%)',
        duration: 1.3,
        ease: 'power3.inOut',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true }
      });
      const img = $('img', el);
      if (img) gsap.fromTo(img, { scale: 1.12 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
    });

    /* ── animated chapter numbers ── */
    $$('.chapter-head__num').forEach((el) => {
      const target = Number(el.dataset.num || 0);
      const o = { v: 0 };
      el.textContent = '00';
      gsap.to(o, {
        v: target,
        duration: 1.1,
        ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 92%', once: true },
        onUpdate: () => (el.textContent = String(Math.round(o.v)).padStart(2, '0')),
        onComplete: () => (el.textContent = String(target).padStart(2, '0'))
      });
    });

    /* ── timeline line draws as you read ── */
    const tl = $('.timeline');
    if (tl) {
      gsap.to('.timeline__line span', {
        scaleY: 1,
        ease: 'none',
        scrollTrigger: { trigger: tl, start: 'top 65%', end: 'bottom 65%', scrub: true }
      });
    }

    /* ── closing sequence: fade up from black, credits ── */
    const closing = $('#chapter-06');
    if (closing) {
      gsap.fromTo('.closing__veil', { opacity: 1 }, { opacity: 0, ease: 'none', scrollTrigger: { trigger: closing, start: 'top 95%', end: 'top 25%', scrub: true } });
      gsap.from('.closing__line', {
        yPercent: 40,
        opacity: 0,
        duration: 1,
        stagger: 0.15,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.closing__stage', start: 'top 75%', once: true }
      });
      gsap.from('.credits > *', {
        opacity: 0,
        y: 24,
        duration: 1,
        stagger: 0.35,
        ease: 'power2.out',
        scrollTrigger: { trigger: '.credits', start: 'top 92%', once: true }
      });
    }

    /* ── breakpoint-specific effects ── */
    const mm = gsap.matchMedia();

    mm.add('(min-width: 1024px) and (hover: hover)', () => {
      // parallax: the name drifts slower than the portrait
      gsap.to('.hero__name', { yPercent: -16, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to('.hero__portrait', { y: 70, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
      $$('.frame').forEach((f) => gsap.to(f, { y: -30, ease: 'none', scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: true } }));

      // horizontal project storytelling
      const wrap = $('#projects');
      const track = $('#project-track');
      if (!wrap || !track) return;
      wrap.classList.add('is-pinned');
      const dist = () => Math.max(0, track.scrollWidth - document.documentElement.clientWidth);
      const st = ScrollTrigger.create({
        trigger: wrap,
        start: 'top top',
        end: () => '+=' + dist(),
        pin: true,
        scrub: 0.6,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        animation: gsap.to(track, { x: () => -dist(), ease: 'none' })
      });
      // keyboard users: focusing a project scrolls the page to bring it into view
      const onFocus = (e) => {
        const film = e.target.closest?.('.film');
        if (!film || !dist()) return;
        const p = Math.min(1, Math.max(0, film.offsetLeft / dist()));
        const y = st.start + p * (st.end - st.start);
        if (app.lenis) app.lenis.scrollTo(y, { immediate: true });
        else scrollTo(0, y);
      };
      track.addEventListener('focusin', onFocus);
      return () => {
        track.removeEventListener('focusin', onFocus);
        wrap.classList.remove('is-pinned');
      };
    });

    /* ── keep trigger positions honest ── */
    app.refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    addEventListener('load', () => ScrollTrigger.refresh());
    document.addEventListener('vz:mode', () => setTimeout(() => ScrollTrigger.refresh(), 50));

    return { gsap, ScrollTrigger };
  } catch (err) {
    console.error('[vz] animation setup failed; restoring static content.', err);
    try {
      gsap.set(HIDDEN, { clearProps: 'all' });
    } catch (e) {}
    return null;
  }
}
