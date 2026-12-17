"use strict";

/* ==========================================================================
   Kapé Diem · app logic
   Plain vanilla JS. State persisted to localStorage.
   "Today" is the real current date; the design's June 2026 state is
   reproduced structurally (today outlined, tomorrow + 2:00 PM preselected).
   ========================================================================== */


/* --------------------------------- bag ---------------------------------- */
function bagCount() { return S.bag.reduce((n, i) => n + i.qty, 0); }
function bagSubtotal() { return S.bag.reduce((n, i) => n + i.unitPrice * i.qty, 0); }
function updateBagBadge() { $("#bag-count").textContent = bagCount(); }

function tierFor(points) {
  if (points >= 700) return "Hidden Gem Insider";
  if (points >= 300) return "Barista’s Friend";
  return "Regular";
}
function syncMemberUI() {
  const tier = tierFor(S.points);
  const mp = $("#member-points"); if (mp) mp.textContent = S.points;
  const tb = $("#member-tier"); if (tb) tb.textContent = tier;
  const fill = $("#member-progress-fill");
  if (fill) fill.style.width = Math.min(100, Math.round((S.points / 700) * 100)) + "%";
  const prog = $("#member-progress");
  if (prog) prog.setAttribute("aria-valuenow", Math.min(700, S.points));
  const next = $("#member-next-tier");
  if (next) next.textContent = S.points >= 700
    ? "You’re a Hidden Gem Insider — enjoy."
    : S.points >= 300
      ? `${700 - S.points} points to Hidden Gem Insider`
      : `${300 - S.points} points to Barista’s Friend`;
  const cups = $("#home-cups-line");
  if (cups) cups.textContent = `${S.cups} of 8 cups to a free drink`;
  const cupsLine = $("#cups-line");
  if (cupsLine) cupsLine.textContent = `${S.cups} of 8 cups to a free drink`;
  const cupsSub = $("#cups-line-sub");
  if (cupsSub) {
    const remaining = Math.max(0, 8 - S.cups);
    cupsSub.textContent = remaining === 0
      ? "Your next cup is on us — literally. Show this page at the counter."
      : remaining === 1
        ? "One more slow morning. One lovely reward."
        : `${remaining} more slow mornings to a free cup.`;
  }
  const memberCodeEl = $("#member-code");
  if (memberCodeEl) memberCodeEl.textContent = S.memberCode || "KD–0000";
  const rateLine = $("#points-rate-line");
  if (rateLine) rateLine.textContent = `02  Earn 1 point for every ₱${Number(S.settings.pointsDivisor) || 10} spent.`;
  const more = $("#more-points-line");
  if (more) more.textContent = `${S.points} points · ${tier}`;
}

function addToBag(entry) {
  const key = entry.key;
  const existing = S.bag.find((i) => i.key === key);
  if (existing) existing.qty += entry.qty;
  else S.bag.push(entry);
  if (co.step === 5) co.step = 1; // a new item after ordering starts a fresh bag review
  save(); updateBagBadge();
}
function quickAdd(itemId) {
  const item = itemById(itemId);
  if (!item) return;
  if (item.soldOut) { toast(`${item.name} is sold out today.`); return; }
  addToBag({ key: item.id, itemId, name: item.name, summary: "House serving", unitPrice: item.price, qty: 1, note: "" });
  toast(`${item.name} added to your bag.`);
}
function bagTotals() {
  const subtotal = bagSubtotal();
  const discount = S.promo ? Math.round(subtotal * S.promo.rate) : 0;
  const rewardDiscount = S.appliedReward
    ? Math.min(S.appliedReward.credit, Math.max(0, subtotal - discount)) : 0;
  const delivery = co.type === "delivery" && subtotal > 0 ? (Number(S.settings.deliveryFee) || 0) : 0;
  return { subtotal, discount, rewardDiscount, delivery,
    total: Math.max(0, subtotal - discount - rewardDiscount + delivery) };
}

/* ------------------------------- routing -------------------------------- */
const VIEW_FOR = {
  home: "view-home", menu: "view-menu", reserve: "view-reserve", confirmed: "view-confirmed",
  item: "view-item", bag: "view-checkout", checkout: "view-checkout", rewards: "view-rewards",
  more: "view-more", about: "view-about", contact: "view-contact", faq: "view-faq",
};
const NAV_FOR = {
  home: "home", menu: "menu", item: "menu", bag: "menu", checkout: "menu",
  reserve: "reserve", confirmed: "reserve", rewards: "rewards",
  more: "more", about: "about", contact: "contact", faq: "more",
};

