"use strict";

const ORDER_STATUSES = ["Received", "Brewing", "Ready", "Picked up"];
let adminOrderFilter = "all"; // all | active | done

function renderAdmin() {
  const todayISO = toISODate(TODAY);
  const upcoming = S.reservations.filter((r) => r.dateISO >= todayISO).length;
  const revenue = S.orders.reduce((n, o) => n + o.total, 0);
  const pointsIssued = S.orders.reduce((n, o) => n + o.pointsEarned, 0);
  const soldOutCount = effectiveItems().filter((i) => i.soldOut).length;

  $("#admin-stats").innerHTML = [
    { num: S.reservations.length, label: "Reservations", sub: `${upcoming} upcoming` },
    { num: S.orders.length, label: "Orders", sub: money(revenue) + " revenue" },
    { num: pointsIssued, label: "Points issued", sub: "Kapé Club" },
    { num: soldOutCount, label: "Sold out today", sub: "of " + MENU.length + " menu items" },
  ].map((s) => `<div class="stat-card"><p class="stat-num">${s.num}</p><p class="label-strong">${s.label}</p><p class="micro">${esc(s.sub)}</p></div>`).join("");

  const resList = [...S.reservations].sort((a, b) => (a.dateISO + a.time).localeCompare(b.dateISO + b.time));
  const timeOptions = TIME_SLOTS.flatMap((g) => g.times);
  const resRow = (r) => `
    <div class="admin-row">
      <div>
        <p><strong>${esc(r.code)}</strong> · ${esc(fmtDateLong(parseISODate(r.dateISO)))}</p>
        <p class="micro">${esc(r.name)} · ${esc(r.phone)}</p>
      </div>
      <div class="res-edit">
        <select data-res-time="${esc(r.code)}" aria-label="Time for ${esc(r.code)}">${timeOptions.map((t) => `<option ${t === r.time ? "selected" : ""}>${esc(t)}</option>`).join("")}</select>
        <input type="number" min="1" max="10" value="${r.party}" data-res-party="${esc(r.code)}" aria-label="Guests for ${esc(r.code)}" />
        <select data-res-seat="${esc(r.code)}" aria-label="Seat for ${esc(r.code)}">${SEATING.map((s) => `<option value="${s.id}" ${s.id === r.seat ? "selected" : ""}>${esc(s.name)}</option>`).join("")}</select>
        <button class="pill pill-dark pill-sm" type="button" data-admin-save-res="${esc(r.code)}">Save</button>
        <button class="pill pill-light pill-sm" type="button" data-admin-cancel-res="${esc(r.code)}">Cancel</button>
      </div>
    </div>`;
  const cancelledRes = resList.filter((r) => r.status === "cancelled").reverse();
  const upcomingRes = resList.filter((r) => r.status !== "cancelled" && r.dateISO >= todayISO);
  const pastRes = resList.filter((r) => r.status !== "cancelled" && r.dateISO < todayISO).reverse();
  const cancelledRow = (r) => `
    <div class="admin-row">
      <div>
        <p><strong>${esc(r.code)}</strong> · ${esc(fmtDateLong(parseISODate(r.dateISO)))}</p>
        <p class="micro">${esc(r.name)} · ${esc(r.phone)}</p>
      </div>
      <span class="status-pill">Cancelled</span>
    </div>`;
  $("#admin-reservations").innerHTML = resList.length
    ? `${upcomingRes.length ? `<p class="admin-group-head">Upcoming · ${upcomingRes.length}</p>` + upcomingRes.map(resRow).join("") : ""}
       ${pastRes.length ? `<details class="admin-history"><summary class="admin-group-head">Past reservations · ${pastRes.length}</summary>${pastRes.map(resRow).join("")}</details>` : ""}
       ${cancelledRes.length ? `<details class="admin-history"><summary class="admin-group-head">Cancelled · ${cancelledRes.length}</summary>${cancelledRes.map(cancelledRow).join("")}</details>` : ""}`
    : `<div class="admin-row"><p class="micro">No reservations yet — they’ll appear here when guests book.</p></div>`;

  const orderList = [...S.orders].reverse();
  const activeOrders = orderList.filter((o) => (o.status || 0) < 3);
  const doneOrders = orderList.filter((o) => (o.status || 0) >= 3);
  const orderCounts = { all: orderList.length, active: activeOrders.length, done: doneOrders.length };
  const shownOrders = adminOrderFilter === "active" ? activeOrders : adminOrderFilter === "done" ? doneOrders : orderList;
  const orderRow = (o) => `
    <div class="admin-row">
      <div>
        <p><strong>${esc(o.code)}</strong> · ${esc(o.typeName)} · ${esc(o.timeLabel || "")}</p>
        <p class="micro">${esc(o.itemsText || "")} · ${esc(o.name || "")} · ${esc(o.createdLabel || "")}</p>
      </div>
      <div class="admin-row-side">
        <span class="status-pill">${ORDER_STATUSES[o.status] || "Received"}</span>
        <strong>${money(o.total)}</strong>
        <button class="pill pill-light pill-sm" type="button" data-admin-advance-order="${esc(o.code)}" ${o.status >= 3 ? "disabled" : ""}>${o.status >= 3 ? "Picked up" : o.status === 2 ? "Mark picked up" : "Advance"}</button>
      </div>
    </div>`;
  $("#admin-orders").innerHTML = `
    <div class="chips admin-filters" role="tablist" aria-label="Filter orders">
      ${[["all", "All"], ["active", "In progress"], ["done", "Completed"]].map(([id, label]) =>
        `<button type="button" class="chip${adminOrderFilter === id ? " is-active" : ""}" data-admin-order-filter="${id}" role="tab" aria-selected="${adminOrderFilter === id}">${label} · ${orderCounts[id]}</button>`).join("")}
    </div>` + (shownOrders.length ? shownOrders.map(orderRow).join("")
      : `<div class="admin-row"><p class="micro">${adminOrderFilter === "active" ? "No orders in progress." : adminOrderFilter === "done" ? "No completed orders yet." : "No orders yet — they’ll appear here when guests check out."}</p></div>`);

  const catList = menuCategories().slice(1);
  const dl = $("#admin-categories");
  if (dl) dl.innerHTML = catList.map((c) => `<option value="${esc(c)}"></option>`).join("");

  const memberList = [...(S.members || [])].sort((a, b) => (b.points || 0) - (a.points || 0));
  $("#admin-members").innerHTML = memberList.length ? memberList.map((m) => `
    <div class="admin-row">
      <div>
        <p><strong>${esc(m.name)}</strong> · ${esc(m.phone)}</p>
        <p class="micro">${m.points} points · ${m.cups || 0} of 8 cups${m.pendingReward ? ` · reward waiting: ${esc(m.pendingReward.rewardId)} credit ₱${m.pendingReward.credit}` : ""}${m.createdAt ? ` · joined ${esc(new Date(m.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }))}` : ""}</p>
      </div>
      <div class="admin-row-side">
        <span class="status-pill">${m.points >= 700 ? "Insider" : m.points >= 300 ? "Barista’s Friend" : "Regular"}</span>
      </div>
    </div>`).join("")
    : `<div class="admin-row"><p class="micro">No Kapé Club members yet.</p></div>`;

  $("#admin-menu").innerHTML = allItems().map((m) => {
    const eff = effectiveItem(m);
    const isCustom = S.customItems.some((c) => c.id === m.id);
    const v = eff || m;
    const dis = eff === null ? "disabled" : "";
    return `<div class="admin-row admin-menu-row">
      <div class="admin-menu-main">
        <p><strong>${esc(v.name)}</strong> <span class="micro">${esc(v.category)}${isCustom ? " · custom" : ""}${eff === null ? " · removed from menu" : ""}${v.soldOut ? " · sold out" : ""}</span></p>
        <input type="text" data-f-name="${m.id}" value="${esc(v.name)}" aria-label="Name for ${esc(m.name)}" ${dis} />
        <input type="text" data-f-category="${m.id}" list="admin-categories" value="${esc(v.category)}" aria-label="Category for ${esc(m.name)}" ${dis} />
        <input type="text" data-f-desc="${m.id}" value="${esc(v.desc)}" aria-label="Description for ${esc(m.name)}" ${dis} />
        <textarea data-f-ingredients="${m.id}" rows="2" aria-label="Ingredients for ${esc(m.name)}" ${dis}>${esc(v.ingredients)}</textarea>
        <input type="text" data-f-notes="${m.id}" value="${esc(v.notes || "")}" placeholder="Notes (optional)" aria-label="Notes for ${esc(m.name)}" ${dis} />
        <input type="text" data-f-photo="${m.id}" value="${esc(v.photo || "")}" placeholder="Custom image URL (blank = category photo)" aria-label="Image URL for ${esc(m.name)}" ${dis} />
      </div>
      <div class="admin-menu-controls">
        <label>₱ <input type="number" min="1" step="1" value="${v.price}" data-f-price="${m.id}" aria-label="Price for ${esc(m.name)}" ${dis} /></label>
        <label class="soldout-toggle"><input type="checkbox" data-f-soldout="${m.id}" ${v.soldOut ? "checked" : ""} ${dis} /> Sold out</label>
        <label class="soldout-toggle"><input type="checkbox" data-f-featured="${m.id}" ${v.featured ? "checked" : ""} ${dis} /> Homepage favorite</label>
        ${eff === null
          ? `<button class="pill pill-dark pill-sm" type="button" data-admin-restore-item="${m.id}">Restore</button>`
          : `<button class="pill pill-light pill-sm" type="button" data-admin-delete-item="${m.id}">Delete</button>`}
      </div>
    </div>`;
  }).join("");

  // store settings fields
  const setVal = (sel, val) => { const el = $(sel); if (el) el.value = val; };
  setVal("#adm-delivery-fee", S.settings.deliveryFee);
  setVal("#adm-points-divisor", S.settings.pointsDivisor);
  setVal("#adm-credit-pastry", S.settings.rewardCredits.pastry);
  setVal("#adm-credit-drink", S.settings.rewardCredits.drink);
  setVal("#adm-admin-pin", "");
  const promos = Object.entries(S.settings.promoCodes || {});
  $("#admin-promos").innerHTML = promos.length ? promos.map(([code, rate], i) => `
    <div class="promo-row">
      <input type="text" data-promo-code="${i}" value="${esc(code)}" aria-label="Promo code" />
      <label>% off <input type="number" min="1" max="90" value="${Math.round(rate * 100)}" data-promo-pct="${i}" aria-label="Percent off for ${esc(code)}" /></label>
      <button class="pill pill-light pill-sm" type="button" data-promo-remove>Remove</button>
    </div>`).join("")
    : `<p class="micro">No promo codes.</p>`;
}

