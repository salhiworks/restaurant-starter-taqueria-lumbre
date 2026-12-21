# Lumbre Taquería — "Painted wall"

Design plan for the starter (Batch 01, row 2). Written before the build and
kept as the reference for later changes.

## Subject, audience, the page's one job

Lumbre is a fictional taquería on Tejado Street in Houston's East End: a
trompo of al pastor turning by the window, tortillas pressed to order, a salsa
bar on the counter and the whole menu lettered by hand on a pink wall. Tacos
are sold by the piece. Its customers are neighbours ordering four or five
tacos for pickup on the way home, offices ordering a dozen for lunch, and the
early crowd that comes for breakfast tacos on flour before work. The site's
one job: get tacos chosen by the piece, each on the right tortilla with the
right salsas, and ordered in under a minute.

## Signature: the painted wall menu

A Mexican taquería's menu is painted on the wall by a *rotulista*, a sign
painter: fat lettering with a shade in a second colour, a script line under
it, a white board edged with a painted stripe, and each price in its own
painted disc. That wall is the site, set in real type and CSS (no lettering in
the photographs, no fake brush textures).

- **Home:** the page opens on the wall. The painted sign (*Lumbre* in fat
  italic letters with a lime shade, *taquería* in script under it) sits above
  the first board: **Tacos, by the piece**, painted live from the engine's
  menu: every taco's name lettered on the board, its price in a lime disc.
  Pressing a name opens the item sheet. The photograph (tacos al pastor on a
  cobalt-painted table) hangs beside the board on a wide screen, above it on a
  phone.
