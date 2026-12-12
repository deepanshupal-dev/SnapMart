from django.conf import settings
from django.db import models

from .models import Order


class OrderTracking(models.Model):

    order = models.ForeignKey(
        Order,
        on_delete=models.CASCADE,
        related_name="tracking_history"
    )

    status = models.CharField(
        max_length=30,
        choices=[
            ("pending", "Order Placed"),
            ("confirmed", "Order Confirmed"),
            ("processing", "Processing"),
            ("shipped", "Shipped"),
            ("out_for_delivery", "Out for Delivery"),
            ("delivered", "Delivered"),
            ("cancelled", "Cancelled"),
        ]
    )

    title = models.CharField(
        max_length=150
    )

    description = models.TextField(
        blank=True,
        default=""
    )

    location = models.CharField(
        max_length=255,
        blank=True,
        default=""
    )

    updated_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="order_tracking_updates"
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    class Meta:
        ordering = ["created_at", "id"]

        indexes = [
            models.Index(
                fields=["order", "created_at"],
                name="tracking_order_date_idx"
            ),
        ]

    def __str__(self):
        return f"{self.order.order_number} - {self.status}"