import { renderCaseStudy } from './render.js';

export function initCases(app) {
  const dlg = document.getElementById('case-dialog');
  const content = document.getElementById('case-content');
  if (!dlg || typeof dlg.showModal !== 'function') return;
  const baseTitle = document.title;
  let lastFocus = null;
  let closingFromPop = false;

  const hashId = () => {
    const m = location.hash.match(/^#\/project\/(.+)$/);
    return m ? decodeURIComponent(m[1]) : null;
  };

  function open(id, { push = true } = {}) {
    const p = app.projects.find((x) => x.id === id);
    if (!p) return;
    content.innerHTML = renderCaseStudy(p);
    lastFocus = document.activeElement;
    if (!dlg.open) dlg.showModal();
    dlg.scrollTop = 0;
    app.lenis?.stop();
    document.title = `${p.name} — ${baseTitle}`;
    if (push) history.pushState({ case: id }, '', '#/project/' + encodeURIComponent(id));
  }

  dlg.addEventListener('close', () => {
    app.lenis?.start();
    document.title = document.body.dataset.mode === 'recruiter' ? 'Vaibhav Zipare — Recruiter view' : baseTitle;
    lastFocus?.focus?.({ preventScroll: true });
    if (!closingFromPop) {
      if (history.state && history.state.case) history.back();
      else if (hashId()) history.replaceState(null, '', location.pathname + location.search);
    }
    closingFromPop = false;
  });

  addEventListener('popstate', () => {
    const id = hashId();
    if (id) open(id, { push: false });
    else if (dlg.open) {
      closingFromPop = true;
      dlg.close();
    }
  });

  document.addEventListener('click', (e) => {
    const o = e.target.closest('[data-case]');
    if (o) return open(o.dataset.case);
    if (e.target.closest('[data-close-case]') || e.target === dlg) dlg.close();
  });

  if (hashId()) open(hashId(), { push: false });
}
