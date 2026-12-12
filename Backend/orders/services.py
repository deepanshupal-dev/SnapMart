from django.db import transaction

from rest_framework.exceptions import ValidationError

from products.models import Product

from .models import Order, Payment


ORDER_STATUS_TRANSITIONS = {
    Order.Status.PENDING: [
        Order.Status.CONFIRMED,
        Order.Status.CANCELLED,
    ],

    Order.Status.CONFIRMED: [
        Order.Status.PROCESSING,
        Order.Status.CANCELLED,
    ],

    Order.Status.PROCESSING: [
        Order.Status.SHIPPED,
        Order.Status.CANCELLED,
    ],

    Order.Status.SHIPPED: [
        Order.Status.DELIVERED,
    ],

    Order.Status.DELIVERED: [],

    Order.Status.CANCELLED: [],
}


def validate_order_status_transition(current_status, new_status):

    allowed_statuses = ORDER_STATUS_TRANSITIONS.get(
        current_status,
        [],
    )

    if new_status not in allowed_statuses:
        raise ValidationError(
            f"Cannot change order status from "
            f"{current_status} to {new_status}."
        )


@transaction.atomic
def cancel_order(order_id, allowed_statuses=None):

    # Lock order first.
    order = (
        Order.objects
        .select_for_update()
        .filter(pk=order_id)
        .first()
    )

    if not order:
        raise ValidationError(
            "Order does not exist."
        )

    if order.status == Order.Status.CANCELLED:
        raise ValidationError(
            "This order has already been cancelled."
        )

    if allowed_statuses is None:
        allowed_statuses = [
            Order.Status.PENDING,
            Order.Status.CONFIRMED,
            Order.Status.PROCESSING,
        ]

    if order.status not in allowed_statuses:
        raise ValidationError(
            "This order cannot be cancelled at its current status."
        )

    # Lock all payment records for this order.
    payments = list(
        Payment.objects
        .select_for_update()
        .filter(order=order)
        .order_by("id")
    )

    # A partially refunded payment cannot receive another
    # refund with the current one-refund-per-payment design.
    if any(
        payment.status == Payment.Status.PARTIALLY_REFUNDED
        for payment in payments
    ):
        raise ValidationError(
            "This order has already received a partial refund. "
            "Additional refunds are not supported."
        )

    # Collect product quantities from order items.
    order_items = list(order.items.all())

    product_quantities = {}

    for item in order_items:

        if not item.product_id:
            continue

        try:
            product_id = int(item.product_id)
        except (TypeError, ValueError):
            raise ValidationError(
                "Invalid product reference in order items."
            )

        product_quantities[product_id] = (
            product_quantities.get(product_id, 0)
            + item.quantity
        )

    # Lock products in a consistent order.
    product_ids = sorted(product_quantities.keys())

    products = list(
        Product.objects
        .select_for_update()
        .filter(id__in=product_ids)
        .order_by("id")
    )

    products_by_id = {
        product.id: product
        for product in products
    }

    # Ensure all referenced products still exist.
    missing_products = (
        set(product_ids) - set(products_by_id.keys())
    )

    if missing_products:
        raise ValidationError(
            "Some products from this order no longer exist. "
            "Stock restoration cannot be completed."
        )

    # Restore stock.
    for product_id, quantity in product_quantities.items():

        product = products_by_id[product_id]

        product.stock += quantity

        product.save(
            update_fields=[
                "stock",
                "updated_at",
            ]
        )

    # Update payment states.
    for payment in payments:

        if payment.payment_method != Order.PaymentMethod.ONLINE:
            continue

        if payment.status == Payment.Status.SUCCESSFUL:

            payment.status = Payment.Status.REFUND_PENDING

            payment.save(
                update_fields=[
                    "status",
                    "updated_at",
                ]
            )

        elif payment.status in [
            Payment.Status.PENDING,
            Payment.Status.PROCESSING,
        ]:

            payment.status = Payment.Status.FAILED

            payment.failure_reason = (
                "Order cancelled before payment completion."
            )

            payment.gateway_response = {
                "message": (
                    "Payment attempt closed because the order "
                    "was cancelled."
                )
            }

            payment.save(
                update_fields=[
                    "status",
                    "failure_reason",
                    "gateway_response",
                    "updated_at",
                ]
            )

    # Finally cancel the order.
    order.status = Order.Status.CANCELLED

    order.save(
        update_fields=[
            "status",
            "updated_at",
        ]
    )

    return order