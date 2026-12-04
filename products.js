// Demo catalog. Replace with data from your inventory system / API.
// Prices are in Rwandan Francs (RWF).
window.CATEGORIES = [
  { id: "fresh",     name: "Fresh Produce",     icon: "🥬", color: "#e6f4ea" },
  { id: "dairy",     name: "Dairy & Eggs",      icon: "🥛", color: "#e8f0fe" },
  { id: "meat",      name: "Meat & Fish",       icon: "🥩", color: "#fde8e8" },
  { id: "bakery",    name: "Bakery",            icon: "🍞", color: "#fdf1e2" },
  { id: "pantry",    name: "Pantry & Staples",  icon: "🍚", color: "#fff7d6" },
  { id: "drinks",    name: "Beverages",         icon: "🥤", color: "#e4f6f8" },
  { id: "household", name: "Household",         icon: "🧽", color: "#efe9fb" },
  { id: "beauty",    name: "Health & Beauty",   icon: "🧴", color: "#fde9f3" },
  { id: "baby",      name: "Baby",              icon: "🍼", color: "#eaf6ff" },
  { id: "electronics", name: "Electronics",     icon: "📺", color: "#eceff3" },
  { id: "home",      name: "Home & Kitchen",    icon: "🍳", color: "#f3efe8" },
];

