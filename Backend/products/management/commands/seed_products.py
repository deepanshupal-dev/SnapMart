from decimal import Decimal

from django.core.management.base import BaseCommand
from django.db import transaction

from products.models import Product


PRODUCTS = [
    {
        "name": "Wireless Headphones",
        "category": "Electronics",
        "price": Decimal("2499.00"),
        "old_price": Decimal("3499.00"),
        "rating": Decimal("4.80"),
        "reviews": 124,
        "image": "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=900",
        "description": (
            "Experience premium sound quality with these wireless headphones. "
            "Designed for comfort, clear audio, and an immersive listening experience."
        ),
        "features": [
            "Premium sound quality",
            "Wireless Bluetooth connectivity",
            "Comfortable over-ear design",
            "Long-lasting battery",
        ],
    },
    {
        "name": "Classic Casual Sneakers",
        "category": "Shoes",
        "price": Decimal("1999.00"),
        "old_price": Decimal("2799.00"),
        "rating": Decimal("4.60"),
        "reviews": 98,
        "image": "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=900",
        "description": (
            "Step into comfort and style with these classic casual sneakers. "
            "Perfect for everyday wear and casual outings."
        ),
        "features": [
            "Comfortable cushioning",
            "Stylish modern design",
            "Durable sole",
            "Suitable for everyday use",
        ],
    },
    {
        "name": "Modern Analog Wrist Watch",
        "category": "Accessories",
        "price": Decimal("2999.00"),
        "old_price": Decimal("3999.00"),
        "rating": Decimal("4.70"),
        "reviews": 156,
        "image": "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=900",
        "description": (
            "A modern wrist watch that combines elegant design "
            "with everyday functionality."
        ),
        "features": [
            "Elegant modern design",
            "Comfortable strap",
            "Durable construction",
            "Perfect for daily wear",
        ],
    },
    {
        "name": "Premium Cotton T-Shirt",
        "category": "Fashion",
        "price": Decimal("899.00"),
        "old_price": Decimal("1299.00"),
        "rating": Decimal("4.50"),
        "reviews": 87,
        "image": "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=900",
        "description": (
            "Upgrade your everyday wardrobe with this comfortable "
            "and stylish cotton T-shirt."
        ),
        "features": [
            "Soft cotton fabric",
            "Modern casual fit",
            "Easy to maintain",
            "Comfortable everyday wear",
        ],
    },
    {
        "name": "Professional DSLR Camera",
        "category": "Electronics",
        "price": Decimal("42999.00"),
        "old_price": Decimal("49999.00"),
        "rating": Decimal("4.90"),
        "reviews": 76,
        "image": "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=900",
        "description": (
            "Capture beautiful moments with this professional DSLR camera, "
            "designed for detailed photography."
        ),
        "features": [
            "High-resolution photography",
            "Professional image quality",
            "Advanced camera controls",
            "Ergonomic design",
        ],
    },
    {
        "name": "Urban Travel Backpack",
        "category": "Accessories",
        "price": Decimal("1599.00"),
        "old_price": Decimal("2199.00"),
        "rating": Decimal("4.60"),
        "reviews": 112,
        "image": "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=900",
        "description": (
            "A spacious and stylish backpack designed for everyday travel, "
            "college, and work."
        ),
        "features": [
            "Spacious storage compartments",
            "Comfortable shoulder straps",
            "Durable material",
            "Modern everyday design",
        ],
    },
    {
        "name": "Classic Designer Sunglasses",
        "category": "Accessories",
        "price": Decimal("1299.00"),
        "old_price": Decimal("1799.00"),
        "rating": Decimal("4.50"),
        "reviews": 64,
        "image": "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=900",
        "description": (
            "Complete your look with these stylish sunglasses "
            "featuring a timeless design."
        ),
        "features": [
            "Classic frame design",
            "Lightweight construction",
            "Comfortable fit",
            "Suitable for everyday styling",
        ],
    },
    {
        "name": "Portable Bluetooth Speaker",
        "category": "Electronics",
        "price": Decimal("1899.00"),
        "old_price": Decimal("2499.00"),
        "rating": Decimal("4.70"),
        "reviews": 143,
        "image": "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=900",
        "description": (
            "Enjoy your favourite music anywhere with this compact "
            "and portable Bluetooth speaker."
        ),
        "features": [
            "Clear and powerful audio",
            "Wireless Bluetooth connectivity",
            "Portable design",
            "Rechargeable battery",
        ],
    },
]


class Command(BaseCommand):
    help = "Seed initial SnapMart catalog products."

    @transaction.atomic
    def handle(self, *args, **options):
        created_count = 0
        existing_count = 0

        for product_data in PRODUCTS:
            defaults = {
                **product_data,
                "stock": 20,
                "is_active": True,
            }

            _, created = Product.objects.get_or_create(
                name=product_data["name"],
                category=product_data["category"],
                defaults=defaults,
            )

            if created:
                created_count += 1
                self.stdout.write(
                    self.style.SUCCESS(
                        f"Created: {product_data['name']}"
                    )
                )
            else:
                existing_count += 1
                self.stdout.write(
                    f"Already exists: {product_data['name']}"
                )

        self.stdout.write("")
        self.stdout.write(
            self.style.SUCCESS(
                f"Seeding completed. Created: {created_count}, "
                f"Already existing: {existing_count}"
            )
        )