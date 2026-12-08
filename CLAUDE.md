# Al-Jiyad Company: Context

Background on the company for any project built for it. Claude Code reads this file automatically.

## Company
- Name (Arabic): شركة الجياد لتنظيم المؤتمرات والمناسبات
- Name (English): Al-Jiyad Company for Organizing Conferences and Events
- Owner and director: غيداء صالح نصار (Ghaida Saleh Nassar)
- Office: Al-Karrada Kharij (الكرادة خارج), Baghdad, Iraq
- Instagram: @aljiyad_events

## Services
- Full conference and event organizing: every part of the work, from planning through to running the event
- Cultural trips for visitors and tourists

## Existing work and materials
- Printed brochure: an Arabic-only printed booklet, made in two versions:
  - A general version for clients
  - A version for the Ministry of Culture (وزارة الثقافة), addressed to the minister
  - Event photos were to be added later
- Official letterhead (ورقة رسمية للكتب), for long-term use on official letters:
  - Formats: Word (.docx) and PDF
  - Header in both Arabic and English
  - Style: elegant and official

## Plans
- The company wants to build websites and workflows that run on Claude.
- Interested in applying to Anthropic's Claude for Startups program.

## Notes for building
- The audience is Iraqi and the main language is Arabic. Pages need right-to-left (RTL) layout. Add English where useful (as on the letterhead).
- Don't use plain DejaVu Sans for Arabic text. Choose a more refined Arabic typeface (for example Amiri, Cairo, Tajawal, Noto Naskh Arabic or IBM Plex Sans Arabic).
- Keep the look elegant and official, in line with the brochure and letterhead.
- Known (from the brochure and letterhead, used on the site): phone 0780 601 1160, email aljiyadcompany@gmail.com,
  Instagram @aljiyad_events, colours navy #1B355C and gold #BFA068, the logo, four client institutions,
  and one featured event (opening of the Al-Tariq Factory, Samarra Pharmaceuticals).
- Confirmed by the user (2026-12-07): the director's title is المديرة العامة (General Manager), not the
  brochure's المدير المفوض; event photos may be published; the four clients may be named;
  Facebook: https://www.facebook.com/profile.php?id=61593617699672 (resolved from the owner's share link).
- Favicon/app icons (gold horse on navy) approved by the user, 2026-12-07.
- Motion: added at the user's request with Emil Kowalski's animate/choreograph skills; rules and purposes
  are in DESIGN.md "Motion". Keep `npm run ci` green (tests cover reveal, reduced motion, press states,
  view-transition names, the scroll-linked hero and drawn rules). Scroll-linked CSS must use `scroll(root)`:
  the hero's `overflow: hidden` makes it the nearest scroller otherwise. The system Chrome (122) is too old
  for cross-page view transitions, so tests/motion.spec.js drives Microsoft Edge for that one check.
- Still not known: website domain (user wants one based on the company name; aljiyad.events suggested), pricing, more past events.
- Never invent events, clients, testimonials, numbers or photos. Missing content shows nothing, not placeholders.
- The source documents live in the owner's `aljiyad` folder on the Desktop. Only the brochure, letterhead and Ministry letter are company material; the other files there are personal and must not be opened.

## The website (this folder)
- Static Eleventy site, Arabic at `/` (RTL), English at `/en/`. Read `README.md` for commands and `DESIGN.md` before any UI change.
- Run `npm run ci` before every commit; it must pass. Every fix gets a test in `tests/`.
- Text lives only in `src/_data/i18n/{ar,en}.json` with identical keys. No em dashes. No invented content.
- Arabic text copied from the PDF must be normalized (no presentation forms U+FB50-FEFF, no Persian ی ھ ک);
  `scripts/validate-data.mjs` rejects it.
- Arabic copy uses Arabic-Indic digits (`digits` filter); phone and email stay Western inside `dir="ltr"`.
- CSP is a meta tag in `src/_includes/layouts/base.njk`: nothing from other hosts, no inline scripts or styles.
- Published (2026-12-08, user's request "upload the site for now"): private repo mustafaGOAT1/aljiyad-site,
  made public on 2026-12-08 at the user's choice (free Pages needs a public repo), GitHub Pages via Actions,
  indexing allowed (user's choice). Live: https://mustafagoat1.github.io/aljiyad-site/. Domain not bought yet.
- Setting GitHub variables from Git Bash: prefix with `MSYS_NO_PATHCONV=1`, or "/aljiyad-site/" is rewritten
  into "C:/Program Files/Git/aljiyad-site/" (this broke the first deploy). scripts/check-paths.mjs now guards it.
