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
- Still not known (ask the owner): website domain, Facebook page link, pricing, more past events.
- Open questions for the owner: the director's title (brochure: المدير المفوض; letterhead: المديرة العامة),
  approval to publish photos that show people, and review of the English translation.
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
- Local only: do not create a remote or publish without the user's go-ahead.
