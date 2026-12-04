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

# Short labels for the nav bar, tiles and cards (full names stay in the Departments menu)
SHORT = {"food": "Pantry", "fresh": "Fresh Produce", "drinks": "Drinks", "alcohol": "Wine & Spirits", "cleaning": "Household",
         "cosmetics": "Beauty", "kitchen": "Kitchen", "electronics": "Electronics", "pets": "Pets", "toys": "Toys", "smoking": "Tobacco"}
NAV_ORDER = ["fresh", "food", "drinks", "cleaning", "cosmetics", "alcohol", "kitchen", "electronics", "pets", "toys", "smoking"]

# Customer-facing spelling fixes in product names (whole words, case-insensitive). IDs and prices are untouched.
WORD_FIX = {"cabbege": "Cabbage", "cawpeas": "Cowpeas", "choufreur": "Cauliflower", "cologete": "Courgette", "garilic": "Garlic",
            "pilled": "Peeled", "pilipli": "Chilli (Pili Pili)", "okla": "Okra", "rosmery": "Rosemary", "papayo": "Papaya",
            "watermolen": "Watermelon", "protien": "Protein", "hazzelnut": "Hazelnut", "muesil": "Muesli", "dinking": "Drinking",
            "flovoured": "Flavoured", "blackcurrent": "Blackcurrant", "vanila": "Vanilla", "suger": "Sugar", "hazelnet": "Hazelnut",
            "chocolat": "Chocolate", "cacao": "Cacao"}
PHRASE_FIX = [(r"\bEgg Plant\b", "Eggplant"), (r"\bGrape Fruit\b", "Grapefruit"), (r"\bREd\b", "Red"), (r"\bBoni Sele?c?\b(?!tion)", "Boni Selection"),
              (r"\bSimba Passion\b", "Simba Passion Fruit"), (r"\bsawa sawa\b", "Sawa Sawa"), (r"(\w)& ", r"\1 & ")]
SMALL = {"and", "or", "of", "with", "in", "&", "for", "de", "du", "la", "le", "a"}
SIZE_RE = re.compile(r"(?<![\d.])(\d+(?:[.,]\d+)?)\s*(kgs?|grs?|gms?|g|ml|ltrs?|l|cl|pcs|pieces|bags|teabags|sachets|selfies?)\b\.?", re.I)
UNIT_NORM = {"kg": "kg", "kgs": "kg", "g": "g", "gr": "g", "grs": "g", "gm": "g", "gms": "g", "ml": "ml", "l": "L", "ltr": "L", "ltrs": "L",
             "cl": "cl", "pcs": "pcs", "pieces": "pcs", "bags": "bags", "teabags": "tea bags", "sachets": "sachets", "selfies": "bags", "selfie": "bags"}

def clean_name(raw):
    n = re.sub(r"\s+", " ", raw).strip()
    for pat, rep_ in PHRASE_FIX: n = re.sub(pat, rep_, n, flags=re.I)
    n = re.sub(r"\b[A-Za-z]+\b", lambda m: WORD_FIX.get(m.group(0).lower(), m.group(0)), n)
    return n

def split_size(n):
    """'Bigtree Corn flakes 500g' -> ('Bigtree Corn Flakes', '500 g'). Internal 5-digit codes are dropped."""
    size = None
    multi = re.search(r"(?<![\d.])(\d+)\s*[x×]\s*(\d+(?:[.,]\d+)?)\s*(kgs?|grs?|gms?|g|ml|ltrs?|l|cl)\b", n, re.I)
    if multi:
        size = f"{multi.group(1)} × {multi.group(2).replace(',', '.')} {UNIT_NORM[multi.group(3).lower()]}"
        n = n[:multi.start()] + " " + n[multi.end():]
    else:
        found = list(SIZE_RE.finditer(n))
        if found:
            weights = [m for m in found if UNIT_NORM[m.group(2).lower()] in ("kg", "g", "ml", "L", "cl")]
            counts = [m for m in found if m not in weights]
            if counts and weights:       # '50 sachets of 2g' -> '50 × 2 g'
                c, w = counts[0], weights[0]
                size = f"{c.group(1)} × {w.group(1)} {UNIT_NORM[w.group(2).lower()]}"
                for m in sorted([c, w], key=lambda m: -m.start()): n = n[:m.start()] + " " + n[m.end():]
                n = re.sub(r"\s+of\s*$|\bof\s+(?=\s|$)", " ", n)
            else:
                m = (weights or counts)[0]
                size = f"{m.group(1).replace(',', '.')} {UNIT_NORM[m.group(2).lower()]}"
                n = n[:m.start()] + " " + n[m.end():]
    n = re.sub(r"\b\d{5}\b", " ", n)            # catalogue codes such as 32075
    n = re.sub(r"\s+", " ", n).strip(" -,")
    words = []
    for i, w in enumerate(n.split(" ")):
        if w.islower() and (i == 0 or w not in SMALL): w = w[:1].upper() + w[1:]
        words.append(w)
    return " ".join(words), size

# Product photos: tools/product-images.json maps item id -> image file + licence (see CREDITS.md)
try: IMAGES = json.load(open(__import__("os").path.join(__import__("os").path.dirname(__file__), "product-images.json")))
except FileNotFoundError: IMAGES = {}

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
    title, size = split_size(clean_name(name))
    prod = {"id": int(item_id), "cat": cid, "sub": sid, "name": clean_name(name), "title": title, "size": size,
            "price": int(price.replace(",", "")), "unit": unit.strip()}
    if not size: del prod["size"]
    if item_id.strip() in IMAGES: prod["img"] = IMAGES[item_id.strip()]["file"]
    products.append(prod)

cats = []
for c in sorted(ORDER, key=lambda c: NAV_ORDER.index(CAT[c][0])):
    cid, nm, ic, col = CAT[c]
    cats.append({"id": cid, "name": nm, "short": SHORT[cid], "color": col, "source": c,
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
