from django.contrib import admin
from .models import Product


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):

    list_display = (
        "id",
        "name",
        "category",
        "price",
        "old_price",
        "stock",
        "rating",
        "is_active",
        "created_at",
    )

    list_filter = (
        "category",
        "is_active",
        "created_at",
    )

    search_fields = (
        "name",
        "category",
        "description",
    )

    list_editable = (
        "price",
        "stock",
        "is_active",
    )

    readonly_fields = (
        "created_at",
        "updated_at",
    )

    ordering = ("-created_at",)

    list_per_page = 20

    fieldsets = (
        ("Product Information", {
            "fields": (
                "name",
                "category",
                "description",
                "features",
                "image",
            )
        }),
        ("Pricing & Inventory", {
            "fields": (
                "price",
                "old_price",
                "stock",
            )
        }),
        ("Product Statistics", {
            "fields": (
                "rating",
                "reviews",
            )
        }),
        ("Product Status", {
            "fields": (
                "is_active",
            )
        }),
        ("Timestamps", {
            "fields": (
                "created_at",
                "updated_at",
            )
        }),
    )