# Design direction

Source: the company's own brochure (الملف التعريفي) and official letterhead. The site is the
web version of that printed identity, not a new one.

## Identity
"تنظيمٌ يليقُ بالمقام": organizing worthy of the occasion. The feel of an official invitation card:
dignified, calm, precise. The client is a ministry or a national company, so the site must look
like something a director-general would forward without embarrassment.

Dial: ENERGY 1 / RHYTHM 2 / MOTION 3 (antislop scale). Calm and official; sections vary in
composition; motion is arrivals, page changes, scroll depth and feedback (raised from 1 to 2, then to 3,
at the owner's request on 2026-12-07: "way better animations").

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
- Photos: white mat with a thin gold border and a caption below, as in the brochure. The home page shows
  real events as a mosaic (one tall photo beside two wide ones, cropped to fill), so it shows the work
  rather than only describing it.
- Clients: two columns even on phones, so four names do not become four full-width boxes.
- Contact: the address card is a navy panel, so its open space reads as intended.
- Buttons: solid navy with cream text; on navy, solid gold with navy text. Square corners.

## Motion
Built with Emil Kowalski's `animate` and `choreograph` skills, checked against `accessible-animation`
(tiered reduced motion) and the `view-transitions` skill. Plain CSS plus the small `site.js`; no library
(GSAP was considered and is not needed; it would also have to be bundled locally for the self-only CSP).
Tokens in `site.css`: `--ease-out` cubic-bezier(0.23, 1, 0.32, 1), `--ease-in-out` cubic-bezier(0.77, 0,
0.175, 1). Only `transform`, `translate`, `scale`, `opacity` and `clip-path` move.

| What | Motion | Purpose |
|---|---|---|
| Page changes | page crossfades; the header logo stays put and the gold marker under the current menu item glides to the new one (on a language switch the logo crosses to its mirrored side) | Spatial consistency |
| Home hero | the double gold frame opens outward from the centre while the logo rises; corners settle as the frame reaches them; the tagline arrives word by word (never letter by letter: Arabic letters must stay joined), then intro and buttons; a gold glint crosses the logo from the reading side, glides back softer and crosses once more, all within 4 s (WCAG 2.2.2; gold, because white would vanish on its white strokes); the tagline is large and two-tone (cream, last word gold), set without diacritics because Amiri floats them far above the letters at this size | Welcome, once per visit; reading order |
| Skyline (home hero, trips header) | drawn as you scroll: a gold pen runs the ground line out from the centre, then outlines the Ishtar Gate, then the landmarks outward to the palms (centre-out reads the same in both languages); by half a screen of scrolling the real art fades in over the lines. Outlines are traced from the art (`scripts/make-skyline.py`); without scroll timelines or with reduced motion the finished skyline shows at once | The brand's Iraq, drawn in front of you |
| Type band under the hero | one slim row of the fields of work (decorative, `aria-hidden`; the real list is in the hero) slides toward the reading side as the page scrolls; it moves only with scroll | Energy without noise |
| Scrolling past the hero | the hero copy drifts up and fades only once it is mostly off screen | Depth |
| Inner page title | title rises, the diamond turns into place, the rule draws out from it, the intro follows | Same, lighter |
| Sections below the fold | rise 16px as they scroll in, once; groups stagger 0/70/118/160ms... capped at 320ms | Content arrives instead of sitting as a wall |
| Gold lines | card and client-tile top rules draw in from the reading side; divider diamonds turn into place | The brochure's gold ink being drawn |
| Home photos | three only, one tall beside two wide; the rest live on the work page | Show the work without crowding the page |
| Photos | unveil bottom-up like a stage curtain while settling from a slight zoom inside their mat | Events brand: the curtain |
| Method timeline | each number settles, each connecting line draws to the next step | Explanation: the order of the work |
| Buttons | squeeze to 0.97 on press, 160ms | Feedback |
| Desktop nav | underline grows from the reading side on hover (mouse only) | Feedback |
| Mobile menu | panel drops in 6px/200ms; links come with it; closing is instant | State |

Not animated, on purpose: cards and photos on hover (they are not clickable, so motion would lie about
that), the footer, menu items (one entrance per container), anything on scroll-back, anything already on
screen at load. Without JavaScript nothing is hidden; where a browser lacks scroll-linked animation or view
transitions, those parts simply do not happen.
Reduced motion (tiered): parallax, page-change motion, zoom, frame opening, drawing and travel are removed;
gentle fades stay.

## Content rules
- Only facts from the brochure, letterhead or the owner. No invented events, clients, numbers,
  testimonials or photos.
- Client names as plain text; no ministry emblems.
- English is a translation for foreign delegations and visitors; Arabic is primary.