function adminCancelReservation(code) {
  const entry = S.reservations.find((r) => r.code === code);
  if (entry) entry.status = "cancelled";
  if (S.reservation && S.reservation.code === code) S.reservation = { ...S.reservation, status: "cancelled" };
  if (API_BASE !== null) fetch(API_BASE + "/api/reservations/" + encodeURIComponent(code), { method: "DELETE", headers: adminAuthHeaders() }).catch(() => {});
  save();
  renderAdmin();
  toast(`Reservation ${code} cancelled.`);
}

function saveMenuOverrides() {
  const get = (id, k) => document.querySelector(`[data-f-${k}="${id}"]`);
  const next = {};
  allItems().forEach((base) => {
    const id = base.id;
    const nameInp = get(id, "name");
    if (!nameInp) return;
    const fields = {
      name: nameInp.value.trim() || base.name,
      category: get(id, "category")?.value.trim() || base.category,
      price: Math.max(1, Math.round(Number(get(id, "price")?.value) || base.price)),
      desc: get(id, "desc")?.value.trim() ?? base.desc,
      ingredients: get(id, "ingredients")?.value.trim() ?? base.ingredients,
      notes: get(id, "notes")?.value.trim() || "",
      photo: get(id, "photo")?.value.trim() || "",
      soldOut: get(id, "soldout")?.checked || false,
      featured: get(id, "featured")?.checked || false,
      deleted: !!S.menuOverrides[id]?.deleted,
    };
    const custom = S.customItems.find((c) => c.id === id);
    if (custom) {
      Object.assign(custom, fields);
    } else {
      const differs =
        fields.name !== base.name || fields.category !== base.category ||
        fields.price !== base.price || fields.desc !== base.desc ||
        fields.ingredients !== base.ingredients || fields.notes !== (base.notes || "") ||
        fields.photo || fields.soldOut || fields.featured || fields.deleted;
      if (differs) next[id] = fields;
    }
  });
  S.menuOverrides = next;
  save();
  syncMenuToServer();
  renderMenu();
  renderMenuChips();
  renderHomeFavorites();
  renderAdmin();
  toast("Menu updated on the customer side.");
}

