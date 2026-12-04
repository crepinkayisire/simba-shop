import json, sys, re
src, out = sys.argv[1], sys.argv[2]
rows = json.load(open(src))['values'][1:]

# Sheet category -> (id, display name, icon, tile colour)
CAT = {
 "Food Products": ("food", "Food Products", "🍝", "#fff3c4"),
 "Vegetable and Fruits": ("fresh", "Vegetables & Fruits", "🥬", "#dff3e4"),
 "Non-Alcoholic Drinks": ("drinks", "Non-Alcoholic Drinks", "🧃", "#e4f6f8"),
 "Alcoholic Drinkings": ("alcohol", "Alcoholic Drinks", "🍷", "#f6e3ea"),
 "Cleaning and Sanitary": ("cleaning", "Cleaning & Sanitary", "🧽", "#efe9fb"),
 "Cosmetics": ("cosmetics", "Cosmetics", "🧴", "#fde9f3"),
 "Kitchenware": ("kitchen", "Kitchenware", "🍳", "#f3efe8"),
 "Electronics and Electrical Equipments": ("electronics", "Electronics & Electrical", "🔌", "#eceff3"),
 "Pet Care": ("pets", "Pet Care", "🐾", "#fdf1e2"),
 "Toys": ("toys", "Toys", "🧸", "#eaf6ff"),
 "Smoking and Cigarette": ("smoking", "Smoking & Cigarettes", "🚬", "#eeeeee"),
}
ORDER = list(dict.fromkeys(r[0] for r in rows))  # sheet order

# Tidy subcategory labels (the sheet's grouping is kept; only display text changes)
FIX = {
 "All Purpose Cleaners liquid deteregent And di": "All-Purpose Cleaners & Dishwashing Liquid",
 "Sprays Airfreshner & WC Block": "Air Fresheners & WC Blocks",
 "Laundry Soap And powder Detergents": "Laundry Soap & Detergent Powder",
 "Napkins, Servettes, tissue": "Napkins, Serviettes & Tissues",
 "Liquid soap Hand soap and Handwash": "Liquid Soap & Handwash",
 "Fabric Softner": "Fabric Softener", "kitchen tawel": "Kitchen Towels",
 "Wipes And cotton buds": "Wipes & Cotton Buds", "cloth towel And Sponges": "Cloths & Sponges",
 "Brooms/Brush": "Brooms & Brushes", "Shoe Polish \\Shoe Brush": "Shoe Polish & Brushes",
 "Shower jel": "Shower Gel", "Tooth Paste,Tooth Brush and mouth wash": "Toothpaste, Toothbrushes & Mouthwash",
 "Shampoo / Conditionr": "Shampoo & Conditioner", "Creams Cosmetics and scrub": "Creams & Scrubs",
 "After Shaves ,Shave foam and shaving material": "Shaving & Aftershave", "JELLY": "Petroleum Jelly", "MAKE UP": "Make-up",
 "Vodka,rum and Amarula": "Vodka, Rum & Amarula", "ALLUMINIUM PAPERS": "Aluminium Foil", "TEKAWAY BOX": "Takeaway Boxes",
 "Basins,Bucket,plastic container basket": "Basins, Buckets & Containers", "Mats kitchenware": "Kitchen Mats",
 "Othes Toys": "Toys", "Othes Electronics and Electrical": "Other Electrical", "ELECTRIC KETTLE": "Electric Kettles",
 "BLENDER": "Blenders", "toaster": "Toasters", "ALL KIND": "Pet Food & Supplies", "Othes Animal Foods": "Other Animal Food",
 "Bread Spread Chocolate or Hazelnet": "Chocolate & Hazelnut Spreads", "chewing Gum and Lollipops": "Chewing Gum & Lollipops",
 "Frozen Pork Beef poultry": "Frozen Pork, Beef & Poultry", "Chocolate powder Cocoa nescafe": "Cocoa & Instant Coffee",
 "Mayonaise / Ketchup / Mustard": "Mayonnaise, Ketchup & Mustard", "Margerine & butter cream": "Margarine & Butter Cream",
 "Flour and Compesite flour": "Flour & Composite Flour", "Sugar And Sweetner": "Sugar & Sweeteners",
 "CannedTuna,Sardine": "Canned Tuna & Sardines", "Canned Beef ,Chicken": "Canned Beef & Chicken",
 "Ground Nuts & other mixed NUts": "Groundnuts & Mixed Nuts", "Indomie,noddle": "Instant Noodles",
 "Syrups / Deserts": "Syrups & Desserts", "TEA": "Tea", "OATS": "Oats", "spice": "Spices", "sweet corn": "Sweet Corn",
 "sweet and candy": "Sweets & Candy", "Yeast and Baking powder": "Yeast & Baking Powder", "Salts": "Salt",
 "Baby Milk And Food": "Baby Milk & Food", "Baby Pampers": "Baby Diapers", "Lady Pads": "Sanitary Pads",
 "Others": "Other Kitchenware", "spoon": "Spoons", "knife": "Knives", "Irons": "Irons",
}
def label(s):
    if s in FIX: return FIX[s]
    s = re.sub(r"\s+and\s+", " & ", s.strip(), flags=re.I)
    return " ".join(w if (w.isupper() and len(w) <= 3) or w == "&" else w[:1].upper() + w[1:] for w in s.split())
