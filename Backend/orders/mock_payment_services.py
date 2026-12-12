import uuid

from django.db import transaction

from rest_framework.exceptions import ValidationError

from .models import Order, Payment
from .payment_services import (
    mark_payment_successful,
    mark_payment_failed,
)


@transaction.atomic
def process_mock_payment(payment_id, outcome):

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

    # Always lock Order before Payment.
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

    # Payment validations
    if payment.payment_method != Order.PaymentMethod.ONLINE:
        raise ValidationError(
            "Mock payment is available only for online payments."
        )

    if order.status == Order.Status.CANCELLED:
        raise ValidationError(
            "Cannot process payment for a cancelled order."
        )

    if payment.status not in [
        Payment.Status.PENDING,
        Payment.Status.PROCESSING,
    ]:
        raise ValidationError(
            "This payment cannot be processed."
        )

    # Another successful payment must not exist.
    another_successful_payment = Payment.objects.filter(
        order=order,
        status=Payment.Status.SUCCESSFUL,
    ).exclude(
        pk=payment.pk
    ).exists()

    if another_successful_payment:
        raise ValidationError(
            "Another payment has already been completed."
        )

    # Mark gateway as mock.
    payment.gateway = "mock"

    payment.save(
        update_fields=[
            "gateway",
            "updated_at",
        ]
    )

    # Simulate successful payment.
    if outcome == "success":

        transaction_id = (
            f"MOCK-{uuid.uuid4().hex[:16].upper()}"
        )

        gateway_response = {
            "gateway": "mock",
            "status": "success",
            "transaction_id": transaction_id,
            "message": "Mock payment completed successfully.",
            "demo": True,
        }

        return mark_payment_successful(
            payment_id=payment.id,
            transaction_id=transaction_id,
            gateway_response=gateway_response,
        )

    # Simulate failed payment.
    failure_reason = (
        "Mock payment failed by user simulation."
    )

    gateway_response = {
        "gateway": "mock",
        "status": "failed",
        "message": failure_reason,
        "demo": True,
    }

    return mark_payment_failed(
        payment_id=payment.id,
        failure_reason=failure_reason,
        gateway_response=gateway_response,
    )