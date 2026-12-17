"use strict";

/* ==========================================================================
   Kapé Diem · menu & catalog data
   Menu, prices and categories mirrored from the café's printed menu.
   ========================================================================== */

let MENU = [
  /* ------------------------------ Coffee ------------------------------ */
  { id: "americano", name: "Americano", category: "Coffee", price: 110,
    desc: "Clean and straightforward, hot or over ice.", ingredients: "Espresso, hot water (iced: cold water, ice)",
    notes: "Hot ₱110 · Iced ₱125" },
  { id: "latte", name: "Latte", category: "Coffee", price: 125,
    desc: "Silky steamed milk over a smooth espresso.", ingredients: "Espresso, steamed milk" },
  { id: "cappuccino", name: "Cappuccino", category: "Coffee", price: 125,
    desc: "Espresso with a thick cap of velvety foam.", ingredients: "Espresso, steamed milk, milk foam" },
  { id: "spanish-latte", name: "Spanish Latte", category: "Coffee", price: 149,
    desc: "A little Spanish inspiration: espresso, milk, and a swirl of condensed sweetness.", ingredients: "Espresso, milk, sweetened condensed milk" },
  { id: "mocha", name: "Mocha", category: "Coffee", price: 155,
    desc: "Espresso meets chocolate in a comforting cup.", ingredients: "Espresso, milk, chocolate sauce" },
  { id: "salted-caramel", name: "Salted Caramel", category: "Coffee", price: 155,
    desc: "Sweet caramel with a whisper of sea salt.", ingredients: "Espresso, milk, salted caramel sauce" },

  /* --------------------------- Signature drinks ------------------------ */
  { id: "seasalt-cream-latte", name: "Seasalt Cream Latte", category: "Signature Drinks", price: 169,
    desc: "Our signature cup: espresso under a soft sea-salt cream.", ingredients: "Espresso, milk, sea-salt cream" },
  { id: "mocha-madness", name: "Mocha Madness", category: "Signature Drinks", price: 179,
    desc: "For serious chocolate-coffee lovers.", ingredients: "Espresso, milk, chocolate, whipped cream" },

  /* ----------------------------- Non-coffee ---------------------------- */
  { id: "chocolate", name: "Chocolate", category: "Non-Coffee", price: 145,
    desc: "Rich drinking chocolate, hot or iced.", ingredients: "Cocoa, milk, sugar" },
  { id: "strawberry", name: "Strawberry", category: "Non-Coffee", price: 145,
    desc: "Sweet strawberry in creamy milk.", ingredients: "Strawberry, milk, sugar" },
  { id: "ube", name: "Ube", category: "Non-Coffee", price: 145,
    desc: "Creamy ube, unmistakably Filipino.", ingredients: "Ube halaya, milk, sugar" },
  { id: "ube-mango-oat", name: "Ube Mango (oat)", category: "Non-Coffee", price: 165,
    desc: "Ube and mango blended with oat milk.", ingredients: "Ube halaya, mango, oat milk" },

  /* ------------------------------- Matcha ------------------------------ */
  { id: "regular-matcha", name: "Regular Matcha", category: "Matcha", price: 169,
    desc: "Ceremonial matcha whisked with oat milk.",
    ingredients: "Ceremonial matcha, oat milk", notes: "Ceremonial · oat milk · sweet, grassy" },
  { id: "pink-matcha-strawberry", name: "Pink Matcha Strawberry Latte", category: "Matcha", price: 169,
    desc: "Matcha layered with strawberry milk.",
    ingredients: "Matcha, strawberry, oat milk", notes: "Strawberry · oat milk · sweet, creamy, fruity" },
  { id: "campfire-cloud", name: "Campfire Cloud", category: "Matcha", price: 179,
    desc: "Matcha crowned with toasted marshmallow.",
    ingredients: "Matcha, toasted marshmallow, oat milk", notes: "Toasted marshmallow · oat milk · smoky, sweet, creamy, light" },
  { id: "mango-matcha", name: "Mango Matcha", category: "Matcha", price: 189,
    desc: "Mango and matcha, tropical and bright.",
    ingredients: "Mango, matcha, oat milk", notes: "Mango · matcha · oat milk · fruity, sweet, tropical" },

  /* -------------------------------- Soda ------------------------------- */
  { id: "granny-passion-fizz", name: "Granny Passion Fizz", category: "Soda", price: 139,
    desc: "Green apple and passion fruit, fizzy and bright.", ingredients: "Green apple, passion fruit, soda water" },
  { id: "granny-cucumber", name: "Granny Cucumber", category: "Soda", price: 139,
    desc: "Crisp cucumber with a green-apple lift.", ingredients: "Green apple, cucumber, soda water", notes: "Zesty, refreshing" },
  { id: "tropical-tang", name: "Tropical Tang", category: "Soda", price: 139,
    desc: "Pineapple and lime over sparkling water.", ingredients: "Pineapple, lime, soda water", notes: "Tropical" },

  /* ----------------------------- Rice meals ---------------------------- */
  { id: "fried-chicken-wings", name: "Fried Chicken Wings", category: "Rice Meals", price: 169,
    desc: "Crispy wings served with rice.", ingredients: "Chicken wings, rice, soy-garlic glaze" },
  { id: "chicken-ala-king", name: "Chicken Ala King", category: "Rice Meals", price: 169,
    desc: "Chicken in a creamy sauce over rice.", ingredients: "Chicken, cream sauce, bell pepper, rice" },
  { id: "garlic-beef-tapa", name: "Garlic Beef Tapa", category: "Rice Meals", price: 239,
    desc: "Sweet-savory beef tapa with garlic rice.", ingredients: "Beef tapa, garlic rice, egg" },

  /* --------------------------- Pasta & sides --------------------------- */
  { id: "chicken-poppers", name: "Chicken Poppers", category: "Pasta & Sides", price: 149,
    desc: "Bite-size crispy chicken with dip.", ingredients: "Breaded chicken poppers, dipping sauce" },
  { id: "plain-fries", name: "Plain Fries", category: "Pasta & Sides", price: 85,
    desc: "Golden fries, simply salted.", ingredients: "Potato fries, salt" },
  { id: "nachos", name: "Nachos", category: "Pasta & Sides", price: 95,
    desc: "Crunchy corn chips with cheese.", ingredients: "Corn chips, cheese sauce" },
  { id: "sour-cream-fries", name: "Sour Cream Fries", category: "Pasta & Sides", price: 95,
    desc: "Fries with tangy sour cream.", ingredients: "Potato fries, sour cream" },
  { id: "cheezy-overload-fries", name: "Cheezy Overload Fries", category: "Pasta & Sides", price: 105,
    desc: "Fries buried in cheese sauce.", ingredients: "Potato fries, cheese sauce, grated cheese" },
  { id: "creamy-bacon-carbonara", name: "Creamy Bacon Carbonara", category: "Pasta & Sides", price: 169,
    desc: "Creamy pasta with smoky bacon.", ingredients: "Pasta, cream sauce, bacon, cheese" },
  { id: "shrimp-aglio-eglio", name: "Shrimp Aglio Eglio", category: "Pasta & Sides", price: 179,
    desc: "Garlicky pasta tossed with shrimp.", ingredients: "Pasta, shrimp, garlic, chili flakes, olive oil" },

  /* ----------------------------- Sandwiches ---------------------------- */
  { id: "egg-sandwich", name: "Egg Sandwich", category: "Sandwiches", price: 89,
    desc: "Simple, comforting egg on bread.", ingredients: "Bread, egg, mayonnaise" },
  { id: "ham-cheese-sandwich", name: "Ham & Cheese", category: "Sandwiches", price: 129,
    desc: "The classic pairing.", ingredients: "Bread, ham, cheese" },
  { id: "cheezy-tuna-stack", name: "Cheezy Tuna Stack", category: "Sandwiches", price: 129,
    desc: "Tuna with melted cheese.", ingredients: "Bread, tuna, cheese" },

  /* ------------------------------ Croffles ----------------------------- */
  { id: "classic-croffle", name: "Classic Croffle", category: "Croffles", price: 145,
    desc: "Croissant-meets-waffle, baked fresh.", ingredients: "Croffle dough (wheat flour, butter, sugar, yeast), butter, sugar" },
  { id: "oreo-croffle", name: "Oreo Croffle", category: "Croffles", price: 155,
    desc: "Crushed cookies and cream on a warm croffle.", ingredients: "Croffle, Oreo crumbs, cream" },
  { id: "nutella-alcapone", name: "Nutella Alcapone", category: "Croffles", price: 169,
    desc: "Hazelnut chocolate with biscuit topping.", ingredients: "Croffle, Nutella, biscuit topping" },
  { id: "ham-cheese-croffle", name: "Ham & Cheese Croffle", category: "Croffles", price: 169,
    desc: "Savory ham and cheese in a crisp croffle.", ingredients: "Croffle, ham, cheese" },
  { id: "choco-overload-croffle", name: "Choco Overload", category: "Croffles", price: 189,
    desc: "Chocolate on chocolate.", ingredients: "Croffle, chocolate sauce, chocolate chips" },
];

