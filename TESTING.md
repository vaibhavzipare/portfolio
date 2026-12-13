# Testing report

Run on 2026-12-12/13 in a sandbox **without network access**. Vite, GSAP, Lenis and Tailwind could not be installed, so `npm run build` was **not run** and the GSAP/Lenis animation layer was **not exercised for real**.

## What was actually run
The source was bundled with esbuild (a stand-in for Vite) and driven with Playwright/Chromium at 1440×900 and 390×844 (touch/mobile emulation).

Two builds were tested:
1. **Without GSAP** (it fails to load, as it would offline). This is the fallback path.
2. **With a no-op GSAP stub**, which runs every line of `animations.js` for exceptions but produces no visible motion.

Results: **74 of 74 checks passed** (after the archive was added). One real bug was found and fixed along the way: timeline photos without width/height caused layout shift that broke smooth-scroll landing on mobile.
- Archive: 10 photos render, year and theme filters combine, the viewer opens, next/prev, Esc closes, no overflow at desktop or mobile width.
- Title card shows on first visit, is skippable, removed afterwards; not shown with reduced motion.
- Case-study dialog opens; `#/project/<id>` URL set; browser Back closes it; Esc closes it and cleans history.
- Timeline filter; recruiter mode (sections present, no fake email, no résumé link); Back returns to documentary.
- Header nav and mobile menu scroll to chapters; active chapter tracked.
- No horizontal overflow at either width, in either mode.
- No JavaScript errors in either build.
- With JavaScript disabled, the content is readable.
- Sound button hidden when no audio is supplied.

## Not verified
- **Real GSAP/ScrollTrigger/Lenis behaviour**: hero reveal, parallax, masks, number counters, pinned horizontal project scroll, closing fade. The code is written against the standard APIs but has never run against them.
- **Production `vite build`**, the sitemap/robots output, and the dev-server reload.
- **Real fonts:** Google Fonts were unreachable, so visuals were checked with fallback fonts. Headings will look narrower and more cinematic with Bebas Neue.
- **Lighthouse or any performance/accessibility score** (none measured, none claimed). Contrast was reasoned from the palette: small grey text uses `#9A9A95`, and a lighter red `#E5484D` is used for small red text on black because `#B91C1C` is under 4.5:1 there.
- Real phones, Safari/Firefox, screen readers, print output, audio playback.

## First things to do on your machine
`npm install && npm run build && npm run preview`, then scroll the whole site on desktop (check the pinned horizontal project section) and on a phone.