function currentRoute() {
  const hash = location.hash.replace(/^#\/?/, "");
  const parts = hash.split("/").filter(Boolean);
  return { name: parts[0] || "home", param: parts[1] || null };
}

function navigate(view) {
  const r = currentRoute();
  let name = VIEW_FOR[r.name] ? r.name : "home";
  if (name === "confirmed" && !S.reservation) name = "reserve";
  if (name === "item" && !itemById(r.param)) name = "menu";
  if (name === "checkout") name = "bag";
  if (name === "bag" && co.step === 5 && !S.lastOrder) name = "menu";

  $$(".view").forEach((v) => v.classList.toggle("is-active", v.id === VIEW_FOR[name]));
  document.body.dataset.view = name === "bag" ? "checkout" : name;

  const navKey = NAV_FOR[name] || name;
  $$("[data-nav]").forEach((a) => {
    if (a.dataset.nav === navKey) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });

  if (name === "item") openItem(r.param);
  if (name === "bag") renderCheckout();
  if (name === "confirmed") renderTicket();
  if (name === "rewards") renderRewards();
  if (name === "reserve") { renderCalendar(); renderTimes(); renderSeating(); syncReservationSummary(); }
  if (name === "more") renderMyHistory();

  window.scrollTo({ top: 0, behavior: "instant" });
}

/* --------------------------------- home --------------------------------- */
function renderHomeFavorites() {
  const wrap = $("#home-favorites");
  if (!wrap) return;
  const flagged = effectiveItems().filter((i) => i.featured);
  const favs = flagged.length ? flagged : FAVORITE_IDS.map((id) => itemById(id)).filter(Boolean);
  wrap.innerHTML = favs.map((it) => {
    return `<article class="fav-card">
      <button class="photo photo--img" type="button" data-open-item="${it.id}" aria-label="Customize ${esc(it.name)}" style="border:0;width:100%;padding:0;background-image:url('${itemPhoto(it)}')">
      </button>
      <h3><button type="button" data-open-item="${it.id}" style="border:0;background:none;padding:0;font:inherit;color:inherit;text-align:left">${esc(it.name)}</button></h3>
      <p class="micro">${money(it.price)}${it.notes ? ` · ${esc(it.notes)}` : ""}${it.soldOut ? " · Sold out" : ""}</p>
      <p class="fav-ingredients">Ingredients — ${esc(it.ingredients)}</p>
      <button class="pill pill-dark pill-sm" type="button" data-quick-add="${it.id}">+ Add to order</button>
    </article>`;
  }).join("");
}

/* ------------------------------ reservation ----------------------------- */
function slotAvailability(dateISO, time) {
  const cached = availabilityCache[dateISO] && availabilityCache[dateISO][time];
  if (cached) return cached; // real server availability (counts actual reservations)
  return { status: "available" }; // no server data yet (offline) — slots open by default
}

function defaultTimeFor(dateISO) {
  if (slotAvailability(dateISO, "2:00 PM").status !== "full") return "2:00 PM";
  for (const g of TIME_SLOTS) for (const t of g.times)
    if (slotAvailability(dateISO, t).status !== "full") return t;
  return null;
}

function renderCalendar() {
  const cursor = resDraft.calCursor;
  $("#cal-month").textContent = fmtMonthYear(cursor);
  const year = cursor.getFullYear(), month = cursor.getMonth();
  const firstOffset = (new Date(year, month, 1).getDay() + 6) % 7; // Monday start
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const atCurrentMonth = year === TODAY.getFullYear() && month === TODAY.getMonth();
  $("#cal-prev").disabled = atCurrentMonth;

  let html = "";
  for (let i = 0; i < firstOffset; i++) html += `<span class="cal-day is-outside" aria-hidden="true"></span>`;
  for (let day = 1; day <= daysInMonth; day++) {
    const d = new Date(year, month, day);
    const isPast = d < TODAY;
    const isToday = sameDay(d, TODAY);
    const isSel = resDraft.date && sameDay(d, resDraft.date);
    const cls = ["cal-day", isToday ? "is-today" : "", isSel ? "is-selected" : ""].filter(Boolean).join(" ");
    html += `<button type="button" class="${cls}" data-cal-day="${day}"
      ${isPast ? "disabled" : ""} aria-pressed="${isSel}"
      aria-label="${esc(fmtDateLong(d))}${isPast ? " (unavailable)" : ""}${isToday ? " (today)" : ""}">${day}</button>`;
  }
  $("#cal-grid").innerHTML = html;
}

function renderTimes() {
  const wrap = $("#time-groups");
  if (!resDraft.date) { wrap.innerHTML = `<p class="micro">Choose a date first.</p>`; return; }
  const iso = toISODate(resDraft.date);
  if (API_BASE !== null && !availabilityCache[iso]) {
    loadAvailability(iso).then(() => {
      if (resDraft.date && toISODate(resDraft.date) === iso) renderTimes();
    });
  }
  if (!resDraft.time || slotAvailability(iso, resDraft.time).status === "full")
    resDraft.time = defaultTimeFor(iso);
  let anyFull = false;
  let firstFull = null;
  wrap.innerHTML = TIME_SLOTS.map((g) => {
    const chips = g.times.map((t) => {
      const av = slotAvailability(iso, t);
      if (av.status === "full") { anyFull = true; if (!firstFull) firstFull = t; }
      const sel = resDraft.time === t;
      const label = av.status === "full" ? "Full" : (av.label || "");
      return `<button type="button" class="time-chip${sel ? " is-selected" : ""}" data-time="${t}"
        ${av.status === "scarce" ? 'data-scarcity="1"' : ""} ${av.status === "full" ? "disabled" : ""}
        aria-pressed="${sel}">
        <strong>${t}</strong>${label ? `<span>${label}</span>` : ""}
      </button>`;
    }).join("");
    return `<div class="time-group"><p class="micro">${g.group}</p><div class="time-grid">${chips}</div></div>`;
  }).join("");

  const wl = $("#waitlist-link");
  const joined = !!(S.waitlist && S.waitlist.dateISO === iso && S.waitlist.time === firstFull);
  wl.hidden = !anyFull;
  wl.textContent = joined
    ? `You’re on the waitlist for ${firstFull} ✓`
    : `Join the waitlist${firstFull ? " for " + firstFull : ""} →`;
  wl.style.pointerEvents = joined ? "none" : "";
  syncReservationSummary();
}

function renderSeating() {
  $("#seating-grid").innerHTML = SEATING.map((s) => `
    <button type="button" class="seat-card${resDraft.seat === s.id ? " is-selected" : ""}"
      data-seat="${s.id}" aria-pressed="${resDraft.seat === s.id}">
      <strong>${esc(s.name)}</strong><span>${esc(s.desc)}</span>
    </button>`).join("");
}

function seatName(id) {
  const s = SEATING.find((x) => x.id === id);
  return s ? s.name : "";
}

function syncReservationSummary() {
  const dEl = $("#sum-date"), tEl = $("#sum-time"), pEl = $("#sum-party"), sEl = $("#sum-seat");
  if (!dEl) return;
  dEl.textContent = resDraft.date ? fmtDateLong(resDraft.date) : "Pick a date";
  dEl.classList.toggle("is-empty", !resDraft.date);
  tEl.textContent = resDraft.time || "Pick a time";
  tEl.classList.toggle("is-empty", !resDraft.time);
  pEl.textContent = `${resDraft.party} ${resDraft.party === 1 ? "guest" : "guests"}`;
  sEl.textContent = seatName(resDraft.seat) || "Pick a seat";
}

function validateReservationForm() {
  const name = $("#res-name").value.trim();
  const phone = $("#res-phone").value.trim();
  const email = $("#res-email").value.trim();
  if (!resDraft.date) return "Please choose a date.";
  if (!resDraft.time) return "Please pick a time.";
  if (!name) return "Please tell us your name.";
  if (phone.replace(/\D/g, "").length < 10) return "Please add a valid mobile number.";
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "That email looks off — mind checking it?";
  return "";
}

async function confirmReservation() {
  const err = validateReservationForm();
  const errEl = $("#res-error");
  if (err) {
    errEl.textContent = err; errEl.hidden = false;
    toast(err);
    return;
  }
  errEl.hidden = true;
  const d = resDraft.date;
  if (API_BASE !== null) {
    try {
      const resp = await fetch(API_BASE + "/api/reservations", {
        method: "POST", headers: { "Content-Type": "application/json", ...memberAuthHeaders() },
        body: JSON.stringify({
          dateISO: toISODate(d), time: resDraft.time, party: resDraft.party, seat: resDraft.seat,
          name: $("#res-name").value.trim(), phone: $("#res-phone").value.trim(),
          email: $("#res-email").value.trim(), notes: $("#res-notes").value.trim(),
        }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        errEl.textContent = data.error || "That time was just taken — please pick another.";
        errEl.hidden = false;
        renderTimes();
        return;
      }
      S.reservation = data.reservation;
      const existingIdx = S.reservations.findIndex((r) => r.code === S.reservation.code);
      const snap = { ...S.reservation };
      if (existingIdx >= 0) S.reservations[existingIdx] = snap; else S.reservations.push(snap);
      save();
      location.hash = "#/confirmed";
      toast("Reservation confirmed. See you soon!");
      return;
    } catch (e) { /* server unreachable — fall through to local flow */ }
  }
  const code = `KD–${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  S.reservation = {
    code, dateISO: toISODate(d), time: resDraft.time, party: resDraft.party,
    seat: resDraft.seat,
    name: $("#res-name").value.trim(),
    phone: $("#res-phone").value.trim(),
    email: $("#res-email").value.trim(),
    notes: $("#res-notes").value.trim(),
  };
  const existingIdx = S.reservations.findIndex((r) => r.code === S.reservation.code);
  const snap = { ...S.reservation };
  if (existingIdx >= 0) S.reservations[existingIdx] = snap; else S.reservations.push(snap);
  save();
  location.hash = "#/confirmed";
  toast("Reservation confirmed. See you soon!");
}

function renderTicket() {
  const r = S.reservation;
  if (!r) return;
  const first = (r.name || "friend").split(" ")[0];
  $("#confirmed-sub").textContent = `See you soon, ${first}. Your little corner is waiting.`;
  $("#ticket").innerHTML = `
    <p class="ticket-code">RESERVATION&nbsp;&nbsp;${esc(r.code)}</p>
    ${r.status === "cancelled" ? `<p class="micro" style="color:var(--clay)"><strong>Reservation cancelled by the café.</strong> Please book a new time or call +63 930 021 4475.</p>` : ""}
    <p class="ticket-date">${esc(fmtDateLong(parseISODate(r.dateISO)))}</p>
    <div class="ticket-row"><span>${esc(r.time)}</span><span>${r.party} ${r.party === 1 ? "guest" : "guests"}</span></div>
    <p>${esc(seatName(r.seat))}</p>
    <div class="ticket-address">
      <p>2nd Floor, Door 1, Valles Building, Rizal Street, City of Mati</p>
      <p class="micro">Right in front of PNB Mati — head up to the 2nd floor, Door 1.</p>
    </div>`;
  const cancelBtn = $("#cancel-res");
  cancelBtn.textContent = "Cancel reservation";
  cancelBtn.dataset.armed = "";
}

/* --------------------------------- menu --------------------------------- */
function renderMenuChips() {
  const cats = menuCategories();
  if (menuFilter !== "All" && !cats.includes(menuFilter)) menuFilter = "All";
  const chipsEl = $("#menu-chips");
  if (!chipsEl) return;
  chipsEl.innerHTML = cats.map((c) => `
    <button type="button" class="chip${menuFilter === c ? " is-active" : ""}" role="tab"
      aria-selected="${menuFilter === c}" data-chip="${esc(c)}">${esc(c)}</button>`).join("");
}

function renderMenu() {
  const q = menuQuery.trim().toLowerCase();
  const matched = effectiveItems().filter((it) => {
    const inCat = menuFilter === "All" || it.category === menuFilter;
    const inQuery = !q || it.name.toLowerCase().includes(q) ||
      it.ingredients.toLowerCase().includes(q) || it.category.toLowerCase().includes(q);
    return inCat && inQuery;
  });
  const menuEmptyEl = $("#menu-empty");
  if (menuEmptyEl) menuEmptyEl.hidden = matched.length > 0;

  let html = "";
  const groups = menuFilter === "All" ? menuCategories().slice(1) : [menuFilter];
  for (const cat of groups) {
    const items = matched.filter((it) => it.category === cat);
    if (!items.length) continue;
    html += `<section class="menu-section" aria-label="${esc(cat)}">
      <div class="menu-section-head">
        <h2 class="display display-md">${esc(cat)}</h2>
        <span class="micro">${items.length} item${items.length === 1 ? "" : "s"}</span>
      </div>
      <div class="menu-grid">
      ${items.map((it) => `
        <button type="button" class="menu-card" data-open-item="${it.id}">
          <span class="menu-photo photo photo--img" aria-hidden="true" style="background-image:url('${itemPhoto(it)}')"></span>
          ${it.soldOut ? `<span class="eyebrow accent-clay">Sold out</span>` : ""}
          ${it.badge ? `<span class="eyebrow">${esc(it.badge)}</span>` : ""}
          <span class="menu-card-title">${esc(it.name)}</span>
          <span class="micro">${esc(it.desc)}</span>
          <span class="ingredients">Ingredients — ${esc(it.ingredients)}</span>
          <span class="price">${money(it.price)}</span>
        </button>`).join("")}
      </div>
    </section>`;
  }
  const menuSectionsEl = $("#menu-sections");
  if (menuSectionsEl) menuSectionsEl.innerHTML = html;
}

/* ------------------------------ item detail ----------------------------- */
function defaultSelections() {
  const sel = {};
  for (const g of PAIN_OPTIONS) {
    if (g.multi) sel[g.id] = new Set();
    else sel[g.id] = g.choices[0].id;
  }
  return sel;
}
function choiceById(group, id) { return group.choices.find((c) => c.id === id); }

function openItem(id) {
  const item = itemById(id);
  if (!item) return;
  if (item.soldOut) { toast(`${item.name} is sold out today.`); location.hash = "#/menu"; return; }
  itemDraft = { item, selections: defaultSelections(), qty: 1 };
  $("#item-title").textContent = item.name;
  $("#item-meta").textContent =
    `${money(item.price)}${item.rating ? ` · ★ ${item.rating} (${item.reviews})` : ""}`;
  $("#item-desc").textContent = item.desc;
  $("#item-ingredients").innerHTML = `<strong>Ingredients:</strong> ${esc(item.ingredients || "")}`;
  $("#item-notes").textContent = item.notes || "";
  const isDrink = ["Coffee", "Signature Drinks", "Non-Coffee", "Matcha", "Soda"].includes(item.category);
  $("#item-options-title").hidden = !isDrink;
  const photo = $("#item-photo");
  photo.setAttribute("aria-label", `${item.name} photo`);
  photo.style.backgroundImage = `url('${itemPhoto(item)}')`;
  const mark = photo.querySelector(".photo-mark");
  if (mark) mark.textContent = "";
  $("#item-note").value = "";
  renderItemOptions();
  renderItemPairs();
  updateItemTotal();
}

function renderItemOptions() {
  const wrap = $("#item-options");
  const isDrink = ["Coffee", "Signature Drinks", "Non-Coffee", "Matcha", "Soda"].includes(itemDraft.item.category);
  if (!isDrink) { wrap.innerHTML = ""; return; }
  wrap.innerHTML = PAIN_OPTIONS.map((g) => {
    const chips = g.choices.map((c) => {
      const sel = g.multi ? itemDraft.selections[g.id].has(c.id) : itemDraft.selections[g.id] === c.id;
      const label = c.deltaLabel ? `${c.label} · ${c.deltaLabel}` :
        (g.id === "size" && c.id === "small" ? `${c.label} · ${money(itemDraft.item.price)}` : c.label);
      return `<button type="button" class="option-chip${sel ? " is-selected" : ""}"
        data-opt-group="${g.id}" data-opt-choice="${c.id}" aria-pressed="${sel}">${esc(label)}</button>`;
    }).join("");
    return `<div class="option-group"><h3>${esc(g.label)}</h3><div class="option-chips">${chips}</div></div>`;
  }).join("");
}

function itemUnitPrice() {
  let price = itemDraft.item.price;
  for (const g of PAIN_OPTIONS) {
    const sel = itemDraft.selections[g.id];
    if (g.multi) {
      sel.forEach((cid) => { const c = choiceById(g, cid); if (c && c.delta) price += c.delta; });
    } else {
      const c = choiceById(g, sel);
      if (c && c.delta) price += c.delta;
    }
  }
  return price;
}
function itemSummary() {
  const parts = [];
  for (const g of PAIN_OPTIONS) {
    if (g.id === "extras") continue;
    const c = choiceById(g, itemDraft.selections[g.id]);
    if (c) parts.push(c.label);
  }
  const extras = Array.from(itemDraft.selections.extras || [])
    .map((cid) => choiceById(PAIN_OPTIONS.find((x) => x.id === "extras"), cid)?.label)
    .filter(Boolean);
  if (extras.length) parts.push("+" + extras.join(", +"));
  return parts.join(" · ");
}
function updateItemTotal() {
  if (!itemDraft) return;
  $("#item-qty").textContent = itemDraft.qty;
  $("#item-total").textContent = (itemUnitPrice() * itemDraft.qty).toLocaleString("en-PH");
}

function renderItemPairs() {
  const pairs = ["classic-croffle", "egg-sandwich", "latte"];
  $("#item-pairs").innerHTML = pairs.map((pid) => {
    const it = itemById(pid);
    return `<div class="pair-card">
      <span class="photo photo--img" aria-hidden="true" style="background-image:url('${itemPhoto(it)}')"></span>
      <div class="pair-info"><strong>${esc(it.name)}</strong><span class="micro">${money(it.price)}</span></div>
      <button class="pill pill-dark pill-sm" type="button" data-quick-add="${it.id}">Add · ${money(it.price)}</button>
    </div>`;
  }).join("");
}

function addCurrentItemToBag() {
  if (!itemDraft) return;
  const note = $("#item-note").value.trim();
  const summary = itemSummary();
  addToBag({
    key: `${itemDraft.item.id}|${summary}|${note}`,
    itemId: itemDraft.item.id,
    name: itemDraft.item.name,
    summary,
    unitPrice: itemUnitPrice(),
    qty: itemDraft.qty,
    note,
  });
  toast(`${itemDraft.item.name} added to your bag.`);
  location.hash = "#/bag";
}


/* ------------------------------- rewards -------------------------------- */
function renderRewards() {
  syncMemberUI();
  renderMemberAuth();

  $("#cup-row").innerHTML = Array.from({ length: 8 }, (_, i) =>
    `<span class="cup${i < S.cups ? "" : " is-empty"}" aria-hidden="true">${i < S.cups ? "☕" : "○"}</span>`).join("");

  $("#reward-list").innerHTML = REWARDS.map((r) => {
    let action;
    if (r.points === null) {
      action = `<span class="micro">${esc(r.lockedLabel)}</span><span class="micro">${esc(r.lockedNote)}</span>`;
    } else if (S.appliedReward && S.appliedReward.id === r.id) {
      action = `<span class="micro">✓ Applied to your bag — remove it there to undo.</span>`;
    } else if (S.appliedReward) {
      action = `<span class="micro">One reward credit at a time.</span><button class="pill pill-light pill-sm" type="button" disabled>Applied: ${esc(S.appliedReward.name)}</button>`;
    } else if (S.points >= r.points) {
      action = `<button class="pill pill-dark pill-sm" type="button" data-redeem="${r.id}">Redeem · ${r.points} pts</button>`;
    } else {
      action = `<span class="micro">${r.points - S.points} more points to go</span>
        <button class="pill pill-light pill-sm" type="button" disabled>Keep sipping</button>`;
    }
    return `<div class="reward-card">
      <h3>${esc(r.name)}</h3>
      <div class="price-line"><span class="micro">${r.points ? `${r.points} points` : "A birthday gift"}</span></div>
      <p class="body-text">${esc(r.desc)}</p>
      ${action}
    </div>`;
  }).join("");

  $("#activity-list").innerHTML = S.activities.length
    ? S.activities.map((a) => `<li><span>${esc(a.label)}</span><span class="pts">${esc(a.pts)}</span></li>`).join("")
    : `<li><span>No coffee moments yet — your first order starts earning.</span></li>`;

  $$("[data-redeem]").forEach((b) => b.addEventListener("click", () => redeemReward(b.dataset.redeem)));
}



function renderMemberAuth() {
  const wrap = $("#member-auth");
  if (!wrap) return;
  if (API_BASE === null) {
    // offline (file:// or no backend): member accounts need the server, so don't show a dead form
    wrap.innerHTML = `<p class="micro">Member login is available when the site is running with its server. Offline, your points stay in this browser.</p>`;
    return;
  }
  if (S.memberProfile) {
    wrap.innerHTML = `<div class="card card-paper member-auth-row">
      <div>
        <p class="label-strong">Signed in as ${esc(S.memberProfile.name)}</p>
        <p class="micro">${esc(S.memberProfile.phone)} · your points follow you on any device</p>
      </div>
      <button class="pill pill-light pill-sm" type="button" id="member-logout">Log out</button>
    </div>`;
    $("#member-logout").addEventListener("click", memberLogout);
    return;
  }
  wrap.innerHTML = `<div class="card card-paper stack">
    <p class="label-strong">Kapé Club member? Log in to keep your points.</p>
    <p class="micro">Logged out, points live only in this browser. Log in and they follow your account.</p>
    <div class="member-auth-grid">
      <label class="sr-only" for="ma-phone">Mobile number</label>
      <input id="ma-phone" type="tel" autocomplete="tel" placeholder="Mobile number" />
      <label class="sr-only" for="ma-name">Name</label>
      <input id="ma-name" type="text" autocomplete="name" placeholder="Name (for new accounts)" />
      <label class="sr-only" for="ma-pin">PIN</label>
      <input id="ma-pin" type="password" inputmode="numeric" autocomplete="current-password" placeholder="4-digit PIN" />
    </div>
    <p class="form-error" id="ma-error" role="alert" hidden></p>
    <div class="row-wrap">
      <button class="pill pill-dark pill-sm" type="button" id="ma-login">Log in</button>
      <button class="pill pill-light pill-sm" type="button" id="ma-register">Create account</button>
    </div>
  </div>`;
  $("#ma-login").addEventListener("click", () => memberAuthAction("login"));
  $("#ma-register").addEventListener("click", () => memberAuthAction("register"));
}

async function memberAuthAction(kind) {
  const phone = $("#ma-phone").value.trim();
  const name = $("#ma-name").value.trim();
  const pin = $("#ma-pin").value.trim();
  const err = $("#ma-error");
  const fail = (msg) => { err.textContent = msg; err.hidden = false; };
  if (!phone) return fail("Enter your mobile number.");
  if (kind === "register" && !name) return fail("Enter your name.");
  if (!/^\d{4,6}$/.test(pin)) return fail("PIN must be 4–6 digits.");
  if (API_BASE === null) return fail("Member accounts need the server running (node server.js).");
  try {
    const resp = await fetch(API_BASE + "/api/members/" + kind, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(kind === "register" ? { phone, name, pin } : { phone, pin }),
    });
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) return fail(data.error || "Something went wrong.");
    setMemberToken(data.token);
    applyMemberProfile(data.member);
    renderRewards();
    toast(kind === "register" ? "Welcome to Kapé Club!" : "Welcome back!");
  } catch (e) { fail("Could not reach the server."); }
}

async function memberLogout() {
  if (memberToken() && API_BASE !== null) {
    fetch(API_BASE + "/api/members/logout", { method: "POST", headers: memberAuthHeaders() }).catch(() => {});
  }
  clearMemberToken();
  S.memberProfile = null;
  S.memberName = null;
  S.points = 0; S.cups = 0; S.activities = []; S.appliedReward = null;
  S.memberCode = "KD–" + Math.floor(1000 + Math.random() * 9000); // local code again
  save(); renderRewards();
  toast("Logged out. Your points stay safe on your account.");
}

async function redeemReward(id) {
  const r = REWARDS.find((x) => x.id === id);
  if (!r || r.points === null) return;
  if (S.points < r.points) { toast("Not quite enough points yet — keep sipping."); return; }
  if (S.appliedReward) { toast(`Your ${S.appliedReward.name} credit is already in your bag.`); return; }
  if (S.memberProfile && API_BASE !== null) {
    try {
      const resp = await fetch(API_BASE + "/api/members/redeem", {
        method: "POST", headers: { "Content-Type": "application/json", ...memberAuthHeaders() },
        body: JSON.stringify({ rewardId: id }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) { toast(data.error || "Could not redeem that reward."); return; }
      applyMemberProfile(data.member);
      if (data.credit) S.appliedReward = { id, name: r.name, credit: data.credit };
      save(); renderRewards(); syncMemberUI();
      toast(data.credit ? `${r.name} redeemed — ${money(data.credit)} credit added to your bag.` : `${r.name} redeemed.`);
    } catch (e) { toast("Could not reach the server."); }
    return;
  }
  S.points -= r.points;
  S.activities.unshift({ label: `Today · ${r.name} redeemed`, pts: `−${r.points} pts` });
  const credit = (S.settings.rewardCredits && S.settings.rewardCredits[id]) || 0;
  if (credit) {
    S.appliedReward = { id, name: r.name, credit };
    save(); renderRewards(); syncMemberUI();
    toast(`${r.name} redeemed — ${money(credit)} credit added to your bag.`);
  } else {
    save(); renderRewards();
    toast(`${r.name} redeemed. Show your code at the counter.`);
  }
}

async function removeReward() {
  if (!S.appliedReward) return;
  const name = S.appliedReward.name;
  if (S.memberProfile && API_BASE !== null) {
    try {
      const resp = await fetch(API_BASE + "/api/members/refund", { method: "POST", headers: memberAuthHeaders() });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) { toast(data.error || "Could not refund that reward."); return; }
      applyMemberProfile(data.member);
      save(); syncMemberUI(); renderCheckout();
      toast(`${name} removed — points refunded.`);
    } catch (e) { toast("Could not reach the server."); }
    return;
  }
  const r = REWARDS.find((x) => x.id === S.appliedReward.id);
  const pts = r ? r.points : 0;
  S.appliedReward = null;
  if (pts) {
    S.points += pts;
    S.activities.unshift({ label: `Reward returned · ${name}`, pts: `+${pts} pts` });
  }
  save(); syncMemberUI(); renderCheckout();
  toast(`${name} removed — ${pts} points refunded.`);
}

/* ------------------------------ my history ------------------------------ */
function renderMyHistory() {
  const wrap = $("#my-history");
  if (!wrap) return;
  const todayISO = toISODate(TODAY);
  const reservations = [...(S.reservations || [])]
    .sort((a, b) => (b.dateISO + b.time).localeCompare(a.dateISO + a.time)).slice(0, 5);
  const orders = [...(S.orders || [])].reverse().slice(0, 5);

  wrap.innerHTML = `
    <h3 class="admin-group-head">Reservations</h3>
    ${reservations.length ? reservations.map((r) => `
      <div class="admin-row">
        <div>
          <p><strong>${esc(r.code)}</strong> · ${esc(fmtDateLong(parseISODate(r.dateISO)))}</p>
          <p class="micro">${esc(r.time)} · ${r.party} ${r.party === 1 ? "guest" : "guests"} · ${esc(seatName(r.seat))}</p>
        </div>
        <span class="status-pill">${r.status === "cancelled" ? "Cancelled" : r.dateISO >= todayISO ? "Upcoming" : "Past"}</span>
      </div>`).join("") : `<p class="micro">No reservations yet.</p>`}
    <h3 class="admin-group-head">Orders</h3>
    ${orders.length ? orders.map((o) => `
      <div class="admin-row">
        <div>
          <p><strong>${esc(o.code)}</strong> · ${money(o.total)}</p>
          <p class="micro">${esc(o.itemsText || "")}${o.createdLabel ? " · " + esc(o.createdLabel) : ""}</p>
        </div>
        <span class="status-pill">${ORDER_STATUSES[o.status] || "Received"}</span>
      </div>`).join("") : `<p class="micro">No orders yet.</p>`}
    <p class="micro">Showing your latest 5 reservations and orders saved in this browser or account.</p>`;
}

async function trackOrder() {
  const out = $("#track-result");
  if (!out) return;
  const digits = ($("#track-code").value || "").replace(/\D/g, "");
  if (digits.length !== 4) { out.textContent = "Order codes look like KD–5054 (4 digits)."; return; }
  if (API_BASE === null) { out.textContent = "Order tracking needs the server running."; return; }
  const code = "KD–" + digits;
  try {
    const resp = await fetch(API_BASE + "/api/orders/" + encodeURIComponent(code) + "/status");
    if (!resp.ok) { out.textContent = "We couldn’t find that order code."; return; }
    const d = await resp.json();
    const label = ORDER_STATUSES[d.status] || "Received";
    out.textContent = `${d.code} · ${label}${d.typeName ? " · " + d.typeName : ""}${d.readyLabel && d.status < 3 ? " · ready around " + d.readyLabel : ""}`;
  } catch (e) { out.textContent = "Could not reach the server."; }
}

/* ---------------------------------- faq --------------------------------- */
function renderFaq() {
  $("#faq-list").innerHTML = FAQS.map((f) => `
    <details class="faq-item">
      <summary>${esc(f.q)}</summary>
      <p>${esc(f.a)}</p>
    </details>`).join("");
}

/* ------------------------------ global clicks ---------------------------- */
document.addEventListener("click", (e) => {
  const openBtn = e.target.closest("[data-open-item]");
  if (openBtn) { location.hash = "#/item/" + openBtn.dataset.openItem; return; }

  const addBtn = e.target.closest("[data-quick-add]");
  if (addBtn) { quickAdd(addBtn.dataset.quickAdd); return; }

  const chip = e.target.closest("[data-chip]");
  if (chip) { menuFilter = chip.dataset.chip; renderMenuChips(); renderMenu(); return; }

  const calDay = e.target.closest("[data-cal-day]");
  if (calDay && !calDay.disabled) {
    const d = new Date(resDraft.calCursor.getFullYear(), resDraft.calCursor.getMonth(), Number(calDay.dataset.calDay));
    resDraft.date = d;
    resDraft.time = defaultTimeFor(toISODate(d)); // prefer 2:00 PM, like the design, else first open slot
    renderCalendar(); renderTimes();
    return;
  }

  const timeChip = e.target.closest("[data-time]");
  if (timeChip && !timeChip.disabled) {
    resDraft.time = timeChip.dataset.time;
    renderTimes();
    return;
  }

  const seat = e.target.closest("[data-seat]");
  if (seat) { resDraft.seat = seat.dataset.seat; renderSeating(); syncReservationSummary(); return; }

  // Item options
  const opt = e.target.closest("[data-opt-group]");
  if (opt && itemDraft) {
    const g = PAIN_OPTIONS.find((x) => x.id === opt.dataset.optGroup);
    if (g.multi) {
      const set = itemDraft.selections[g.id];
      if (set.has(opt.dataset.optChoice)) set.delete(opt.dataset.optChoice);
      else set.add(opt.dataset.optChoice);
    } else {
      itemDraft.selections[g.id] = opt.dataset.optChoice;
    }
    renderItemOptions(); updateItemTotal();
    return;
  }

  // Bag row actions
  const minus = e.target.closest("[data-bag-minus]");
  if (minus) {
    const i = Number(minus.dataset.bagMinus);
    S.bag[i].qty = Math.max(1, S.bag[i].qty - 1);
    save(); updateBagBadge(); renderCheckout(); return;
  }
  const plus = e.target.closest("[data-bag-plus]");
  if (plus) {
    const i = Number(plus.dataset.bagPlus);
    S.bag[i].qty = Math.min(99, S.bag[i].qty + 1);
    save(); updateBagBadge(); renderCheckout(); return;
  }
  const rm = e.target.closest("[data-bag-remove]");
  if (rm) {
    const i = Number(rm.dataset.bagRemove);
    const [gone] = S.bag.splice(i, 1);
    save(); updateBagBadge(); renderCheckout();
    toast(`${gone.name} removed.`);
    return;
  }
  const edit = e.target.closest("[data-bag-edit]");
  if (edit) { location.hash = "#/item/" + edit.dataset.bagEdit; return; }

  const ot = e.target.closest("[data-order-type]");
  if (ot) { co.type = ot.dataset.orderType; renderCheckout(); return; }

  const pt = e.target.closest("[data-pickup-time]");
  if (pt) { co.time = pt.dataset.pickupTime; renderCheckout(); return; }
});

/* --------------------------- wired controls ----------------------------- */

function initControls() {
  // Calendar month nav
  $("#cal-prev").addEventListener("click", () => {
    resDraft.calCursor = new Date(resDraft.calCursor.getFullYear(), resDraft.calCursor.getMonth() - 1, 1);
    renderCalendar();
  });
  $("#cal-next").addEventListener("click", () => {
    resDraft.calCursor = new Date(resDraft.calCursor.getFullYear(), resDraft.calCursor.getMonth() + 1, 1);
    renderCalendar();
  });

  // Party stepper
  const syncParty = () => {
    $("#party-value").textContent = resDraft.party;
    $("#party-minus").disabled = resDraft.party <= 1;
    $("#party-plus").disabled = resDraft.party >= 10;
    syncReservationSummary();
  };
  $("#party-minus").addEventListener("click", () => { resDraft.party = Math.max(1, resDraft.party - 1); syncParty(); });
  $("#party-plus").addEventListener("click", () => { resDraft.party = Math.min(10, resDraft.party + 1); syncParty(); });
  syncParty();

  // Waitlist — joins for the first full slot on the selected date, persisted in state.
  $("#waitlist-link").addEventListener("click", (e) => {
    e.preventDefault();
    if (!resDraft.date) return;
    const iso = toISODate(resDraft.date);
    let slot = null;
    for (const g of TIME_SLOTS) {
      for (const t of g.times) {
        if (slotAvailability(iso, t).status === "full") { slot = t; break; }
      }
      if (slot) break;
    }
    if (!slot) return;
    if (S.waitlist && S.waitlist.dateISO === iso && S.waitlist.time === slot) return;
    S.waitlist = { dateISO: iso, time: slot };
    save();
    renderTimes();
    toast(`You’re on the waitlist for ${slot}. We’ll text you if a table opens.`);
  });

  // Reservation confirm
  $("#res-confirm").addEventListener("click", confirmReservation);
  ["res-name", "res-phone", "res-email"].forEach((id) =>
    $("#" + id).addEventListener("input", () => { $("#res-error").hidden = true; }));

  // Confirmation actions
  $("#add-calendar").addEventListener("click", () => {
    const r = S.reservation; if (!r) return;
    const d = parseISODate(r.dateISO);
    const t = parseTimeLabel(r.time) || { h: 14, min: 0 };
    const start = new Date(d.getFullYear(), d.getMonth(), d.getDate(), t.h, t.min);
    const end = new Date(start.getTime() + 60 * 60000);
    downloadICS("kapediem-reservation.ics", [
      `DTSTART:${icsStamp(start)}`, `DTEND:${icsStamp(end)}`,
      `SUMMARY:Kapé Diem reservation ${r.code}`,
      `DESCRIPTION:${r.party} guest(s) · ${seatName(r.seat)} · We’ll hold your table for 15 minutes.`,
      "LOCATION:2nd Floor\\, Door 1\\, Valles Building\\, Rizal Street\\, City of Mati",
    ]);
    toast("Calendar file downloaded.");
  });
  $("#modify-res").addEventListener("click", () => {
    const r = S.reservation; if (!r) return;
    resDraft.date = parseISODate(r.dateISO);
    const parsed = parseISODate(r.dateISO);
    resDraft.calCursor = new Date(parsed.getFullYear(), parsed.getMonth(), 1);
    resDraft.time = r.time; resDraft.party = r.party; resDraft.seat = r.seat;
    $("#res-name").value = r.name || "";
    $("#res-phone").value = r.phone || "";
    $("#res-email").value = r.email || "";
    $("#res-notes").value = r.notes || "";
    location.hash = "#/reserve";
    toast("Adjust your details, then confirm again.");
  });
  $("#cancel-res").addEventListener("click", (e) => {
    const btn = e.currentTarget;
    if (!btn.dataset.armed) {
      btn.dataset.armed = "1";
      btn.textContent = "Tap again to confirm cancellation";
      setTimeout(() => { if (btn.isConnected) { btn.dataset.armed = ""; btn.textContent = "Cancel reservation"; } }, 3500);
      return;
    }
    const code = S.reservation?.code;
    S.reservations = S.reservations.filter((r) => r.code !== code);
    S.reservation = null; save();
    toast(`Reservation ${code || ""} cancelled. We’ll keep the kettle on.`);
    location.hash = "#/";
  });

  // Menu search
  $("#menu-search").addEventListener("input", (e) => {
    menuQuery = e.target.value;
    renderMenu();
  });

  // Track an order by code
  $("#track-btn")?.addEventListener("click", trackOrder);
  $("#track-code")?.addEventListener("keydown", (e) => { if (e.key === "Enter") trackOrder(); });

  // Item quantity + add
  $("#item-minus").addEventListener("click", () => {
    if (!itemDraft) return;
    itemDraft.qty = Math.max(1, itemDraft.qty - 1);
    updateItemTotal();
  });
  $("#item-plus").addEventListener("click", () => {
    if (!itemDraft) return;
    itemDraft.qty = Math.min(99, itemDraft.qty + 1);
    updateItemTotal();
  });
  $("#item-add").addEventListener("click", addCurrentItemToBag);

  // Checkout step navigation (delegated buttons re-rendered each step)
  document.addEventListener("click", (e) => {
    if (e.target.closest("#co-to-type")) {
      if (!S.bag.length) { toast("Your bag is empty — add something lovely first."); return; }
      co.step = 2; renderCheckout(); window.scrollTo({ top: 0 });
    }
    if (e.target.closest("#co-back-bag")) { co.step = 1; renderCheckout(); window.scrollTo({ top: 0 }); }
    if (e.target.closest("#co-back-type")) { co.step = 2; renderCheckout(); window.scrollTo({ top: 0 }); }
    if (e.target.closest("#reward-remove")) removeReward();
    if (e.target.closest("#co-to-details")) {
      const addrInput = $("#co-address");
      if (addrInput) co.address = addrInput.value.trim();
      const err = $("#co-type-error");
      if (co.type === "delivery" && !co.address) {
        err.textContent = "Please add a delivery address.";
        err.hidden = false;
        if (addrInput) addrInput.focus();
        return;
      }
      co.step = 3; renderCheckout(); window.scrollTo({ top: 0 });
    }
  });

  // Contact form
  $("#contact-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("#contact-name").value.trim();
    const email = $("#contact-email").value.trim();
    const msg = $("#contact-message").value.trim();
    const err = $("#contact-error");
    let m = "";
    if (!name) m = "Please add your name.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) m = "Please add a valid email.";
    else if (!msg) m = "Please write a little message.";
    if (m) { err.textContent = m; err.hidden = false; return; }
    err.hidden = true;
    e.target.reset();
    toast("Message sent. We usually reply within 1–2 café days.");
  });

  // Newsletter
  $("#newsletter-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const email = $("#newsletter-email").value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { toast("That email looks off — mind checking it?"); return; }
    e.target.reset();
    toast("Counted in. A note from our little corner is coming.");
  });

  // Prefill reservation name/phone from checkout if known
  if (S.reservation) {
    $("#res-name").value = S.reservation.name || "";
    $("#res-phone").value = S.reservation.phone || "";
    $("#res-email").value = S.reservation.email || "";
    $("#res-notes").value = S.reservation.notes || "";
  }
}

/* --------------------------------- init --------------------------------- */
async function init() {
  if (document.body.dataset.page === "admin") { initAdminPage(); return; }
  await loadServerData();
  await loadMemberSession();
  // the Google map needs internet; offline show the address instead
  const mapEmbed = document.querySelector(".map-embed");
  if (mapEmbed && navigator.onLine === false) {
    mapEmbed.outerHTML = `<div class="map-offline">
      <p class="display display-md">Kapé Diem</p>
      <p class="body-text">2nd Floor, Door 1, Valles Building, Rizal Street, City of Mati</p>
      <p class="micro">Right in front of PNB Mati · Open daily 10AM–10PM</p>
    </div>`;
  }
  renderHomeFavorites();
  renderMenuChips();
  renderMenu();
  renderFaq();
  initControls();
  updateBagBadge();
  syncMemberUI();
  window.addEventListener("hashchange", navigate);
  connectEvents();
  navigate();
}

document.addEventListener("DOMContentLoaded", init);
