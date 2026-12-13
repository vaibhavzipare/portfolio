# VAIBHAV ZIPARE — A WORK IN PROGRESS.

An interactive personal documentary portfolio. Vanilla JS + GSAP/ScrollTrigger + Lenis, built with Vite.
Static-first: the chapters are prerendered into the HTML at build time, so the page reads fine before (or without) JavaScript.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # output in dist/
npm run preview    # serve dist/ locally
```

Optional, for canonical URLs, absolute Open Graph URLs, `sitemap.xml` and the `Sitemap:` line in `robots.txt`:

```bash
SITE_URL=https://your-domain.com npm run build
```

## Deploy

`dist/` is plain static files (relative paths, so it also works from a sub-path).

- **Vercel / Netlify:** import the repo. Build command `npm run build`, output directory `dist`. Add `SITE_URL` as an environment variable.
- **GitHub Pages:** build locally (or in an Action) and publish the `dist/` folder.

## Update your content (no code needed)

Everything on the page comes from `src/data/*.json`. Edit, save, and the dev server reloads.

| File | What it controls |
| --- | --- |
| `profile.json` | Name, intro, links, **email**, **GitHub**, **résumé file**, availability, skills |
| `education.json` | Education entries and their narration |
| `experience.json` | Positions and volunteering |
| `projects.json` | Project intros shown on the site (add an object to add a project). Each links to LinkedIn |
| `timeline.json` | Chapter 01 reel |
| `journal.json` | Chapter 05 cards and changelog (add a line at the top) |
| `chapters.json` | Headlines and copy for chapters 01–06 |
| `achievements.json` | Certifications and achievements |
| `audio.json` | Soundtrack and per-chapter narration files |
| `gallery.json` | The photo archive: captions, alt text, dates, places |

Fields set to `null` are simply not shown. Nothing is hidden behind a placeholder.

### Turn features on
- **Résumé:** put the PDF in `public/documents/`, set `profile.json → resume.file` to `"documents/your-file.pdf"`. The View/Download buttons appear automatically.
- **Email / GitHub:** set `contact.email` / `contact.github`.
- **Internship availability:** set `availability.enabled` to `true` and write `availability.text`.
- **Project screenshots:** put WebP files in `public/images/projects/` and list them in the project's `images` array: `{ "src": "images/projects/x.webp", "alt": "…" }`.
- **Android Aid "One Idea. Two Generations."** Fill the project's `evolution` field: `{ "title": "One Idea. Two Generations.", "generations": [{ "label": "Gen 01", "text": "…" }, { "label": "Gen 02", "text": "…" }] }`. The featured block and case study appear automatically.
- **Timeline photos:** set a timeline entry's `photo` to `images/events/your-photo.webp` (nothing shows when it is `null`).
- **Timeline vs. "Along the way":** in `timeline.json`, an entry with `"compact": true` appears in the compact "Along the way" list after the timeline; `false` puts it in the full timeline.
- **Soundtrack / narration:** put licensed audio in `public/audio/`, set `audio.json → soundtrack.file` (e.g. `"audio/theme.mp3"`) and/or `narration["chapter-01"]`. Controls stay hidden until files are listed. The soundtrack starts automatically (on the visitor's first click, key press, touch or scroll, because browsers block sound before that) and the speaker button mutes it. Set `"autoplay": false` in `audio.json` to turn this off.

### Add photos to the archive
1. Put the photos in `gallery-src/gallery/<theme>/` and list each one in `gallery-src/archive.json`:
   `{ "image": "gallery/teamwork/my-photo.jpg", "title": "Caption", "date": "2025-02-17", "category": "teamwork" }` (`date` may be `null`).
2. Run `npm run photos`. It creates a 1600 px WebP and a 640 px thumbnail in `public/images/gallery/` and adds the entry to `src/data/gallery.json`.
3. Open `src/data/gallery.json` and improve each entry's `caption`, `alt` (a plain description for screen readers) and `place`. Add new themes to its `categories` map. Entries already in the file are never overwritten.

The **Archive** section filters by year and by theme, and opens a full-screen viewer (arrow keys, swipe, Esc). It only appears when `gallery.json` has photos.
Archive photos appear only in the Archive section. (A timeline entry can still show its own photo through `photo`, `photoW`, `photoH`, `photoAlt` in `timeline.json`.)

### Replace photographs
Portraits live in `public/images/portraits/` (`front-*.webp`, `three-quarter-*.webp`, transparent backgrounds). Keep file names and sizes (520 and 820 px wide) and they swap in place. To convert a new photo:

```bash
npm run images -- my-photo.jpg public/images/events/stage 1200
```

## Add background music
Use a track you own or one with a licence that allows use on a website. The player is already built and stays hidden until a file is set.
1. Put the file in `public/audio/`, e.g. `public/audio/theme.mp3` (MP3 under about 3 MB, a loopable instrumental, 1–3 minutes).
2. In `src/data/audio.json` set `"file": "audio/theme.mp3"` and, if the licence requires credit, `"credit": "Title by Artist (CC BY 4.0)"`. The credit then shows in the closing credits.
3. Reload. When a track is set, the opening card shows a "Start the documentary" button (and "Continue without sound"). That click starts the music, which the speaker button in the header can then mute. A visitor who mutes it stays muted on later visits.
Good places to find licensed music: YouTube Audio Library, Pixabay Music, Free Music Archive, Incompetech. Check the licence on each track. Search for "cinematic ambient", "documentary underscore" or "minimal piano".

## Controls
- Chapter navigation: header links, dot rail (desktop), mobile menu, or press **n** / **p**.
- **Recruiter mode:** header button, `?mode=recruiter` URL, or the button in the closing chapter. Browser back/forward works.
- Every project's "View on LinkedIn" button opens your LinkedIn projects page. To point one project at its own LinkedIn link, set that project's `links.linkedin` in `projects.json`.
- Prefers-reduced-motion: no title card, no scroll animation, no smooth scroll.

## Fonts
Bebas Neue, Inter and IBM Plex Mono load from Google Fonts. For fully self-hosted fonts, `npm i @fontsource/bebas-neue @fontsource/inter @fontsource/ibm-plex-mono`, import them in `src/js/main.js`, and delete the `<link>` tags in `index.html`.

## Structure
```
index.html                 shell with prerender markers
scripts/prerender.mjs      build-time HTML + SEO + JSON-LD (from the same JSON)
src/js/render.js           pure HTML renderers (build + browser)
src/js/main.js             boot, title card, filters, rail
src/js/animations.js       GSAP, ScrollTrigger, Lenis (optional layer)
src/js/navigation.js       chapters, progress, menu, keyboard
src/js/recruiter.js        mode switching + history
src/js/audio.js            optional soundtrack/narration
src/css/                   main, animations, responsive
src/data/                  all content
```
Deviations from the suggested layout: added `render.js`, `gallery.js`, `chapters.json`, `journal.json`, `audio.json` and `scripts/`.
