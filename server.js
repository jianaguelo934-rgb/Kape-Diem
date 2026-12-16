"use strict";
/* ==========================================================================
   Kapé Diem backend — zero dependencies (Node built-ins only).
   Serves the static frontend + a JSON REST API with SSE live updates.

   Run:  node server.js        (PORT env optional, default 4173)
   Data persists in data.json next to this file (created/seeded on first run).
   Admin APIs require a token from POST /api/admin/login { pin }.
   Default PIN: 2026 (change via admin Store settings).
   ========================================================================== */

const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const PORT = Number(process.env.PORT) || 4173;
const DIR = __dirname;
const DATA_FILE = path.join(DIR, "data.json");
const CAPACITY = 6; // tables per time slot (house rule)
const SLOTS = ["8:00 AM", "9:00 AM", "10:00 AM", "1:00 PM", "2:00 PM", "3:00 PM", "5:00 PM", "6:00 PM", "7:00 PM"];
const SEATS = ["window", "communal", "cozy", "quiet"];
const ORDER_TYPES = ["pickup", "dinein", "delivery"];

/* ------------------------------ seed menu ------------------------------- */
function seedMenu() {
  try {
    let src = "";
    for (const rel of ["js/data.js", "app.js"]) {
      try { src = fs.readFileSync(path.join(DIR, rel), "utf8"); if (src.includes("MENU = [")) break; } catch (e) {}
    }
    const start = src.indexOf("MENU = [");
    const bracket = src.indexOf("[", start);
    const end = src.indexOf("\n];", start);
    if (start < 0 || bracket < 0 || end < 0) return [];
    const arr = new Function("return " + src.slice(bracket, end + 2))();
    return arr.map((it) => ({ ...it, photo: it.photo || "", soldOut: !!it.soldOut, featured: !!it.featured, deleted: false }));
  } catch (e) {
    console.error("menu seed failed:", e.message);
    return [];
  }
}

function hashPin(pin, salt) {
  return crypto.scryptSync(String(pin), salt, 32).toString("hex");
}
function freshPinRecord(pin) {
  const salt = crypto.randomBytes(16).toString("hex");
  return { salt, hash: hashPin(pin, salt) };
}

/* --------------------------------- store -------------------------------- */
function defaultDb() {
  return {
    items: seedMenu(),
    settings: {
      deliveryFee: 49,
      pointsDivisor: 10,
      rewardCredits: { pastry: 130, drink: 180 },
      promoCodes: { KAPE10: 0.1, TARA15: 0.15 },
    },
    reservations: [],
    orders: [],
    resCounters: {},
    adminPin: freshPinRecord("2026"),
  };
}
let db;
try {
  db = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
  if (!db || !Array.isArray(db.items) || !db.settings || !db.adminPin) throw new Error("shape");
} catch (e) {
  db = defaultDb();
  fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2));
  console.log("seeded data.json (" + db.items.length + " menu items)");
}
if (!db.resCounters || typeof db.resCounters !== "object") db.resCounters = {};
function persist() {
  const tmp = DATA_FILE + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
  fs.renameSync(tmp, DATA_FILE);
}

/* --------------------------------- auth --------------------------------- */
const tokens = new Map(); // token -> expiry ms
const loginAttempts = new Map(); // ip -> {fails, lockedUntil}
function issueToken() {
  const token = crypto.randomBytes(24).toString("hex");
  tokens.set(token, Date.now() + 8 * 3600 * 1000);
  return token;
}
function isAuthed(req) {
  const h = String(req.headers.authorization || "");
  if (!h.startsWith("Bearer ")) return false;
  const token = h.slice(7);
  const exp = tokens.get(token);
  if (!exp) return false;
  if (exp <= Date.now()) { tokens.delete(token); return false; } // prune expired tokens
  return true;
}

/* --------------------------------- SSE ---------------------------------- */
const clients = new Set();
function broadcast(type, extra) {
  const payload = JSON.stringify({ type, ...(extra || {}) });
  for (const res of clients) {
    try { res.write("data: " + payload + "\n\n"); } catch (e) { /* dead client */ }
  }
}

