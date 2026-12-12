from django.conf import settings
from django.db import transaction

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, IsAdminUser
from rest_framework import status
from rest_framework.exceptions import ValidationError

from .models import Order, Payment
from .serializers import PaymentSerializer
from .payment_services import create_pending_payment
from .mock_payment_services import process_mock_payment
from .refund_services import process_mock_refund


def mock_payments_enabled():

    if not settings.ENABLE_MOCK_PAYMENTS:
        return Response(
            {
                "message": "Mock payment system is currently disabled."
            },
            status=status.HTTP_503_SERVICE_UNAVAILABLE,
        )

    return None


class MockPaymentProcessView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request, payment_id):

        disabled_response = mock_payments_enabled()

        if disabled_response:
            return disabled_response

        payment = Payment.objects.filter(
            pk=payment_id,
            order__user=request.user,
        ).first()

        if not payment:
            return Response(
                {
                    "message": "Payment not found."
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        outcome = request.data.get("outcome")

        if outcome not in ["success", "failed"]:
            return Response(
                {
                    "message": "Outcome must be success or failed."
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:

            payment = process_mock_payment(
                payment_id=payment.id,
                outcome=outcome,
            )

            return Response(
                {
                    "message": (
                        "Demo payment completed successfully."
                        if outcome == "success"
                        else "Demo payment failed."
                    ),
                    "demo": True,
                    "payment": PaymentSerializer(payment).data,
                },
                status=status.HTTP_200_OK,
            )

        except ValidationError as error:

            return Response(
                {
                    "message": error.detail,
                },
                status=status.HTTP_400_BAD_REQUEST,
            )


class MockPaymentRetryView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request, payment_id):

        disabled_response = mock_payments_enabled()

        if disabled_response:
            return disabled_response

        previous_payment = Payment.objects.filter(
            pk=payment_id,
            order__user=request.user,
        ).select_related("order").first()

        if not previous_payment:
            return Response(
                {
                    "message": "Payment not found."
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        if previous_payment.payment_method != Order.PaymentMethod.ONLINE:
            return Response(
                {
                    "message": "Only online payments can be retried."
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:

            with transaction.atomic():

                order = (
                    Order.objects
                    .select_for_update()
                    .get(pk=previous_payment.order_id)
                )

                if order.status == Order.Status.CANCELLED:
                    raise ValidationError(
                        "Payment cannot be retried for a cancelled order."
                    )

                if previous_payment.status == Payment.Status.SUCCESSFUL:
                    raise ValidationError(
                        "This payment has already been completed."
                    )

                if previous_payment.status not in [
                    Payment.Status.FAILED,
                    Payment.Status.PENDING,
                    Payment.Status.PROCESSING,
                ]:
                    raise ValidationError(
                        "This payment cannot be retried."
                    )

                new_payment = create_pending_payment(order)

                if new_payment.status == Payment.Status.SUCCESSFUL:
                    raise ValidationError(
                        "This order has already been paid."
                    )

                return Response(
                    {
                        "message": "Payment attempt is ready.",
                        "demo": True,
                        "payment": PaymentSerializer(new_payment).data,
                    },
                    status=status.HTTP_200_OK,
                )

        except ValidationError as error:

            return Response(
                {
                    "message": error.detail,
                },
                status=status.HTTP_400_BAD_REQUEST,
            )


class MockPaymentRefundView(APIView):

    permission_classes = [IsAdminUser]

    def post(self, request, payment_id):

        disabled_response = mock_payments_enabled()

        if disabled_response:
            return disabled_response

        payment = Payment.objects.filter(
            pk=payment_id
        ).first()

        if not payment:
            return Response(
                {
                    "message": "Payment not found."
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        outcome = request.data.get("outcome")

        refund_amount = request.data.get("refund_amount")

        if outcome not in ["success", "failed"]:
            return Response(
                {
                    "message": "Outcome must be success or failed."
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        if refund_amount is None:
            return Response(
                {
                    "message": "Refund amount is required."
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:

            payment = process_mock_refund(
                payment_id=payment.id,
                outcome=outcome,
                refund_amount=refund_amount,
            )

            return Response(
                {
                    "message": (
                        "Demo refund completed successfully."
                        if outcome == "success"
                        else "Demo refund failed."
                    ),
                    "demo": True,
                    "payment": PaymentSerializer(payment).data,
                },
                status=status.HTTP_200_OK,
            )

        except ValidationError as error:

            return Response(
                {
                    "message": error.detail,
                },
                status=status.HTTP_400_BAD_REQUEST,
            )