# Lumbre Taquería — Painted wall

**Live demo:** https://restaurant-demo-taqueria-lumbre.vercel.app (simulated orders; the dashboard is included, and changes stay in your browser).

An ordering website for a taquería, built on the Profit Studio Restaurant &
Ordering Engine. The menu is painted on a pink wall, the way a sign painter
letters a taquería: the home page opens on the sign (*Lumbre* in fat letters
with a lime shade, *taquería* in brush script) and the first white board,
**Tacos, por pieza**, lettered live from the menu with every price in a lime
disc. The salsa bar shows each salsa in its own colour, the other boards hang
below, and tracking is a painted ticket with one disc per step. Tacos by the
piece with a tortilla choice and up to three salsas, breakfast tacos served
until eleven, pickup and delivery, scheduled orders, checkout, live order
tracking and the restaurant's dashboard are included.

Lumbre Taquería is a fictional business; its pictures are AI illustrations
(`PHOTOS.md`).

```sh
npm install
npm run dev            # preview on http://127.0.0.1:5670 (simulated orders, no dashboard)
npm run build:demo     # the public demo in dist/ (demo dashboard, simulated orders)
npm run serve:demo     # serve that build locally
npm run build          # production (needs the restaurant's two public Supabase values)
npm test               # content, business data, fictional data and the three builds
```

Read `AGENTS.md` before changing anything, `CUSTOMIZE.md` for what to change
and where, and `RESTAURANT_ENGINE.md` for how the three modes work.

Code: MIT. Pictures: their own terms, in `PHOTOS.md`.
