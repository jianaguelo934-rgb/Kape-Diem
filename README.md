# Kapé Diem — frontend system

Working café web app built from the Figma design (`Kape-Diem`, file `5tl4XviCwzoWj4sb2qekMj`).
Plain HTML/CSS/JS, no build step.

## Access — the only two links you need

- **Customer side:** http://localhost:4173/
- **Admin side:** http://localhost:4173/admin.html — PIN **2026**
- Start everything with `node server.js` in this folder (leave it running; open the links above).

## Run it

- Double-click `index.html`, or
- serve the folder: `npx serve .` / `python -m http.server 4173` /
  any static server, then open `http://localhost:4173/` (static-only mode, per-browser data).
- **Full-stack (real shared data + realtime):** `node server.js`, then open
  `http://localhost:4173/` (customer) and `http://localhost:4173/admin.html` (staff, PIN `2026`).
  No dependencies — Node built-ins only; data persists in `data.json`.

## Deploy

- **GitHub Pages (customer demo only):** push this folder to a GitHub repo → Settings → Pages → deploy from branch. The customer site runs in local mode (per-browser data; admin server APIs/realtime unavailable). `data.json` is git-ignored — never commit it.
- **Full-stack live (real data + realtime + secure admin):** deploy `server.js` to any Node host (Render/Railway/Fly.io free tiers work): no build command needed, start command `node server.js` (uses the `PORT` env var). Data persists in `data.json` on the server disk — on ephemeral free tiers it resets on redeploy, so use a persistent disk/database for production.

## What's inside

| File | Purpose |
|---|---|
| `index.html` | Customer app — all screens (hash-routed SPA views) |
| `admin.html` | Separate PIN-gated staff page (stats, reservations, orders, members, menu manager, store settings) |
| `styles.css` | Design tokens + components (palette, Fraunces/DM Sans/Caveat, pills, cards, calendar, tab bar) |
| `js/data.js` | Menu/products, categories, customization options, rewards catalog, FAQs, photos |
| `js/state.js` | App state + persistence, settings, member session, helpers, server-data loading, realtime (SSE) events |
| `js/checkout.js` | 5-step checkout flow and order placement |
| `js/admin.js` | Admin logic: dashboard, reservations/orders, menu manager, store settings, PIN gate |
| `app.js` | Customer router/views (home, reserve, menu, item detail, rewards), controls, init |

## Screens & flows

- **Home** — hero, story split, favorites rail, best seller, testimonials, stamp card, location/CTA band, footer newsletter.
- **Reserve** — live calendar anchored to the real today (today outlined, tomorrow + 2:00 PM preselected, mirroring the design's Jun 17→18 state), time slots with Available / "2 left" / Full states + slot-specific waitlist (persisted), party-size stepper (1–10), seating preferences, details form, live summary card → confirmation ticket `KD–MMDD-NN` with Add to Calendar (.ics download), Modify, two-tap Cancel. Admin edits/cancellations reach the guest live (status on the ticket, toast, history), and logged-in members see their reservations from the server on any device.
- **Menu** — search + category chips, 28 items across 6 categories with real ingredient lists (also shown on the homepage favorites rail).
- **Item detail** — size/milk/temperature/sweetness/extras with live price math, quantity, notes, pairings, Add to Order.
- **Bag / Checkout (5 steps)** — bag review with promo code (`KAPE10` = 10% off), order type (Pickup / Dine-in / Delivery ₱49, address when delivery), details validation, payment (GCash, Maya, Card, Cash — label adapts to pickup/delivery/dine-in) with a "preview payment issue" error state, order confirmation with Received → Brewing → Ready status that advances automatically (plus a manual Refresh) and points earned (1 pt / ₱10).
- **Rewards** — member card with live points/tier/progress, cup stamps, redeemable rewards (Free croffle/drink redeem into a ₱145/₱189 credit applied in your bag, removable with a points refund), activity feed, member code, and an **optional member login** (phone + PIN): logged out, points live in this browser; logged in, points/cups/rewards follow the account across devices (server-backed, hashed PIN, rate-limited).
- **More / About / Contact / FAQ** — story timeline, values, team, events, hours, stylized map card, contact form, accordion FAQs.

## Admin access

- Staff open **`admin.html`** — a separate page, not linked from the customer app (no admin route/link in `index.html`). It shares the same `localStorage` store, so edits apply instantly on the customer side (serve over http for guaranteed shared storage).
- PIN gate: default PIN **2026** (change it in Store settings → Admin PIN), 8-hour per-tab session, with a Lock button.
- **Security:** with `node server.js`, admin APIs (menu/settings writes, reservation & order lists) require a server-issued token from `POST /api/admin/login` (PIN verified server-side with scrypt, stored hashed in `data.json`). Opening via file:// falls back to the frontend PIN gate + localStorage mode — lock-screen only, not real security.

State (bag, points, reservation, last order, reservation/order history, menu overrides, settings) persists in `localStorage`.

## Notes

- Photos are real Unsplash images (category-mapped in `itemPhoto()` in `app.js`; static sections use inline `background-image`). Swap the URLs there to use your own café photography.
- Availability per slot is seeded deterministically by date+time (stable within a day, varies across days). The exact Jun 18, 2026 states from the Figma (7 PM full, 3 PM "2 left") are kept as a special case in `slotAvailability`.