def slug(s): return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")

# Picture placeholder per subcategory (until real photos exist)
ICONS = [("bread",'🍞'),("hazel",'🍫'),("biscuit",'🍪'),("chips",'🍟'),("tea",'🍵'),("cereal",'🥣'),("oat",'🥣'),
 ("pasta",'🍝'),("noodle",'🍜'),("indomie",'🍜'),("gum",'🍭'),("candy",'🍬'),("rice",'🍚'),("tomato",'🍅'),("spice",'🌶️'),
 ("pepper",'🌶️'),("frozen",'🍗'),("meat",'🥩'),("yoghurt",'🥛'),("milk",'🥛'),("dairy",'🥛'),("jam",'🍓'),("mayon",'🥫'),
 ("cocoa",'☕'),("coffee",'☕'),("chocolate",'🍫'),("olive",'🫒'),("oil",'🫗'),("cheese",'🧀'),("margerine",'🧈'),
 ("peanut",'🥜'),("nut",'🥜'),("flour",'🌾'),("sugar",'🍯'),("tuna",'🐟'),("canned",'🥫'),("salt",'🧂'),("vinegar",'🍶'),
 ("yeast",'🧁'),("mushroom",'🍄'),("syrup",'🍯'),("corn",'🌽'),("poultry",'🥚'),("baby milk",'🍼'),
 ("pampers",'👶'),("pads",'🌸'),("airfresh",'🌸'),("laundry",'🧺'),("softner",'🧺'),("napkin",'🧻'),("toilet",'🧻'),
 ("tawel",'🧻'),("wipes",'🧻'),("liquid soap",'🧼'),("sponge",'🧽'),("broom",'🧹'),("tooth picks",'🥢'),("shoe",'👞'),
 ("cleaner",'🧴'),("sanitary",'🧽'),("vegetable",'🥕'),("fruit",'🍎'),("shower",'🧼'),("soap",'🧼'),("tooth",'🪥'),
 ("shampoo",'🧴'),("deodorant",'🧴'),("hair food",'💆'),("shave",'🪒'),("make up",'💄'),("wine",'🍷'),("champagne",'🍾'),
 ("beer",'🍺'),("vodka",'🥃'),("whisk",'🥃'),("cognac",'🥃'),("gin",'🥃'),("glasses",'🥂'),("bottle",'🍶'),("pan",'🍳'),
 ("coffee pot",'☕'),("spoon",'🥄'),("knife",'🔪'),("cup",'☕'),("bucket",'🪣'),("jug",'🫗'),("tekaway",'🥡'),
 ("disposable",'🥡'),("blender",'🥤'),("kettle",'🫖'),("toaster",'🍞'),("dryer",'💨'),("iron",'👔'),("juice",'🧃'),
 ("soft drink",'🥤'),("water",'💧'),("energy",'⚡'),("toy",'🧸'),("animal",'🐾'),("all kind",'🐾'),("cigarette",'🚬')]
