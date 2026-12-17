"use strict";

/* ------------------------------- checkout ------------------------------- */
function stepMeta(step) {
  return [
    { label: "Your bag", title: "A little happiness, to go.", sub: "Your next coffee break is looking good." },
    { label: "Order type", title: "How will you enjoy it?", sub: "Pick up a cup, settle in, or stay cozy at home." },
    { label: "Your details", title: "What should we call you?", sub: "So we know who to save the good coffee for." },
    { label: "Payment", title: "One last thing.", sub: "Choose a way to pay. We’ll take it from here." },
    { label: "All set", title: `We’re on it${co.name ? ", " + esc(co.name.split(" ")[0]) : ""}.`, sub: "Your slow moment is on its way." },
  ][step - 1];
}

function progressCard(step) {
  const meta = stepMeta(step);
  return `<div class="progress-card">
    <p class="micro">Step ${step} of 5 · ${meta.label}</p>
    <div class="progress-track" role="progressbar" aria-valuemin="0" aria-valuemax="5" aria-valuenow="${step}" aria-label="Checkout progress"><span style="width:${(step / 5) * 100}%"></span></div>
    ${step === 1 ? `<p class="micro">Made to your selection · Taxes included</p>` : ""}
  </div>`;
}

function renderCheckout() {
  const body = $("#checkout-body");
  const meta = stepMeta(co.step);
  $("#checkout-title").textContent = meta.title.replace(/<[^>]*>/g, "");
  $("#checkout-sub").textContent = meta.sub;

  if (co.step === 1) return renderStepBag(body);
  if (co.step === 2) return renderStepType(body);
  if (co.step === 3) return renderStepDetails(body);
  if (co.step === 4) return renderStepPayment(body);
  return renderStepDone(body);
}

function renderStepBag(body) {
  if (!S.bag.length) {
    body.innerHTML = progressCard(1) + `
      <div class="card card-paper stack center-text">
        <h2 class="display display-md">Your bag is feeling light.</h2>
        <p class="body-text">A Spanish Latte, perhaps? Or something warm from the pastry case.</p>
        ${S.appliedReward ? `<p class="micro">Your ${esc(S.appliedReward.name)} credit (${money(S.appliedReward.credit)}) is waiting in your bag.</p><button class="pill pill-light pill-sm" type="button" id="reward-remove">Remove reward & refund points</button>` : ""}
        <a class="pill pill-dark" href="#/menu">Browse the menu</a>
      </div>`;
    return;
  }
  const t = bagTotals();
  const rows = S.bag.map((i, idx) => `
    <div class="bag-row">
      <span class="bag-thumb" aria-hidden="true" style="background-image:url('${itemPhoto(itemById(i.itemId))}')"></span>
      <div class="bag-info">
        <strong>${esc(i.name)}</strong>
        <span class="micro">${esc(i.summary || "House serving")}</span>
        ${i.note ? `<span class="micro">“${esc(i.note)}”</span>` : ""}
        <span class="micro">${money(i.unitPrice)} each</span>
        <div class="row-wrap" style="margin-top:8px;align-items:center">
          <button class="pill pill-light pill-sm" type="button" data-bag-minus="${idx}" aria-label="One less ${esc(i.name)}"><span aria-hidden="true">−</span></button>
          <strong aria-label="Quantity">${i.qty}</strong>
          <button class="pill pill-light pill-sm" type="button" data-bag-plus="${idx}" aria-label="One more ${esc(i.name)}"><span aria-hidden="true">+</span></button>
          <button class="pill pill-sand pill-sm" type="button" data-bag-edit="${esc(i.itemId)}">Edit drink</button>
          <button class="pill pill-paper pill-sm" type="button" data-bag-remove="${idx}">Remove</button>
        </div>
      </div>
      <strong>${money(i.unitPrice * i.qty)}</strong>
    </div>`).join("");

  body.innerHTML = progressCard(1) + `
    <div class="checkout-card">
      <h2>Step 1 of 5 · Your bag</h2>
      ${rows}
      <div class="bag-total">
        <span class="micro">Subtotal · ₱</span>
        <span class="display display-md">${t.subtotal.toLocaleString("en-PH")}</span>
      </div>
      ${t.discount ? `<div class="bag-total"><span class="micro">Promo ${esc(S.promo.code)} (−${Math.round(S.promo.rate * 100)}%)</span><span>−${money(t.discount)}</span></div>` : ""}
      ${t.rewardDiscount ? `<div class="bag-total"><span class="micro">Reward · ${esc(S.appliedReward.name)}</span><span>−${money(t.rewardDiscount)}</span></div>
      <div><button class="pill pill-light pill-sm" type="button" id="reward-remove">Remove reward & refund points</button></div>` : ""}
      <p class="micro">Taxes included. Delivery calculated next.</p>
    </div>

    <div class="checkout-card">
      <h2>Promo code</h2>
      <label class="sr-only" for="promo-input">Promo code</label>
      <input id="promo-input" class="field" style="border:0;background:var(--cream);border-radius:12px;padding:14px 16px;min-height:52px;width:100%" type="text" placeholder="Have a little treat on us?" autocomplete="off" />
      <p class="form-error" id="promo-error" role="alert" hidden></p>
      <div class="checkout-actions">
        <button class="pill pill-dark pill-block" type="button" id="promo-apply">Apply code</button>
      </div>
      <p class="micro">Try <strong>KAPE10</strong> for 10% off.</p>
    </div>

    <div class="checkout-card">
      <h2>Make it a pair</h2>
      <div class="bag-row">
        <div class="bag-info"><strong>Classic Croffle · ₱145</strong><span class="micro">Baked fresh, best with coffee.</span></div>
        <button class="pill pill-dark pill-sm" type="button" data-quick-add="classic-croffle">+ Add croffle</button>
      </div>
    </div>

    <div class="checkout-actions">
      <button class="pill pill-dark pill-block" type="button" id="co-to-type">Continue to order type</button>
      <a class="pill pill-paper pill-block" href="#/menu" style="text-decoration:none">Keep exploring the menu</a>
    </div>`;

  $("#promo-apply").addEventListener("click", applyPromo);
}

