"""Seed script for GS CAKES AND SWEETS MySQL database.

Run with:
    python -m app.database.seed
"""
from decimal import Decimal

from app.database.session import Base, SessionLocal, engine
from app.models.catalog import Category, Inventory, Product, ProductImage, ProductType, ProductVariant
from app.models.commerce import BusinessSettings, Coupon

CAKE_CATEGORIES = [
    ("Birthday Cakes", "birthday-cakes", "Freshly baked birthday cakes customized for every age."),
    ("Wedding Cakes", "wedding-cakes", "Elegant multi-tier wedding cakes crafted for grand celebrations."),
    ("Anniversary Cakes", "anniversary-cakes", "Romantic designer cakes to celebrate timeless love."),
    ("Chocolate Cakes", "chocolate-cakes", "Rich Belgian and dark chocolate ganache creations."),
    ("Black Forest Cakes", "black-forest-cakes", "Classic chocolate sponge layered with cherries and whipped cream."),
    ("White Forest Cakes", "white-forest-cakes", "Delicate vanilla sponge with white chocolate curls and cherries."),
    ("Red Velvet Cakes", "red-velvet-cakes", "Velvety cocoa sponge paired with smooth cream cheese frosting."),
    ("Photo Cakes", "photo-cakes", "Edible photo print cakes for unforgettable moments."),
    ("Designer Cakes", "designer-cakes", "Handcrafted fondant and buttercream showstoppers."),
    ("Theme Cakes", "theme-cakes", "Creative theme cakes tailored for kids and milestone parties."),
    ("Custom Cakes", "custom-cakes", "Bespoke cakes designed around your exact celebration vision."),
]

SWEET_CATEGORIES = [
    ("Laddu", "laddu", "Traditional ghee-roasted boondi and besan laddus."),
    ("Mysore Pak", "mysore-pak", "Melt-in-the-mouth South Indian ghee Mysore Pak."),
    ("Kaju Katli", "kaju-katli", "Silky cashew fudge finished with edible silver leaf."),
    ("Gulab Jamun", "gulab-jamun", "Soft golden khoya dumplings soaked in cardamom syrup."),
    ("Jangiri", "jangiri", "Crispy urad dal spirals drenched in fragrant saffron syrup."),
    ("Badusha", "badusha", "Flaky traditional South Indian sweet pastries."),
    ("Milk Peda", "milk-peda", "Rich slow-simmered milk pedas delicately spiced with cardamom."),
    ("Halwa", "halwa", "Glossy ghee-rich halwa prepared the classic way."),
    ("Traditional Indian Sweets", "traditional-indian-sweets", "Authentic South Indian and North Indian mithai."),
    ("Special Festival Sweets", "special-festival-sweets", "Curated gift boxes and seasonal festive delicacies."),
]

