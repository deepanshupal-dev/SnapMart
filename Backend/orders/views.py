from django.shortcuts import get_object_or_404
from django.contrib.auth import get_user_model
from django.db import transaction
from django.db.models import Count, Sum, Q, Prefetch
from django.utils import timezone

from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated, IsAdminUser
from rest_framework.response import Response
from rest_framework.views import APIView
from django.db import transaction
from .payment_services import create_pending_payment

from products.models import Product
from store.services import calculate_order_totals

from .models import Order, Coupon , Payment
from .services import (
    cancel_order,
    validate_order_status_transition,
)
from .serializers import (
    OrderSerializer,
    OrderCreateSerializer,
    AdminCustomerSerializer,
    CouponSerializer,
    PaymentSerializer,
)

User = get_user_model()

class OrderCreateView(APIView):
    permission_classes = [IsAuthenticated]

    @transaction.atomic
    def post(self, request):

        serializer = OrderCreateSerializer(
            data=request.data,
            context={"request": request}
        )

        serializer.is_valid(raise_exception=True)

        # Create order and order items
        order = serializer.save()

        # Automatically create payment record
        payment = create_pending_payment(order)

        return Response(
            {
                "message": "Order placed successfully.",
                "order": OrderSerializer(order).data,
                "payment": PaymentSerializer(payment).data,
            },
            status=status.HTTP_201_CREATED
        )

class OrderListView(generics.ListAPIView):
    serializer_class = OrderSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return (
            Order.objects
            .filter(user=self.request.user)
            .prefetch_related("items")
            .order_by("-created_at")
        )


class OrderDetailView(generics.RetrieveAPIView):
    serializer_class = OrderSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return (
            Order.objects
            .filter(user=self.request.user)
            .prefetch_related("items")
        )


class OrderCancelView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        get_object_or_404(
            Order,
            pk=pk,
            user=request.user,
        )

        order = cancel_order(
            order_id=pk,
            allowed_statuses=[
                Order.Status.PENDING,
                Order.Status.CONFIRMED,
            ],
        )

        return Response(
            {
                "message": "Order cancelled successfully.",
                "order": OrderSerializer(order).data,
            },
            status=status.HTTP_200_OK,
        )


class AdminOrderListView(generics.ListAPIView):
    serializer_class = OrderSerializer
    permission_classes = [IsAdminUser]

    def get_queryset(self):
        return (
            Order.objects
            .select_related("user")
            .prefetch_related("items")
            .order_by("-created_at")
        )


