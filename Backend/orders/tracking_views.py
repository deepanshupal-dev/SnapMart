from django.db import transaction
from django.shortcuts import get_object_or_404

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, IsAdminUser
from rest_framework import status

from .models import Order
from .tracking_models import OrderTracking
from .tracking_serializers import OrderTrackingSerializer
from .services import validate_order_status_transition


class CustomerOrderTrackingView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request, pk):

        order = get_object_or_404(
            Order,
            pk=pk,
            user=request.user
        )

        tracking_history = order.tracking_history.all()

        serializer = OrderTrackingSerializer(
            tracking_history,
            many=True
        )

        return Response({
            "order_number": order.order_number,
            "current_status": order.status,
            "tracking_history": serializer.data
        })


class AdminOrderTrackingView(APIView):

    permission_classes = [IsAdminUser]

    def get(self, request, pk):

        order = get_object_or_404(Order, pk=pk)

        tracking_history = order.tracking_history.all()

        serializer = OrderTrackingSerializer(
            tracking_history,
            many=True
        )

        return Response({
            "order_number": order.order_number,
            "current_status": order.status,
            "tracking_history": serializer.data
        })

    def post(self, request, pk):

        new_status = request.data.get("status")
        title = request.data.get("title")
        description = request.data.get("description", "")
        location = request.data.get("location", "")

        if new_status not in Order.Status.values:
            return Response(
                {"error": "Invalid order status."},
                status=status.HTTP_400_BAD_REQUEST
            )

        with transaction.atomic():

            order = get_object_or_404(
                Order.objects.select_for_update(),
                pk=pk
            )

            if new_status == Order.Status.CANCELLED:
                return Response(
                    {
                        "error": (
                            "Please use the existing order "
                            "cancellation endpoint."
                        )
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

            try:
                validate_order_status_transition(
                    current_status=order.status,
                    new_status=new_status
                )

            except Exception as error:
                return Response(
                    {"error": str(error.detail)},
                    status=status.HTTP_400_BAD_REQUEST
                )

            order.status = new_status

            order.save(
                update_fields=["status", "updated_at"]
            )

            tracking = order.tracking_history.order_by(
                "-created_at",
                "-id"
            ).first()

            if tracking:
                if title:
                    tracking.title = title

                tracking.description = description
                tracking.location = location
                tracking.updated_by = request.user

                tracking.save(
                    update_fields=[
                        "title",
                        "description",
                        "location",
                        "updated_by"
                    ]
                )

        serializer = OrderTrackingSerializer(tracking)

        return Response(
            {
                "message": "Order tracking updated successfully.",
                "tracking": serializer.data
            },
            status=status.HTTP_200_OK
        )