import uuid

from decimal import Decimal, InvalidOperation, ROUND_HALF_UP

from django.db import transaction
from django.utils import timezone

from rest_framework.exceptions import ValidationError

from .models import Order, Payment


@transaction.atomic
def complete_refund(
    payment_id,
    refund_amount,
    refund_reference,
    gateway_response=None,
):
    payment_info = Payment.objects.filter(
        pk=payment_id
    ).values("order_id").first()

    if not payment_info:
        raise ValidationError("Payment does not exist.")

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

    if payment.payment_method != Order.PaymentMethod.ONLINE:
        raise ValidationError(
            "Only online payments can be refunded."
        )

    if payment.status not in [
        Payment.Status.SUCCESSFUL,
        Payment.Status.REFUND_PENDING,
    ]:
        raise ValidationError(
            "Only successful or refund-pending payments can be refunded."
        )

    if payment.refund_amount > 0:
        raise ValidationError(
            "A refund has already been processed for this payment."
        )

    if not refund_reference or not refund_reference.strip():
        raise ValidationError(
            "Refund reference is required."
        )

    try:
        amount = Decimal(str(refund_amount)).quantize(
            Decimal("0.01"),
            rounding=ROUND_HALF_UP,
        )
    except (InvalidOperation, TypeError, ValueError):
        raise ValidationError(
            "Invalid refund amount."
        )

    if amount <= Decimal("0.00"):
        raise ValidationError(
            "Refund amount must be greater than zero."
        )

    if amount > payment.amount:
        raise ValidationError(
            "Refund amount cannot exceed the payment amount."
        )

    payment.refund_amount = amount
    payment.refund_reference = refund_reference
    payment.gateway_response = gateway_response or {}
    payment.refunded_at = timezone.now()

    if amount == payment.amount:
        payment.status = Payment.Status.REFUNDED

        order.payment_status = Order.PaymentStatus.REFUNDED

        order.save(
            update_fields=[
                "payment_status",
                "updated_at",
            ]
        )

    else:
        payment.status = Payment.Status.PARTIALLY_REFUNDED

        # Order remains paid because only a partial refund was processed.
        order.payment_status = Order.PaymentStatus.PAID

        order.save(
            update_fields=[
                "payment_status",
                "updated_at",
            ]
        )

    payment.save(
        update_fields=[
            "status",
            "refund_amount",
            "refund_reference",
            "gateway_response",
            "refunded_at",
            "updated_at",
        ]
    )

    return payment


@transaction.atomic
def process_mock_refund(
    payment_id,
    outcome,
    refund_amount,
):
    if outcome not in ["success", "failed"]:
        raise ValidationError(
            "Outcome must be either success or failed."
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

    if payment.payment_method != Order.PaymentMethod.ONLINE:
        raise ValidationError(
            "Only online payments can be refunded."
        )

    if payment.status not in [
        Payment.Status.SUCCESSFUL,
        Payment.Status.REFUND_PENDING,
    ]:
        raise ValidationError(
            "This payment is not eligible for a refund."
        )

    if payment.refund_amount > 0:
        raise ValidationError(
            "A refund has already been processed for this payment."
        )

    try:
        amount = Decimal(str(refund_amount)).quantize(
            Decimal("0.01"),
            rounding=ROUND_HALF_UP,
        )
    except (InvalidOperation, TypeError, ValueError):
        raise ValidationError(
            "Invalid refund amount."
        )

    if amount <= Decimal("0.00"):
        raise ValidationError(
            "Refund amount must be greater than zero."
        )

    if amount > payment.amount:
        raise ValidationError(
            "Refund amount cannot exceed the payment amount."
        )

    if outcome == "failed":

        payment.status = Payment.Status.SUCCESSFUL

        payment.gateway = "mock"

        payment.gateway_response = {
            "gateway": "mock",
            "refund_status": "failed",
            "message": "Mock refund failed by admin simulation.",
        }

        payment.save(
            update_fields=[
                "status",
                "gateway",
                "gateway_response",
                "updated_at",
            ]
        )

        return payment

    refund_reference = (
        f"MOCK-REFUND-{uuid.uuid4().hex[:16].upper()}"
    )

    gateway_response = {
        "gateway": "mock",
        "refund_status": "success",
        "refund_reference": refund_reference,
        "refund_amount": str(amount),
        "message": "Mock refund completed successfully.",
    }

    payment.gateway = "mock"

    payment.save(
        update_fields=[
            "gateway",
            "updated_at",
        ]
    )

    return complete_refund(
        payment_id=payment.id,
        refund_amount=amount,
        refund_reference=refund_reference,
        gateway_response=gateway_response,
    )