/* ------------------------------- helpers -------------------------------- */
function todayISO() {
  // Café timezone (Asia/Manila) so "today" matches the shop's local date
  // regardless of the server host's timezone.
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Manila", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}
function parseTimeLabel(label) {
  const m = /(\d+):(\d+)\s*(AM|PM)/i.exec(String(label || ""));
  if (!m) return null;
  let h = Number(m[1]) % 12;
  if (/pm/i.test(m[3])) h += 12;
  return { h, min: Number(m[2]) };
}
function fmtTime(d) {
  return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}
function sendJson(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Content-Length": Buffer.byteLength(body), "X-Content-Type-Options": "nosniff" });
  res.end(body);
}
function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", (c) => {
      size += c.length;
      if (size > 1024 * 1024) { reject(new Error("body too large")); req.destroy(); return; }
      chunks.push(c);
    });
    req.on("end", () => {
      const text = Buffer.concat(chunks).toString("utf8");
      if (!text) return resolve({});
      try { resolve(JSON.parse(text)); } catch (e) { reject(new Error("invalid JSON")); }
    });
    req.on("error", reject);
  });
}
function slotsBooked(dateISO) {
  const counts = {};
  for (const t of SLOTS) counts[t] = 0;
  for (const r of db.reservations) {
    if (r.dateISO === dateISO && counts[r.time] !== undefined) counts[r.time] += r.party > 2 ? 2 : 1;
  }
  return counts;
}

/* ------------------------------ business -------------------------------- */
function createReservation(input) {
  const { dateISO, time, party, seat, name, phone, email, notes } = input || {};
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateISO || "")) return { error: "Please choose a valid date." };
  if (dateISO < todayISO()) return { error: "That date is in the past — please pick a future date." };
  if (!SLOTS.includes(time)) return { error: "Please pick a valid time slot." };
  if (!Number.isInteger(party) || party < 1 || party > 10) return { error: "Party size must be 1–10." };
  if (!SEATS.includes(seat)) return { error: "Please choose a seating preference." };
  if (!name || !String(name).trim()) return { error: "Please tell us your name." };
  if (!phone || String(phone).replace(/\D/g, "").length < 10) return { error: "Please add a valid mobile number." };
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "That email looks off — mind checking it?" };
  const booked = slotsBooked(dateISO)[time];
  const need = party > 2 ? 2 : 1;
  if (booked + need > CAPACITY) return { error: "That time just filled up — please pick another slot.", status: 409 };
  db.resCounters[dateISO] = (db.resCounters[dateISO] || 0) + 1;
  const code = "KD–" + dateISO.slice(5, 7) + dateISO.slice(8, 10) + "-" + String(db.resCounters[dateISO]).padStart(2, "0");
  const reservation = {
    code, dateISO, time, party, seat,
    name: String(name).trim(), phone: String(phone).trim(),
    email: email ? String(email).trim() : "", notes: notes ? String(notes).trim() : "",
  };
  db.reservations.push(reservation);
  persist();
  broadcast("reservations", { code });
  return { reservation };
}

const PAYMENT_NAMES = { gcash: "GCash", maya: "Maya", card: "Credit / Debit card" };
function paymentDisplayName(payment, type) {
  if (payment === "cash") {
    if (type === "delivery") return "Cash on delivery";
    if (type === "dinein") return "Cash at the counter";
    return "Cash on pickup";
  }
  return PAYMENT_NAMES[payment] || String(payment || "");
}