function applyPromo() {
  const input = $("#promo-input");
  const code = input.value.trim().toUpperCase();
  const err = $("#promo-error");
  if (!code) return;
  const rate = S.settings.promoCodes[code];
  if (rate) {
    S.promo = { code, rate };
    save(); err.hidden = true;
    toast(`${code} applied — ${Math.round(rate * 100)}% off.`);
    renderCheckout();
  } else {
    err.textContent = "Hmm, that code didn’t work.";
    err.hidden = false;
  }
}

function renderStepType(body) {
  const cards = ORDER_TYPES.map((t) => {
    const sel = co.type === t.id;
    const descText = t.id === "delivery" ? `Within our neighborhood, from ${money(S.settings.deliveryFee)}.` : t.desc;
    return `<div class="checkout-card" ${sel ? 'style="box-shadow:inset 0 0 0 2px var(--bark)"' : ""}>
      <p class="micro">${sel ? "Selected" : t.id === "pickup" ? "Pickup" : ""}</p>
      <h2>${esc(t.name)}</h2>
      <p class="body-text">${esc(descText)}</p>
      <div class="checkout-actions">
        <button class="pill ${sel ? "pill-dark" : "pill-sand"} pill-block" type="button" data-order-type="${t.id}" aria-pressed="${sel}">
          ${sel ? "✓ " : ""}Choose ${esc(t.name)}
        </button>
      </div>
    </div>`;
  }).join("");

  const showTimes = co.type !== "dinein";
  const timeOpts = pickupTimeOptions();
  if (co.time !== "ASAP ~10 min" && !timeOpts.includes(co.time)) co.time = "ASAP ~10 min";
  const times = timeOpts.map((t) => `
    <button type="button" class="option-chip${co.time === t ? " is-selected" : ""}" data-pickup-time="${esc(t)}" aria-pressed="${co.time === t}">${esc(t)}</button>`).join("");

  body.innerHTML = progressCard(2) + `
    <p class="micro">Step 2 of 5 · Order type</p>
    ${cards}
    ${co.type === "delivery" ? `
      <div class="checkout-card">
        <div class="field">
          <label for="co-address">Delivery address</label>
          <input id="co-address" type="text" value="${esc(co.address)}" placeholder="Street, barangay, landmark" />
        </div>
        <p class="micro">Delivery fee ${money(S.settings.deliveryFee)} · calculated at payment.</p>
      </div>` : ""}
    ${showTimes ? `
      <div class="checkout-card">
        <h2>${co.type === "delivery" ? "Delivery time" : "Pickup time"}</h2>
        <div class="option-list">${times}</div>
        <p class="micro">We’ll text you when it’s on its way.</p>
      </div>` : `
      <div class="checkout-card">
        <h2>Dine-in</h2>
        <p class="body-text">We’ll bring it to your table. ${S.reservation ? `Your reservation: ${esc(fmtDateLong(parseISODate(S.reservation.dateISO)))}, ${esc(S.reservation.time)}.` : "No reservation needed — we’ll find you a spot."}</p>
      </div>`}
    <p class="form-error" id="co-type-error" role="alert" hidden></p>
    <div class="checkout-actions">
      <button class="pill pill-dark pill-block" type="button" id="co-to-details">Continue to your details</button>
      <button class="pill pill-paper pill-block" type="button" id="co-back-bag">← Back to your bag</button>
    </div>`;
}

