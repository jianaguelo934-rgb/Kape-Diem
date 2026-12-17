"use strict";

const TODAY = (() => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; })();

/* ------------------------------- state --------------------------------- */
let API_BASE = location.protocol.startsWith("http") ? "" : null; // null = offline/local mode (file:// or no backend, e.g. GitHub Pages)
const STORAGE_KEY = "kapediem-v1";
const defaultState = () => ({
  bag: [],                 // {key, itemId, name, summary, unitPrice, qty, note}
  promo: null,             // {code, rate}
  appliedReward: null,     // {id, name, credit} — redeemed reward credit waiting in the bag
  waitlist: null,          // {dateISO, time} — full slot the guest is waitlisted for
  points: 0,
  cups: 0,
  memberCode: "KD–" + Math.floor(1000 + Math.random() * 9000),
  activities: [],
  reservation: null,       // {code, dateISO, time, party, seat, name, phone, email, notes}
  lastOrder: null,         // {code,total,type,timeLabel,readyLabel,pointsEarned,status,payment,name}
  reservations: [],        // confirmed reservation snapshots (admin view)
  orders: [],              // order history snapshots (admin view)
  members: [],             // Kapé Club member list (admin view)
  menuOverrides: {},       // {itemId: {price, soldOut, name, category, desc, ingredients, notes, photo, featured, deleted}} — admin edits
  customItems: [],         // admin-created products (same shape as MENU items)
  settings: { deliveryFee: 49, pointsDivisor: 10, rewardCredits: { pastry: 145, drink: 189 }, promoCodes: { KAPE10: 0.1, TARA15: 0.15 } },
});

let S = defaultState();
try {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) S = Object.assign(defaultState(), JSON.parse(raw));
} catch (e) { /* private mode etc. — run in-memory */ }
// normalize state from older saves (newer keys may be missing)
S.customItems = Array.isArray(S.customItems) ? S.customItems : [];
S.menuOverrides = S.menuOverrides && typeof S.menuOverrides === "object" ? S.menuOverrides : {};
S.reservations = Array.isArray(S.reservations) ? S.reservations : [];
S.orders = Array.isArray(S.orders) ? S.orders : [];
S.members = Array.isArray(S.members) ? S.members : [];
const mergedSettings = Object.assign({ deliveryFee: 49, pointsDivisor: 10 }, S.settings || {});
mergedSettings.rewardCredits = (S.settings && S.settings.rewardCredits) || { pastry: 145, drink: 189 };
mergedSettings.promoCodes = (S.settings && S.settings.promoCodes) || { KAPE10: 0.1, TARA15: 0.15 };
S.settings = mergedSettings;
if (!S.settings.adminPin) S.settings.adminPin = hashPin("2026"); // default PIN — change in admin Store settings
save(); // persist defaults (incl. generated member code) immediately so the code survives refreshes
function hashPin(pin) {
  // PIN hash (cyrb53) for offline mode; server-side auth is authoritative over http.
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  const s = String(pin);
  for (let i = 0; i < s.length; i++) {
    const ch = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  return (h2 >>> 0).toString(16).padStart(8, "0") + (h1 >>> 0).toString(16).padStart(8, "0");
}
const ADMIN_SESSION_KEY = "kd-admin-session";
function adminUnlocked() {
  if (API_BASE !== null) {
    try { return !!sessionStorage.getItem("kd-admin-token"); } catch (e) { return false; }
  }
  try { return Number(sessionStorage.getItem(ADMIN_SESSION_KEY) || 0) > Date.now(); } catch (e) { return false; }
}
function setAdminUnlocked() {
  try { sessionStorage.setItem(ADMIN_SESSION_KEY, String(Date.now() + 8 * 3600 * 1000)); } catch (e) {}
}
function clearAdminUnlocked() {
  try { sessionStorage.removeItem(ADMIN_SESSION_KEY); sessionStorage.removeItem("kd-admin-token"); } catch (e) {}
}

/* -------- optional Kapé Club member login (server-backed) -------- */
const MEMBER_TOKEN_KEY = "kd-member-token";
function memberToken() { try { return localStorage.getItem(MEMBER_TOKEN_KEY); } catch (e) { return null; } }
function setMemberToken(t) { try { localStorage.setItem(MEMBER_TOKEN_KEY, t); } catch (e) {} }
function clearMemberToken() { try { localStorage.removeItem(MEMBER_TOKEN_KEY); } catch (e) {} }
function memberAuthHeaders() {
  const t = memberToken();
  return t ? { Authorization: "Bearer " + t } : {};
}
function applyMemberProfile(m) {
  if (!m) return;
  S.memberProfile = m;
  S.memberName = m.name;
  S.memberCode = m.code;
  S.points = m.points;
  S.cups = m.cups;
  S.activities = Array.isArray(m.activities) ? m.activities : [];
  if (m.pendingReward) {
    const r = REWARDS.find((x) => x.id === m.pendingReward.rewardId);
    S.appliedReward = { id: m.pendingReward.rewardId, name: r ? r.name : "Reward", credit: m.pendingReward.credit };
  } else {
    S.appliedReward = null;
  }
  if (!co.name && m.name) co.name = m.name;
  if (!co.phone && m.phone) co.phone = m.phone;
  save();
}
async function loadMemberSession() {
  if (API_BASE === null || !memberToken()) return;
  try {
    const resp = await fetch(API_BASE + "/api/members/me", { headers: memberAuthHeaders() });
    if (resp.ok) {
      const d = await resp.json();
      applyMemberProfile(d.member);
      // merge this member's reservations from the server (works across devices)
      const rr = await fetch(API_BASE + "/api/members/reservations", { headers: memberAuthHeaders() });
      if (rr.ok) {
        const list = (await rr.json()).reservations || [];
        for (const r of list) {
          const idx = (S.reservations || []).findIndex((x) => x.code === r.code);
          if (idx >= 0) S.reservations[idx] = { ...S.reservations[idx], ...r };
          else S.reservations.push(r);
        }
        save();
      }
    } else if (resp.status === 401) clearMemberToken();
  } catch (e) {}
}

function save() {
  // keep the admin order-history copy in step with the live order status
  if (S.lastOrder && Array.isArray(S.orders)) {
    const entry = S.orders.find((o) => o.code === S.lastOrder.code);
    if (entry) entry.status = S.lastOrder.status;
  }
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(S)); } catch (e) {}
}

