from django.contrib import admin

from .models import StoreSettings


@admin.register(StoreSettings)
class StoreSettingsAdmin(admin.ModelAdmin):

    list_display = (
        "store_name",
        "store_email",
        "store_phone",
        "currency",
        "maintenance_mode",
        "updated_at",
    )

    fieldsets = (
        (
            "Store Information",
            {
                "fields": (
                    "store_name",
                    "store_email",
                    "store_phone",
                    "store_address",
                    "store_logo",
                    "store_description",
                )
            }
        ),
        (
            "Store Configuration",
            {
                "fields": (
                    "currency",
                    "maintenance_mode",
                )
            }
        ),
        (
            "Shipping Configuration",
            {
                "fields": (
                    "free_shipping_minimum",
                    "default_shipping_charge",
                )
            }
        ),
        (
            "Tax Configuration",
            {
                "fields": (
                    "tax_percentage",
                )
            }
        ),
        (
            "Timestamps",
            {
                "fields": (
                    "created_at",
                    "updated_at",
                )
            }
        ),
    )

    readonly_fields = (
        "created_at",
        "updated_at",
    )

    def has_add_permission(self, request):
        # Only one settings record is allowed.
        return not StoreSettings.objects.exists()

    def has_delete_permission(self, request, obj=None):
        # Store settings cannot be deleted.
        return False