function createOrder(input) {
  const { items, type, timeLabel, address, name, phone, email, payment, promoCode, rewardId } = input || {};
  if (!Array.isArray(items) || !items.length) return { error: "Your bag is empty." };
  if (!ORDER_TYPES.includes(type)) return { error: "Please choose an order type." };
  if (!name || !String(name).trim()) return { error: "Please tell us your name." };
  if (!phone || String(phone).replace(/\D/g, "").length < 10) return { error: "Please add a valid mobile number." };
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "That email looks off — mind checking it?" };
  if (type === "delivery" && !address) return { error: "Please add a delivery address." };

  const byId = new Map(db.items.filter((i) => !i.deleted).map((i) => [i.id, i]));
  const priced = [];
  let subtotal = 0;
  for (const line of items) {
    const item = byId.get(line.id);
    if (!item) return { error: "One item is no longer on the menu — please refresh the menu." };
    if (item.soldOut) return { error: `${item.name} just sold out — please remove it and try again.` };
    const qty = Math.min(99, Math.max(1, Number(line.qty) || 1));
    subtotal += item.price * qty;
    priced.push({ id: item.id, name: item.name, qty, unitPrice: item.price, summary: line.summary || "", note: line.note || "" });
  }
  const settings = db.settings;
  const rate = promoCode ? settings.promoCodes[String(promoCode).toUpperCase()] : 0;
  const discount = rate ? Math.round(subtotal * rate) : 0;
  const rewardCredit = rewardId ? Number(settings.rewardCredits[rewardId]) || 0 : 0;
  const rewardDiscount = Math.min(rewardCredit, Math.max(0, subtotal - discount));
  const deliveryFee = type === "delivery" ? Number(settings.deliveryFee) || 0 : 0;
  const total = Math.max(0, subtotal - discount - rewardDiscount + deliveryFee);
  const divisor = Number(settings.pointsDivisor) || 10;
  const pointsEarned = Math.floor(total / divisor);

  const parsed = parseTimeLabel(timeLabel);
  let ready;
  if (parsed) {
    ready = new Date(); ready.setHours(parsed.h, parsed.min + 10, 0, 0);
  } else {
    ready = new Date(Date.now() + 10 * 60000);
  }
  let code;
  do { code = "KD–" + Math.floor(1000 + Math.random() * 9000); } while (db.orders.some((o) => o.code === code));

  const order = {
    code, status: 0,
    items: priced,
    itemsText: priced.map((i) => `${i.qty}× ${i.name}`).join(", "),
    type, typeName: type === "pickup" ? "Pickup" : type === "dinein" ? "Dine-in" : "Delivery",
    timeLabel: type === "dinein" ? "Dine-in" : String(timeLabel || "ASAP ~10 min"),
    address: address ? String(address) : "",
    name: String(name).trim(), phone: String(phone).trim(), email: email ? String(email).trim() : "",
    payment, paymentName: paymentDisplayName(payment, type),
    subtotal, discount, rewardDiscount, deliveryFee, total,
    pointsEarned, readyLabel: fmtTime(ready),
    createdLabel: new Date().toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }),
    createdAt: new Date().toISOString(),
  };
  db.orders.push(order);
  persist();
  broadcast("orders", { code, status: 0 });
  return { order };
}