function renderStepDetails(body) {
  body.innerHTML = progressCard(3) + `
    <p class="micro">Step 3 of 5 · Your details</p>
    <div class="checkout-card">
      <form class="res-form" id="co-details-form" novalidate>
        <div class="field">
          <label for="co-name">Full name *</label>
          <input id="co-name" type="text" autocomplete="name" value="${esc(co.name)}" placeholder="Your name" required />
        </div>
        <div class="field">
          <label for="co-phone">Mobile number *</label>
          <input id="co-phone" type="tel" autocomplete="tel" value="${esc(co.phone)}" placeholder="+63 9XX XXX XXXX" required />
        </div>
        <div class="field">
          <label for="co-email">Email · optional</label>
          <input id="co-email" type="email" autocomplete="email" value="${esc(co.email)}" placeholder="Email address" />
        </div>
        <p class="form-error" id="co-details-error" role="alert" hidden></p>
        <div class="checkout-actions">
          <button class="pill pill-dark pill-block" type="submit">Continue to payment</button>
          <button class="pill pill-paper pill-block" type="button" id="co-back-type">← Back to order type</button>
        </div>
        <p class="micro">Your details are only used for this order.</p>
      </form>
    </div>
    <div class="checkout-card">
      <h2>Kapé Club points</h2>
      <p class="body-text">Points from this order are added to your balance automatically.</p>
      <div class="checkout-actions">
        <button class="pill pill-sand pill-block" type="button" id="co-signin">View my points</button>
      </div>
    </div>`;

  $("#co-details-form").addEventListener("submit", (e) => {
    e.preventDefault();
    co.name = $("#co-name").value.trim();
    co.phone = $("#co-phone").value.trim();
    co.email = $("#co-email").value.trim();
    const err = $("#co-details-error");
    let msg = "";
    if (!co.name) msg = "Please tell us your name.";
    else if (co.phone.replace(/\D/g, "").length < 10) msg = "Please add a valid mobile number.";
    else if (co.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(co.email)) msg = "That email looks off — mind checking it?";
    if (msg) { err.textContent = msg; err.hidden = false; return; }
    err.hidden = true;
    co.step = 4;
    window.scrollTo({ top: 0 });
    renderCheckout();
  });
  $("#co-signin").addEventListener("click", () => { location.hash = "#/rewards"; });
}

