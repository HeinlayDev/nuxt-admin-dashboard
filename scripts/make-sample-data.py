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

# ---- Customers and orders (DummyJSON has no orders API, so these are always sample data) ----
from datetime import date, timedelta
rnd = random.Random(42)
people = [
  ("Aung Min", "Yangon", "Myanmar"), ("Yuki Tanaka", "Tokyo", "Japan"), ("Somchai Prasert", "Bangkok", "Thailand"),
  ("Mei Lin", "Singapore", "Singapore"), ("Kenji Sato", "Osaka", "Japan"), ("Nanda Hlaing", "Mandalay", "Myanmar"),
  ("Siriporn Chai", "Chiang Mai", "Thailand"), ("Daniel Reyes", "Manila", "Philippines"), ("Hana Kobayashi", "Kyoto", "Japan"),
  ("Linh Nguyen", "Hanoi", "Vietnam"), ("Arif Rahman", "Kuala Lumpur", "Malaysia"), ("Sophie Martin", "Paris", "France"),
  ("Liam Walker", "Sydney", "Australia"), ("Thida Win", "Yangon", "Myanmar"), ("Ren Ito", "Fukuoka", "Japan"),
  ("Grace Lim", "Penang", "Malaysia"), ("Ploy Suwan", "Phuket", "Thailand"), ("Emma Fischer", "Berlin", "Germany"),
  ("Carlos Diaz", "Cebu", "Philippines"), ("Aiko Yamada", "Nagoya", "Japan"),
]
customers = []
for i, (name, city, country) in enumerate(people, start=1):
  first, last = name.lower().split(" ", 1)
  customers.append({
    "id": i, "name": name, "email": f"{first}.{last.replace(' ', '')}@example.com",
    "phone": f"+00 {rnd.randint(100,999)} {rnd.randint(1000,9999)}", "city": city, "country": country,
    "joined": (date(2025, 1, 10) + timedelta(days=rnd.randint(0, 600))).isoformat(),
  })
statuses = ["pending", "processing", "shipped", "delivered", "delivered", "delivered", "cancelled"]
payments = ["Card", "PayPal", "Bank transfer", "Cash on delivery"]
orders = []
start = date(2026, 7, 1)
for i in range(1, 73):
  d = start + timedelta(days=int((i - 1) * 2.5) + rnd.randint(0, 2))
  if d > date(2026, 12, 22): d = date(2026, 12, 22)
  picks = rnd.sample(out, rnd.randint(1, 3))
  items = [{"productId": p["id"], "title": p["title"], "price": p["price"], "quantity": rnd.randint(1, 3)} for p in picks]
  # Recent orders are more likely to still be open
  status = rnd.choice(["pending", "processing", "shipped"]) if d > date(2026, 12, 12) else rnd.choice(statuses)
  orders.append({
    "id": i, "number": f"#{1000 + i}", "customerId": rnd.randint(1, len(customers)), "date": d.isoformat(),
    "status": status, "paymentMethod": rnd.choice(payments), "shipping": rnd.choice([0, 0, 4.99, 9.99]), "items": items,
  })
json.dump(customers, open("app/data/sample-customers.json", "w"), indent=2)
json.dump(orders, open("app/data/sample-orders.json", "w"), indent=2)
print(len(customers), "customers,", len(orders), "orders")