function adminDeleteItem(id) {
  const idx = S.customItems.findIndex((c) => c.id === id);
  if (idx >= 0) {
    S.customItems.splice(idx, 1);
    delete S.menuOverrides[id];
  } else {
    S.menuOverrides[id] = { ...(S.menuOverrides[id] || {}), deleted: true };
  }
  save();
  syncMenuToServer();
  renderMenu(); renderMenuChips(); renderHomeFavorites(); renderAdmin();
  toast("Item removed from the customer menu.");
}

function adminRestoreItem(id) {
  if (S.menuOverrides[id]) S.menuOverrides[id].deleted = false;
  save();
  syncMenuToServer();
  renderMenu(); renderMenuChips(); renderHomeFavorites(); renderAdmin();
  toast("Item restored to the customer menu.");
}

function adminSaveReservation(code) {
  const r = S.reservations.find((x) => x.code === code);
  if (!r) return;
  r.time = document.querySelector(`[data-res-time="${code}"]`)?.value || r.time;
  r.party = Math.min(10, Math.max(1, parseInt(document.querySelector(`[data-res-party="${code}"]`)?.value, 10) || r.party));
  r.seat = document.querySelector(`[data-res-seat="${code}"]`)?.value || r.seat;
  if (S.reservation && S.reservation.code === code) {
    S.reservation.time = r.time; S.reservation.party = r.party; S.reservation.seat = r.seat;
  }
  if (API_BASE !== null) fetch(API_BASE + "/api/reservations/" + encodeURIComponent(code), { method: "PATCH", headers: { "Content-Type": "application/json", ...adminAuthHeaders() }, body: JSON.stringify({ time: r.time, party: r.party, seat: r.seat }) }).catch(() => {});
  save();
  renderAdmin();
  toast(`Reservation ${code} updated.`);
}

