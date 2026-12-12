from django.db.models.signals import pre_save, post_save
from django.dispatch import receiver

from .models import Order
from .tracking_models import OrderTracking


@receiver(pre_save, sender=Order)
def capture_previous_order_status(sender, instance, **kwargs):

    if not instance.pk:
        instance._previous_status = None
        return

    try:
        previous_order = Order.objects.only("status").get(
            pk=instance.pk
        )

        instance._previous_status = previous_order.status

    except Order.DoesNotExist:
        instance._previous_status = None


@receiver(post_save, sender=Order)
def create_order_tracking(sender, instance, created, **kwargs):

    if created:

        OrderTracking.objects.create(
            order=instance,
            status=instance.status,
            title="Order Placed",
            description="Your order has been successfully placed.",
            location=instance.city,
        )

        return

    previous_status = getattr(
        instance,
        "_previous_status",
        None
    )

    if previous_status == instance.status:
        return

    status_messages = {
        "pending": (
            "Order Placed",
            "Your order has been placed successfully."
        ),
        "confirmed": (
            "Order Confirmed",
            "Your order has been confirmed."
        ),
        "processing": (
            "Processing",
            "Your order is being prepared."
        ),
        "shipped": (
            "Shipped",
            "Your order has been shipped."
        ),
        "out_for_delivery": (
            "Out for Delivery",
            "Your order is out for delivery."
        ),
        "delivered": (
            "Delivered",
            "Your order has been delivered successfully."
        ),
        "cancelled": (
            "Order Cancelled",
            "Your order has been cancelled."
        ),
    }

    title, description = status_messages.get(
        instance.status,
        ("Order Updated", "Your order status has been updated.")
    )

    OrderTracking.objects.create(
        order=instance,
        status=instance.status,
        title=title,
        description=description,
        location=instance.city,
    )