# Design direction

Source: the company's own brochure (الملف التعريفي) and official letterhead. The site is the
web version of that printed identity, not a new one.

## Identity
"تنظيمٌ يليقُ بالمقام": organizing worthy of the occasion. The feel of an official invitation card:
dignified, calm, precise. The client is a ministry or a national company, so the site must look
like something a director-general would forward without embarrassment.

Dials (1-10): variance 3 (orderly, symmetrical framing), motion 2 (almost none), density 4.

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

Gold never carries small text on cream (2.3:1). Navy on cream is 11.6:1.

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
- Section head: small gold-ink kicker (e.g. خدماتنا), Amiri title in navy, diamond divider.
- Cards: white on cream, 1px warm border, gold top rule. Square corners (print feel), no shadows.
- Photos: white mat with a thin gold border and a caption below, as in the brochure.
- Buttons: solid navy with cream text; on navy, solid gold with navy text. Square corners.

## Motion
None except link/button colour changes and focus rings. `prefers-reduced-motion` is respected anyway.

## Content rules
- Only facts from the brochure, letterhead or the owner. No invented events, clients, numbers,
  testimonials or photos.
- Client names as plain text; no ministry emblems.
- English is a translation for foreign delegations and visitors; Arabic is primary.