# Fresh produce: pick the picture from the product name (spellings as in the sheet)
PRODUCE = [("cabbege",'🥬'),("carrot",'🥕'),("cawpea",'🫘'),("beans",'🫛'),("choufreur",'🥦'),("cologete",'🥒'),
 ("egg plant",'🍆'),("garilic",'🧄'),("garlic",'🧄'),("ginger",'🫚'),("pilipli",'🌶️'),("red pepper",'🌶️'),("pepper",'🫑'),
 ("okla",'🫛'),("pumpkin",'🎃'),("onion",'🧅'),("rosmery",'🌿'),("tomato",'🍅'),("grape fruit",'🍊'),("lemon",'🍋'),
 ("mango",'🥭'),("papayo",'🍈'),("passion",'🟣'),("pineapple",'🍍'),("prime",'🟣'),("apple",'🍎'),("watermolen",'🍉')]
def icon(cat, sub, name=""):
    if cat == "Vegetable and Fruits":
        n = name.lower()
        for k, v in PRODUCE:
            if k in n: return v
    s = sub.lower()
    if cat == "Kitchenware" and s == "coffee pots": return "☕"
    for k, v in ICONS:
        if k in s: return v
    return CAT[cat][2]

subs = {}
products = []
for cat_name, sub_name, item_id, name, price, unit in (r[:6] for r in rows):
    cid = CAT[cat_name][0]
    sid = slug(label(sub_name))
    subs.setdefault(cid, {}); subs[cid].setdefault(sid, [label(sub_name), 0]); subs[cid][sid][1] += 1
    products.append({"id": int(item_id), "cat": cid, "sub": sid, "name": re.sub(r"\s+", " ", name).strip(),
                     "price": int(price.replace(",", "")), "unit": unit.strip(), "icon": icon(cat_name, sub_name, name)})

cats = []
for c in ORDER:
    cid, nm, ic, col = CAT[c]
    cats.append({"id": cid, "name": nm, "icon": ic, "color": col, "source": c,
                 "subs": [{"id": k, "name": v[0], "count": v[1]} for k, v in sorted(subs[cid].items(), key=lambda kv: -kv[1][1])]})

with open(out, "w") as f:
    f.write("// Generated from the Google Sheet \"Simba Supermarket Catalog (Dec 2026)\", Catalog tab.\n")
    f.write("// Do not edit by hand: re-run tools/build_catalog.py with a fresh export of the sheet.\n")
    f.write("// Prices are in Rwandan Francs (RWF). unit: Pcs = per piece, Kg = per kilogram, Pck = per pack, Bot = per bottle.\n")
    f.write("window.CATEGORIES = " + json.dumps(cats, ensure_ascii=False, indent=1) + ";\n\n")
    f.write("window.PRODUCTS = [\n" + ",\n".join(json.dumps(p, ensure_ascii=False, separators=(",", ":")) for p in products) + "\n];\n\n")
    f.write('window.STORES = [\n  "Simba City Centre",\n  "Simba Kimironko",\n  "Simba Kicukiro",\n  "Simba Gacuriro",\n  "Simba Remera",\n  "Simba Nyamirambo",\n];\n')
print(len(products), "products,", len(cats), "categories,", sum(len(c["subs"]) for c in cats), "subcategories")
for c in cats: print(c["id"], c["name"], sum(s["count"] for s in c["subs"]), [s["name"] for s in c["subs"]][:6])
