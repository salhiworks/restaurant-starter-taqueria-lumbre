#!/usr/bin/env node
// Builds Lumbre Taquería's demo fixture from REAL engine output (contract C-16).
//
// It creates a throwaway database on the engine's LOCAL stack (Postgres
// template + PostgREST + Supabase Auth, all on this computer), configures the
// fictional restaurant through the engine's own owner API — exactly what an
// owner would do in the dashboard — and snapshots what the database returns:
// the admin menu, settings and configuration. It also records real quotes for
// varied carts (src/demo/parity.json) so the demo engine can be checked
// against the database (tests/demo-parity.test.mjs).
//
// Needs the engine's private workspace (the sibling restaurant-engine repo,
// with `npm run db:start` running):
//   RTE_WORKSPACE=../../../restaurant-engine npm run snapshot-fixture
// Local only; it never contacts a hosted service. Fictional business,
// reserved example domains, 555-01xx phone numbers.
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const site = path.resolve(here, '..');
const workspace = path.resolve(process.env.RTE_WORKSPACE || path.join(site, '..', '..', '..', 'restaurant-engine'));
if (!fs.existsSync(path.join(workspace, 'testing', 'local-stack', 'gateway.mjs'))) {
  console.error(`The engine workspace was not found at ${workspace}. Set RTE_WORKSPACE.`);
  process.exit(1);
}
// An isolated database, state file and ports: never the engine's own preview.
const DB = 'rte_lumbre_fixture';
process.env.RTE_HARNESS_DB = DB;
process.env.RTE_HARNESS_STATE = path.join(os.tmpdir(), 'rte-lumbre-fixture.json');
process.env.RTE_HARNESS_GATEWAY_PORT = '54911';
process.env.RTE_HARNESS_POSTGREST_PORT = '54912';
process.env.RTE_HARNESS_AUTH_PORT = '54913';
const { prepareDatabase, startStack } = await import(path.join(workspace, 'testing', 'local-stack', 'gateway.mjs'));
const H = await import(path.join(workspace, 'apps', 'admin-harness', 'scripts', 'harness.mjs'));

const OWNER = { email: 'owner@lumbre-taqueria.example', password: 'lumbre-owner-local-only' };
const PHOTOS = JSON.parse(fs.readFileSync(path.join(site, 'src', 'demo', 'photos.json'), 'utf8'));