const FAVORITE_IDS = ["spanish-latte", "seasalt-cream-latte", "mango-matcha", "ube-mango-oat", "salted-caramel"];

const PAIN_OPTIONS = [
  { id: "milk", label: "Milk", choices: [
    { id: "whole", label: "Whole milk" },
    { id: "oat", label: "Oat milk", delta: 39, deltaLabel: "+₱39" },
  ]},
  { id: "temp", label: "Temperature", choices: [
    { id: "hot", label: "Hot" }, { id: "iced", label: "Iced" },
  ]},
  { id: "sweetness", label: "Sweetness", choices: [
    { id: "0", label: "0% · Unsweetened" }, { id: "25", label: "25% · Just a little" },
    { id: "50", label: "50% · Balanced" }, { id: "75", label: "75% · Sweet" },
    { id: "100", label: "100% · Classic" },
  ]},
  { id: "extras", label: "Extras", multi: true, choices: [
    { id: "shot", label: "Double espresso shot", delta: 49, deltaLabel: "+₱49" },
    { id: "icecream", label: "Ice cream scoop", delta: 25, deltaLabel: "+₱25" },
    { id: "syrup", label: "Sauce / syrup (70ml)", delta: 15, deltaLabel: "+₱15" },
    { id: "water", label: "Bottled water (350ml)", delta: 20, deltaLabel: "+₱20" },
  ]},
];