/* --------------------------------- API ---------------------------------- */
async function handleApi(req, res, url) {
  const p = url.pathname;
  const method = req.method || "GET";

  if (p === "/api/menu" && method === "GET") {
    return sendJson(res, 200, { items: db.items.filter((i) => !i.deleted) });
  }
  if (p === "/api/settings" && method === "GET") {
    return sendJson(res, 200, db.settings);
  }
  if (p === "/api/availability" && method === "GET") {
    const date = url.searchParams.get("date") || "";
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return sendJson(res, 400, { error: "date query param required (YYYY-MM-DD)" });
    const counts = slotsBooked(date);
    const slots = {};
    for (const t of SLOTS) {
      const remaining = Math.max(0, CAPACITY - counts[t]);
      slots[t] = remaining <= 0
        ? { status: "full", label: "Full", remaining }
        : remaining <= 2
          ? { status: "scarce", label: `${remaining} left`, remaining }
          : { status: "available", label: "• Available", remaining };
    }
    return sendJson(res, 200, { date, slots });
  }
  if (p === "/api/admin/login" && method === "POST") {
    const ip = (req.socket && req.socket.remoteAddress) || "unknown";
    const now = Date.now();
    const rec = loginAttempts.get(ip);
    if (rec && rec.lockedUntil > now) return sendJson(res, 429, { error: "Too many attempts. Try again in a minute." });
    const body = await readBody(req).catch(() => null);
    if (!body || typeof body.pin !== "string") return sendJson(res, 400, { error: "pin required" });
    const candidate = Buffer.from(hashPin(body.pin, db.adminPin.salt), "hex");
    const stored = Buffer.from(db.adminPin.hash, "hex");
    const ok = candidate.length === stored.length && crypto.timingSafeEqual(candidate, stored);
    if (!ok) {
      const next = { fails: ((rec && rec.fails) || 0) + 1, lockedUntil: 0 };
      if (next.fails >= 5) { next.lockedUntil = now + 60000; next.fails = 0; }
      loginAttempts.set(ip, next);
      return sendJson(res, 401, { error: "Incorrect PIN." });
    }
    loginAttempts.delete(ip);
    return sendJson(res, 200, { token: issueToken() });
  }
  if (p === "/api/events" && method === "GET") {
    res.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-cache", Connection: "keep-alive" });
    res.write("data: " + JSON.stringify({ type: "ready" }) + "\n\n");
    clients.add(res);
    const ping = setInterval(() => { try { res.write(": ping\n\n"); } catch (e) {} }, 25000);
    req.on("close", () => { clearInterval(ping); clients.delete(res); });
    return;
  }

  if (p === "/api/reservations" && method === "POST") {
    const body = await readBody(req).catch(() => null);
    if (!body) return sendJson(res, 400, { error: "Invalid request body." });
    const result = createReservation(body);
    if (result.error) return sendJson(res, result.status || 400, { error: result.error });
    return sendJson(res, 201, { reservation: result.reservation });
  }

  if (p === "/api/orders" && method === "POST") {
    const body = await readBody(req).catch(() => null);
    if (!body) return sendJson(res, 400, { error: "Invalid request body." });
    const result = createOrder(body);
    if (result.error) return sendJson(res, result.status || 400, { error: result.error });
    return sendJson(res, 201, { order: result.order });
  }

  if (p.startsWith("/api/orders/") && p.endsWith("/status") && method === "GET") {
    const code = decodeURIComponent(p.slice("/api/orders/".length, -"/status".length));
    const o = db.orders.find((x) => x.code === code);
    if (!o) return sendJson(res, 404, { error: "Order not found." });
    return sendJson(res, 200, { code: o.code, status: o.status });
  }

  /* -------- admin-only below -------- */
  const adminRoutes = [
    p === "/api/reservations" && method === "GET",
    p.startsWith("/api/reservations/") && (method === "DELETE" || method === "PATCH"),
    p === "/api/orders" && method === "GET",
    p.startsWith("/api/orders/") && method === "PATCH",
    p === "/api/menu" && method === "PUT",
    p === "/api/settings" && method === "PUT",
  ];
  if (adminRoutes.some(Boolean)) {
    if (!isAuthed(req)) return sendJson(res, 401, { error: "Admin login required." });

    if (p === "/api/reservations" && method === "GET") {
      return sendJson(res, 200, { reservations: db.reservations });
    }
    if (p === "/api/orders" && method === "GET") {
      return sendJson(res, 200, { orders: db.orders });
    }
    if (p.startsWith("/api/reservations/") && method === "DELETE") {
      const code = decodeURIComponent(p.slice("/api/reservations/".length));
      const before = db.reservations.length;
      db.reservations = db.reservations.filter((r) => r.code !== code);
      if (db.reservations.length === before) return sendJson(res, 404, { error: "Reservation not found." });
      persist(); broadcast("reservations", { code });
      return sendJson(res, 200, { ok: true });
    }
    if (p.startsWith("/api/reservations/") && method === "PATCH") {
      const code = decodeURIComponent(p.slice("/api/reservations/".length));
      const r = db.reservations.find((x) => x.code === code);
      if (!r) return sendJson(res, 404, { error: "Reservation not found." });
      const body = await readBody(req).catch(() => ({}));
      if (body.time && SLOTS.includes(body.time)) r.time = body.time;
      if (Number.isInteger(body.party)) r.party = Math.min(10, Math.max(1, body.party));
      if (body.seat && SEATS.includes(body.seat)) r.seat = body.seat;
      persist(); broadcast("reservations", { code });
      return sendJson(res, 200, { ok: true, reservation: r });
    }
    if (p.startsWith("/api/orders/") && method === "PATCH") {
      const code = decodeURIComponent(p.slice("/api/orders/".length));
      const o = db.orders.find((x) => x.code === code);
      if (!o) return sendJson(res, 404, { error: "Order not found." });
      const body = await readBody(req).catch(() => ({}));
      if (Number.isInteger(body.status)) o.status = Math.min(2, Math.max(0, body.status));
      persist(); broadcast("orders", { code, status: o.status });
      return sendJson(res, 200, { ok: true, order: o });
    }
    if (p === "/api/menu" && method === "PUT") {
      const body = await readBody(req).catch(() => null);
      if (!body || !Array.isArray(body.items) || !body.items.length) return sendJson(res, 400, { error: "items array required." });
      const cleaned = [];
      for (const it of body.items) {
        if (!it || !it.id || !it.name || !(Number(it.price) > 0)) return sendJson(res, 400, { error: "Each item needs id, name, and a positive price." });
        cleaned.push({
          id: String(it.id), name: String(it.name), category: String(it.category || "Local Favorites"),
          price: Math.max(1, Math.round(Number(it.price))),
          desc: String(it.desc || ""), ingredients: String(it.ingredients || ""),
          notes: String(it.notes || ""), rating: it.rating, reviews: it.reviews, badge: it.badge,
          photo: String(it.photo || ""), soldOut: !!it.soldOut, featured: !!it.featured, deleted: false,
        });
      }
      db.items = cleaned;
      persist(); broadcast("menu", {});
      return sendJson(res, 200, { ok: true, items: db.items });
    }
    if (p === "/api/settings" && method === "PUT") {
      const body = await readBody(req).catch(() => null);
      if (!body) return sendJson(res, 400, { error: "Invalid request body." });
      if (body.deliveryFee !== undefined) db.settings.deliveryFee = Math.max(0, Math.round(Number(body.deliveryFee) || 0));
      if (body.pointsDivisor !== undefined) db.settings.pointsDivisor = Math.max(1, Math.round(Number(body.pointsDivisor) || 10));
      if (body.rewardCredits) {
        db.settings.rewardCredits = {
          pastry: Math.max(0, Math.round(Number(body.rewardCredits.pastry) || 0)),
          drink: Math.max(0, Math.round(Number(body.rewardCredits.drink) || 0)),
        };
      }
      if (body.promoCodes && typeof body.promoCodes === "object") {
        const clean = {};
        for (const [code, rate] of Object.entries(body.promoCodes)) {
          const r = Number(rate);
          if (code && r > 0 && r < 1) clean[String(code).toUpperCase()] = r;
        }
        db.settings.promoCodes = clean;
      }
      if (typeof body.adminPin === "string" && body.adminPin.trim()) {
        db.adminPin = freshPinRecord(body.adminPin.trim());
      }
      persist(); broadcast("settings", {});
      return sendJson(res, 200, { ok: true, settings: db.settings });
    }
  }

  return sendJson(res, 404, { error: "Not found." });
}

