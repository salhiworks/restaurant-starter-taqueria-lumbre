# Making Lumbre Taquería yours

Most of the site is changed in the restaurant's dashboard, without touching
code. A few things are set once in the files, before the first deploy.

## In the dashboard (no code)

- **Menu, prices, sizes and choices (tortilla, how it is dressed, salsas,
  extras, meats for the dozen), what is sold out, opening and ordering hours,
  closures, delivery areas, payment methods, tax, pausing orders.** The
  website shows them as the dashboard sets them. Each menu category becomes
  a board on the wall, in the dashboard's order: the first one is the big
  board beside the photograph, so keep your tacos first.
- **Serving times:** a category with a serving window (breakfast tacos until
  11 in the demo) says so on its board, and checkout only offers times
  inside it (the engine refuses a time outside it). Set the window on the
  category in the Menu section.
- **Menu pictures:** add a photograph of your own to an item in the Menu
  section and it gets a round picture on its board (the first board stays
  text only, beside the big photograph). An item without one is a plain
  painted line, which looks intended: no empty frames.
- **The Website page** (fields declared in `src/content/schema.ts`):
  - *Name and colour:* the restaurant's name, its neighbourhood line, and the
    colour of the lettering and the buttons (four choices, each checked
    against white text).
  - *The painted wall:* the sign (one short word), the script word under it,
    the welcome text, the script line beside the first board's name, and the
    photograph beside the board (upright 4:5).
  - *Note on the wall:* a tag and one line for news; switch it off when there
    is nothing to say.
  - *The salsa bar:* heading, text and a wide picture of the salsas; switch
    it off if you keep no salsa bar. The salsas themselves are the options of
    your "Salsa bar" choice in the Menu section.
  - *The story page:* heading, introduction, the steps, the trompo picture
    (also on the home page) and one closing picture.
  - *The visit page:* heading, text, getting here, and the room.
  - *Footer:* links (email, social) and the small print (allergens).

  Save a draft, look at it in the preview beside the fields, then publish.
  Earlier versions stay in History.

## In the files, once, before the first deploy

- **`index.html`:** the title, the description, the link-preview (Open Graph)
  tags and the `Restaurant` structured data. Search engines and link previews
  read this file as it is, before any published words arrive, so write your
  own name, street, city, phone and email here (the words should match what
  you publish on the Website page).
- **The salsa bar's group:** `src/content/site.ts` names the option group the
  salsa bar reads (`Salsa bar`). If you rename that group in the dashboard,
  rename it here too.
- **Salsa colours:** `src/site/salsa.ts` gives each salsa its bowl colour by
  its name (verde, roja, morita, habanero, pico de gallo); a salsa it does
  not know is painted cobalt. Add a line there for a salsa of your own.
- **The wall's pink:** `--wall` at the top of `src/styles.css`. Every page
  stands on it; anything read at length sits on a white board.
- **The link preview:** `public/photos/share.jpg` (1200 × 630) is a file,
  not a field.
- **The AI illustrations:** every food and room picture in this starter is an
  AI illustration made for the demo. Replace them with photographs of your own
  food and room before you open (`PHOTOS.md` lists each one, where it appears
  and its terms). Until the last one is replaced, the footer of your live site
  carries one small line saying the food pictures were made with AI.
- **The favicon:** `public/favicon.svg` is the Lumbre flame on the wall's pink.

## The look

- **Colours and type** are CSS variables at the top of `src/styles.css`. The
  lettering and action colour comes from the dashboard; the rest is set
  there. The sign, the board names, the item names and the prices are
  Shrikhand (a fat display face with a sign painter's swing); the one script
  line under the sign and beside the first board is Mr Dafoe; everything read
  at length is Schibsted Grotesk. All three are self-hosted from Fontsource.
- **The lime** is the sign's shade and the price discs. It is never used for
  text: dark ink sits on it.
- **Keep it usable:** text contrast of at least 4.5:1, touch targets of at
  least 44 × 44 px, a visible focus ring, no sideways scrolling from 320 px
  up, and no motion when the visitor asks for reduced motion.
- **The dashboard's colour** is the `accent` and `accentText` props in
  `src/site/Admin.tsx`. The dashboard itself stays as the engine makes it.

## The demo restaurant

`src/demo/fixture.json` is the demo's menu, settings, hours and delivery
areas: a snapshot of what the engine returns, made by
`npm run snapshot-fixture` from a local engine database. Keep it fictional:
no real people, phone numbers or addresses (555-0100 to 555-0199 numbers and
`.example` domains are reserved for fiction; `npm test` checks this).

## Do not change

- The demo and preview notices in the footer and above "Place order", the
  "Demo order" labels and the "Demo dashboard" line (translate them if you
  need to; do not remove them).
- The mode logic in `src/lib/engine.ts`.
- The hidden spam-trap field in checkout.
- The tracking link format (`/track#t=…`).
- A field id in `src/content/schema.ts` that has been published: add new
  fields instead (and raise the schema's `version`).
