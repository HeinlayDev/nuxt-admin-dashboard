"""Writes app/data/sample-products.json: offline sample data shaped like DummyJSON products.
Run: python3 scripts/make-sample-data.py"""
import json, random
random.seed(7)
catalog = {
  "smartphones": [("Galaxy Nova 12","Orion"),("Pixelate 8","Lumen"),("iFruit 15 Mini","Pome"),("Redwave Note 9","Redwave"),("Nokira X20","Nokira")],
  "laptops": [("AirBook 14","Pome"),("ThinkSlate T5","Lenara"),("ZenWork 13","Asterix"),("Predator Lite 16","Acros"),("Inspira 15","Dellmont")],
  "fragrances": [("Bleu Midnight","Maison Vey"),("Citrus Bloom","Fiora"),("Oud Royale","Amberly"),("Rose Water Mist","Fiora")],
  "skin-care": [("Hydra Gel Cream","Kumo"),("Vitamin C Serum","Kumo"),("Gentle Foam Cleanser","Soleil"),("SPF 50 Sunscreen","Soleil")],
  "groceries": [("Jasmine Rice 5kg","Golden Field"),("Green Tea 100 bags","Uji Leaf"),("Instant Ramen x5","Nissho"),("Coconut Milk 400ml","Tropica"),("Matcha Powder 100g","Uji Leaf"),("Arabica Coffee Beans","Kopi Hill")],
  "furniture": [("Oak Desk 120cm","Woodline"),("Ergo Office Chair","Sitwell"),("Bookshelf 5-tier","Woodline"),("Floor Lamp Arc","Lumio")],
  "home-decoration": [("Ceramic Vase Set","Kiln & Co"),("Bonsai Planter","Kiln & Co"),("Wall Clock Minimal","Tikk")],
}
price = {"smartphones":(299,1199),"laptops":(549,1999),"fragrances":(29,149),"skin-care":(9,49),"groceries":(2,25),"furniture":(49,399),"home-decoration":(12,89)}
out, i = [], 1
for cat, items in catalog.items():
  for title, brand in items:
    lo, hi = price[cat]
    stock = random.choice([0, 3, 6, 8] + list(range(12, 140, 7)))
    out.append({
      "id": i, "title": title, "description": f"{title} by {brand}. Sample product used when the app runs without the live API.",
      "category": cat, "price": round(random.uniform(lo, hi), 2), "discountPercentage": round(random.uniform(0, 20), 2),
      "rating": round(random.uniform(2.6, 4.9), 2), "stock": stock, "brand": brand,
      "sku": f"{cat[:3].upper()}-{1000 + i}", "thumbnail": ""})
    i += 1
json.dump(out, open("app/data/sample-products.json", "w"), indent=2)
print(len(out), "products")
