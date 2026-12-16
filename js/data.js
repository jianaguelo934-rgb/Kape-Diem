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
  coffee_cup: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?q=80&w=900&auto=format&fit=crop",
  coffee_latte: "https://images.unsplash.com/photo-1541167760496-1628856ab772?q=80&w=900&auto=format&fit=crop",
  coffee_pour: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?q=80&w=900&auto=format&fit=crop",
  coffee_3: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=900&auto=format&fit=crop",
  coffee_4: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?q=80&w=900&auto=format&fit=crop",
  coffee_5: "https://images.unsplash.com/photo-1572442388796-11668a67e53d?q=80&w=900&auto=format&fit=crop",
  coffee_6: "https://images.unsplash.com/photo-1521302080334-4bebac2763a6?q=80&w=900&auto=format&fit=crop",
  coffee_iced: "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?q=80&w=900&auto=format&fit=crop",
  tea: "https://images.unsplash.com/photo-1544787219-7f47ccb76574?q=80&w=900&auto=format&fit=crop",
  chocolate: "https://images.unsplash.com/photo-1542990253-0d0f5be5f0ed?q=80&w=900&auto=format&fit=crop",
  smoothie: "https://images.unsplash.com/photo-1553530666-ba11a7da3888?q=80&w=900&auto=format&fit=crop",
  strawberry: "https://images.unsplash.com/photo-1502741224143-90386d7f8c82?q=80&w=900&auto=format&fit=crop",
  ube: "https://images.unsplash.com/photo-1577805947697-89e18249d767?q=80&w=900&auto=format&fit=crop",
  matcha_1: "https://images.unsplash.com/photo-1515823064-d6e0c04616a7?q=80&w=900&auto=format&fit=crop",
  matcha_2: "https://images.unsplash.com/photo-1536256263959-770b48d82b0a?q=80&w=900&auto=format&fit=crop",
  matcha_3: "https://images.unsplash.com/photo-1582793988951-9aed5509eb97?q=80&w=900&auto=format&fit=crop",
  soda_1: "https://images.unsplash.com/photo-1544145945-f90425340c7e?q=80&w=900&auto=format&fit=crop",
  soda_2: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?q=80&w=900&auto=format&fit=crop",
  soda_3: "https://images.unsplash.com/photo-1497534446932-c925b458314e?q=80&w=900&auto=format&fit=crop",
  rice_1: "https://images.unsplash.com/photo-1512058564366-18510be2db19?q=80&w=900&auto=format&fit=crop",
  rice_2: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=900&auto=format&fit=crop",
  rice_3: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=900&auto=format&fit=crop",
  wings: "https://images.unsplash.com/photo-1527477396000-e27163b481c2?q=80&w=900&auto=format&fit=crop",
  pasta_1: "https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?q=80&w=900&auto=format&fit=crop",
  pasta_2: "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?q=80&w=900&auto=format&fit=crop",
  fries_1: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?q=80&w=900&auto=format&fit=crop",
  fries_2: "https://images.unsplash.com/photo-1518013431117-eb1465fa5752?q=80&w=900&auto=format&fit=crop",
  fries_3: "https://images.unsplash.com/photo-1630384060421-cb20d0e0649d?q=80&w=900&auto=format&fit=crop",
  nachos: "https://images.unsplash.com/photo-1513456852971-30c0b8199d4d?q=80&w=900&auto=format&fit=crop",
  sandwich_1: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?q=80&w=900&auto=format&fit=crop",
  sandwich_2: "https://images.unsplash.com/photo-1553909489-cd47e0907980?q=80&w=900&auto=format&fit=crop",
  sandwich_3: "https://images.unsplash.com/photo-1481070555726-e2fe8357725c?q=80&w=900&auto=format&fit=crop",
  croffle_1: "https://images.unsplash.com/photo-1562376552-0d160a2f238d?q=80&w=900&auto=format&fit=crop",
  croffle_2: "https://images.unsplash.com/photo-1504754524776-8f4f37790ca0?q=80&w=900&auto=format&fit=crop",
  croffle_3: "https://images.unsplash.com/photo-1598214886806-c87b84b7078b?q=80&w=900&auto=format&fit=crop",
  croffle_4: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?q=80&w=900&auto=format&fit=crop",
  croffle_5: "https://images.unsplash.com/photo-1464305795204-6f5bbfc7fb81?q=80&w=900&auto=format&fit=crop",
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
