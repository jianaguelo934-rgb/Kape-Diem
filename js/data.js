"use strict";

let MENU = [
  /* ----------------------------- Espresso ----------------------------- */
  { id: "espresso", name: "Espresso", category: "Espresso", price: 110,
    desc: "Smooth, comforting, and made just for you.", ingredients: "Freshly ground espresso beans, water",
    notes: "Dairy-free option" },
  { id: "americano", name: "Americano", category: "Espresso", price: 120,
    desc: "Clean and straightforward, with a gentle finish.", ingredients: "Espresso, hot water" },
  { id: "cortado", name: "Cortado", category: "Espresso", price: 140,
    desc: "Equal parts espresso and silky steamed milk, in a small glass.", ingredients: "Double espresso, steamed milk" },
  { id: "flat-white", name: "Flat White", category: "Espresso", price: 155,
    desc: "Velvety microfoam over a double shot. Quietly rich.", ingredients: "Espresso, steamed milk, fine milk foam" },
  { id: "cafe-latte", name: "Café Latte", category: "Espresso", price: 150,
    desc: "Mellow, milky, and easy to love.", ingredients: "Espresso, steamed milk, milk foam" },

  /* ----------------------------- Pour Over ---------------------------- */
  { id: "benguet-pour-over", name: "Pour Over · Single-Origin Benguet", category: "Pour Over", price: 175,
    desc: "A thoughtful cup from Philippine highlands.", ingredients: "Single-origin Benguet arabica coffee, water",
    notes: "Also served as Pour Over of the Day" },
  { id: "sagada-pour-over", name: "Sagada Highlands", category: "Pour Over", price: 185,
    desc: "Bright and gently floral, brewed slow.", ingredients: "Sagada arabica coffee, water" },
  { id: "barako-pour-over", name: "Kapeng Barako Pour Over", category: "Pour Over", price: 165,
    desc: "Bold Batangas barako, mellowed by the pour-over.", ingredients: "Batangas barako (liberica) coffee, water" },

  /* -------------------------- Signature Drinks ------------------------- */
  { id: "spanish-latte", name: "Spanish Latte", category: "Signature Drinks", price: 165,
    desc: "A little Spanish inspiration, a proudly local heart. Our house espresso meets silky milk and a slow swirl of condensed sweetness.",
    ingredients: "House espresso, whole milk, sweetened condensed milk",
    notes: "Chocolatey · Nutty · Caramel", rating: "4.9", reviews: 48 },
  { id: "panutsa-latte", name: "Salted Caramel Panutsa Latte", category: "Signature Drinks", price: 175,
    desc: "House espresso softened with panutsa caramel and a whisper of salt.", ingredients: "Espresso, fresh milk, panutsa syrup, sea salt" },
  { id: "pandan-cold-brew", name: "Pandan Cream Cold Brew", category: "Signature Drinks", price: 180,
    desc: "Steeped overnight, finished with a soft pandan cream.", ingredients: "Cold brew coffee, pandan cream (cream, milk, sugar), ice" },
  { id: "house-blend-latte", name: "Kapé Diem House Blend Latte", category: "Signature Drinks", price: 170,
    desc: "Our everyday blend, made the way we like it at the counter.", ingredients: "House-blend espresso, steamed milk, milk foam" },

  /* ------------------------------ Non-Coffee --------------------------- */
  { id: "ube-latte", name: "Ube Latte", category: "Non-Coffee", price: 160,
    desc: "Purple, creamy, and unmistakably Filipino.", ingredients: "Ube halaya (purple yam jam), fresh milk, sugar, vanilla extract",
    notes: "Made with local ube" },
  { id: "ube-milk", name: "Ube Milk", category: "Non-Coffee", price: 150,
    desc: "Gentle ube sweetness in cold milk.", ingredients: "Ube halaya (purple yam jam), cold fresh milk, sugar, ice" },
  { id: "hot-tsokolate", name: "Hot Tsokolate (tablea)", category: "Non-Coffee", price: 145,
    desc: "Thick, dark tablea cacao, the slow-afternoon way.", ingredients: "Tablea (pure cacao tablets), fresh milk, sugar" },
  { id: "matcha-latte", name: "Matcha Latte", category: "Non-Coffee", price: 160,
    desc: "Stone-ground matcha whisked into creamy milk.", ingredients: "Ceremonial matcha green tea powder, fresh milk, water" },
  { id: "calamansi-soda", name: "Calamansi Honey Soda", category: "Non-Coffee", price: 130,
    desc: "Bright calamansi, wild honey, and a lively sparkle.", ingredients: "Calamansi juice, honey, sparkling water" },
  { id: "calamansi-cold-brew", name: "Calamansi Cold Brew", category: "Non-Coffee", price: 160,
    desc: "Cold brew lifted with calamansi brightness.", ingredients: "Cold brew coffee, calamansi juice, honey, sparkling water, ice" },

  /* ------------------------------- Pastries ---------------------------- */
  { id: "almond-croissant", name: "Almond Croissant", category: "Pastries", price: 130,
    desc: "Buttery, flaky, baked fresh. Best with your favorite brew.", ingredients: "Wheat flour, butter, yeast, milk, sugar, salt, eggs, almonds, almond frangipane (almonds, butter, sugar, eggs)",
    badge: "Best Seller", notes: "Contains dairy" },
  { id: "ube-pandesal", name: "Ube Cheese Pandesal (2 pcs)", category: "Pastries", price: 95,
    desc: "Soft, warm, and just sweet enough.", ingredients: "Wheat flour, ube halaya, cheese, milk, butter, egg, yeast, sugar, salt, breadcrumbs" },
  { id: "ensaymada", name: "Ensaymada", category: "Pastries", price: 85,
    desc: "Feather-soft brioche with buttery sugar on top.", ingredients: "Wheat flour, eggs, butter, milk, yeast, sugar, salt, grated queso (edam cheese)" },
  { id: "banana-bread", name: "Banana Bread (saba)", category: "Pastries", price: 105,
    desc: "Saba banana, toasted edges, tender middle.", ingredients: "Saba banana, wheat flour, eggs, butter, sugar, baking soda, cinnamon, vanilla extract, salt" },
  { id: "calamansi-bar", name: "Calamansi Bar", category: "Pastries", price: 100,
    desc: "Tangy-sweet, with a crumbly shortbread base.", ingredients: "Calamansi juice and zest, wheat flour, eggs, butter, sugar, salt" },

  /* --------------------------- Local Favorites ------------------------- */
  { id: "barako-brew", name: "Barako Brew", category: "Local Favorites", price: 150,
    desc: "Bold liberty coffee from Batangas, brewed strong and true.", ingredients: "Batangas barako coffee, water",
    notes: "Made with local beans" },
  { id: "barako-pendesal", name: "Barako Brew with Pandesal", category: "Local Favorites", price: 180,
    desc: "The classic merienda pairing, Kapé Diem style.", ingredients: "Batangas barako coffee, water; pandesal (wheat flour, yeast, sugar, oil, salt, milk, breadcrumbs)" },
  { id: "tuba-brew", name: "Kapeng Tubâ-style Sweet Brew", category: "Local Favorites", price: 140,
    desc: "Brewed coffee sweetened the slow way, with coconut sugar.", ingredients: "Brewed barako coffee, coconut sugar (panutsa)" },
  { id: "tablea-affogato", name: "Tablea Affogato", category: "Local Favorites", price: 165,
    desc: "A shot of espresso poured over tablea and vanilla ice cream.", ingredients: "Vanilla ice cream, espresso, tablea cacao (pure cacao tablets, sugar)" },
  { id: "kesong-puti-toast", name: "Kesong Puti Toast", category: "Local Favorites", price: 135,
    desc: "Grilled kesong puti on thick-cut bread, kissed with butter.", ingredients: "Sliced loaf bread, kesong puti (fresh carabao-milk cheese), butter" },
];

