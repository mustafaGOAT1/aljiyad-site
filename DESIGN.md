# Design direction

Source: the company's own brochure (الملف التعريفي) and official letterhead. The site is the
web version of that printed identity, not a new one.

## Identity
"تنظيمٌ يليقُ بالمقام": organizing worthy of the occasion. The feel of an official invitation card:
dignified, calm, precise. The client is a ministry or a national company, so the site must look
like something a director-general would forward without embarrassment.

Dial: ENERGY 1 / RHYTHM 2 / MOTION 2 (antislop scale). Calm and official; sections vary in
composition; motion is limited to arrivals and feedback (raised from 1 at the owner's request, 2026-12-07).

Theme: light only, on purpose. The identity is a printed one (cream pages, navy bands, gold ink from the
brochure); a dark variant would be a new identity, not a mode of this one.

## Palette (sampled from the logo and letterhead)
| Token | Hex | Use |
|---|---|---|
| `--navy` | #1B355C | Header, hero, footer, headings on cream |
| `--navy-deep` | #132845 | Hover/pressed on navy |
| `--gold` | #BFA068 | Rules, ornaments, diamonds; text **only on navy** (4.9:1) |
| `--gold-ink` | #7A5F2C | Gold-toned text on cream (5.7:1) |
| `--cream` | #FBF8F1 | Page background (brochure inner pages) |
| `--paper` | #FFFFFF | Cards, photo mats |
| `--ink` | #1E2633 | Body text on cream |
| `--muted` | #555E6E | Secondary text on cream (AA) |

| `--gold-text` | #D6BA80 | The logo's gold: small gold text on the navy **pattern** (4.6:1 over its lightest line) |

Gold never carries small text on cream (2.3:1). Navy on cream is 11.6:1. Brochure gold on the pattern's
lighter lines drops to 3.5:1, so small text there uses `--gold-text`; large text can keep `--gold`.

Icons: the favicon and app icons (the company's gold horse on navy) were approved by the user on 2026-12-07.

## Type
- Headings: **Amiri** 700 (classical Naskh; its Latin is a Times-style serif, matching the
  letterhead's English). Not italic, not uppercase in Arabic.
- Body: **IBM Plex Sans Arabic** 400/600 (Arabic + Latin in one family).
- Arabic copy uses Arabic-Indic digits (١٢٣) as the brochure does; phone and email stay Western and
  are wrapped in an LTR isolate.

## Ornament (all from the brochure, nothing invented)
- Geometric star pattern on navy surfaces (a tile cut from the cover).
- Gold corner ornament from the cover frame, on the hero's four corners.
- Letterhead divider: gold rule, diamond, gold rule (`◆`), used under section titles.
- Skyline of Iraqi landmarks (ziggurat, Ishtar Gate, Malwiya, dome) at the foot of the hero
  and on the cultural trips page.
- Sub-items as in the brochure: short labels separated by gold diamonds.

## Components
- Header: navy bar with the light logo, gold hairline under it (letterhead top band).
- Section head: Amiri title in navy, diamond divider. A small kicker only when it adds information the
  title does not already say (e.g. "Featured work", "Our method"); never a label that repeats the title.
- Cards: white on cream, 1px warm border, gold top rule. Square corners (print feel), no shadows.
  Cards are for the primary offering only (the six event types, trip programmes, vision/mission).
  Secondary items use a ruled list (hairline above each, no box); a sequence uses the timeline; a list
  with one main point leads with that point on a navy panel ("Why Al-Jiyad").
- Tap targets: every standalone link or button is at least 44 x 44 px.
- Photos: white mat with a thin gold border and a caption below, as in the brochure.
- Buttons: solid navy with cream text; on navy, solid gold with navy text. Square corners.

## Motion
Built with Emil Kowalski's `animate` and `choreograph` skills. Tokens in `site.css`: `--ease-out`
cubic-bezier(0.23, 1, 0.32, 1), `--ease-in-out` cubic-bezier(0.77, 0, 0.175, 1). Only `transform`,
`opacity` and `clip-path` move.

| What | Motion | Purpose |
|---|---|---|
| Home hero | logo rises 14px/700ms; tagline, intro, buttons follow at 90/150/210ms (shrinking gaps); fields and corners fade; skyline rises out of the ground (clip-path, 1000ms) | Welcome, once per visit; reading order |
| Inner page title | title rises, divider draws out from its diamond, intro follows | Same, lighter |
| Sections below the fold | rise 16px as they scroll in, once; groups stagger 0/70/118/160ms... capped at 320ms | Content arrives instead of sitting as a wall |
| Photos | unveil bottom-up like a stage curtain, a beat after their frame | Events brand: the curtain |
| Method timeline | each connecting line draws to the next step | Explanation: the order of the work |
| Buttons | squeeze to 0.97 on press, 160ms | Feedback |
| Desktop nav | underline grows from the reading side on hover (mouse only) | Feedback |
| Mobile menu | panel drops in 6px/200ms; links come with it; closing is instant | State |

Not animated, on purpose: cards and photos on hover (they are not clickable, so motion would lie about
that), the header logo, the footer, menu items (one entrance per container), anything on scroll-back.
Nothing visible at load is ever hidden; without JavaScript nothing is hidden at all.
Reduced motion: no travel, no drawing, no curtain, no hero entrance; gentle fades only.

## Content rules
- Only facts from the brochure, letterhead or the owner. No invented events, clients, numbers,
  testimonials or photos.
- Client names as plain text; no ministry emblems.
- English is a translation for foreign delegations and visitors; Arabic is primary.