- **The rest of the menu:** the other categories are more boards on the same
  wall, two to a row on a wide screen, each headed by its name in the sign
  face and a script line (from the category's description).
- **Item sheet:** the tortilla choice and the salsa bar are the sheet's main
  rows. Salsas are painted chips, each in its own colour (verde, roja, morita,
  habanero), so the salsa bar reads like the bowls on the counter.
- **Tracking:** the order as a painted ticket, its steps lettered on the
  board and the current one in the shade colour.

Lettering only ever names food, prices and the order. Everything else on the
site is plain type.

## Palette

| Name | Hex | Use |
|---|---|---|
| Rosa pared (wall pink) | `#F6C9D3` | the wall: the page behind the boards (cobalt on it 6.6:1, ink 11.5:1, Tinta 2 5.4:1) |
| Cal (limewash white) | `#FFFFFF` | the boards, sheets and forms (the painted white panel) |
| Cobalto | `#1E3A9E` | the lettering, the board stripe, what a customer presses (white on it 9.8:1); also the salsa bar and the footer |
| Tinta (ink) | `#141A3A` | text read at length (cobalt-black, never pure black; 17:1 on white) |
| Limón (lime) | `#A9D63F` | the shade behind the sign letters and the price discs (ink on it 10:1); never text |
| Rosa mexicano | `#C2185B` | the script lines and the board's inner pinstripe; sold-out marks (on white 5.9:1; on the wall only as the large script, 4.0:1). Error text is a deeper `#B0144F` (6.9:1 on white, 4.65:1 on the wall) |
| Tinta 2 | `#4A4F6E` | secondary text (8.0:1 on white, 5.4:1 on the wall) |

No cream, no terracotta, no near-black page. The pink is the wall's own
colour, not an accent: it is the largest surface on the site.

## Type

- **Sign (display):** Shrikhand (OFL, one weight, italic by design): the
  sign, board titles, the taco names on the boards and the prices in the
  discs. A fat, swashy display face drawn from hand-painted signage; set
  with a hard offset shade (`text-shadow` in limón or rosa), never outlined
  or distorted. Used only on the wall and in the sheet's title.
- **Script:** Mr Dafoe (OFL): one short line under a sign (*taquería*, *por
  pieza*, a category's description). Never for anything a customer must read
  to order; never longer than a few words.
- **Body and utility:** Schibsted Grotesk (variable, OFL): everything read at
  length, forms, buttons, the dashboard link, small capitals for labels
  (`TORTILLA`, `SALSA BAR`) with tracking +0.08em, lining numerals (its
  tabular figures set the decimal point and the colon too wide, so prices
  and times use the proportional ones).

Not Archivo/Bodoni Moda, Azeret Mono/Commissioner, Marcellus/Instrument Sans,
Big Shoulders/Public Sans (the four published starters), nor the batch
neighbours' Bricolage/Hanken (Lowtide), Shippori Mincho/Geist (Kaisen), heavy
condensed (Big Hen), rounded geometric (Fieldwork), wood-type slab (Post Oak),
elegant Italian (Lunetta), compressed grotesque (Rye Counter) or friendly round
(Bluebell).

## Layout

```
desktop ≥ 1100                              phone 390
┌ header: Lumbre (sign) · Menu Story Visit · Order (n) ┐   ┌ Lumbre        Order ┐
│▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓ wall pink ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓│   │▓▓ Lumbre ▓▓▓▓▓▓▓▓▓▓▓│
│  LUMBRE (sign, lime shade)                          │   │▓▓   taquería ▓▓▓▓▓▓▓│
│     taquería (script)          open · pickup 15 min │   │ ┌ photo 4:3 ──────┐ │
│ ┌═ board ═════════════════════┐ ┌ photo 4:5 ──────┐ │   │ └─────────────────┘ │
│ ║ TACOS        por pieza      ║ │                 │ │   │ ┌═ board ════════┐  │
│ ║ Al pastor ............ (3.75)│ │                 │ │   │ ║ TACOS          ║  │
│ ║ trompo, pineapple, onion     ║ │                 │ │   │ ║ Al pastor (3.75)║ │
│ ║ Suadero .............. (3.75)│ └─────────────────┘ │   │ ║ Suadero  (3.75)║  │
│ ║ ...                          ║  corn or flour,     │   │ ╚════════════════╝  │
│ ╚══════════════════════════════╝  salsas free        │   │ salsa bar chips     │
│ salsa bar: (verde)(roja)(morita)(habanero)(pico)     │   │ more boards …       │
│ ┌═ Breakfast ═┐ ┌═ Plates ═┐                         │   │ visit strip         │
│ ┌═ Sides ═════┐ ┌═ Drinks ═┐                         │   │ footer              │
│ visit strip (hours today, address, phone)            │   └─────────────────────┘
└ footer ─────────────────────────────────────────────┘
```

- One column under 1100 px: from 720 px the photograph (square) stands beside
  the status and the welcome text, above the first board; on a phone it is a
  4:3 picture above the board.
- The boards are white with a 4 px cobalt stripe and a 1 px rosa pinstripe
  inside it (two box-shadows), square corners like a painted panel.
- Price discs are 3.9 rem lime circles (3.4 rem on a phone) with a hard ink
  shadow; a size rides above its price in a wider disc. The price inside is the sign face with no
  cents when they are zero (`3.75`, `13`), the currency symbol small.
- Every control is at least 44 px; focus is a 3 px cobalt ring offset on white
  and pink alike.

## Motion

One moment: when an item is added, its price disc gives a single small
"stamp" (scale 1 → 1.12 → 1, 180 ms). Nothing else moves. Reduced motion
turns it off.

## Self-critique (before building)

- *First pass had Ultra (a fat wood-type slab) for the sign.* Too close to
  Post Oak's wood-type western, and a slab reads as a ranch sign rather than
  rotulación. Changed to Shrikhand, whose swash italic is how a painter
  letters a taco name, and gave it a hard lime shade, which is the detail
  that makes painted lettering read as painted.
- *First pass had the whole page white with a pink hero.* That is the
  template answer (a coloured hero, then a white site). The wall pink now
  runs behind every board on the home page, and the white is only where a
  painter would put a board, a sheet or a form.
- *Papel picado border, sombrero, cactus, skulls:* out. The colour, the
  lettering and the discs carry the place.
- *Numbered steps:* only where they are a real sequence: the tracking ticket
  and the story page's steps.

## Built (what changed on the way)

- The header stands on the wall's pink on every page; every page is the wall,
  and anything read at length (the order, checkout, tracking ticket, story
  steps, visit columns) is a white board on it.
- The salsa bar became a cobalt painted panel with the salsa photograph:
  white chips with each salsa's bowl colour as a dot, so the colours stay
  readable as colour and the names stay ink on white.
- Lines on the boards below the first carry a round photograph when the item
  has one; the first board stays lettering only, beside the big photograph.
- An odd board out (Sweet, with six categories) spans the row on a wide
  screen with its lines in two columns, so the wall never shows a hole.
- The sign is sized by the length of its word, so an owner's longer name
  (up to 14 letters) still fits the wall on one line at every width.
- The owner's note (a white tag on the wall) sits with the status line and the
  welcome text beside the first board, not under the sign; the status line
  keeps its room while the hours load, so nothing below it jumps.
- Each line ends with a small cobalt "Add" tag beside its disc: the whole
  line is the button, the tag says so.
- *Remove one accessory:* dropped a planned outline around the sign letters;
  the shade alone is enough and keeps axe's contrast honest (the fill is
  cobalt on pink).