/* Reservation draft (not persisted, except name/phone/email prefill) */
const resDraft = {
  date: new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate() + 1), // tomorrow
  time: "2:00 PM",
  party: 2,
  seat: "window",
  calCursor: new Date(TODAY.getFullYear(), TODAY.getMonth(), 1),
};

/* Checkout draft */
const co = {
  step: 1,
  type: "pickup",
  time: "ASAP ~10 min",
  address: "",
  name: "", phone: "", email: "",
  payment: "gcash",
  paymentError: false,
};

/* Item detail draft */
let itemDraft = null; // {item, selections:{groupId: choiceId|Set}, qty}

let menuFilter = "All";
let menuQuery = "";

/* ------------------------------- helpers ------------------------------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const money = (n) => "₱" + n.toLocaleString("en-PH");
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
function effectiveItem(item) {
  if (!item) return null;
  const o = S.menuOverrides[item.id];
  const merged = o ? { ...item, ...o } : { ...item };
  if (merged.deleted) return null;
  return merged;
}
function allItems() { return [...MENU, ...S.customItems]; }
function effectiveItems() { return allItems().map(effectiveItem).filter(Boolean); }
function menuCategories() {
  const cats = [];
  for (const it of effectiveItems()) if (!cats.includes(it.category)) cats.push(it.category);
  return ["All", ...cats];
}
const itemById = (id) => effectiveItem(allItems().find((m) => m.id === id));

let toastTimer = null;
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, 3200);
}

function toISODate(d) {
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
function parseISODate(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}
function fmtDateLong(d) {
  return d.toLocaleDateString("en-US", { weekday: "short", month: "long", day: "numeric", year: "numeric" });
}
function fmtMonthYear(d) {
  return d.toLocaleDateString("en-US", { month: "long", year: "numeric" });
}
function sameDay(a, b) {
  return a && b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}
function parseTimeLabel(label) {
  const m = /(\d+):(\d+)\s*(AM|PM)/i.exec(label);
  if (!m) return null;
  let h = Number(m[1]) % 12;
  if (/pm/i.test(m[3])) h += 12;
  return { h, min: Number(m[2]) };
}
function fmtTime(d) {
  return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}
function downloadICS(filename, lines) {
  const blob = new Blob([["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Kape Diem//EN", "BEGIN:VEVENT",
    "UID:" + Date.now() + "@kapediem.ph", ...lines, "END:VEVENT", "END:VCALENDAR"].join("\r\n")],
    { type: "text/calendar" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; document.body.appendChild(a); a.click();
  a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function icsStamp(d) {
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}T${p(d.getHours())}${p(d.getMinutes())}00`;
}


async function loadServerData() {
  if (API_BASE === null) return;
  try {
    const [menuResp, setResp] = await Promise.all([
      fetch(API_BASE + "/api/menu"),
      fetch(API_BASE + "/api/settings"),
    ]);
    if (menuResp.ok) {
      const d = await menuResp.json();
      if (Array.isArray(d.items) && d.items.length) { MENU = d.items; S.customItems = []; S.menuOverrides = {}; }
    }
    if (!menuResp.ok) API_BASE = null; // no backend reachable (e.g. GitHub Pages) — stay in local mode
    if (setResp.ok) {
      const s = await setResp.json();
      S.settings = Object.assign({}, S.settings, s);
    }
  } catch (e) { API_BASE = null; /* offline — keep built-in menu + local settings */ }
}