const FAVORITE_IDS = ["spanish-latte", "barako-brew", "ube-latte", "benguet-pour-over", "calamansi-cold-brew"];

const PAIN_OPTIONS = [
  { id: "size", label: "Size", choices: [
    { id: "small", label: "Small", delta: 0 },
    { id: "medium", label: "Medium", delta: 20, deltaLabel: "+₱20" },
    { id: "large", label: "Large", delta: 35, deltaLabel: "+₱35" },
  ]},
  { id: "milk", label: "Milk", choices: [
    { id: "whole", label: "Whole milk" },
    { id: "oat", label: "Oat", delta: 30, deltaLabel: "+₱30" },
    { id: "almond", label: "Almond", delta: 30, deltaLabel: "+₱30" },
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
    { id: "shot", label: "Extra shot", delta: 35, deltaLabel: "+₱35" },
    { id: "vanilla", label: "Vanilla", delta: 20, deltaLabel: "+₱20" },
    { id: "panutsa", label: "Panutsa syrup", delta: 20, deltaLabel: "+₱20" },
  ]},
];

const SEATING = [
  { id: "window", name: "Window nook", desc: "Natural light" },
  { id: "communal", name: "Communal table", desc: "Meet & mingle" },
  { id: "cozy", name: "Cozy corner", desc: "Soft seats" },
  { id: "quiet", name: "Quiet work zone", desc: "Outlets · Wi-Fi" },
];

const TIME_SLOTS = [
  { group: "Morning", times: ["8:00 AM", "9:00 AM", "10:00 AM"] },
  { group: "Afternoon", times: ["1:00 PM", "2:00 PM", "3:00 PM"] },
  { group: "Evening", times: ["5:00 PM", "6:00 PM", "7:00 PM"] },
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
  for (let i = 0; i < 3; i++) {
    opts.push(fmtTime(t));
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
  { id: "pastry", name: "Free pastry", points: 250, desc: "Any pastry from the counter, up to ₱130." },
  { id: "drink", name: "Free drink", points: 400, desc: "One handcrafted drink, up to ₱180." },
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


/* Real photos (Unsplash). Category-based so every menu item gets a fitting image. */
const PHOTOS = {
  latte: "https://images.unsplash.com/photo-1541167760496-1628856ab772?q=80&w=900&auto=format&fit=crop",
  cup: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?q=80&w=900&auto=format&fit=crop",
  pour: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?q=80&w=900&auto=format&fit=crop",
  tea: "https://images.unsplash.com/photo-1544787219-7f47ccb76574?q=80&w=900&auto=format&fit=crop",
  pastry: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?q=80&w=900&auto=format&fit=crop",
  bread: "https://images.unsplash.com/photo-1509440159596-0249088772ff?q=80&w=900&auto=format&fit=crop",
  beans: "https://images.unsplash.com/photo-1447933601403-0c6688de566e?q=80&w=900&auto=format&fit=crop",
};
function itemPhoto(item) {
  if (!item) return PHOTOS.latte;
  if (item.photo) return item.photo;
  if (item.id === "barako-brew") return PHOTOS.beans;
  if (item.category === "Pastries") return item.id === "almond-croissant" ? PHOTOS.pastry : PHOTOS.bread;
  if (item.category === "Non-Coffee") return PHOTOS.tea;
  if (item.category === "Pour Over") return PHOTOS.pour;
  if (item.category === "Espresso") return PHOTOS.cup;
  return PHOTOS.latte;
}