SAMPLE_PRODUCTS = [
    {
        "category_slug": "chocolate-cakes",
        "name": "Belgian Dark Chocolate Truffle Cake",
        "slug": "belgian-dark-chocolate-truffle-cake",
        "type": ProductType.CAKE,
        "short_desc": "Rich dark chocolate sponge layered with silky ganache.",
        "desc": "Indulge in our signature Belgian Dark Chocolate Truffle Cake — moist cocoa sponge generously layered with smooth dark chocolate ganache and topped with delicate chocolate curls. Freshly baked in Vellore for birthdays and celebrations.",
        "price": "699.00",
        "featured": True,
        "bestseller": True,
        "image": "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=80",
        "variants": [("500g", "699.00", True), ("1kg", "1299.00", False), ("2kg", "2499.00", False)],
    },
    {
        "category_slug": "red-velvet-cakes",
        "name": "Classic Red Velvet Cream Cheese Cake",
        "slug": "classic-red-velvet-cream-cheese-cake",
        "type": ProductType.CAKE,
        "short_desc": "Velvety crimson sponge with tangy cream cheese frosting.",
        "desc": "Our Classic Red Velvet Cake balances a subtle hint of cocoa with velvety crumb and whipped cream cheese frosting. Finished with soft red velvet crumbs, making it a perennial favorite for anniversaries and birthdays.",
        "price": "749.00",
        "featured": True,
        "bestseller": True,
        "image": "https://images.unsplash.com/photo-1616541823729-00fe0aacd32c?auto=format&fit=crop&w=900&q=80",
        "variants": [("500g", "749.00", True), ("1kg", "1399.00", False), ("2kg", "2699.00", False)],
    },
    {
        "category_slug": "black-forest-cakes",
        "name": "Royal Black Forest Cake",
        "slug": "royal-black-forest-cake",
        "type": ProductType.CAKE,
        "short_desc": "Chocolate sponge, whipped cream, dark cherries & shavings.",
        "desc": "A timeless celebration classic featuring layers of moist chocolate sponge brushed with cherry syrup, fresh whipped cream, juicy dark cherries, and dark chocolate shavings.",
        "price": "599.00",
        "featured": True,
        "bestseller": True,
        "image": "https://images.unsplash.com/photo-1606890737304-57a1ca8a5b62?auto=format&fit=crop&w=900&q=80",
        "variants": [("500g", "599.00", True), ("1kg", "1099.00", False), ("2kg", "2099.00", False)],
    },
    {
        "category_slug": "wedding-cakes",
        "name": "Ivory Floral Tiered Wedding Cake",
        "slug": "ivory-floral-tiered-wedding-cake",
        "type": ProductType.CAKE,
        "short_desc": "Two-tier vanilla bean sponge with delicate buttercream florals.",
        "desc": "Crafted for grand wedding receptions and engagements in Vellore. Soft vanilla bean sponge layered with velvety Swiss meringue buttercream and finished with delicate pastel florals.",
        "price": "2499.00",
        "featured": True,
        "bestseller": False,
        "image": "https://images.unsplash.com/photo-1535254973040-607b474cb50d?auto=format&fit=crop&w=900&q=80",
        "variants": [("2kg", "2499.00", True), ("3kg", "3699.00", False), ("5kg", "5999.00", False)],
    },
    {
        "category_slug": "birthday-cakes",
        "name": "Strawberry Pastel Celebration Cake",
        "slug": "strawberry-pastel-celebration-cake",
        "type": ProductType.CAKE,
        "short_desc": "Light vanilla sponge with fresh strawberry compote & cream.",
        "desc": "A soft pastel pink celebration cake bursting with fresh strawberry compote and airy vanilla cream. Perfect for birthdays, baby showers, and joyful gatherings.",
        "price": "649.00",
        "featured": True,
        "bestseller": True,
        "image": "https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=900&q=80",
        "variants": [("500g", "649.00", True), ("1kg", "1199.00", False)],
    },
    {
        "category_slug": "white-forest-cakes",
        "name": "White Forest Blossom Cake",
        "slug": "white-forest-blossom-cake",
        "type": ProductType.CAKE,
        "short_desc": "Fluffy vanilla sponge with white chocolate curls and cherries.",
        "desc": "Delicate vanilla sponge layered with fresh dairy cream, tangy cherry filling, and generous white chocolate flakes.",
        "price": "629.00",
        "featured": False,
        "bestseller": False,
        "image": "https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?auto=format&fit=crop&w=900&q=80",
        "variants": [("500g", "629.00", True), ("1kg", "1149.00", False)],
    },
    {
        "category_slug": "kaju-katli",
        "name": "Premium Kaju Katli",
        "slug": "premium-kaju-katli",
        "type": ProductType.SWEET,
        "short_desc": "Silky diamond-cut cashew fudge made with pure cashews.",
        "desc": "Prepared from finely ground whole cashews and pure sugar syrup for a smooth, melt-in-the-mouth texture. Ideal for festive gifting and family celebrations.",
        "price": "299.00",
        "featured": True,
        "bestseller": True,
        "image": "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=900&q=80",
        "variants": [("250g", "299.00", True), ("500g", "579.00", False), ("1kg", "1120.00", False)],
    },
    {
        "category_slug": "mysore-pak",
        "name": "Special Ghee Mysore Pak",
        "slug": "special-ghee-mysore-pak",
        "type": ProductType.SWEET,
        "short_desc": "Soft, aromatic South Indian sweet made with pure ghee.",
        "desc": "Rich roasted gram flour slowly cooked with generous pure ghee until it achieves a luxuriously soft, melt-in-the-mouth crumb.",
        "price": "249.00",
        "featured": True,
        "bestseller": True,
        "image": "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=900&q=80",
        "variants": [("250g", "249.00", True), ("500g", "479.00", False), ("1kg", "920.00", False)],
    },
    {
        "category_slug": "laddu",
        "name": "Golden Boondi Laddu",
        "slug": "golden-boondi-laddu",
        "type": ProductType.SWEET,
        "short_desc": "Traditional festive laddu studded with cashews & raisins.",
        "desc": "Tiny golden boondi pearls tossed in aromatic cardamom syrup, pure ghee, roasted cashews, and plump raisins.",
        "price": "199.00",
        "featured": True,
        "bestseller": True,
        "image": "https://images.unsplash.com/photo-1605197161470-5d2a6d1f3a61?auto=format&fit=crop&w=900&q=80",
        "variants": [("250g", "199.00", True), ("500g", "379.00", False), ("1kg", "720.00", False)],
    },
    {
        "category_slug": "gulab-jamun",
        "name": "Cardamom Gulab Jamun",
        "slug": "cardamom-gulab-jamun",
        "type": ProductType.SWEET,
        "short_desc": "Soft golden milk dumplings soaked in warm rose-cardamom syrup.",
        "desc": "Classic khoya gulab jamuns gently fried to a golden finish and steeped in fragrant cardamom and rose-water syrup.",
        "price": "189.00",
        "featured": False,
        "bestseller": True,
        "image": "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=900&q=80",
        "variants": [("250g", "189.00", True), ("500g", "359.00", False), ("1kg", "680.00", False)],
    },
    {
        "category_slug": "milk-peda",
        "name": "Traditional Milk Peda",
        "slug": "traditional-milk-peda",
        "type": ProductType.SWEET,
        "short_desc": "Slow-cooked creamy milk fudge flavored with cardamom.",
        "desc": "Hand-shaped soft pedas crafted from reduced fresh milk, lightly sweetened and garnished with pistachio slivers.",
        "price": "229.00",
        "featured": False,
        "bestseller": False,
        "image": "https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=900&q=80",
        "variants": [("250g", "229.00", True), ("500g", "439.00", False), ("1kg", "849.00", False)],
    },
    {
        "category_slug": "special-festival-sweets",
        "name": "Royal Assorted Sweets Gift Box",
        "slug": "royal-assorted-sweets-gift-box",
        "type": ProductType.SWEET,
        "short_desc": "Curated assortment of Kaju Katli, Mysore Pak, Laddu & Badusha.",
        "desc": "A beautifully packaged festive assortment bringing together our most-loved traditional Indian sweets — perfect for weddings, Diwali, and corporate gifting in Vellore.",
        "price": "499.00",
        "featured": True,
        "bestseller": True,
        "image": "https://images.unsplash.com/photo-1514517521153-1be72277b32f?auto=format&fit=crop&w=900&q=80",
        "variants": [("500g", "499.00", True), ("1kg", "949.00", False)],
    },
]


