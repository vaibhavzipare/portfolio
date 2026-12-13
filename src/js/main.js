import '../css/main.css';
import '../css/animations.css';
import '../css/responsive.css';

import projects from '../data/projects.json';
import profile from '../data/profile.json';
import audio from '../data/audio.json';

import { initNavigation } from './navigation.js';
import { initRecruiter } from './recruiter.js';
import { initAudio } from './audio.js';
import { initGallery } from './gallery.js';
import { initAnimations } from './animations.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

const app = {
  reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
  lenis: null,
  projects,
  profile,
  refresh() {},
  scrollTo: null
};

const safe = (name, fn) => {
  try {
    return fn();
  } catch (err) {
    console.error(`[vz] ${name} failed`, err);
  }
};

/* title card: once per browser session. With a soundtrack it waits for the visitor to press
   "Start the documentary" (that click is also what lets the browser play the music).
   Without a soundtrack it is the short, skippable card. */
function playIntro() {
  const skip = app.reduced || sessionStorage.getItem('vz-intro') || location.hash || new URLSearchParams(location.search).get('mode') === 'recruiter';
  document.documentElement.classList.remove('intro-pending');
  if (skip) return Promise.resolve();
  const hasSound = !!audio?.soundtrack?.file;
  return new Promise((resolve) => {
    const card = document.createElement('div');
    card.className = 'intro-card';
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-label', 'Opening title');
    card.innerHTML = `
      <div class="intro-card__inner">
        <p class="label intro-card__a">An interactive personal documentary</p>
        <p class="intro-card__b">VAIBHAV ZIPARE</p>
        <p class="intro-card__c"><span>A WORK IN PROGRESS.</span></p>
      </div>
      ${hasSound
        ? `<div class="intro-card__actions">
             <button type="button" class="btn btn--primary intro-card__start"><span class="rec-dot" aria-hidden="true"></span>Start the documentary</button>
             <button type="button" class="intro-card__quiet">Continue without sound</button>
             <p class="label intro-card__hint">Best experienced with sound on</p>
           </div>`
        : '<button type="button" class="btn btn--small intro-card__skip">Skip introduction</button>'}`;
    document.body.appendChild(card);
    const skipBtn = $(hasSound ? '.intro-card__start' : '.intro-card__skip', card);
    skipBtn.focus({ preventScroll: true });
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      try {
        sessionStorage.setItem('vz-intro', '1');
      } catch (e) {}
      card.classList.add('is-out');
      setTimeout(() => card.remove(), 750);
      resolve();
    };
    const enter = (sound) => {
      document.dispatchEvent(new CustomEvent('vz:enter', { detail: { sound } }));
      finish();
    };
    if (hasSound) {
      skipBtn.addEventListener('click', () => enter(true));
      $('.intro-card__quiet', card).addEventListener('click', () => enter(false));
      card.addEventListener('keydown', (e) => e.key === 'Escape' && enter(false));
    } else {
      skipBtn.addEventListener('click', finish);
      card.addEventListener('keydown', (e) => e.key === 'Escape' && finish());
      setTimeout(finish, 2600);
    }
  });
}

function initTimelineFilters() {
  const buttons = $$('.filter');
  if (!buttons.length) return;
  buttons.forEach((b) =>
    b.addEventListener('click', () => {
      const f = b.dataset.filter;
      buttons.forEach((x) => {
        const on = x === b;
        x.classList.toggle('is-active', on);
        x.setAttribute('aria-pressed', String(on));
      });
      $$('.tl-item').forEach((it) => (it.hidden = f !== 'all' && it.dataset.track !== f));
      $$('.tl-year').forEach((y) => (y.hidden = !$$('.tl-item:not([hidden])', y).length));
      app.refresh();
    })
  );
}

function initRail() {
  const track = $('#project-track');
  if (!track) return;
  const step = (dir) => {
    const film = $('.film', track);
    const w = film ? film.getBoundingClientRect().width + 24 : 480;
    track.scrollBy({ left: dir * w, behavior: app.reduced ? 'auto' : 'smooth' });
  };
  $('#rail-prev')?.addEventListener('click', () => step(-1));
  $('#rail-next')?.addEventListener('click', () => step(1));
}

/* Pictures lower on the page are lazy by default. Once the page has loaded, fetch them all in the
   background (the opening card is the perfect moment) so nothing pops in while scrolling. */
function warmImages() {
  const go = () => $$('img[loading="lazy"]').forEach((img) => { img.loading = 'eager'; });
  const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 300));
  if (document.readyState === 'complete') idle(go);
  else window.addEventListener('load', () => idle(go), { once: true });
}

function boot() {
  if (!$('#documentary')?.children.length) {
    document.body.insertAdjacentHTML('afterbegin', '<p class="noscript">Sorry, the story did not load. Please refresh the page.</p>');
    return;
  }
  if (!app.reduced) document.documentElement.classList.add('has-smooth');

  // a missing image should never leave a broken-image icon
  document.addEventListener('error', (e) => e.target?.tagName === 'IMG' && e.target.classList.add('is-broken'), true);

  const introDone = playIntro();
  warmImages();

  safe('navigation', () => initNavigation(app));
  safe('recruiter', () => initRecruiter(app));
  safe('audio', () => initAudio(app, audio));
  safe('gallery', () => initGallery(app));
  safe('filters', initTimelineFilters);
  safe('rail', initRail);

  initAnimations(app, introDone).catch((err) => console.error('[vz] animations failed', err));
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