const SEATING = [
  { id: "window", name: "Window nook", desc: "Natural light" },
  { id: "communal", name: "Communal table", desc: "Meet & mingle" },
  { id: "cozy", name: "Cozy corner", desc: "Soft seats" },
  { id: "quiet", name: "Quiet work zone", desc: "Outlets · Wi-Fi" },
];

const TIME_SLOTS = [
  { group: "Morning", times: ["10:00 AM", "11:00 AM"] },
  { group: "Afternoon", times: ["1:00 PM", "2:00 PM", "3:00 PM", "4:00 PM"] },
  { group: "Evening", times: ["5:00 PM", "6:00 PM", "7:00 PM", "8:00 PM", "9:00 PM"] },
];

const ORDER_TYPES = [
  { id: "pickup", name: "Pickup", desc: "Collect at our Rizal Street counter." },
  { id: "dinein", name: "Dine-in", desc: "We’ll bring it to your table." },
  { id: "delivery", name: "Delivery", desc: "Within our neighborhood, from ₱49." },
];
function pickupTimeOptions() {
  const opts = ["ASAP ~10 min"];
  const t = new Date(Date.now() + 15 * 60000);
  t.setMinutes(Math.ceil(t.getMinutes() / 15) * 15, 0, 0);
  // only offer slots inside our 10AM–10PM hours (last pickup 9:30PM)
  const withinHours = (d) => d.getHours() >= 10 &&
    (d.getHours() < 21 || (d.getHours() === 21 && d.getMinutes() <= 30));
  for (let i = 0; i < 3; i++) {
    if (withinHours(t)) opts.push(fmtTime(t));
    t.setMinutes(t.getMinutes() + 15);
  }
  return opts;
}

