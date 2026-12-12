from rest_framework import serializers
from .models import Product, Category


class CategorySerializer(serializers.ModelSerializer):
    products_count = serializers.IntegerField(
        read_only=True,
        default=0
    )

    class Meta:
        model = Category

        fields = [
            "id",
            "name",
            "description",
            "icon",
            "color",
            "is_active",
            "products_count",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "products_count",
            "created_at",
            "updated_at",
        ]

    def validate_name(self, value):
        value = value.strip()

        if not value:
            raise serializers.ValidationError(
                "Category name cannot be empty."
            )

        existing = Category.objects.filter(
            name__iexact=value
        )

        if self.instance:
            existing = existing.exclude(pk=self.instance.pk)

        if existing.exists():
            raise serializers.ValidationError(
                "A category with this name already exists."
            )

        return value


class ProductSerializer(serializers.ModelSerializer):
    category = serializers.SlugRelatedField(
        slug_field="name",
        queryset=Category.objects.all()
    )

    class Meta:
        model = Product

        fields = [
            "id",
            "name",
            "category",
            "price",
            "old_price",
            "stock",
            "image",
            "rating",
            "reviews",
            "description",
            "features",
            "is_active",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "rating",
            "reviews",
            "created_at",
            "updated_at",
        ]

    def validate_name(self, value):
        value = value.strip()

        if not value:
            raise serializers.ValidationError(
                "Product name cannot be empty."
            )

        return value

    def validate_features(self, value):
        if not isinstance(value, list):
            raise serializers.ValidationError(
                "Features must be a list."
            )

        if not all(
            isinstance(item, str) and item.strip()
            for item in value
        ):
            raise serializers.ValidationError(
                "Every feature must be a non-empty string."
            )

        return [item.strip() for item in value]

    def validate(self, attrs):
        price = attrs.get(
            "price",
            getattr(self.instance, "price", None)
        )

        old_price = attrs.get(
            "old_price",
            getattr(self.instance, "old_price", None)
        )

        if (
            old_price is not None
            and price is not None
            and old_price <= price
        ):
            raise serializers.ValidationError({
                "old_price": (
                    "Old price must be greater than the current price."
                )
            })

        return attrs