/*
 * Pure HTML renderers. No DOM access and no imports, so the same functions run
 * in the browser (case-study dialog) and in Node (build-time prerender).
 * Everything the site says comes from the JSON files in src/data.
 */

export const CHAPTERS = [
  { id: 'chapter-00', n: '00', short: 'Prologue', nav: null },
  { id: 'chapter-01', n: '01', short: 'The Beginning', nav: 'Story' },
  { id: 'chapter-02', n: '02', short: 'The Builder', nav: 'Work' },
  { id: 'chapter-03', n: '03', short: 'Beyond the Code', nav: 'Beyond' },
  { id: 'chapter-04', n: '04', short: 'Finding My Voice', nav: 'Voice' },
  { id: 'chapter-05', n: '05', short: 'The Unfinished', nav: 'Journal' },
  { id: 'archive', n: 'A', short: 'The Archive', nav: 'Archive', optional: 'gallery' },
  { id: 'chapter-06', n: '06', short: "What's Next?", nav: 'Contact' }
];

const PORTRAIT = {
  front: { src: 'images/portraits/front-820.webp', srcset: 'images/portraits/front-520.webp 520w, images/portraits/front-820.webp 820w, images/portraits/front-1200.webp 1200w', w: 820, h: 1166 },
  three: { src: 'images/portraits/three-quarter-820.webp', srcset: 'images/portraits/three-quarter-520.webp 520w, images/portraits/three-quarter-820.webp 820w, images/portraits/three-quarter-1200.webp 1200w', w: 820, h: 1277 }
};

/** chapters actually present for this build (the archive only exists once photos are added) */
export function chaptersFor(ctx) {
  const has = !!ctx.gallery?.photos?.length;
  return CHAPTERS.filter((c) => !c.optional || has);
}

