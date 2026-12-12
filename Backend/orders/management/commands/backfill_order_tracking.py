from django.core.management.base import BaseCommand

from orders.models import Order
from orders.tracking_models import OrderTracking


class Command(BaseCommand):
    help = "Initialize tracking history for existing orders."

    def handle(self, *args, **options):
        status_messages = {
            "pending": (
                "Order Placed",
                "Your order has been placed successfully.",
            ),
            "confirmed": (
                "Order Confirmed",
                "Your order has been confirmed.",
            ),
            "processing": (
                "Processing",
                "Your order is being prepared.",
            ),
            "shipped": (
                "Shipped",
                "Your order has been shipped.",
            ),
            "delivered": (
                "Delivered",
                "Your order has been delivered successfully.",
            ),
            "cancelled": (
                "Order Cancelled",
                "Your order has been cancelled.",
            ),
        }

        created_count = 0

        for order in Order.objects.all().iterator():
            if order.tracking_history.exists():
                continue

            title, description = status_messages.get(
                order.status,
                ("Order Updated", "Your order status has been updated."),
            )

            OrderTracking.objects.create(
                order=order,
                status=order.status,
                title=title,
                description=(
                    "Tracking history initialized for this existing order. "
                    + description
                ),
                location=order.city,
            )

            created_count += 1

        self.stdout.write(
            self.style.SUCCESS(
                f"Tracking initialized for {created_count} orders."
            )
        )