function renderStepPayment(body) {
  const t = bagTotals();
  const typeName = ORDER_TYPES.find((x) => x.id === co.type)?.name || "Pickup";
  const when = co.type === "dinein" ? "Dine-in" : co.time;
  const itemsLine = S.bag.map((i) => `${i.qty}× ${i.name}`).join(", ");
  const pts = Math.floor(t.total / (Number(S.settings.pointsDivisor) || 10));

  const options = PAYMENTS.map((p) => {
    const sel = co.payment === p.id;
    const label = p.id === "cash" ? cashPaymentLabel(co.type) : p;
    return `<button type="button" class="choice${sel ? " is-selected" : ""}" data-payment="${p.id}" aria-pressed="${sel}">
      <span><strong>${esc(label.name)}</strong><span>${esc(label.desc)}</span></span>
      <span class="choice-radio" aria-hidden="true"></span>
    </button>`;
  }).join("");

  body.innerHTML = progressCard(4) + `
    <p class="micro">Step 4 of 5 · Payment</p>
    <div class="choice-list">${options}</div>

    ${co.paymentError ? `
      <div class="card card-paper" role="alert" style="border:1px solid rgba(180,87,58,.45);margin-top:14px">
        <h2 class="display display-md" style="color:var(--clay)">Payment didn’t go through.</h2>
        <p class="body-text">No worries — nothing was charged. Try again, or choose another way to pay.</p>
      </div>` : ""}

    <div class="checkout-card" style="margin-top:16px">
      <h2>Your order</h2>
      <p class="body-text">${esc(itemsLine)} · ${esc(typeName)} · ${esc(when)}</p>
      ${t.discount ? `<div class="bag-total"><span class="micro">Promo ${esc(S.promo.code)}</span><span>−${money(t.discount)}</span></div>` : ""}
      ${t.rewardDiscount ? `<div class="bag-total"><span class="micro">Reward · ${esc(S.appliedReward.name)}</span><span>−${money(t.rewardDiscount)}</span></div>` : ""}
      ${t.delivery ? `<div class="bag-total"><span class="micro">Delivery</span><span>${money(t.delivery)}</span></div>` : ""}
      <div class="bag-total">
        <span class="micro">Total · ₱</span>
        <span class="display display-md">${t.total.toLocaleString("en-PH")}</span>
      </div>
      <p class="micro">You’ll earn ${pts} Kapé Club points.</p>
    </div>

    <div class="checkout-actions">
      <button class="pill pill-dark pill-block" type="button" id="co-place">Place order →</button>
      <button class="pill pill-sand pill-block" type="button" id="co-payment-issue">Preview payment issue</button>
      <button class="pill pill-paper pill-block" type="button" id="co-back-details">← Back to your details</button>
    </div>
    <p class="micro center">By ordering, you agree to our café terms.</p>`;

  $$("[data-payment]").forEach((b) => b.addEventListener("click", () => {
    co.payment = b.dataset.payment;
    co.paymentError = false;
    renderCheckout();
  }));
  $("#co-place").addEventListener("click", placeOrder);
  $("#co-payment-issue").addEventListener("click", () => {
    co.paymentError = !co.paymentError;
    renderCheckout();
  });
  $("#co-back-details").addEventListener("click", () => { co.step = 3; renderCheckout(); window.scrollTo({ top: 0 }); });
}

