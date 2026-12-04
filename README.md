# natansouza-dev.github.io

Portfolio of Natan Souza, full-stack web developer. Live at https://natansouza-dev.github.io/

The idea: ten phones on a 3D wheel. Whatever faces you takes over the page (colours, typeface, mood), and "Try it live" opens the real site inside a phone.
Drag, swipe, use the arrows or the keyboard. Scores shown are Google Lighthouse mobile results (December 2026).

- Plain HTML, CSS and JavaScript. No build step, no tracking.
- Projects are loaded from their own GitHub Pages paths (same origin), so they work inside the phone.
- Based in Campo Grande, MS, Brazil (UTC−4). The contact postcard is postmarked with the current date.
- Accessible: skip link, visible focus, reduced motion, axe-clean on mobile and desktop.

## Portuguese version

`/pt/` is the same page in Brazilian Portuguese. The phone screens on the wheel are Portuguese too (`img/work/*-pt.webp`), while the live sites stay in English.
After changing `index.html`, rebuild it with `python3 tools/build-pt.py`. The script stops if an English sentence it translates has changed.
On `/pt/`, "Ver ao vivo" shows each project translated inside the phone (`pt/live-pt.js` with the word lists in `pt/i18n/`, built by `python3 tools/i18n/build.py`). "Abrir site" opens the original English site.
