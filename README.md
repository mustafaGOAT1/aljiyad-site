# Al-Jiyad website

Website for **شركة الجياد لتنظيم المؤتمرات والمناسبات** (Al-Jiyad Company for Organizing Conferences & Events), Baghdad.
Arabic (main, right-to-left) at `/`, English at `/en/`. Static site built with [Eleventy](https://www.11ty.dev/):
no frameworks, no trackers, nothing loaded from other sites.

Status: **temporary preview** at https://mustafagoat1.github.io/aljiyad-site/ (public repo mustafaGOAT1/aljiyad-site), deployed by
`.github/workflows/deploy.yml` on every push to `main`. The real domain is not bought yet.

## Run it

Needs Node 20+ and Google Chrome (the tests use your installed Chrome).

```sh
npm install
npm run build      # builds the site into _site/
npm run serve      # open http://127.0.0.1:8080/  (Ctrl+C to stop)
npm run ci         # what must pass before every commit: content check, build, HTML lint, 161 tests
```

Screenshots of every page in both languages (with `npm run serve` running in another terminal):
`node scripts/screenshots.mjs screenshots`

## Common edits

| I want to... | Edit |
|---|---|
| Change any text | `src/_data/i18n/ar.json` **and** `en.json` (same keys in both; the build checks this) |
| Change phone, email, Instagram | `src/_data/site.js` |
| Add or remove a client name | `src/_data/clients.js` (Arabic and English lists) |
| Add an event photo | Put `name-640.webp` / `name-1280.webp` in `src/assets/img/`, add it to `src/_data/photos.js`, add alt text under `img` in both i18n files |
| Change colours or spacing | Tokens at the top of `src/assets/css/site.css` (read `DESIGN.md` first) |

## Where things come from

- **All text** is from the company brochure (الملف التعريفي). English is a translation.
- **All images** are the company's own: logo, pattern, corner ornament, landmarks drawing and event photos
  were taken from the brochure by `scripts/make-images.py` (crop and resize only):
  `python -I scripts/make-images.py path/to/بروشور_الجياد_.pdf`
- **Logo:** the brochure only has a soft bitmap of the logo, so `scripts/trace-logo.py` traces it into a sharp
  two-colour SVG (`src/assets/img/logo-light.svg`): `python -I scripts/trace-logo.py path/to/بروشور_الجياد_.pdf`.
  If the designer can supply the original vector logo (AI, EPS, SVG or PDF), use that instead.
- **Fonts:** Amiri (headings) and IBM Plex Sans Arabic (text), self-hosted. Amiri Arabic is cut down to the
  characters the site uses (42 KB instead of 100 KB). To regenerate (`pip install fonttools brotli`):

  ```sh
  python -m fontTools.subset node_modules/@fontsource/amiri/files/amiri-arabic-700-normal.woff2 \
    --unicodes="U+0020-002F,U+003A-0040,U+00A0,U+00AB,U+00BB,U+060C,U+061B,U+061F,U+0621-0652,U+0660-0669,U+0670,U+200C-200F,U+2066-2069" \
    --layout-features='*' --flavor=woff2 --output-file=src/assets/fonts/amiri-arabic-700.woff2
  ```

## Publishing

- Every push to `main` runs `npm run ci`, then builds for GitHub Pages and deploys.
- Two build settings (see `.env.example`), set as repository variables in GitHub
  (Settings > Secrets and variables > Actions > Variables):
  - `SITE_URL`: the public address, used for canonical links and the sitemap.
  - `PATH_PREFIX`: the sub-path the site is served under (`/aljiyad-site/` on github.io, `/` on a real domain).
- Moving to the real domain (e.g. aljiyad.events): add it under Settings > Pages > Custom domain, then set
  `SITE_URL=https://aljiyad.events` and `PATH_PREFIX=/`, and re-run the workflow.

## Layout

```
src/_data/        contact details, languages, menu, photos, clients, all text (i18n/ar.json, i18n/en.json)
src/_includes/    page layout, header, footer and shared sections
src/pages/        one template per page, built once per language
src/assets/       css, js, images, fonts, icons
scripts/          image extraction, local server, content check, screenshots
tests/            Playwright + axe accessibility tests
```
