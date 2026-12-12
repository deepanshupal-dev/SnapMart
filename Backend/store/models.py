from decimal import Decimal

from django.db import models


class StoreSettings(models.Model):

    CURRENCY_CHOICES = [
        ("INR", "Indian Rupee (₹)"),
        ("USD", "US Dollar ($)"),
        ("EUR", "Euro (€)"),
    ]

    # Store Information
    store_name = models.CharField(
        max_length=150,
        default="SnapMart"
    )

    store_email = models.EmailField(
        blank=True,
        default=""
    )

    store_phone = models.CharField(
        max_length=20,
        blank=True,
        default=""
    )

    store_address = models.TextField(
        blank=True,
        default=""
    )

    store_logo = models.ImageField(
        upload_to="store/",
        blank=True,
        null=True
    )

    store_description = models.TextField(
        blank=True,
        default=""
    )

    # Store Configuration
    currency = models.CharField(
        max_length=3,
        choices=CURRENCY_CHOICES,
        default="INR"
    )

    # Shipping Configuration
    free_shipping_minimum = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=Decimal("999.00")
    )

    default_shipping_charge = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=Decimal("99.00")
    )

    estimated_delivery_days = models.PositiveSmallIntegerField(
        default=5
    )

    # Tax Configuration
    tax_percentage = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        default=Decimal("0.00")
    )

    # Store Availability
    maintenance_mode = models.BooleanField(
        default=False
    )

    maintenance_message = models.TextField(
        default="We will be back soon!",
        blank=True
    )

    # Timestamps
    created_at = models.DateTimeField(
        auto_now_add=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    class Meta:
        verbose_name = "Store Settings"
        verbose_name_plural = "Store Settings"

    def save(self, *args, **kwargs):
        self.pk = 1
        super().save(*args, **kwargs)

    def delete(self, *args, **kwargs):
        raise ValueError("Store settings cannot be deleted.")

    def __str__(self):
        return self.store_name