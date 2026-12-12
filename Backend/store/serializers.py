from rest_framework import serializers

from .models import StoreSettings


class StoreSettingsSerializer(serializers.ModelSerializer):

    class Meta:
        model = StoreSettings

        fields = [
            "id",
            "store_name",
            "store_email",
            "store_phone",
            "store_address",
            "store_logo",
            "store_description",
            "currency",
            "free_shipping_minimum",
            "default_shipping_charge",
            "estimated_delivery_days",
            "tax_percentage",
            "maintenance_mode",
            "maintenance_message",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "created_at",
            "updated_at",
        ]

    def validate_store_name(self, value):
        value = value.strip()

        if not value:
            raise serializers.ValidationError(
                "Store name cannot be empty."
            )

        return value

    def validate_store_phone(self, value):
        value = value.strip()

        if value and not value.replace("+", "").isdigit():
            raise serializers.ValidationError(
                "Enter a valid phone number."
            )

        return value

    def validate_free_shipping_minimum(self, value):
        if value < 0:
            raise serializers.ValidationError(
                "Free shipping minimum cannot be negative."
            )

        return value

    def validate_default_shipping_charge(self, value):
        if value < 0:
            raise serializers.ValidationError(
                "Shipping charge cannot be negative."
            )

        return value

    def validate_estimated_delivery_days(self, value):
        if value < 1:
            raise serializers.ValidationError(
                "Estimated delivery days must be at least 1."
            )

        return value

    def validate_tax_percentage(self, value):
        if value < 0 or value > 100:
            raise serializers.ValidationError(
                "Tax percentage must be between 0 and 100."
            )

        return value

    def validate_maintenance_message(self, value):
        return value.strip()