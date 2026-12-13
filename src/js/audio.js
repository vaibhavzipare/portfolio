/*
 * Optional soundtrack + chapter narration.
 * The soundtrack starts by itself once the site loads (as soon as the browser
 * allows it) and the visitor can mute it with the speaker button; a mute is
 * remembered. Set "autoplay": false in src/data/audio.json to turn this off.
 * If no audio file is listed in src/data/audio.json, every audio control stays hidden.
 */
const KEY = 'vz-sound';
const store = {
  get: () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } },
  set: (v) => { try { localStorage.setItem(KEY, v); } catch (e) {} }
};

export function initAudio(app, data) {
  const btn = document.getElementById('sound-toggle');
  const track = data?.soundtrack;
  let music = null;
  let narr = null;
  let narrBtn = null;

  const setPressed = (on) => {
    if (!btn) return;
    btn.setAttribute('aria-pressed', String(on));
    btn.setAttribute('aria-label', on ? 'Mute soundtrack' : 'Play soundtrack');
  };

  if (btn && track?.file) {
    music = new Audio(track.file);
    music.loop = true;
    music.preload = 'auto';
    music.volume = track.volume ?? 0.35;
    btn.hidden = false;
    setPressed(false);

    // wantsMusic: true unless the visitor has muted it (remembered across visits)
    let wantsMusic = (track.autoplay ?? true) && store.get() !== 'off';

    const start = async () => {
      try {
        await music.play();
        setPressed(true);
        return true;
      } catch (e) {
        setPressed(false);
        return false;
      }
    };

    // Browsers block sound before the visitor interacts with the page, so try
    // straight away and, if blocked, start on the first click, key, touch or scroll.
    const EVENTS = ['pointerdown', 'keydown', 'touchstart', 'wheel'];
    const unlock = async (ev) => {
      if (ev?.target?.closest?.('.intro-card')) return; // the opening card's own buttons decide
      if (!wantsMusic || !music.paused) return detach();
      if (await start()) detach();
    };
    const detach = () => EVENTS.forEach((ev) => window.removeEventListener(ev, unlock, true));
    if (wantsMusic) {
      start().then((ok) => { if (!ok) EVENTS.forEach((ev) => window.addEventListener(ev, unlock, { capture: true, passive: true })); });
    }

    // the opening card's "Start the documentary" / "Continue without sound" buttons
    document.addEventListener('vz:enter', async (e) => {
      if (e.detail?.sound) {
        wantsMusic = true;
        store.set('on');
        detach();
        await start();
      } else {
        wantsMusic = false;
        store.set('off');
        detach();
        music.pause();
        setPressed(false);
      }
    });

    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      if (music.paused) {
        wantsMusic = true;
        store.set('on');
        detach();
        await start();
      } else {
        wantsMusic = false;
        music.pause();
        store.set('off');
        setPressed(false);
      }
    });

    // pause while the tab is hidden, resume when it comes back (unless muted)
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) music.pause();
      else if (wantsMusic) start();
    });
  } else if (btn) btn.hidden = true;

  document.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-narration]');
    if (!b) return;
    if (narr && !narr.paused) {
      narr.pause();
      narrBtn?.setAttribute('aria-pressed', 'false');
      if (narrBtn === b) return;
    }
    narrBtn = b;
    narr = new Audio(b.dataset.src);
    narr.addEventListener('ended', () => b.setAttribute('aria-pressed', 'false'));
    try {
      if (music && !music.paused) music.volume = (track.volume ?? 0.35) * 0.4;
      await narr.play();
      b.setAttribute('aria-pressed', 'true');
      narr.addEventListener('ended', () => music && (music.volume = track.volume ?? 0.35));
    } catch (err) {
      b.hidden = true; // file missing: hide control gracefully
    }
  });
}