window.PRODUCTS = [
  // Fresh
  { id: 1,  cat: "fresh", name: "Fresh Bananas (Imineke), per bunch", price: 1500, icon: "🍌", rating: 4.7, reviews: 312, badge: "Best seller" },
  { id: 2,  cat: "fresh", name: "Irish Potatoes, 5 kg bag", price: 3500, was: 4200, icon: "🥔", rating: 4.6, reviews: 201, badge: "Rollback" },
  { id: 3,  cat: "fresh", name: "Red Onions, 1 kg", price: 1200, icon: "🧅", rating: 4.4, reviews: 98 },
  { id: 4,  cat: "fresh", name: "Hass Avocados, pack of 4", price: 1000, icon: "🥑", rating: 4.8, reviews: 420, badge: "Popular pick" },
  { id: 5,  cat: "fresh", name: "Fresh Tomatoes, 1 kg", price: 1300, icon: "🍅", rating: 4.3, reviews: 150 },
  { id: 6,  cat: "fresh", name: "Pineapple, whole", price: 1200, icon: "🍍", rating: 4.7, reviews: 188 },
  { id: 7,  cat: "fresh", name: "Carrots, 1 kg", price: 900, icon: "🥕", rating: 4.5, reviews: 76 },
  { id: 8,  cat: "fresh", name: "Passion Fruit, 1 kg", price: 2500, was: 3000, icon: "🟣", rating: 4.6, reviews: 64, badge: "Rollback" },

  // Dairy
  { id: 9,  cat: "dairy", name: "Inyange Fresh Milk, 1 L", price: 1000, icon: "🥛", rating: 4.8, reviews: 530, badge: "Best seller" },
  { id: 10, cat: "dairy", name: "Plain Yoghurt, 500 ml", price: 1500, icon: "🥣", rating: 4.5, reviews: 140 },
  { id: 11, cat: "dairy", name: "Farm Eggs, tray of 30", price: 4800, was: 5400, icon: "🥚", rating: 4.7, reviews: 389, badge: "Rollback" },
  { id: 12, cat: "dairy", name: "Butter, salted 500 g", price: 5200, icon: "🧈", rating: 4.4, reviews: 57 },
  { id: 13, cat: "dairy", name: "Gouda Cheese, 250 g", price: 4500, icon: "🧀", rating: 4.6, reviews: 45 },

  // Meat & fish
  { id: 14, cat: "meat", name: "Beef Steak, 1 kg", price: 7500, icon: "🥩", rating: 4.5, reviews: 122 },
  { id: 15, cat: "meat", name: "Whole Chicken, approx. 1.5 kg", price: 8000, icon: "🍗", rating: 4.6, reviews: 201, badge: "Popular pick" },
  { id: 16, cat: "meat", name: "Tilapia, whole, 1 kg", price: 6500, icon: "🐟", rating: 4.4, reviews: 88 },
  { id: 17, cat: "meat", name: "Beef Sausages, 500 g", price: 4000, was: 4600, icon: "🌭", rating: 4.2, reviews: 73, badge: "Rollback" },

  // Bakery
  { id: 18, cat: "bakery", name: "White Sliced Bread, 600 g", price: 1500, icon: "🍞", rating: 4.5, reviews: 260, badge: "Best seller" },
  { id: 19, cat: "bakery", name: "Butter Croissants, 4 pack", price: 3000, icon: "🥐", rating: 4.7, reviews: 95 },
  { id: 20, cat: "bakery", name: "Chocolate Birthday Cake, 1 kg", price: 15000, icon: "🎂", rating: 4.8, reviews: 61 },
  { id: 21, cat: "bakery", name: "Brown Bread, whole wheat", price: 1800, icon: "🥖", rating: 4.4, reviews: 77 },

  // Pantry
  { id: 22, cat: "pantry", name: "Long Grain Rice, 5 kg", price: 7500, was: 8500, icon: "🍚", rating: 4.6, reviews: 330, badge: "Rollback" },
  { id: 23, cat: "pantry", name: "Maize Flour (Kawunga), 2 kg", price: 1800, icon: "🌽", rating: 4.5, reviews: 210 },
  { id: 24, cat: "pantry", name: "Vegetable Cooking Oil, 3 L", price: 8500, icon: "🫗", rating: 4.5, reviews: 175 },
  { id: 25, cat: "pantry", name: "Red Beans, 1 kg", price: 1400, icon: "🫘", rating: 4.6, reviews: 142 },
  { id: 26, cat: "pantry", name: "Sugar, 2 kg", price: 3000, icon: "🧂", rating: 4.4, reviews: 99 },
  { id: 27, cat: "pantry", name: "Spaghetti, 500 g", price: 1100, icon: "🍝", rating: 4.3, reviews: 66 },
  { id: 28, cat: "pantry", name: "Rwandan Arabica Coffee, ground 250 g", price: 5500, icon: "☕", rating: 4.9, reviews: 287, badge: "Made in Rwanda" },
  { id: 29, cat: "pantry", name: "Rwanda Black Tea, 100 bags", price: 3500, icon: "🍵", rating: 4.7, reviews: 158, badge: "Made in Rwanda" },

  // Drinks
  { id: 30, cat: "drinks", name: "Mineral Water, 6 × 1.5 L", price: 3600, icon: "💧", rating: 4.6, reviews: 240 },
  { id: 31, cat: "drinks", name: "Orange Juice, 1 L", price: 2800, icon: "🧃", rating: 4.3, reviews: 81 },
  { id: 32, cat: "drinks", name: "Soda, 12 × 300 ml", price: 6000, was: 7000, icon: "🥤", rating: 4.5, reviews: 190, badge: "Rollback" },
  { id: 33, cat: "drinks", name: "Red Wine, 750 ml", price: 12000, icon: "🍷", rating: 4.4, reviews: 39 },

  // Household
  { id: 34, cat: "household", name: "Laundry Detergent Powder, 2 kg", price: 5500, icon: "🧺", rating: 4.5, reviews: 115 },
  { id: 35, cat: "household", name: "Toilet Paper, 10 rolls", price: 4500, was: 5200, icon: "🧻", rating: 4.6, reviews: 310, badge: "Rollback" },
  { id: 36, cat: "household", name: "Dishwashing Liquid, 750 ml", price: 2200, icon: "🧽", rating: 4.4, reviews: 70 },
  { id: 37, cat: "household", name: "Charcoal, 10 kg bag", price: 6000, icon: "🪨", rating: 4.2, reviews: 44 },

  // Beauty
  { id: 38, cat: "beauty", name: "Body Lotion, 400 ml", price: 4200, icon: "🧴", rating: 4.5, reviews: 132 },
  { id: 39, cat: "beauty", name: "Toothpaste, 2 pack", price: 2500, icon: "🪥", rating: 4.6, reviews: 98 },
  { id: 40, cat: "beauty", name: "Bar Soap, 6 pack", price: 3000, icon: "🧼", rating: 4.4, reviews: 87 },

  // Baby
  { id: 41, cat: "baby", name: "Baby Diapers, size 3, 60 count", price: 16500, was: 18500, icon: "👶", rating: 4.7, reviews: 205, badge: "Rollback" },
  { id: 42, cat: "baby", name: "Baby Wipes, 3 × 72", price: 5000, icon: "🧻", rating: 4.6, reviews: 120 },
  { id: 43, cat: "baby", name: "Infant Formula, 400 g", price: 9800, icon: "🍼", rating: 4.5, reviews: 76 },

  // Electronics
  { id: 44, cat: "electronics", name: "43\" Smart LED TV", price: 320000, was: 365000, icon: "📺", rating: 4.5, reviews: 58, badge: "Rollback" },
  { id: 45, cat: "electronics", name: "Bluetooth Speaker", price: 35000, icon: "🔊", rating: 4.3, reviews: 41 },
  { id: 46, cat: "electronics", name: "Power Bank, 20 000 mAh", price: 25000, icon: "🔋", rating: 4.4, reviews: 92 },

  // Home & kitchen
  { id: 47, cat: "home", name: "Non-stick Frying Pan, 28 cm", price: 18000, icon: "🍳", rating: 4.5, reviews: 63 },
  { id: 48, cat: "home", name: "Electric Kettle, 1.7 L", price: 22000, was: 26000, icon: "🫖", rating: 4.6, reviews: 110, badge: "Rollback" },
  { id: 49, cat: "home", name: "Cotton Bath Towel, 2 pack", price: 12000, icon: "🛁", rating: 4.4, reviews: 37 },
  { id: 50, cat: "home", name: "Plastic Storage Containers, 5 set", price: 9000, icon: "🥡", rating: 4.3, reviews: 52 },
];

window.STORES = [
  "Simba City Centre",
  "Simba Kimironko",
  "Simba Kicukiro",
  "Simba Gacuriro",
  "Simba Remera",
  "Simba Nyamirambo",
];