async function placeOrder() {
  if (API_BASE === null) { placeOrderLocal(); return; }
  try {
    const resp = await fetch(API_BASE + "/api/orders", {
      method: "POST", headers: { "Content-Type": "application/json", ...memberAuthHeaders() },
      body: JSON.stringify({
        items: S.bag.map((i) => ({ id: i.itemId, qty: i.qty, summary: i.summary, note: i.note })),
        type: co.type, timeLabel: co.type === "dinein" ? "Dine-in" : co.time,
        address: co.address, name: co.name, phone: co.phone, email: co.email,
        payment: co.payment, promoCode: S.promo?.code || null,
        rewardId: S.appliedReward?.id || null,
      }),
    });
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) { toast(data.error || "Could not place order — please try again."); return; }
    const o = data.order;
    const pts = o.pointsEarned;
    S.lastOrder = {
      code: o.code, total: o.total, type: o.type, typeName: o.typeName,
      timeLabel: o.timeLabel, readyLabel: o.readyLabel, pointsEarned: pts,
      payment: o.payment, paymentName: o.paymentName, name: co.name, status: o.status,
      when: co.type === "pickup" ? `Ready around ${o.readyLabel}\nPickup · Kapé Diem counter (Rizal Street)`
          : co.type === "delivery" ? `Ready around ${o.readyLabel}\nDelivery · ${co.address || "neighborhood"}`
          : `On its way to your table\nDine-in · ${o.readyLabel}`,
    };
    S.orders.push(o);
    S.points += pts;
    S.cups = Math.min(8, S.cups + 1);
    if (pts > 0) S.activities.unshift({ label: `Today · ${o.items?.[0]?.name || "Order"}`, pts: `+${pts} pts` });
    S.bag = []; S.promo = null; S.appliedReward = null;
    if (data.member) applyMemberProfile(data.member); // server is the source of truth when logged in
    co.step = 5; co.paymentError = false;
    save(); updateBagBadge(); syncMemberUI();
    window.scrollTo({ top: 0 });
    renderCheckout();
    toast(`Order ${o.code} placed. Points +${pts}.`);
  } catch (e) { placeOrderLocal(); }
}

function placeOrderLocal() {
  const t = bagTotals();
  const typeName = ORDER_TYPES.find((x) => x.id === co.type)?.name || "Pickup";
  const pts = Math.floor(t.total / (Number(S.settings.pointsDivisor) || 10));

  let readyLabel;
  const parsed = parseTimeLabel(co.time);
  if (parsed) {
    const d = new Date(); d.setHours(parsed.h, parsed.min + 10, 0, 0);
    readyLabel = fmtTime(d);
  } else {
    const d = new Date(Date.now() + 10 * 60000);
    readyLabel = fmtTime(d);
  }

  const code = "KD–" + Math.floor(1000 + Math.random() * 9000);
  S.lastOrder = {
    code, total: t.total, type: co.type, typeName,
    timeLabel: co.type === "dinein" ? "Dine-in" : co.time,
    readyLabel, pointsEarned: pts, payment: co.payment,
    paymentName: co.payment === "cash" ? cashPaymentLabel(co.type).name
      : (PAYMENTS.find((p) => p.id === co.payment)?.name || co.payment),
    name: co.name, status: 0,
    when: co.type === "pickup" ? `Ready around ${readyLabel}\nPickup · Kapé Diem counter (Rizal Street)`
        : co.type === "delivery" ? `Ready around ${readyLabel}\nDelivery · ${co.address || "neighborhood"}`
        : `On its way to your table\nDine-in · ${readyLabel}`,
  };
  S.points += pts;
  S.cups = Math.min(8, S.cups + 1);
  S.orders.push({
    code, total: t.total, type: co.type, typeName,
    timeLabel: co.type === "dinein" ? "Dine-in" : co.time,
    paymentName: S.lastOrder.paymentName, itemsText: S.bag.map((i) => `${i.qty}× ${i.name}`).join(", "),
    pointsEarned: pts, name: co.name, phone: co.phone, status: 0,
    createdLabel: new Date().toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }),
  });
  if (pts > 0) S.activities.unshift({ label: `Today · ${S.bag[0]?.name || "Order"}`, pts: `+${pts} pts` });
  S.bag = []; S.promo = null; S.appliedReward = null; // consumed by this order
  co.step = 5; co.paymentError = false;
  save(); updateBagBadge(); syncMemberUI();
  window.scrollTo({ top: 0 });
  renderCheckout();
  toast(`Order ${code} placed. Points +${pts}.`);
}

let orderTimer = null;