function adminAdvanceOrder(code) {
  const entry = S.orders.find((o) => o.code === code);
  if (!entry) return;
  entry.status = Math.min(3, entry.status + 1);
  if (S.lastOrder && S.lastOrder.code === code) S.lastOrder.status = entry.status;
  if (API_BASE !== null) fetch(API_BASE + "/api/orders/" + encodeURIComponent(code), { method: "PATCH", headers: { "Content-Type": "application/json", ...adminAuthHeaders() }, body: JSON.stringify({ status: entry.status }) }).catch(() => {});
  save();
  renderAdmin();
  toast(`${code} is now ${ORDER_STATUSES[entry.status]}.`);
}

function adminAddItem() {
  const name = $("#adm-new-name")?.value.trim();
  if (!name) { toast("Give the new item a name first."); return; }
  const item = {
    id: "custom-" + Date.now().toString(36),
    name,
    category: $("#adm-new-category")?.value.trim() || "Local Favorites",
    price: Math.max(1, Math.round(Number($("#adm-new-price")?.value) || 100)),
    desc: $("#adm-new-desc")?.value.trim() || "",
    ingredients: $("#adm-new-ingredients")?.value.trim() || "Ask our team for ingredients",
    notes: "",
    photo: $("#adm-new-photo")?.value.trim() || "",
    soldOut: false,
    featured: false,
  };
  S.customItems.push(item);
  save();
  syncMenuToServer();
  renderMenu(); renderMenuChips(); renderHomeFavorites(); renderAdmin();
  toast(`${name} added to the menu.`);
}

function saveSettings() {
  S.settings.deliveryFee = Math.max(0, Math.round(Number($("#adm-delivery-fee")?.value) || 0));
  S.settings.pointsDivisor = Math.max(1, Math.round(Number($("#adm-points-divisor")?.value) || 10));
  S.settings.rewardCredits = {
    pastry: Math.max(0, Math.round(Number($("#adm-credit-pastry")?.value) || 0)),
    drink: Math.max(0, Math.round(Number($("#adm-credit-drink")?.value) || 0)),
  };
  const promos = {};
  $$("[data-promo-code]").forEach((inp) => {
    const code = inp.value.trim().toUpperCase();
    if (!code) return;
    const pctEl = document.querySelector(`[data-promo-pct="${inp.dataset.promoCode}"]`);
    const pct = Math.min(90, Math.max(1, Number(pctEl?.value) || 0));
    promos[code] = pct / 100;
  });
  S.settings.promoCodes = promos;
  const newPin = $("#adm-admin-pin")?.value.trim();
  if (newPin) S.settings.adminPin = hashPin(newPin);
  if (API_BASE !== null) {
    fetch(API_BASE + "/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json", ...adminAuthHeaders() },
      body: JSON.stringify({
        deliveryFee: S.settings.deliveryFee, pointsDivisor: S.settings.pointsDivisor,
        rewardCredits: S.settings.rewardCredits, promoCodes: S.settings.promoCodes,
        adminPin: newPin || undefined,
      }),
    }).catch(() => {});
  }
  save();
  renderAdmin();
  toast("Store settings saved.");
}

