// What the restaurant owner may change on this website from the dashboard
// (Website page). The starter owns the design; the engine owns the menu,
// prices, hours, delivery areas and ordering. Fictional business, en-US.
//
// Field ids are a contract with stored values: add new ids, never reuse or
// rename one (a removed id's value is simply ignored). Bump `version` when
// the schema changes.
import { defineSiteContent } from '@profitstudio/restaurant-engine';

const photo = (path: string, alt: string, w: number, h: number) => ({ $t: 'image' as const, path, alt, w, h });

export const LUMBRE_CONTENT = defineSiteContent({
  starterId: 'taqueria-lumbre',
  version: 1,
  sections: [
    {
      id: 'brand',
      label: 'Name and colour',
      description: 'How the restaurant appears in the header, the footer and the browser tab.',
      fields: [
        { id: 'brand.name', kind: 'text', label: 'Restaurant name', help: 'Shown in the header, the footer and the browser tab.', default: 'Lumbre Taquería', maxLength: 40, required: true },
        { id: 'brand.place', kind: 'text', label: 'Neighbourhood', help: 'A few words under the name, like a street or a district.', default: 'Tejado Street · East End, Houston', maxLength: 50 },
        {
          id: 'brand.accent', kind: 'color', label: 'Action colour', help: 'Used for the painted lettering and for what a customer can press: order buttons and chosen options. White text must stay readable on it.',
          default: '#1e3a9e', contrastWith: '#ffffff', minContrast: 4.5,
          options: ['#1e3a9e', '#a3154e', '#145a3a', '#222222'],
        },
      ],
    },
    {
      id: 'wall',
      label: 'The painted wall',
      description: 'The top of the home page: the sign over the first board of the menu. The board itself is your first menu category, painted from the menu.',
      fields: [
        { id: 'wall.sign', kind: 'text', label: 'The sign', default: 'Lumbre', maxLength: 14, required: true, help: 'One short word, painted very large. Usually your name, or the first word of it.' },
        { id: 'wall.script', kind: 'text', label: 'Under the sign', default: 'taquería', maxLength: 24, help: 'A word or two in script under the sign.' },
        {
          id: 'wall.intro', kind: 'longText', label: 'Welcome text', help: 'Two sentences beside the board: what you make and how people get it.', maxLength: 240,
          default: 'Tacos by the piece, off the trompo and the plancha, on tortillas pressed to order. Pick them up on Tejado Street or we bring them over.',
        },
        { id: 'wall.board', kind: 'text', label: 'Line beside the first board’s name', default: 'por pieza', maxLength: 20, help: 'A few words in script beside the first board’s name.' },
        {
          id: 'wall.photo', kind: 'image', label: 'The photograph beside the board',
          help: 'Upright (4:5): your best plate, photographed close.',
          minWidth: 1000, aspectRatio: 4 / 5, altRequired: true, required: true,
          default: photo('photos/hero.jpg', 'Three tacos al pastor on waxed paper on a cobalt-blue table in hard sun, with pineapple, onion, cilantro, lime and a cup of salsa verde', 1600, 2000),
        },
      ],
    },
    {
      id: 'notice',
      label: 'Note on the wall',
      description: 'One line for a special, a holiday or news, under the sign. Switch it off when there is nothing to say.',
      visibility: 'notice.show',
      fields: [
        { id: 'notice.show', kind: 'toggle', label: 'Show the note', help: 'Turn off to hide the note without losing its words.', default: true },
        { id: 'notice.label', kind: 'text', label: 'Tag', help: 'One or two words in the note’s badge, like “Hoy” or “New”.', default: 'Fridays', maxLength: 16 },
        { id: 'notice.text', kind: 'text', label: 'Message', help: 'One sentence: what is new and when.', default: 'Quesabirria with consomé, until the pot runs out.', maxLength: 110, required: true },
      ],
    },
    {
      id: 'salsa',
      label: 'The salsa bar',
      description: 'The band under the first board. The salsas themselves are the options of your menu’s “Salsa bar” choice.',
      visibility: 'salsa.show',
      fields: [
        { id: 'salsa.show', kind: 'toggle', label: 'Show the salsa bar', help: 'Turn off if you do not keep a salsa bar.', default: true },
        { id: 'salsa.title', kind: 'text', label: 'Heading', default: 'The salsa bar', maxLength: 32, required: true },
        { id: 'salsa.text', kind: 'longText', label: 'Text', help: 'A sentence or two: how hot they run and how people get them.', maxLength: 240, default: 'Made every morning, from mild to hot. Choose up to three with each taco, free, in cups on the side.' },
        {
          id: 'salsa.photo', kind: 'image', label: 'Picture', help: 'Wide (3:2): the salsas, from above.', minWidth: 1200, aspectRatio: 3 / 2, altRequired: true,
          default: photo('photos/salsas.jpg', 'Five bowls of salsa from above on a cobalt-blue table: verde, roja, morita, habanero and pico de gallo', 2000, 1333),
        },
      ],
    },
    {
      id: 'story',
      label: 'The story page',
      description: 'How the tacos are made. Previewed on the home page. Four steps read best.',
      fields: [
        { id: 'story.title', kind: 'text', label: 'Heading', default: 'Pressed to order, cut off the trompo.', maxLength: 48, required: true },
        {
          id: 'story.intro', kind: 'longText', label: 'Introduction', help: 'Two or three sentences above the steps.', maxLength: 360,
          default: 'A taco is small, so every part of it shows. The masa is ground every morning, the pastor turns all day by the window, and nothing goes on a tortilla until you order it.',
        },
        {
          id: 'story.steps', kind: 'list', label: 'Steps', help: 'In the order they happen. Up to six.', itemLabel: 'Step', min: 1, max: 6,
          fields: [
            { id: 'title', kind: 'text', label: 'Title', default: '', maxLength: 36, required: true },
            { id: 'text', kind: 'longText', label: 'Text', default: '', maxLength: 220 },
          ],
          default: [
            { title: 'Masa every morning', text: 'Corn is cooked with lime overnight, ground before we open and pressed into tortillas one order at a time.' },
            { title: 'The trompo turns all day', text: 'Pork in achiote and guajillo, stacked on the spit with a pineapple on top, roasting by the window until close.' },
            { title: 'Cut to order', text: 'Pastor is shaved off the trompo, suadero lifted out of its fat, bistec seared on the plancha. Only when you order.' },
            { title: 'Dressed your way', text: 'Onion and cilantro unless you say otherwise, a squeeze of lime, and the salsas you chose in cups beside it.' },
          ],
        },
        {
          id: 'story.trompo', kind: 'image', label: 'The trompo', help: 'Wide (3:2): the kitchen at work. Also shown on the home page.', minWidth: 1200, aspectRatio: 3 / 2, altRequired: true,
          default: photo('photos/trompo.jpg', 'A trompo of al pastor with a pineapple on top, roasting against white tiles in a small kitchen', 2000, 1333),
        },
        {
          id: 'story.press', kind: 'image', label: 'Picture', help: 'Upright (4:5), at the end of the page: the tortillas, the counter or a finished plate.', minWidth: 900, aspectRatio: 4 / 5, altRequired: true,
          default: photo('photos/press.jpg', 'A cast-iron tortilla press beside a bowl of masa, with corn tortillas puffing on a black comal behind it', 1200, 1500),
        },
      ],
    },
    {
      id: 'visit',
      label: 'The visit page',
      description: 'Hours, the address and delivery areas come from your restaurant settings. These are the words and the picture around them.',
      fields: [
        { id: 'visit.title', kind: 'text', label: 'Heading', default: 'A pink wall on Tejado Street.', maxLength: 44, required: true },
        {
          id: 'visit.body', kind: 'longText', label: 'Text', help: 'A few sentences about the room. Leave an empty line between paragraphs.', maxLength: 500,
          default: 'Pickup orders wait on the counter by the register, wrapped and named. There are eight stools at the counter and two tables by the window if you would rather eat them hot.\n\nWe open early for breakfast tacos and stay open late on Friday and Saturday.',
        },
        { id: 'visit.parking', kind: 'text', label: 'Getting here', help: 'Parking, transit or the nearest landmark.', default: 'Free parking behind the building. One block from the Green Line.', maxLength: 120 },
        {
          id: 'visit.image', kind: 'image', label: 'The room', help: 'Wide (3:2): the room, the counter or the front door.', minWidth: 1200, aspectRatio: 3 / 2, altRequired: true,
          default: photo('photos/room.jpg', 'A small taquería in afternoon sun: a pink plaster wall, a cobalt-blue counter with chrome stools and folding chairs by the window', 2000, 1333),
        },
      ],
    },
    {
      id: 'footer',
      label: 'Footer',
      advanced: true,
      fields: [
        {
          id: 'footer.links', kind: 'list', label: 'Links', help: 'Up to five: email, phone, social pages. Each needs the words people see.', itemLabel: 'Link', max: 5,
          fields: [{ id: 'link', kind: 'link', label: 'Link', default: null, allow: ['https', 'mailto', 'tel'], required: true }],
          default: [{ link: { $t: 'link', href: 'mailto:hola@lumbre-taqueria.example', label: 'Email us' } }],
        },
        { id: 'footer.note', kind: 'text', label: 'Small print', help: 'A short line at the bottom of every page, like an allergy note.', default: 'Corn and flour tortillas share the comal. Allergens are listed on every item: ask us if that matters to you.', maxLength: 140 },
      ],
    },
  ],
});