/* ------------------------------- static --------------------------------- */
const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
};
const DENY = new Set(["data.json", "server.js"]);
function serveStatic(req, res, url) {
  let rel = decodeURIComponent(url.pathname);
  if (rel === "/") rel = "/index.html";
  const filePath = path.normalize(path.join(DIR, rel));
  if (!filePath.startsWith(DIR) || DENY.has(path.basename(filePath))) {
    res.writeHead(404, { "Content-Type": "text/plain" }); res.end("Not found"); return;
  }
  fs.readFile(filePath, (err, data) => {
    if (err) { res.writeHead(404, { "Content-Type": "text/plain" }); res.end("Not found"); return; }
    res.writeHead(200, { "Content-Type": MIME[path.extname(filePath)] || "application/octet-stream", "Cache-Control": "no-cache", "X-Content-Type-Options": "nosniff", "Referrer-Policy": "no-referrer" });
    res.end(data);
  });
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");
  if (url.pathname.startsWith("/api/")) {
    handleApi(req, res, url).catch((e) => {
      console.error(e);
      if (!res.headersSent) sendJson(res, 500, { error: "Server error." });
    });
    return;
  }
  serveStatic(req, res, url);
});
server.listen(PORT, () => {
  console.log("Kapé Diem server on http://localhost:" + PORT + "  (customer: / · admin: /admin.html)");
});
