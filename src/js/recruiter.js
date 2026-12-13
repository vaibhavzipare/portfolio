const $ = (s, r = document) => r.querySelector(s);

export function initRecruiter(app) {
  const doc = $('#documentary');
  const rec = $('#recruiter');
  const btn = $('#mode-toggle');
  const baseTitle = document.title;

  function apply(mode) {
    const isRec = mode === 'recruiter';
    document.body.dataset.mode = mode;
    doc.hidden = isRec;
    rec.hidden = !isRec;
    btn.setAttribute('aria-pressed', String(isRec));
    btn.textContent = isRec ? btn.dataset.labelRec : btn.dataset.labelDoc;
    document.title = isRec ? 'Vaibhav Zipare — Recruiter view' : baseTitle;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', isRec ? '#f5f5f0' : '#080808');
    if (app.lenis) app.lenis.scrollTo(0, { immediate: true });
    else scrollTo(0, 0);
    document.dispatchEvent(new CustomEvent('vz:mode', { detail: { mode } }));
    app.refresh();
  }

  function setMode(mode, { push = true, then } = {}) {
    if (document.body.dataset.mode === mode) return then?.();
    apply(mode);
    if (push) {
      const url = new URL(location.href);
      url.hash = '';
      if (mode === 'recruiter') url.searchParams.set('mode', 'recruiter');
      else url.searchParams.delete('mode');
      history.pushState({ mode }, '', url.pathname + url.search);
    }
    then?.();
  }

  document.addEventListener('vz:set-mode', (e) => setMode(e.detail.mode, { then: e.detail.then }));

  btn.addEventListener('click', () => setMode(document.body.dataset.mode === 'recruiter' ? 'documentary' : 'recruiter'));
  document.addEventListener('click', (e) => {
    const m = e.target.closest('[data-set-mode]');
    if (m) return setMode(m.dataset.setMode);
    if (e.target.closest('[data-print]')) window.print();
  });

  addEventListener('popstate', () => {
    const mode = new URLSearchParams(location.search).get('mode') === 'recruiter' ? 'recruiter' : 'documentary';
    if (document.body.dataset.mode !== mode) apply(mode);
  });

  if (new URLSearchParams(location.search).get('mode') === 'recruiter') apply('recruiter');
  return { setMode };
}