def seed() -> None:
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        cat_map = {}
        for idx, (name, slug, desc) in enumerate(CAKE_CATEGORIES):
            cat = db.query(Category).filter(Category.slug == slug).first()
            if not cat:
                cat = Category(name=name, slug=slug, product_type=ProductType.CAKE, description=desc, display_order=idx)
                db.add(cat)
                db.flush()
            cat_map[slug] = cat

        for idx, (name, slug, desc) in enumerate(SWEET_CATEGORIES):
            cat = db.query(Category).filter(Category.slug == slug).first()
            if not cat:
                cat = Category(name=name, slug=slug, product_type=ProductType.SWEET, description=desc, display_order=idx)
                db.add(cat)
                db.flush()
            cat_map[slug] = cat

        for item in SAMPLE_PRODUCTS:
            if db.query(Product).filter(Product.slug == item["slug"]).first():
                continue
            product = Product(
                category_id=cat_map[item["category_slug"]].id,
                name=item["name"],
                slug=item["slug"],
                product_type=item["type"],
                short_description=item["short_desc"],
                description=item["desc"],
                base_price=Decimal(item["price"]),
                is_featured=item["featured"],
                is_bestseller=item["bestseller"],
                is_available=True,
                seo_title=f"{item['name']} | GS Cakes and Sweets Vellore",
                seo_description=item["short_desc"],
            )
            db.add(product)
            db.flush()
            db.add(ProductImage(product_id=product.id, image_url=item["image"], alt_text=item["name"], is_primary=True, sort_order=0))
            for w, p, is_def in item["variants"]:
                db.add(ProductVariant(product_id=product.id, weight_label=w, price=Decimal(p), is_default=is_def, in_stock=True))
            db.add(Inventory(product_id=product.id, stock_quantity=25))

        if not db.query(Coupon).filter(Coupon.code == "WELCOME10").first():
            db.add(Coupon(code="WELCOME10", description="10% off on orders above ₹500", discount_percent=10, max_discount=Decimal("250.00"), min_order_amount=Decimal("500.00")))

        if not db.query(BusinessSettings).first():
            db.add(BusinessSettings(business_name="GS CAKES AND SWEETS", location="Vellore, Tamil Nadu, India"))

        db.commit()
        print("Seed completed successfully.")
    finally:
        db.close()


if __name__ == "__main__":
    seed()