await prepareDatabase(DB, { fresh: true, auth: true });
const stack = await startStack({ database: DB, auth: true, siteUrl: 'http://127.0.0.1:5670', gatewayPort: 54911, postgrestPort: 54912, authPort: 54913 });
try {
  const service = H.serviceClient();
  const created = await service.auth.admin.createUser({ email: OWNER.email, password: OWNER.password, email_confirm: true });
  if (created.error) throw new Error(created.error.message);
  await H.superuser((db) => db.query("select restaurant.grant_role($1, 'owner')", [OWNER.email]));
  const owner = await H.signedIn(OWNER);
  const call = (fn, args) => H.call(owner, fn, args);

  // ---- The business -------------------------------------------------------
  await call('restaurant_admin_update_settings', {
    p_patch: {
      businessName: 'Lumbre Taquería', phone: '+17135550142', email: 'hola@lumbre-taqueria.example',
      addressLine1: '2716 Tejado Street', locality: 'Houston', region: 'TX', postcode: '77011', countryCode: 'US',
      currency: 'USD', locale: 'en-US', timeZone: 'America/Chicago',
      pickupEnabled: true, pickupPrepMinutes: 10, deliveryEnabled: true, deliveryPrepMinutes: 35,
      acceptanceMode: 'manual', acceptanceExpiryMinutes: 10, laterTodayEnabled: true, scheduledDaysAhead: 3, slotMinutes: 15,
      // A fictional combined rate for prepared food (the owner sets the real one).
      taxMode: 'exclusive', taxRatePpm: 82500, taxLabel: 'Sales tax', taxDeliveryFee: false,
    },
  });
  const P = (weekday, opens, closes) => ({ weekday, opens, closes });
  // Breakfast to late: from half past six every day but Sunday, later on Friday and Saturday.
  await call('restaurant_admin_save_hours', {
    p_kind: 'opening',
    p_hours: [P(1, '06:30', '22:00'), P(2, '06:30', '22:00'), P(3, '06:30', '22:00'), P(4, '06:30', '22:00'), P(5, '06:30', '23:30'), P(6, '06:30', '23:30'), P(7, '07:00', '21:00')],
  });
  // Online ordering around the clock, so the DEMO takes orders whenever someone
  // tries it (a demo convenience: a real restaurant sets its own ordering hours).
  await call('restaurant_admin_save_hours', { p_kind: 'ordering', p_hours: [1, 2, 3, 4, 5, 6, 7].map((d) => P(d, '00:00', '00:00')) });
  await call('restaurant_admin_save_zone', { p_zone: { name: 'East End', fee: 249, minimum: 1500, freeOver: 4000, active: true } });
  await call('restaurant_admin_save_zone', { p_zone: { name: 'Second Ward', fee: 299, minimum: 1500, active: true, postcodes: [{ postcode: '77003' }] } });
  await call('restaurant_admin_save_zone', { p_zone: { name: 'Montrose', fee: 449, minimum: 2500, active: true, postcodes: [{ postcode: '77006' }] } });
  await call('restaurant_admin_save_zone', { p_zone: { name: 'The Heights', fee: 499, minimum: 3000, active: true, postcodes: [{ postcode: '77008' }] } });
  await call('restaurant_admin_save_zone', { p_zone: { name: 'Magnolia Park', fee: 349, minimum: 2000, active: false, postcodes: [{ postcode: '77012' }] } });
  await call('restaurant_admin_save_payment_methods', { p_methods: [{ code: 'cash', enabled: true, pickup: true, delivery: true }, { code: 'card_in_person', enabled: true, pickup: true, delivery: true }] });

  // ---- Option groups --------------------------------------------------------
  const group = async (g) => (await call('restaurant_admin_save_modifier_group', { p_group: g })).id;
  const o = (name, priceDelta = 0, isDefault = false) => ({ name, priceDelta, isDefault });
  const tortilla = await group({ name: 'Tortilla', description: 'Corn is pressed to order. Flour is made with wheat and butter.', min: 1, max: 1, options: [o('Corn', 0, true), o('Flour'), o('Blue corn', 50)] });
  const tortillaAm = await group({ name: 'Tortilla', description: 'Breakfast tacos come on flour unless you choose corn.', min: 1, max: 1, options: [o('Flour', 0, true), o('Corn')] });
  const dressed = await group({ name: 'Dressed', min: 1, max: 1, options: [o('Onion & cilantro', 0, true), o('Grilled onions'), o('Plain')] });
  const salsas = await group({ name: 'Salsa bar', description: 'Up to three, free, on the side.', min: 0, max: 3, options: [o('Verde'), o('Roja'), o('Morita'), o('Habanero'), o('Pico de gallo')] });
  const extras = await group({ name: 'Add to it', description: 'Up to three.', min: 0, max: 3, options: [o('Melted Oaxaca cheese', 100), o('Avocado', 125), o('Extra meat', 150), o('Grilled jalapeño', 50)] });
  const extrasAm = await group({ name: 'Add to it', description: 'Up to two.', min: 0, max: 2, options: [o('Avocado', 125), o('Bacon', 150), o('Cheddar', 75)] });
  const meat = await group({ name: 'The meat', min: 1, max: 1, options: [o('Al pastor', 0, true), o('Suadero'), o('Carnitas'), o('Bistec', 75), o('Pollo asado'), o('Hongos')] });
  const meats = await group({ name: 'The meats', description: 'Up to three. We split the dozen evenly between them.', min: 1, max: 3, options: [o('Al pastor', 0, true), o('Suadero'), o('Carnitas'), o('Bistec', 300), o('Pollo asado'), o('Hongos')] });
  const agua = await group({ name: 'Flavor', min: 1, max: 1, options: [o('Horchata', 0, true), o('Jamaica'), o('Tamarindo')] });
  const soda = await group({ name: 'Flavor', min: 1, max: 1, options: [o('Mandarin', 0, true), o('Tamarind'), o('Lime'), o('Grapefruit')] });

  // ---- Menu -------------------------------------------------------------------
  const cat = async (c) => (await call('restaurant_admin_save_category', { p_category: c })).id;
  const tacos = await cat({ name: 'Tacos', description: 'By the piece, on two small tortillas. Corn or flour, and the salsa bar is free.' });
  const breakfast = await cat({ name: 'Breakfast tacos', description: 'Every morning until eleven, on flour.', windows: [1, 2, 3, 4, 5, 6, 7].map((d) => ({ weekday: d, start: d === 7 ? '07:00' : '06:30', end: '11:00' })) });
  const plates = await cat({ name: 'Plates & more', description: 'Bigger orders, for the table or the office.' });
  const sides = await cat({ name: 'Sides', description: 'Beans, corn, guacamole and chips fried here.' });
  const drinks = await cat({ name: 'Drinks', description: 'Aguas frescas are made every morning.' });
  const sweet = await cat({ name: 'Sweet', description: 'Something after the tacos.' });

  const A = (codes, may = []) => ({ allergenInfo: 'provided', allergens: [...codes.map((code) => ({ code, level: 'contains' })), ...may.map((code) => ({ code, level: 'may_contain' }))] });
  const v = (name, price) => ({ name, price });
  const ids = {};
  const item = async (i) => { ids[i.name] = (await call('restaurant_admin_save_item', { p_item: { allowInstructions: true, ...i } })).id; return ids[i.name]; };
  const TACO = [tortilla, dressed, salsas, extras];
  // Flour tortillas (wheat, butter) share the comal with corn ones.
  const COMAL = ['gluten', 'milk'];
  await item({ categoryId: tacos, name: 'Al pastor', description: 'Pork in achiote and guajillo, shaved off the trompo with a sliver of roasted pineapple.', price: 375, groupIds: TACO, ...A([], COMAL), maxQuantity: 24 });
  await item({ categoryId: tacos, name: 'Suadero', description: 'Brisket cooked slowly in its own fat, then crisped on the plancha.', price: 375, groupIds: TACO, ...A([], COMAL), maxQuantity: 24 });
  await item({ categoryId: tacos, name: 'Carnitas', description: 'Pork shoulder simmered in lard with orange peel, crisped to order.', price: 350, groupIds: TACO, ...A([], COMAL), maxQuantity: 24 });
  await item({ categoryId: tacos, name: 'Bistec', description: 'Thin-cut beef seared hard with onions.', price: 400, groupIds: TACO, ...A([], COMAL), maxQuantity: 24 });
  await item({ categoryId: tacos, name: 'Campechano', description: 'Bistec and chorizo together, chopped fine.', price: 425, groupIds: TACO, ...A([], COMAL), maxQuantity: 24 });
  await item({ categoryId: tacos, name: 'Pollo asado', description: 'Chicken thigh in citrus and achiote, charred over the grill.', price: 350, groupIds: TACO, ...A([], COMAL), maxQuantity: 24 });
  await item({ categoryId: tacos, name: 'Lengua', description: 'Beef tongue, braised soft, chopped and crisped.', price: 475, groupIds: TACO, ...A([], COMAL), maxQuantity: 24 });
  await item({ categoryId: tacos, name: 'Hongos', description: 'Oyster mushrooms with garlic, epazote and chile de árbol. Vegan on corn.', price: 350, groupIds: TACO, ...A([], COMAL), dietaryTags: ['vegetarian'], maxQuantity: 24 });
  await item({ categoryId: tacos, name: 'Nopal y queso', description: 'Grilled cactus paddle and griddled panela cheese.', price: 350, groupIds: TACO, ...A(['milk'], ['gluten']), dietaryTags: ['vegetarian'], maxQuantity: 24 });
  const AM = [tortillaAm, salsas, extrasAm];
  await item({ categoryId: breakfast, name: 'Papa y huevo', description: 'Scrambled egg and griddled potato.', price: 300, groupIds: AM, ...A(['eggs', 'gluten', 'milk']), dietaryTags: ['vegetarian'], maxQuantity: 24 });
  await item({ categoryId: breakfast, name: 'Chorizo y huevo', description: 'Pork chorizo scrambled with egg.', price: 350, groupIds: AM, ...A(['eggs', 'gluten', 'milk']), maxQuantity: 24 });
  await item({ categoryId: breakfast, name: 'Bacon, egg & cheese', description: 'Thick bacon, scrambled egg and cheddar.', price: 375, groupIds: AM, ...A(['eggs', 'gluten', 'milk']), maxQuantity: 24 });
  await item({ categoryId: breakfast, name: 'Migas', description: 'Egg scrambled with crisp tortilla strips, onion, jalapeño and cheese.', price: 350, groupIds: AM, ...A(['eggs', 'gluten', 'milk']), dietaryTags: ['vegetarian'], maxQuantity: 24 });
  await item({ categoryId: breakfast, name: 'Bean & cheese', description: 'Refried pinto beans and melted cheddar.', price: 275, groupIds: AM, ...A(['gluten', 'milk']), dietaryTags: ['vegetarian'], maxQuantity: 24 });
  await item({ categoryId: plates, name: 'Quesabirria', description: 'Three griddled tacos of birria and melted Oaxaca cheese, with a cup of consomé for dipping.', price: 1450, groupIds: [tortilla, salsas], ...A(['milk'], ['gluten']), maxQuantity: 10 });
  await item({ categoryId: plates, name: 'Plato de tacos', description: 'Three tacos of one meat, with red rice and charro beans.', price: 1300, groupIds: [meat, tortilla, dressed, salsas], ...A([], COMAL), maxQuantity: 10 });
  await item({ categoryId: plates, name: 'La docena', description: 'Twelve tacos for the office, wrapped by the dozen, with onions, cilantro, limes and four salsas on the side.', price: 4200, groupIds: [meats, tortilla], ...A([], COMAL), maxQuantity: 5 });
  await item({ categoryId: plates, name: 'Gringa al pastor', description: 'Al pastor and melted Oaxaca cheese between two griddled flour tortillas.', price: 800, groupIds: [salsas, extras], ...A(['gluten', 'milk']), maxQuantity: 10 });
  await item({ categoryId: plates, name: 'Torta de milanesa', description: 'Breaded steak, black beans, avocado, panela and pickled jalapeño on a toasted bolillo.', price: 1150, groupIds: [salsas], ...A(['gluten', 'milk', 'eggs']), maxQuantity: 10 });
  await item({ categoryId: sides, name: 'Frijoles charros', description: 'Pinto beans with bacon, chorizo and jalapeño.', variants: [v('Cup', 350), v('Pint', 700)], ...A([]), dietaryTags: ['gluten_free', 'dairy_free'] });
  await item({ categoryId: sides, name: 'Elote en vaso', description: 'Corn off the cob with mayo, cotija, lime and chile.', price: 450, ...A(['milk', 'eggs']), dietaryTags: ['vegetarian', 'gluten_free'] });
  await item({ categoryId: sides, name: 'Guacamole & chips', description: 'Mashed to order with lime, onion, serrano and cilantro.', variants: [v('Small', 550), v('Large', 950)], ...A([]), dietaryTags: ['vegan', 'gluten_free'] });
  await item({ categoryId: sides, name: 'Chips & salsa roja', description: 'Corn chips fried here, still warm.', price: 375, ...A([]), dietaryTags: ['vegan', 'gluten_free'] });
  await item({ categoryId: sides, name: 'Arroz rojo', description: 'Rice cooked with tomato and garlic.', price: 300, ...A([]), dietaryTags: ['vegan', 'gluten_free'] });
  await item({ categoryId: drinks, name: 'Agua fresca', description: 'Horchata is rice, cinnamon and milk. Jamaica and tamarindo are fruit and water.', variants: [v('16 oz', 350), v('32 oz', 550)], groupIds: [agua], ...A([], ['milk']), dietaryTags: ['gluten_free'], maxQuantity: 8 });
  await item({ categoryId: drinks, name: 'Fruit soda', description: 'Mexican cane-sugar soda in a glass bottle.', price: 325, groupIds: [soda], ...A([]), dietaryTags: ['vegan', 'gluten_free'], maxQuantity: 8 });
  await item({ categoryId: drinks, name: 'Café de olla', description: 'Coffee brewed with cinnamon and piloncillo.', price: 300, ...A([]), dietaryTags: ['vegan', 'gluten_free'], maxQuantity: 8 });
  await item({ categoryId: drinks, name: 'Bottled water', price: 200, ...A([]), dietaryTags: ['vegan', 'gluten_free'], maxQuantity: 8 });
  await item({ categoryId: sweet, name: 'Churros', description: 'Three churros in cinnamon sugar, with cajeta for dipping.', price: 550, ...A(['gluten', 'milk', 'eggs']), dietaryTags: ['vegetarian'], maxQuantity: 8 });
  await item({ categoryId: sweet, name: 'Arroz con leche', description: 'Rice pudding with cinnamon and raisins, served cold.', price: 400, ...A(['milk']), dietaryTags: ['vegetarian', 'gluten_free'], maxQuantity: 8 });

  // Today: the lengua is gone and so is the large agua fresca (the engine marks them; the site only shows it).
  const adminMenu = await call('restaurant_admin_get_menu');
  const all = () => adminMenu.categories.flatMap((c) => c.items);
  const aguaLarge = all().find((i) => i.id === ids['Agua fresca']).variants.find((x) => x.name === '32 oz');
  // Sold out "until I turn it back on", so the demo's examples never expire (a dated "available again"
  // time would quietly end them). Real restaurants choose their own; production behaviour is unchanged.
  await call('restaurant_admin_set_sold_out', { p_kind: 'variant', p_id: aguaLarge.id, p_until: 'indefinitely' });
  await call('restaurant_admin_set_sold_out', { p_kind: 'item', p_id: ids['Lengua'], p_until: 'indefinitely' });
  // The engine opens online ordering only after one test order went through the kitchen.
  const water = all().find((i) => i.id === ids['Bottled water']);
  const tcart = { fulfillment: { method: 'pickup' }, lines: [{ itemId: water.id, quantity: 1 }] };
  const tq = await call('restaurant_admin_quote_test_order', { p_cart: tcart });
  const tr = await call('restaurant_admin_place_test_order', {
    p_request: { idempotencyKey: crypto.randomBytes(32).toString('base64url'), cart: tcart, quoteFingerprint: tq.fingerprint, customer: { name: 'Test order', phone: '+17135550100', email: OWNER.email }, paymentMethod: 'cash' },
  });
  const tid = await H.idOf(owner, tr.code);
  for (const to of ['accepted', 'preparing', 'ready', 'completed']) await H.transition(owner, tid, to);
  await call('restaurant_admin_open_ordering');

  // ---- Snapshot -------------------------------------------------------------
  const menu = await call('restaurant_admin_get_menu');
  const settings = await call('restaurant_admin_get_settings');
  const configuration = await call('restaurant_admin_get_configuration');
  // Photos are the starter's own files (public/photos), listed by item name in src/demo/photos.json.
  const missingPhotos = [];
  for (const c of menu.categories) for (const i of c.items) {
    const file = PHOTOS.items[i.name];
    if (file) {
      if (!fs.existsSync(path.join(site, 'public', file))) missingPhotos.push(file);
      i.image = file;
    }
  }
  const pick = (x, keys) => Object.fromEntries(keys.map((k) => [k, x[k]]));
  const fixture = {
    format: 'restaurant-engine-demo-fixture@1',
    source: 'Snapshot of restaurant_admin_get_menu / _get_settings / _get_configuration from a local engine database configured by scripts/snapshot-fixture.mjs (fictional data).',
    menu: { ...menu, revision: 1 },
    settings: pick(settings, ['businessName', 'phone', 'email', 'addressLine1', 'addressLine2', 'locality', 'region', 'postcode', 'countryCode',
      'currency', 'locale', 'timeZone', 'taxMode', 'taxRatePpm', 'taxLabel', 'taxDeliveryFee', 'acceptanceMode', 'acceptanceExpiryMinutes',
      'emailRequired', 'pickupEnabled', 'pickupPrepMinutes', 'pickupMinimum', 'deliveryEnabled', 'deliveryPrepMinutes', 'laterTodayEnabled',
      'scheduledDaysAhead', 'slotMinutes', 'slotCapacity', 'maxLines', 'maxQuantityPerLine', 'maxItemsPerOrder', 'maxOpenOrdersPerPhone',
      'ordersPerHourCap', 'retentionDays', 'trackingAccessDays']),
    configuration: { hours: configuration.hours, closures: [], deliveryZones: configuration.deliveryZones, paymentMethods: configuration.paymentMethods },
  };

  // ---- Parity evidence: the public menu and real quotes for varied carts ----
  const visitor = H.client();
  const publicMenu = await H.call(visitor, 'restaurant_get_menu');
  const status = await H.call(visitor, 'restaurant_get_ordering_status');
  const orderable = publicMenu.categories.flatMap((c) => c.items).filter((i) => i.available && (i.variants.length ? i.variants.some((x) => x.available) : i.price !== null));
  let seed = 41;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const choice = (a) => a[Math.floor(rand() * a.length)];
  const zones = status.methods.delivery.zones ?? [];
  const ZONE_POSTCODE = { 'Second Ward': '77003', Montrose: '77006', 'The Heights': '77008' };
  const carts = [];
  for (let n = 0; n < 60; n++) {
    const lines = [];
    for (let k = 0, count = 1 + Math.floor(rand() * 4); k < count; k++) {
      const it = choice(orderable);
      const line = { itemId: it.id, quantity: 1 + Math.floor(rand() * 3) };
      if (it.variants.length) line.variantId = choice(it.variants.filter((x) => x.available)).id;
      const options = [];
      for (const g of it.modifierGroups) {
        const avail = g.options.filter((x) => x.available);
        const want = Math.max(g.min, Math.floor(rand() * 3));
        for (const op of avail.slice(0, Math.min(want, g.max ?? want, avail.length))) options.push(op.id);
      }
      if (options.length) line.options = options;
      lines.push(line);
    }
    const zone = choice(zones);
    carts.push({ fulfillment: n % 3 === 0 && zone ? { method: 'delivery', zoneId: zone.id, ...(zone.postcodeRequired ? { postcode: ZONE_POSTCODE[zone.name] } : {}) } : { method: 'pickup' }, lines });
  }
  const sized = orderable.find((i) => i.variants.length);
  carts.push({ fulfillment: { method: 'pickup' }, lines: [{ itemId: sized.id, quantity: 1 }] }); // a missing size: refused
  carts.push({ fulfillment: { method: 'pickup' }, lines: [{ itemId: ids['Lengua'], quantity: 1 }] }); // sold out: refused
  carts.push({ fulfillment: { method: 'pickup' }, lines: [] });
  const quotes = [];
  for (const cart of carts) {
    const { data } = await visitor.rpc('restaurant_quote', { p_cart: cart });
    quotes.push({ cart, answer: data });
  }

  fs.writeFileSync(path.join(site, 'src', 'demo', 'fixture.json'), `${JSON.stringify(fixture, null, 2)}\n`);
  fs.writeFileSync(path.join(site, 'src', 'demo', 'parity.json'), `${JSON.stringify({ publicMenu, quotes }, null, 2)}\n`);
  const items = menu.categories.reduce((n, c) => n + c.items.length, 0);
  console.log(`Wrote src/demo/fixture.json: ${menu.categories.length} categories, ${items} items, ${menu.modifierGroups.length} option groups, ${configuration.deliveryZones.length} delivery areas.`);
  console.log(`Wrote src/demo/parity.json: ${quotes.length} real quotes (${quotes.filter((q) => q.answer.ok).length} priced, ${quotes.filter((q) => !q.answer.ok).length} refused).`);
  if (missingPhotos.length) console.log(`Photos listed but not in public/: ${missingPhotos.join(', ')}`);
} finally {
  await stack.stop();
  await H.superuser(async () => {}).catch(() => {});
}
process.exit(0);