let availabilityCache = {};


function bindAdminControls() {
  $("#admin-save-menu")?.addEventListener("click", saveMenuOverrides);
  $("#admin-save-settings")?.addEventListener("click", saveSettings);
  $("#admin-add-item")?.addEventListener("click", adminAddItem);
  $("#admin-add-promo")?.addEventListener("click", () => {
    const wrap = $("#admin-promos");
    if (!wrap) return;
    const i = wrap.querySelectorAll("[data-promo-code]").length;
    wrap.insertAdjacentHTML("beforeend", `<div class="promo-row">
      <input type="text" data-promo-code="${i}" value="" placeholder="CODE" aria-label="Promo code" />
      <label>% off <input type="number" min="1" max="90" value="10" data-promo-pct="${i}" aria-label="Percent off" /></label>
      <button class="pill pill-light pill-sm" type="button" data-promo-remove>Remove</button>
    </div>`);
  });
  document.addEventListener("click", (e) => {
    const admCancel = e.target.closest("[data-admin-cancel-res]");
    if (admCancel) adminCancelReservation(admCancel.dataset.adminCancelRes);
    const admDelete = e.target.closest("[data-admin-delete-item]");
    if (admDelete) adminDeleteItem(admDelete.dataset.adminDeleteItem);
    const admRestore = e.target.closest("[data-admin-restore-item]");
    if (admRestore) adminRestoreItem(admRestore.dataset.adminRestoreItem);
    const admSaveRes = e.target.closest("[data-admin-save-res]");
    if (admSaveRes) adminSaveReservation(admSaveRes.dataset.adminSaveRes);
    const ordFilter = e.target.closest("[data-admin-order-filter]");
    if (ordFilter) { adminOrderFilter = ordFilter.dataset.adminOrderFilter; renderAdmin(); return; }
    const admAdvance = e.target.closest("[data-admin-advance-order]");
    if (admAdvance) adminAdvanceOrder(admAdvance.dataset.adminAdvanceOrder);
    const promoRemove = e.target.closest("[data-promo-remove]");
    if (promoRemove) promoRemove.closest(".promo-row")?.remove();
  });
}

function initAdminPage() {
  const lockEl = $("#admin-lock"), appEl = $("#admin-app");
  const showApp = () => {
    if (lockEl) lockEl.hidden = true;
    if (appEl) appEl.hidden = false;
    renderAdmin();
  };
  const showLock = () => {
    if (lockEl) lockEl.hidden = false;
    if (appEl) appEl.hidden = true;
    const pin = $("#admin-pin-input");
    if (pin) { pin.value = ""; pin.focus(); }
  };
  $("#admin-lock-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const pin = $("#admin-pin-input")?.value || "";
    const err = $("#admin-lock-error");
    const fail = () => { if (err) { err.textContent = "Incorrect PIN — try again."; err.hidden = false; } };
    if (API_BASE !== null) {
      try {
        const resp = await fetch(API_BASE + "/api/admin/login", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ pin }),
        });
        const data = await resp.json().catch(() => ({}));
        if (resp.ok && data.token) {
          try { sessionStorage.setItem("kd-admin-token", data.token); } catch (err2) {}
          if (err) err.hidden = true;
          await loadServerData();
          await loadAdminData();
          showApp();
          connectEvents();
          toast("Welcome back. Admin unlocked.");
        } else if (resp.status === 404) { API_BASE = null; /* no backend (e.g. GitHub Pages) — fall through to local PIN check */ }
        else fail();
      } catch (err2) { API_BASE = null; }
      if (API_BASE !== null) return;
    }
    if (hashPin(pin) === S.settings.adminPin) {
      setAdminUnlocked();
      if (err) err.hidden = true;
      showApp();
      toast("Welcome back. Admin unlocked.");
    } else fail();
  });
  $("#admin-lock-btn")?.addEventListener("click", () => { clearAdminUnlocked(); showLock(); });
  bindAdminControls();
  if (adminUnlocked()) {
    if (API_BASE !== null) {
      loadServerData().then(loadAdminData).then((ok) => {
        if (ok) { showApp(); connectEvents(); }
        else { clearAdminUnlocked(); showLock(); }
      });
    } else showApp();
  } else showLock();
}

