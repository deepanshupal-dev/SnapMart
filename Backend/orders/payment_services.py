from django.db import transaction
from django.utils import timezone

from rest_framework.exceptions import ValidationError

from .models import Order, Payment


@transaction.atomic
def create_pending_payment(order):

    locked_order = (
        Order.objects
        .select_for_update()
        .get(pk=order.pk)
    )

    if locked_order.status == Order.Status.CANCELLED:
        raise ValidationError(
            "Cannot create payment for a cancelled order."
        )

    if locked_order.payment_method == Order.PaymentMethod.ONLINE:

        successful_payment = Payment.objects.filter(
            order=locked_order,
            status=Payment.Status.SUCCESSFUL,
        ).first()

        if successful_payment:
            return successful_payment

        active_payment = (
            Payment.objects
            .filter(
                order=locked_order,
                status__in=[
                    Payment.Status.PENDING,
                    Payment.Status.PROCESSING,
                ],
            )
            .order_by("-created_at")
            .first()
        )

        if active_payment:
            return active_payment

    payment = Payment.objects.create(
        order=locked_order,
        payment_method=locked_order.payment_method,
        amount=locked_order.total_amount,
        status=Payment.Status.PENDING,
    )

    return payment


@transaction.atomic
def mark_payment_successful(
    payment_id,
    transaction_id,
    gateway_response=None,
):

    if not transaction_id or not transaction_id.strip():
        raise ValidationError(
            "Transaction ID is required."
        )

    payment_info = Payment.objects.filter(
        pk=payment_id
    ).values("order_id").first()

    if not payment_info:
        raise ValidationError(
            "Payment does not exist."
        )

    order = (
        Order.objects
        .select_for_update()
        .get(pk=payment_info["order_id"])
    )

    payment = (
        Payment.objects
        .select_for_update()
        .get(pk=payment_id)
    )

    if payment.status == Payment.Status.SUCCESSFUL:

        if payment.transaction_id == transaction_id:
            return payment

        raise ValidationError(
            "Payment has already been completed."
        )

    if order.status == Order.Status.CANCELLED:
        raise ValidationError(
            "Cannot complete payment for a cancelled order."
        )

    if payment.payment_method != Order.PaymentMethod.ONLINE:
        raise ValidationError(
            "Only online payments can be completed through this service."
        )

    if payment.status not in [
        Payment.Status.PENDING,
        Payment.Status.PROCESSING,
    ]:
        raise ValidationError(
            "This payment cannot be completed."
        )

    another_successful_payment = Payment.objects.filter(
        order=order,
        status=Payment.Status.SUCCESSFUL,
    ).exclude(pk=payment.pk).exists()

    if another_successful_payment:
        raise ValidationError(
            "Another payment has already been completed for this order."
        )

    payment.status = Payment.Status.SUCCESSFUL
    payment.transaction_id = transaction_id
    payment.gateway_response = gateway_response or {}
    payment.failure_reason = ""
    payment.paid_at = timezone.now()

    payment.save(
        update_fields=[
            "status",
            "transaction_id",
            "gateway_response",
            "failure_reason",
            "paid_at",
            "updated_at",
        ]
    )

    order.payment_status = Order.PaymentStatus.PAID

    if order.status == Order.Status.PENDING:
        order.status = Order.Status.CONFIRMED

    order.save(
        update_fields=[
            "payment_status",
            "status",
            "updated_at",
        ]
    )

    return payment


@transaction.atomic
def mark_payment_failed(
    payment_id,
    failure_reason,
    gateway_response=None,
):

    payment_info = Payment.objects.filter(
        pk=payment_id
    ).values("order_id").first()

    if not payment_info:
        raise ValidationError(
            "Payment does not exist."
        )

    order = (
        Order.objects
        .select_for_update()
        .get(pk=payment_info["order_id"])
    )

    payment = (
        Payment.objects
        .select_for_update()
        .get(pk=payment_id)
    )

    if payment.status == Payment.Status.SUCCESSFUL:
        raise ValidationError(
            "A successful payment cannot be marked as failed."
        )

    if payment.status not in [
        Payment.Status.PENDING,
        Payment.Status.PROCESSING,
    ]:
        raise ValidationError(
            "This payment cannot be marked as failed."
        )

    payment.status = Payment.Status.FAILED
    payment.failure_reason = failure_reason
    payment.gateway_response = gateway_response or {}

    payment.save(
        update_fields=[
            "status",
            "failure_reason",
            "gateway_response",
            "updated_at",
        ]
    )

    if order.status != Order.Status.CANCELLED:

        successful_payment_exists = Payment.objects.filter(
            order=order,
            status__in=[
                Payment.Status.SUCCESSFUL,
                Payment.Status.REFUND_PENDING,
                Payment.Status.PARTIALLY_REFUNDED,
                Payment.Status.REFUNDED,
            ],
        ).exists()

        active_payment_exists = Payment.objects.filter(
            order=order,
            status__in=[
                Payment.Status.PENDING,
                Payment.Status.PROCESSING,
            ],
        ).exists()

        if successful_payment_exists:
            order.payment_status = Order.PaymentStatus.PAID

        elif active_payment_exists:
            order.payment_status = Order.PaymentStatus.PENDING

        else:
            order.payment_status = Order.PaymentStatus.FAILED

        order.save(
            update_fields=[
                "payment_status",
                "updated_at",
            ]
        )

    return payment