const PAYMENTS = [
  { id: "gcash", name: "GCash", desc: "Pay securely with your GCash wallet." },
  { id: "maya", name: "Maya", desc: "Your everyday wallet, welcome here." },
  { id: "card", name: "Credit / Debit card", desc: "Visa and Mastercard accepted." },
  { id: "cash", name: "Cash on pickup", desc: "Pay at the counter when you arrive." },
];

function cashPaymentLabel(type) {
  if (type === "delivery") return { name: "Cash on delivery", desc: "Pay when your order arrives." };
  if (type === "dinein") return { name: "Cash at the counter", desc: "Pay at the counter when you’re ready." };
  return { name: "Cash on pickup", desc: "Pay at the counter when you arrive." };
}

const REWARDS = [
  { id: "pastry", name: "Free croffle", points: 250, desc: "Any croffle from the counter, up to ₱145." },
  { id: "drink", name: "Free drink", points: 400, desc: "One handcrafted drink, up to ₱189." },
  { id: "birthday", name: "Birthday treat", points: null, desc: "A slice of something sweet during your birthday month.", lockedLabel: "Available in your birthday month", lockedNote: "Add your birthday at the counter." },
  { id: "tote", name: "Kapé Diem tote", points: 650, desc: "Your daily carry, with a little coffee soul." },
  { id: "mug", name: "Everyday ceramic mug", points: 800, desc: "Bring a corner of Kapé Diem home." },
];

const FAQS = [
  { q: "Where is Kapé Diem located?", a: "We’re on Rizal Street in Mati City, Davao Oriental — 2nd Floor, Door 1, Valles Building, right in front of PNB Mati." },
  { q: "Is Kapé Diem open late?", a: "Yes — we’re open daily from 10:00 AM to 10:00 PM, so you can drop by for coffee well into the evening." },
  { q: "What is Kapé Diem's rating?", a: "Guests rate us 5 out of 5 stars — small café, big hearts. Thank you, Mati!" },
  { q: "What is Kapé Diem's phone number?", a: "You can reach us at +63 930 021 4475 — call for reservations, group bookings, or to-go orders." },
];

/* Real photos (Unsplash), one distinct image per product so every item is
   easy to tell apart. Verified to load; category fallback for custom items. */
const PHOTOS = {
  coffee_cup: "assets/menu/coffee_cup.jpg",
  coffee_latte: "assets/menu/coffee_latte.jpg",
  coffee_pour: "assets/menu/coffee_pour.jpg",
  coffee_3: "assets/menu/coffee_3.jpg",
  coffee_4: "assets/menu/coffee_4.jpg",
  coffee_5: "assets/menu/coffee_5.jpg",
  coffee_6: "assets/menu/coffee_6.jpg",
  coffee_iced: "assets/menu/coffee_iced.jpg",
  tea: "assets/menu/tea.jpg",
  chocolate: "assets/menu/chocolate.jpg",
  smoothie: "assets/menu/smoothie.jpg",
  strawberry: "assets/menu/strawberry.jpg",
  ube: "assets/menu/ube.jpg",
  matcha_1: "assets/menu/matcha_1.jpg",
  matcha_2: "assets/menu/matcha_2.jpg",
  matcha_3: "assets/menu/matcha_3.jpg",
  soda_1: "assets/menu/soda_1.jpg",
  soda_2: "assets/menu/soda_2.jpg",
  soda_3: "assets/menu/soda_3.jpg",
  rice_1: "assets/menu/rice_1.jpg",
  rice_2: "assets/menu/rice_2.jpg",
  rice_3: "assets/menu/rice_3.jpg",
  wings: "assets/menu/wings.jpg",
  pasta_1: "assets/menu/pasta_1.jpg",
  pasta_2: "assets/menu/pasta_2.jpg",
  fries_1: "assets/menu/fries_1.jpg",
  fries_2: "assets/menu/fries_2.jpg",
  fries_3: "assets/menu/fries_3.jpg",
  nachos: "assets/menu/nachos.jpg",
  sandwich_1: "assets/menu/sandwich_1.jpg",
  sandwich_2: "assets/menu/sandwich_2.jpg",
  sandwich_3: "assets/menu/sandwich_3.jpg",
  croffle_1: "assets/menu/croffle_1.jpg",
  croffle_2: "assets/menu/croffle_2.jpg",
  croffle_3: "assets/menu/croffle_3.jpg",
  croffle_4: "assets/menu/croffle_4.jpg",
  croffle_5: "assets/menu/croffle_5.jpg",
};