export function esc(v) {
  return String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const chips = (arr, cls = 'chip') =>
  arr && arr.length ? `<ul class="chips" aria-label="Technologies">${arr.map((t) => `<li class="${cls}">${esc(t)}</li>`).join('')}</ul>` : '';

const projectLink = (ctx, p) => p.links?.linkedin || ctx.profile.links.linkedinProjects;

const ext = (href, text, cls = 'btn btn--ghost') =>
  `<a class="${cls}" href="${esc(href)}" target="_blank" rel="noopener noreferrer">${text} <span aria-hidden="true">↗</span><span class="sr-only"> (opens in a new tab)</span></a>`;

function narrationBtn(ctx, id) {
  const f = ctx.audio?.narration?.[id];
  if (!f) return '';
  return `<button type="button" class="btn btn--tiny" data-narration="${esc(id)}" data-src="${esc(f)}" aria-pressed="false">Listen <span aria-hidden="true">▶</span></button>`;
}

function chapterHead(ctx, id, n, label, headline) {
  return `
  <header class="chapter-head">
    <p class="label chapter-head__label">Chapter ${n} // ${esc(label)}</p>
    <h2 class="chapter-head__title" id="${id}-title" data-reveal>${esc(headline)}</h2>
    <span class="chapter-head__num" data-num="${Number(n)}" aria-hidden="true">${n}</span>
    ${narrationBtn(ctx, id)}
  </header>`;
}

/* ───────────────────────── header + menu ───────────────────────── */

export function renderHeader(ctx) {
  const nav = chaptersFor(ctx).filter((c) => c.nav)
    .map((c) => `<a href="#${c.id}" data-nav="${c.id}"><span class="nav__n">${c.n}</span> ${esc(c.nav)}</a>`)
    .join('');
  const soundAvail = !!ctx.audio?.soundtrack?.file;
  return `
  <header class="site-header" id="site-header">
    <div class="site-header__bar">
      <div class="site-header__left">
        <a class="site-header__logo" href="#chapter-00" data-nav="chapter-00" aria-label="Vaibhav Zipare, back to the start">VZ.</a>
        <p class="site-header__readout label" id="chapter-readout" aria-live="off"><span class="rec-dot" aria-hidden="true"></span><span id="chapter-readout-text">CH 00 // PROLOGUE</span></p>
      </div>
      <nav class="site-header__nav" aria-label="Documentary chapters" id="primary-nav">${nav}</nav>
      <div class="site-header__right">
        <button type="button" class="btn btn--small" id="mode-toggle" aria-pressed="false" data-label-doc="Recruiter mode" data-label-rec="Documentary mode">Recruiter mode</button>
        <button type="button" class="icon-btn" id="sound-toggle" aria-pressed="false" aria-label="Play soundtrack" ${soundAvail ? '' : 'hidden'}><svg class="ico ico--off" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M17 9l5 6M22 9l-5 6"/></svg><svg class="ico ico--on" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12"/></svg></button>
        <button type="button" class="icon-btn site-header__menu-btn" id="menu-toggle" aria-expanded="false" aria-controls="menu" aria-label="Open chapter index"><span class="burger" aria-hidden="true"></span></button>
      </div>
    </div>
    <div class="progress" aria-hidden="true"><div class="progress__bar" id="progress-bar"></div></div>
  </header>

  <div class="menu" id="menu" hidden data-lenis-prevent>
    <p class="label menu__title">Chapter index</p>
    <nav aria-label="Chapter index">
      <ol class="menu__list">
        ${chaptersFor(ctx).map((c) => `<li><a href="#${c.id}" data-nav="${c.id}"><span class="label">${c.n}</span><span class="menu__name">${esc(c.short)}</span></a></li>`).join('')}
      </ol>
    </nav>
  </div>

  <nav class="dots" id="chapter-dots" aria-label="Chapter progress">
    <ol>${chaptersFor(ctx).map((c) => `<li><a href="#${c.id}" data-nav="${c.id}" aria-label="${c.n === 'A' ? '' : 'Chapter ' + c.n + ': '}${esc(c.short)}"><span class="dots__label label">${c.n} ${esc(c.short)}</span><span class="dots__dot"></span></a></li>`).join('')}</ol>
  </nav>`;
}

/* ───────────────────────── documentary ───────────────────────── */

function renderHero(ctx) {
  const { profile, assets } = ctx;
  const [first, last] = profile.name.toUpperCase().split(' ');
  const p = PORTRAIT.front;
  return `
  <section class="chapter hero" id="chapter-00" data-chapter="00" data-title="Prologue" aria-labelledby="hero-title">
    <div class="hero__meta label">
      <span>An interactive personal documentary</span>
      <span>Chapter 00 — Prologue</span>
      <span>${esc(profile.location.split(',').slice(-1)[0].trim().toUpperCase())} / ${esc(profile.year)}</span>
    </div>
    <div class="hero__stage">
      <h1 class="hero__name" id="hero-title">
        <span class="hero__line"><span>${esc(first)}</span></span>
        <span class="hero__line"><span>${esc(last)}</span></span>
        <span class="sr-only"> — A work in progress.</span>
      </h1>
      <img class="hero__portrait" src="${p.src}" srcset="${p.srcset}" sizes="(max-width: 700px) 86vw, 540px" width="${p.w}" height="${p.h}" alt="Portrait of Vaibhav Zipare, arms crossed, wearing a black shirt" fetchpriority="high" decoding="async">
      <div class="hero__fade" aria-hidden="true"></div>
    </div>
    <div class="hero__foot">
      <div class="hero__copy">
        <p class="tag" data-hero-in>A WORK IN PROGRESS.</p>
        <p class="hero__role" data-hero-in>${esc(profile.roleLine)}</p>
        <p class="hero__tagline" data-hero-in>${esc(profile.tagline)}</p>
      </div>
      <div class="hero__actions" data-hero-in>
        <a class="btn btn--primary" href="#chapter-01" data-nav="chapter-01">Begin the story <span aria-hidden="true">↓</span></a>
        ${assets.resume ? `<a class="btn btn--ghost" href="${esc(profile.resume.file)}" target="_blank" rel="noopener">View ${esc(profile.resume.label)} <span aria-hidden="true">↗</span></a>` : ''}
      </div>
    </div>
  </section>`;
}

function renderBeginning(ctx) {
  const { chapters, profile, education, timeline } = ctx;
  const c = chapters.ch01;
  const p = PORTRAIT.three;
  const acts = education
    .map(
      (e, i) => `
    <article class="act" data-reveal>
      <p class="label act__meta">Act ${['I', 'II', 'III'][i]} · ${esc(e.dateLabel)}${e.status === 'current' ? ' <span class="tag tag--small">Current chapter</span>' : ''}</p>
      <h3 class="act__title">${esc(e.degree)}</h3>
      <p class="act__where">${esc(e.institution)}${e.place ? ', ' + esc(e.place) : ''}</p>
      <p class="act__text">${esc(e.narrative)}</p>
    </article>`
    )
    .join('');

  const main = timeline.filter((t) => !t.compact);
  const along = timeline.filter((t) => t.compact);
  const tracks = [...new Set(main.map((t) => t.track))];
  const byYear = {};
  main.forEach((t) => (byYear[t.date.slice(0, 4)] ||= []).push(t));
  const years = Object.keys(byYear).sort();
  const reel = years
    .map(
      (y) => `
      <li class="tl-year" data-year="${y}">
        <h4 class="tl-year__label" data-reveal>${y}</h4>
        <ol class="tl-year__items">
          ${byYear[y]
            .map(
              (t) => `
          <li class="tl-item" data-track="${esc(t.track)}">
            <p class="label tl-item__meta"><span class="tl-item__date">${esc(t.dateLabel)}</span><span class="tl-item__track">${esc(t.track)}</span></p>
            <h5 class="tl-item__title">${esc(t.title)}</h5>
            <p class="tl-item__text">${esc(t.text)}</p>
            ${t.photo ? `<img class="tl-item__photo" src="${esc(t.photo)}" alt="${esc(t.photoAlt || '')}" ${t.photoW ? `width="${t.photoW}" height="${t.photoH}"` : ''} loading="lazy" decoding="async">` : ''}
            ${t.project ? `<a class="link-btn" href="${esc(projectLink(ctx, ctx.projects.find((x) => x.id === t.project) || { links: {} }))}" target="_blank" rel="noopener noreferrer">View on LinkedIn →<span class="sr-only"> (opens in a new tab)</span></a>` : ''}
          </li>`
            )
            .join('')}
        </ol>
      </li>`
    )
    .join('');

  return `
  <section class="chapter" id="chapter-01" data-chapter="01" data-title="${esc(c.label)}" aria-labelledby="chapter-01-title">
    ${chapterHead(ctx, 'chapter-01', '01', c.label, c.headline)}
    <div class="beginning">
      <aside class="beginning__aside">
        <figure class="frame" data-mask>
          <img src="${p.src}" srcset="${p.srcset}" sizes="(max-width: 900px) 70vw, 380px" width="${p.w}" height="${p.h}" alt="Portrait of Vaibhav Zipare, three-quarter view, hands in pockets" loading="lazy" decoding="async">
          <figcaption class="label frame__cap"><span>${esc(c.portraitCaption)}</span><span>${esc(profile.year)}</span></figcaption>
        </figure>
        <div class="intro" data-reveal>
          ${profile.intro.map((t) => `<p>${esc(t)}</p>`).join('')}
        </div>
      </aside>
      <div class="beginning__main">
        <p class="lede" data-reveal>${esc(c.lede)}</p>
        <div class="acts">${acts}</div>
        <div class="reel">
          <div class="reel__head">
            <h3 class="reel__title" data-reveal>${esc(c.reelTitle)}</h3>
            <p class="reel__note">${esc(c.reelNote)}</p>
            <div class="filters" role="group" aria-label="Filter the timeline by theme">
              <button type="button" class="filter is-active" data-filter="all" aria-pressed="true">All</button>
              ${tracks.map((t) => `<button type="button" class="filter" data-filter="${esc(t)}" aria-pressed="false">${esc(t)}</button>`).join('')}
            </div>
          </div>
          <div class="timeline" data-timeline>
            <div class="timeline__line" aria-hidden="true"><span></span></div>
            <ol class="timeline__list">${reel}</ol>
          </div>
        </div>
        ${
          along.length
            ? `<div class="along">
          <h3 class="along__title" data-reveal>${esc(c.alongTitle)}</h3>
          <p class="along__note">${esc(c.alongNote)}</p>
          <ul class="along__list">
            ${along
              .map(
                (t) => `<li class="along__item" data-reveal><span class="label along__date">${esc(t.dateLabel)}</span><span class="along__body"><strong>${esc(t.title)}</strong><span>${esc(t.text)}</span></span><span class="label along__track">${esc(t.track)}</span></li>`
              )
              .join('')}
          </ul>
        </div>`
            : ''
        }
      </div>
    </div>
  </section>`;
}

function poster(p, i) {
  const img = p.images && p.images[0];
  return `
    <div class="film__poster" aria-hidden="${img ? 'false' : 'true'}">
      ${
        img
          ? `<img src="${esc(img.src)}" alt="${esc(img.alt || p.name + ' screenshot')}" loading="lazy">`
          : `<span class="film__idx">${String(i + 1).padStart(2, '0')}</span>
      <span class="film__ghost">${esc(p.name)}</span>
      <span class="film__tc label">${esc(p.dates.label)}</span>
      <span class="film__rule"></span>`
      }
    </div>`;
}

function renderBuilder(ctx) {
  const { chapters, projects } = ctx;
  const c = chapters.ch02;
  const evo = projects.find((p) => p.evolution);
  const evoBlock = evo
    ? `<article class="evolution" data-reveal><p class="tag">Featured evolution</p><h3 class="evolution__title">${esc(evo.evolution.title)}</h3><div class="evolution__gens">${evo.evolution.generations
        .map((g) => `<div><p class="label">${esc(g.label)}</p><p>${esc(g.text)}</p></div>`)
        .join('')}</div>${ext(projectLink(ctx, evo), 'See it on LinkedIn')}</article>`
    : '';
  const films = projects
    .map(
      (p, i) => `
    <article class="film" id="film-${esc(p.id)}" role="listitem" aria-labelledby="film-${esc(p.id)}-t">
      ${poster(p, i)}
      <div class="film__body">
        <p class="label">${String(i + 1).padStart(2, '0')} // ${esc(p.kicker)}</p>
        <h3 class="film__title" id="film-${esc(p.id)}-t">${esc(p.name)}</h3>
        ${p.status ? `<p class="status ${/live|deployed/i.test(p.status.label) ? 'status--live' : ''}"><span class="rec-dot" aria-hidden="true"></span>${esc(p.status.label)}</p>` : ''}
        <p class="film__logline">${esc(p.logline)}</p>
        ${chips(p.stack)}
        <p class="label film__dates">${esc(p.dates.label)}</p>
        <div class="film__actions">
          ${ext(projectLink(ctx, p), 'View on LinkedIn', 'btn btn--primary')}
          ${p.links?.github ? ext(p.links.github, 'GitHub') : ''}
        </div>
      </div>
    </article>`
    )
    .join('');
  return `
  <section class="chapter chapter--alt" id="chapter-02" data-chapter="02" data-title="${esc(c.label)}" aria-labelledby="chapter-02-title">
    ${chapterHead(ctx, 'chapter-02', '02', c.label, c.headline)}
    <p class="lede" data-reveal>${esc(c.lede)}</p>
    ${evoBlock}
    <div class="projects" id="projects">
      <div class="projects__bar">
        <span class="label">Selected work (${String(projects.length).padStart(2, '0')})</span>
        <div class="rail-controls">
          <button type="button" class="icon-btn" id="rail-prev" aria-label="Previous project">←</button>
          <button type="button" class="icon-btn" id="rail-next" aria-label="Next project">→</button>
        </div>
      </div>
      <div class="projects__viewport">
        <div class="projects__track" id="project-track" role="list" aria-label="Projects">${films}</div>
      </div>
    </div>
  </section>`;
}

function renderBeyond(ctx) {
  const { chapters, profile } = ctx;
  const c = chapters.ch03;
  return `
  <section class="chapter" id="chapter-03" data-chapter="03" data-title="${esc(c.label)}" aria-labelledby="chapter-03-title">
    ${chapterHead(ctx, 'chapter-03', '03', c.label, c.headline)}
    <div class="spread">
      <div class="spread__left">
        <p class="label">Editorial // a multidisciplinary lens</p>
        <p class="spread__essay" data-reveal>${esc(c.essay)}</p>
        <blockquote class="pull" data-reveal>
          <p>“${esc(profile.linkedinSummaryQuote)}”</p>
          <footer class="label">${esc(c.quoteSource)}</footer>
        </blockquote>
        <p class="legend">${esc(c.legend)}</p>
      </div>
      <div class="spread__right">
        ${c.rows
          .map(
            (r, i) => `
        <article class="row" data-reveal>
          <span class="label row__n">03.${i + 1}</span>
          <h3 class="row__title">${esc(r.title)}</h3>
          <p class="row__text">${esc(r.text)}</p>
          <span class="badge badge--${r.tag.toLowerCase()}">${esc(r.tag)}</span>
        </article>`
          )
          .join('')}
      </div>
    </div>
  </section>`;
}

function renderVoice(ctx) {
  const c = ctx.chapters.ch04;
  return `
  <section class="chapter chapter--alt" id="chapter-04" data-chapter="04" data-title="${esc(c.label)}" aria-labelledby="chapter-04-title">
    ${chapterHead(ctx, 'chapter-04', '04', c.label, c.headline)}
    <div class="voice">
      <div class="voice__lead">
        <blockquote class="voice__statement" data-reveal>${esc(c.statement)}</blockquote>
        <p class="voice__text" data-reveal>${esc(c.text)}</p>
        ${
          c.photo
            ? `<figure class="frame frame--wide" data-mask><img src="${esc(c.photo.src)}" width="${c.photo.w}" height="${c.photo.h}" alt="${esc(c.photo.alt)}" loading="lazy" decoding="async"><figcaption class="label frame__cap"><span>${esc(c.photo.caption)}</span></figcaption></figure>`
            : ''
        }
      </div>
      <div class="voice__arenas">
        <p class="label">${esc(c.arenasTitle)}</p>
        <ul>
          ${c.arenas.map((a) => `<li data-reveal><h3>${esc(a.label)}</h3><p>${esc(a.text)}</p></li>`).join('')}
        </ul>
      </div>
    </div>
  </section>`;
}

function renderUnfinished(ctx) {
  const { chapters, journal } = ctx;
  const c = chapters.ch05;
  const cls = (s) => s.toLowerCase().replace(/\s+/g, '-');
  return `
  <section class="chapter" id="chapter-05" data-chapter="05" data-title="${esc(c.label)}" aria-labelledby="chapter-05-title">
    ${chapterHead(ctx, 'chapter-05', '05', c.label, c.headline)}
    <p class="lede" data-reveal>${esc(journal.intro)}</p>
    <ul class="status-legend label" aria-label="Status labels">${journal.statuses.map((s) => `<li><span class="status-pill status-pill--${cls(s)}">${esc(s)}</span></li>`).join('')}</ul>
    <div class="journal">
      ${journal.items
        .map(
          (j) => `
      <article class="journal__card" data-reveal>
        <header><h3>${esc(j.title)}</h3><span class="status-pill status-pill--${cls(j.status)}">${esc(j.status)}</span></header>
        <p>${esc(j.text)}</p>
        <p class="label">Since ${esc(j.since)}</p>
      </article>`
        )
        .join('')}
    </div>
    <div class="changelog">
      <h3 class="changelog__title" data-reveal>${esc(c.changelogTitle)}</h3>
      <ol class="changelog__list">
        ${journal.changelog.map((e) => `<li data-reveal><span class="label">${esc(e.date)}</span><span>${esc(e.text)}</span></li>`).join('')}
      </ol>
    </div>
  </section>`;
}


function renderArchive(ctx) {
  const g = ctx.gallery;
  if (!g?.photos?.length) return '';
  const rank = (p) => (p.date ? p.date : '0000');
  const photos = g.photos.slice().sort((a, b) => rank(b).localeCompare(rank(a)));
  const years = [...new Set(photos.map((p) => String(p.year)))].sort((a, b) => (a === 'Undated') - (b === 'Undated') || b.localeCompare(a));
  const dated = years.filter((y) => /^\d{4}$/.test(y));
  const cats = g.categories || {};
  const catKeys = Object.keys(cats).filter((k) => photos.some((p) => p.category === k));
  const span = dated.length > 1 ? `${dated[dated.length - 1]}–${dated[0].slice(2)}` : dated[0] || '';
  return `
  <section class="chapter chapter--alt archive" id="archive" data-chapter="A" data-title="The Archive" aria-labelledby="archive-title">
    <header class="chapter-head">
      <p class="label chapter-head__label">The archive // ${photos.length} photograph${photos.length === 1 ? '' : 's'}</p>
      <h2 class="chapter-head__title" id="archive-title" data-reveal>${esc(g.headline)}</h2>
      <span class="chapter-head__num" aria-hidden="true">${esc(span)}</span>
    </header>
    <p class="lede" data-reveal>${esc(g.intro)}</p>
    <div class="archive__filters">
      <div class="filters" role="group" aria-label="Filter photographs by year">
        <button type="button" class="filter is-active" data-gfilter="year" data-value="all" aria-pressed="true">All years</button>
        ${years.map((y) => `<button type="button" class="filter" data-gfilter="year" data-value="${esc(y)}" aria-pressed="false">${esc(y)}</button>`).join('')}
      </div>
      <div class="filters" role="group" aria-label="Filter photographs by theme">
        <button type="button" class="filter is-active" data-gfilter="cat" data-value="all" aria-pressed="true">All themes</button>
        ${catKeys.map((k) => `<button type="button" class="filter" data-gfilter="cat" data-value="${esc(k)}" aria-pressed="false">${esc(cats[k])}</button>`).join('')}
      </div>
    </div>
    <ul class="gallery" id="gallery">
      ${photos
        .map(
          (p, i) => `
      <li class="gallery__item" data-year="${esc(p.year)}" data-cat="${esc(p.category)}">
        <a class="shot" href="${esc(p.src)}" data-full="${esc(p.src)}" data-caption="${esc(p.caption || '')}" data-date="${esc(p.dateLabel || p.year)}" data-place="${esc(p.place || '')}" data-cat="${esc(cats[p.category] || '')}" aria-label="Open photograph: ${esc(p.caption || 'Photo ' + (i + 1))}, ${esc(p.dateLabel || p.year)}">
          <img src="${esc(p.thumb || p.src)}" alt="${esc(p.alt || p.caption || '')}" ${p.w && p.h ? `width="${p.w}" height="${p.h}"` : ''} loading="lazy" decoding="async">
          <span class="shot__cap label"><span>${esc(p.dateLabel || p.year)}</span>${p.caption ? `<span>${esc(p.caption)}</span>` : ''}</span>
        </a>
      </li>`
        )
        .join('')}
    </ul>
    <p class="archive__empty" id="gallery-empty" hidden>No photographs match that combination.</p>
  </section>`;
}

function renderClosing(ctx) {
  const { chapters, profile, assets, projects } = ctx;
  const c = chapters.ch06;
  const p = PORTRAIT.front;
  const av = profile.availability;
  return `
  <section class="chapter closing" id="chapter-06" data-chapter="06" data-title="${esc(c.label)}" aria-labelledby="chapter-06-title">
    <div class="closing__veil" aria-hidden="true"></div>
    <p class="label chapter-label">Final chapter // ${esc(c.label)}</p>
    <div class="closing__stage">
      <h2 class="closing__title" id="chapter-06-title"><span class="closing__line">THIS IS</span> <span class="closing__line">NOT THE</span> <span class="closing__line">END.</span></h2>
      <img class="closing__portrait" src="${p.src}" srcset="${p.srcset}" sizes="(max-width: 700px) 60vw, 340px" width="${p.w}" height="${p.h}" alt="" loading="lazy" decoding="async">
    </div>
    <p class="closing__sub" data-reveal>${esc(c.sub)}</p>
    <div class="closing__grid">
      <div data-reveal>
        <p class="tag">Say hello</p>
        <p class="closing__ask">${esc(c.ask)}</p>
        ${av?.enabled && av.text ? `<p class="closing__avail">${esc(av.text)}</p>` : ''}
      </div>
      <div class="closing__links" data-reveal>
        ${ext(profile.links.linkedin, 'Connect on LinkedIn', 'btn btn--primary')}
        ${profile.contact.email ? `<a class="btn btn--ghost" href="mailto:${esc(profile.contact.email)}">Email me</a>` : ''}
        ${profile.contact.github ? ext(profile.contact.github, 'GitHub') : ''}
        ${assets.resume ? `<a class="btn btn--ghost" href="${esc(profile.resume.file)}" target="_blank" rel="noopener">View ${esc(profile.resume.label)} <span aria-hidden="true">↗</span></a>` : ''}
        <button type="button" class="btn btn--ghost" data-set-mode="recruiter">Recruiter mode</button>
      </div>
    </div>
    <footer class="credits">
      ${c.credits.map((l) => `<p class="credits__line">${esc(l)}</p>`).join('')}
      ${ctx.audio?.soundtrack?.file && ctx.audio.soundtrack.credit ? `<p class="credits__music label">Music: ${esc(ctx.audio.soundtrack.credit)}</p>` : ''}
      <p class="credits__tbc">${esc(c.tbc)}</p>
    </footer>
  </section>`;
}

export function renderDocumentary(ctx) {
  return [renderHero(ctx), renderBeginning(ctx), renderBuilder(ctx), renderBeyond(ctx), renderVoice(ctx), renderUnfinished(ctx), renderArchive(ctx), renderClosing(ctx)].join('\n');
}

/* ───────────────────────── recruiter mode ───────────────────────── */

export function renderRecruiter(ctx) {
  const { profile, education, experience, projects, achievements, assets } = ctx;
  const li = (a) => `<li>${esc(a)}</li>`;
  const section = (id, title, body) => `<section class="rec__section" aria-labelledby="rec-${id}"><h2 class="rec__h" id="rec-${id}">${title}</h2>${body}</section>`;
  const job = (x) => `
    <article class="rec__item">
      <div class="rec__item-head"><h3>${esc(x.title)}, ${esc(x.organisation)}</h3><span>${esc(x.dateLabel)}</span></div>
      ${x.summary ? `<p>${esc(x.summary)}</p>` : ''}
    </article>`;
  const av = profile.availability;
  return `
  <div class="rec__wrap">
    <header class="rec__top">
      <div>
        <h1 class="rec__name">${esc(profile.name)}</h1>
        <p class="rec__headline">${esc(profile.roleLine)} ${esc(profile.location)}</p>
      </div>
      <div class="rec__tools">
        ${assets.resume ? `<a class="btn btn--dark" href="${esc(profile.resume.file)}" download>Download ${esc(profile.resume.label)}</a>` : ''}
        <button type="button" class="btn btn--dark-ghost" data-print>Print / save as PDF</button>
        <button type="button" class="btn btn--dark-ghost" data-set-mode="documentary">Documentary mode</button>
      </div>
    </header>
    ${section('summary', 'Professional summary', profile.intro.map((t) => `<p>${esc(t)}</p>`).join(''))}
    ${section(
      'education',
      'Education',
      education
        .slice()
        .reverse()
        .map(
          (e) => `<article class="rec__item"><div class="rec__item-head"><h3>${esc(e.degree)}</h3><span>${esc(e.dateLabel)}</span></div><p>${esc(e.institution)}${e.place ? ', ' + esc(e.place) : ''}</p></article>`
        )
        .join('')
    )}
    ${section('experience', 'Experience', experience.positions.map(job).join(''))}
    ${section('volunteering', 'Volunteering', experience.volunteering.map(job).join(''))}
    ${section('technical', 'Technical skills', `<ul class="rec__tags">${profile.skills.technical.map(li).join('')}</ul>`)}
    ${section('management', 'Management and entrepreneurial skills', `<ul class="rec__tags">${profile.skills.management.map(li).join('')}</ul>`)}
    ${section(
      'projects',
      'Selected projects',
      projects
        .map(
          (p) => `
      <article class="rec__item">
        <div class="rec__item-head"><h3>${esc(p.name)}</h3><span>${esc(p.dates.label)}</span></div>
        <p>${esc(p.logline)}${p.status ? ' <strong>' + esc(p.status.label) + '.</strong>' : ''}</p>
        ${p.stack.length ? `<p class="rec__stack">${p.stack.map(esc).join(' · ')}</p>` : ''}
        <p class="rec__links"><a href="${esc(projectLink(ctx, p))}" target="_blank" rel="noopener noreferrer">Details on LinkedIn</a></p>
      </article>`
        )
        .join('')
    )}
    ${section(
      'certs',
      'Certifications',
      `<ul class="rec__certs">${achievements.certifications
        .map((c) => `<li><span>${c.url ? `<a href="${esc(c.url)}" target="_blank" rel="noopener noreferrer">${esc(c.name)}</a>` : esc(c.name)}, ${esc(c.issuer)}</span><span>${esc(c.date || '')}</span></li>`)
        .join('')}</ul>`
    )}
    ${section('achievements', 'Achievements', achievements.achievements.map((a) => `<article class="rec__item"><div class="rec__item-head"><h3>${esc(a.title)}</h3><span>${esc(a.date)}</span></div><p>${esc(a.text)}</p></article>`).join(''))}
    ${av?.enabled && av.text ? section('availability', 'Internship availability', `<p>${esc(av.text)}</p>`) : ''}
    ${section(
      'contact',
      'Contact',
      `<ul class="rec__contact">
        <li><a href="${esc(profile.links.linkedin)}" target="_blank" rel="noopener noreferrer">LinkedIn</a></li>
        ${profile.contact.email ? `<li><a href="mailto:${esc(profile.contact.email)}">${esc(profile.contact.email)}</a></li>` : ''}
        ${profile.contact.github ? `<li><a href="${esc(profile.contact.github)}" target="_blank" rel="noopener noreferrer">GitHub</a></li>` : ''}
      </ul>`
    )}
  </div>`;
}