async function loadAvailability(iso) {
  if (API_BASE === null || availabilityCache[iso]) return;
  try {
    const resp = await fetch(API_BASE + "/api/availability?date=" + iso);
    if (resp.ok) { const d = await resp.json(); availabilityCache[iso] = d.slots || {}; }
  } catch (e) {}
}

function adminAuthHeaders() {
  try {
    const t = sessionStorage.getItem("kd-admin-token");
    return t ? { Authorization: "Bearer " + t } : {};
  } catch (e) { return {}; }
}

async function loadAdminData() {
  if (API_BASE === null) return;
  const headers = adminAuthHeaders();
  try {
    const [r1, r2, r3] = await Promise.all([
      fetch(API_BASE + "/api/reservations", { headers }),
      fetch(API_BASE + "/api/orders", { headers }),
      fetch(API_BASE + "/api/members", { headers }),
    ]);
    if (!r1.ok || !r2.ok) return false;
    S.reservations = (await r1.json()).reservations || [];
    S.orders = (await r2.json()).orders || [];
    if (r3.ok) S.members = (await r3.json()).members || [];
    if (S.lastOrder) {
      const lo = S.orders.find((o) => o.code === S.lastOrder.code);
      if (lo) S.lastOrder.status = lo.status;
    }
    return true;
  } catch (e) { return false; }
}

function syncMenuToServer() {
  if (API_BASE === null) return;
  const token = (() => { try { return sessionStorage.getItem("kd-admin-token"); } catch (e) { return null; } })();
  if (!token) return;
  fetch(API_BASE + "/api/menu", {
    method: "PUT",
    headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
    body: JSON.stringify({ items: effectiveItems() }),
  }).catch(() => {});
}

function connectEvents() {
  if (API_BASE === null) return;
  try {
    const es = new EventSource(API_BASE + "/api/events");
    es.onmessage = async (ev) => {
      let msg;
      try { msg = JSON.parse(ev.data); } catch (e) { return; }
      const isAdminPage = document.body.dataset.page === "admin";
      if (msg.type === "menu" || msg.type === "settings") {
        await loadServerData();
        if (!isAdminPage) { renderMenu(); renderMenuChips(); renderHomeFavorites(); }
        else if (adminUnlocked()) renderAdmin();
      } else if (msg.type === "orders") {
        if (isAdminPage) { await loadAdminData(); if (adminUnlocked()) renderAdmin(); }
        else {
          if (typeof msg.status === "number") {
            const entry = (S.orders || []).find((o) => o.code === msg.code);
            if (entry) entry.status = msg.status;
          }
          if (S.lastOrder && msg.code === S.lastOrder.code && typeof msg.status === "number") {
            S.lastOrder.status = msg.status;
            save();
            if (co.step === 5 && currentRoute().name === "bag") renderCheckout();
          } else if ((S.orders || []).some((o) => o.code === msg.code)) {
            save();
          }
          if (currentRoute().name === "more") renderMyHistory();
        }
      } else if (msg.type === "reservations") {
        if (isAdminPage) { await loadAdminData(); if (adminUnlocked()) renderAdmin(); }
        else {
          availabilityCache = {};
          if (currentRoute().name === "reserve") renderTimes();
          // keep the guest's own reservation in step with café changes
          if (msg.code && ((S.reservation && S.reservation.code === msg.code) || (S.reservations || []).some((r) => r.code === msg.code))) {
            try {
              const resp = await fetch(API_BASE + "/api/reservations/" + encodeURIComponent(msg.code));
              if (resp.ok) {
                const upd = (await resp.json()).reservation;
                if (S.reservation && S.reservation.code === upd.code) S.reservation = { ...S.reservation, ...upd };
                const idx = (S.reservations || []).findIndex((r) => r.code === upd.code);
                if (idx >= 0) S.reservations[idx] = { ...S.reservations[idx], ...upd };
                else if (S.reservation && S.reservation.code === upd.code) S.reservations.push(upd);
                save();
                if (upd.status === "cancelled") toast("Your reservation was cancelled by the café.");
                if (currentRoute().name === "confirmed") renderTicket();
                if (currentRoute().name === "more") renderMyHistory();
              }
            } catch (e) {}
          }
        }
      }
    };
  } catch (e) {}
}