/* One distinct photo per product. */
const PHOTO_BY_ID = {
  americano: PHOTOS.coffee_cup,
  latte: PHOTOS.coffee_latte,
  cappuccino: PHOTOS.coffee_3,
  "spanish-latte": PHOTOS.coffee_5,
  mocha: PHOTOS.coffee_4,
  "salted-caramel": PHOTOS.coffee_6,
  "seasalt-cream-latte": PHOTOS.coffee_iced,
  "mocha-madness": PHOTOS.coffee_pour,
  chocolate: PHOTOS.chocolate,
  strawberry: PHOTOS.strawberry,
  ube: PHOTOS.ube,
  "ube-mango-oat": PHOTOS.smoothie,
  "regular-matcha": PHOTOS.matcha_1,
  "pink-matcha-strawberry": PHOTOS.matcha_2,
  "campfire-cloud": PHOTOS.matcha_3,
  "mango-matcha": PHOTOS.tea,
  "granny-passion-fizz": PHOTOS.soda_1,
  "granny-cucumber": PHOTOS.soda_2,
  "tropical-tang": PHOTOS.soda_3,
  "fried-chicken-wings": PHOTOS.rice_1,
  "chicken-ala-king": PHOTOS.rice_2,
  "garlic-beef-tapa": PHOTOS.rice_3,
  "chicken-poppers": PHOTOS.wings,
  "plain-fries": PHOTOS.fries_1,
  nachos: PHOTOS.nachos,
  "sour-cream-fries": PHOTOS.fries_2,
  "cheezy-overload-fries": PHOTOS.fries_3,
  "creamy-bacon-carbonara": PHOTOS.pasta_1,
  "shrimp-aglio-eglio": PHOTOS.pasta_2,
  "egg-sandwich": PHOTOS.sandwich_1,
  "ham-cheese-sandwich": PHOTOS.sandwich_2,
  "cheezy-tuna-stack": PHOTOS.sandwich_3,
  "classic-croffle": PHOTOS.croffle_1,
  "oreo-croffle": PHOTOS.croffle_2,
  "nutella-alcapone": PHOTOS.croffle_3,
  "ham-cheese-croffle": PHOTOS.croffle_4,
  "choco-overload-croffle": PHOTOS.croffle_5,
};
function itemPhoto(item) {
  if (!item) return PHOTOS.coffee_latte;
  if (item.photo) return item.photo;
  if (PHOTO_BY_ID[item.id]) return PHOTO_BY_ID[item.id];
  // category fallback for products added later in admin
  if (item.category === "Sandwiches") return PHOTOS.sandwich_1;
  if (item.category === "Croffles") return PHOTOS.croffle_1;
  if (item.category === "Rice Meals") return PHOTOS.rice_1;
  if (item.category === "Matcha") return PHOTOS.matcha_1;
  if (item.category === "Soda") return PHOTOS.soda_1;
  if (item.category === "Pasta & Sides") return PHOTOS.pasta_1;
  if (item.category === "Non-Coffee") return PHOTOS.smoothie;
  if (item.category === "Coffee") return PHOTOS.coffee_cup;
  return PHOTOS.coffee_latte;
}