function renderStepDone(body) {
  clearTimeout(orderTimer);
  const o = S.lastOrder;
  if (!o) { body.innerHTML = progressCard(5); return; }
  if (o.status < 2 && API_BASE === null) {
    // Offline live-tracking: advance Received → Brewing → Ready on a timer.
    // In server mode the admin controls status (SSE pushes + Refresh fetches).
    orderTimer = setTimeout(() => {
      if (co.step === 5 && S.lastOrder && S.lastOrder.status < 2 && currentRoute().name === "bag") {
        S.lastOrder.status++;
        save();
        renderCheckout();
        toast(S.lastOrder.status >= 2 ? "Your order is ready." : "Your coffee is brewing.");
      }
    }, o.status === 0 ? 12000 : 25000);
  }
  const statuses = ["Received", "Brewing", "Ready", "Picked up"];
  const tracker = statuses.map((s, i) => {
    const mark = i < o.status ? "●" : i === o.status ? "◉" : "○";
    return `${mark} ${s}`;
  }).join("  —  ");

  body.innerHTML = progressCard(5) + `
    <div class="checkout-card center-text">
      <div class="big-check" aria-hidden="true">
        <svg viewBox="0 0 80 80" width="72" height="72"><circle cx="40" cy="40" r="37" fill="#E6D5BC"/><path d="M26 41l9 9 19-20" fill="none" stroke="#2A1F1A" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </div>
      <h2 class="display display-lg" style="text-align:center">Order ${esc(o.code)}</h2>
      <p class="body-text">${esc(o.when).replace(/\n/g, "<br />")}</p>
      <p class="micro" style="letter-spacing:.04em">${esc(tracker)}</p>
      <p class="body-text muted">A little care in every cup.</p>
      <p class="micro">Paid via ${esc(o.paymentName || PAYMENTS.find((p) => p.id === o.payment)?.name || o.payment)} · ${money(o.total)} · +${o.pointsEarned} Kapé Club points</p>
    </div>
    <div class="checkout-actions">
      <button class="pill pill-dark pill-block" type="button" id="co-refresh">Refresh order status</button>
      <button class="pill pill-sand pill-block" type="button" id="co-add-cal">Add to Calendar</button>
      <a class="pill pill-dark pill-block" href="#/menu" style="text-decoration:none">Back to Menu</a>
      <button class="pill pill-paper pill-block" type="button" id="co-new">Start a new order</button>
    </div>
    <p class="micro center">Questions? Call +63 930 021 4475</p>`;

  $("#co-refresh").addEventListener("click", async () => {
    if (API_BASE !== null) {
      try {
        const resp = await fetch(API_BASE + "/api/orders/" + encodeURIComponent(S.lastOrder.code) + "/status");
        if (resp.ok) {
          const d = await resp.json();
          S.lastOrder.status = d.status;
          save(); renderCheckout();
          toast(S.lastOrder.status >= 3 ? "Order picked up. Enjoy!" : S.lastOrder.status >= 2 ? "Your order is ready at the counter." : S.lastOrder.status === 1 ? "Your coffee is brewing." : "Still with the kitchen — hang tight.");
        } else toast("Could not refresh status — please try again.");
      } catch (e) { toast("Could not refresh status — please try again."); }
      return;
    }
    if (S.lastOrder.status < 2) S.lastOrder.status++;
    save(); renderCheckout();
    toast(S.lastOrder.status >= 2 ? "Your order is ready at the counter." : "Brewing — almost there.");
  });
  $("#co-add-cal").addEventListener("click", () => {
    const now = new Date();
    const end = new Date(now.getTime() + 30 * 60000);
    downloadICS("kapediem-order.ics", [
      `DTSTART:${icsStamp(now)}`, `DTEND:${icsStamp(end)}`,
      `SUMMARY:Kapé Diem order ${o.code}`,
      `DESCRIPTION:${o.typeName} · ${money(o.total)} · ${o.when.replace(/\n/g, " ")}`,
      "LOCATION:2nd Floor\\, Door 1\\, Valles Building\\, Rizal Street\\, City of Mati",
    ]);
    toast("Calendar file downloaded.");
  });
  $("#co-new").addEventListener("click", () => {
    co.step = 1; co.name = ""; co.phone = ""; co.email = ""; co.address = "";
    renderCheckout(); window.scrollTo({ top: 0 });
  });
}