class AdminOrderStatusUpdateView(APIView):
    permission_classes = [IsAdminUser]

    def patch(self, request, pk):
        new_status = request.data.get("status")

        if new_status not in Order.Status.values:
            return Response(
                {"error": "Invalid order status."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # Cancellation uses centralized stock-restoration service.
        if new_status == Order.Status.CANCELLED:
            order = cancel_order(order_id=pk)

        else:
            # Lock the order to prevent concurrent status updates.
            with transaction.atomic():
                order = get_object_or_404(
                    Order.objects.select_for_update(),
                    pk=pk,
                )

                validate_order_status_transition(
                    current_status=order.status,
                    new_status=new_status,
                )

                order.status = new_status

                order.save(
                    update_fields=["status", "updated_at"],
                )

        return Response(
            {
                "message": "Order status updated successfully.",
                "order": OrderSerializer(order).data,
            },
            status=status.HTTP_200_OK,
        )


class AdminCustomerListView(generics.ListAPIView):
    serializer_class = AdminCustomerSerializer
    permission_classes = [IsAdminUser]

    def get_queryset(self):
        customer_orders = Order.objects.order_by("-created_at")

        return (
            User.objects
            .filter(is_staff=False, is_superuser=False)
            .annotate(
                total_orders=Count("orders", distinct=True),
                total_spent=Sum(
                    "orders__total_amount",
                    filter=~Q(
                        orders__status=Order.Status.CANCELLED
                    ),
                ),
            )
            .prefetch_related(
                Prefetch(
                    "orders",
                    queryset=customer_orders,
                    to_attr="customer_orders",
                )
            )
            .order_by("-date_joined")
        )


class AdminCouponListCreateView(generics.ListCreateAPIView):
    serializer_class = CouponSerializer
    permission_classes = [IsAdminUser]

    queryset = Coupon.objects.all()


class AdminCouponDetailView(
    generics.RetrieveUpdateDestroyAPIView
):
    serializer_class = CouponSerializer
    permission_classes = [IsAdminUser]

    queryset = Coupon.objects.all()

    def destroy(self, request, *args, **kwargs):
        coupon = self.get_object()

        if coupon.used_count > 0:
            return Response(
                {
                    "error": (
                        "This coupon has already been used. "
                        "Deactivate it instead of deleting."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        coupon.delete()

        return Response(
            {"message": "Coupon deleted successfully."},
            status=status.HTTP_200_OK,
        )


class CouponValidateView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        code = request.data.get("code")
        items = request.data.get("items")

        if not isinstance(code, str) or not code.strip():
            return Response(
                {"error": "Please provide a valid coupon code."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if not isinstance(items, list) or not items:
            return Response(
                {"error": "Please provide at least one cart item."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        code = code.strip().upper()
        quantities = {}

        for item in items:
            if not isinstance(item, dict):
                return Response(
                    {"error": "Invalid cart item data."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            product_id = item.get("product_id")
            quantity = item.get("quantity")

            if (
                not isinstance(product_id, int)
                or isinstance(product_id, bool)
                or not isinstance(quantity, int)
                or isinstance(quantity, bool)
                or quantity <= 0
            ):
                return Response(
                    {
                        "error": (
                            "Each item must have a valid product_id "
                            "and positive quantity."
                        )
                    },
                    status=status.HTTP_400_BAD_REQUEST,
                )

            if product_id in quantities:
                return Response(
                    {"error": "Duplicate products are not allowed."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            quantities[product_id] = quantity

        products = (
            Product.objects
            .filter(
                id__in=quantities.keys(),
                is_active=True,
            )
            .filter(
                Q(category__isnull=True)
                | Q(category__is_active=True)
            )
        )

        product_map = {
            product.id: product
            for product in products
        }

        if len(product_map) != len(quantities):
            return Response(
                {
                    "error": (
                        "One or more products are unavailable. "
                        "Please refresh your cart."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        subtotal = 0

        for product_id, quantity in quantities.items():
            product = product_map[product_id]

            if product.stock < quantity:
                return Response(
                    {
                        "error": (
                            f"Insufficient stock for {product.name}."
                        )
                    },
                    status=status.HTTP_400_BAD_REQUEST,
                )

            subtotal += product.price * quantity

        try:
            coupon = Coupon.objects.get(code__iexact=code)

        except Coupon.DoesNotExist:
            return Response(
                {"error": "Invalid coupon code."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        today = timezone.localdate()

        if not coupon.is_active:
            return Response(
                {"error": "This coupon is currently inactive."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if today < coupon.start_date:
            return Response(
                {"error": "This coupon is not active yet."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if today > coupon.expiry_date:
            return Response(
                {"error": "This coupon has expired."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if coupon.used_count >= coupon.usage_limit:
            return Response(
                {"error": "This coupon usage limit has been reached."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if subtotal < coupon.min_order:
            return Response(
                {
                    "error": (
                        f"Minimum order amount for this coupon is "
                        f"₹{coupon.min_order}."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        if coupon.discount_type == Coupon.DiscountType.PERCENTAGE:
            discount = (
                subtotal * coupon.discount_value
            ) / 100

            if coupon.max_discount > 0:
                discount = min(discount, coupon.max_discount)

        else:
            discount = coupon.discount_value

        discount = min(discount, subtotal)

        totals = calculate_order_totals(
            subtotal=subtotal,
            discount=discount,
        )

        return Response(
            {
                "message": "Coupon applied successfully.",
                "coupon": {
                    "code": coupon.code,
                    "discount_type": coupon.discount_type,
                    "discount_value": str(coupon.discount_value),
                },
                "subtotal": str(subtotal),
                "shipping_charge": str(totals["shipping_charge"]),
                "discount": str(discount),
                "tax_amount": str(totals["tax_amount"]),
                "total_amount": str(totals["total_amount"]),
            },
            status=status.HTTP_200_OK,
        )
        

class PaymentListView(generics.ListAPIView):
    """
    Logged-in customer can see only their own payments.
    """

    serializer_class = PaymentSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return (
            Payment.objects
            .filter(order__user=self.request.user)
            .select_related("order")
            .order_by("-created_at")
        )


class AdminPaymentListView(generics.ListAPIView):
    """
    Admin can view all customer payments.
    """

    serializer_class = PaymentSerializer
    permission_classes = [IsAdminUser]

    def get_queryset(self):
        return (
            Payment.objects
            .select_related("order", "order__user")
            .order_by("-created_at")
        )