from decimal import Decimal, ROUND_HALF_UP

from django.contrib.auth import get_user_model
from django.db import transaction
from django.utils import timezone

from rest_framework import serializers

from accounts.models import Address
from products.models import Product
from store.services import calculate_order_totals

from .models import Order, OrderItem, Coupon , Payment


User = get_user_model()


class OrderItemSerializer(serializers.ModelSerializer):

    class Meta:
        model = OrderItem

        fields = [
            "id",
            "product_id",
            "product_name",
            "product_image",
            "unit_price",
            "quantity",
            "line_total",
            "created_at",
        ]

        read_only_fields = fields

class OrderSerializer(serializers.ModelSerializer):

    items = OrderItemSerializer(many=True, read_only=True)

    customer_email = serializers.CharField(
        source="user.email",
        read_only=True
    )

    class Meta:
        model = Order
        fields = "__all__"
        read_only_fields = tuple(
            field.name for field in Order._meta.fields
        )

class AdminCustomerSerializer(serializers.ModelSerializer):

    total_orders = serializers.IntegerField(read_only=True)

    total_spent = serializers.DecimalField(
        max_digits=14,
        decimal_places=2,
        read_only=True,
        allow_null=True
    )

    latest_order = serializers.SerializerMethodField()
    order_history = serializers.SerializerMethodField()

    class Meta:
        model = User

        fields = [
            "id",
            "first_name",
            "last_name",
            "email",
            "phone_number",
            "is_active",
            "date_joined",
            "total_orders",
            "total_spent",
            "latest_order",
            "order_history",
        ]

        read_only_fields = fields

    def get_latest_order(self, user):

        orders = getattr(user, "customer_orders", [])

        if not orders:
            return None

        order = orders[0]

        return {
            "order_number": str(order.order_number),
            "address_line": order.address_line,
            "landmark": order.landmark,
            "city": order.city,
            "state": order.state,
            "pincode": order.pincode,
            "address_type": order.address_type,
            "created_at": order.created_at,
        }

    def get_order_history(self, user):

        orders = getattr(user, "customer_orders", [])

        return [
            {
                "order_number": str(order.order_number),
                "created_at": order.created_at,
                "status": order.status,
                "total_amount": order.total_amount,
            }
            for order in orders
        ]


class OrderItemCreateSerializer(serializers.Serializer):

    product_id = serializers.IntegerField()

    quantity = serializers.IntegerField(
        min_value=1
    )


class OrderCreateSerializer(serializers.Serializer):

    address_id = serializers.IntegerField()

    payment_method = serializers.ChoiceField(
        choices=Order.PaymentMethod.choices
    )

    coupon_code = serializers.CharField(
        required=False,
        allow_blank=True,
        max_length=50
    )

    items = OrderItemCreateSerializer(
        many=True,
        allow_empty=False
    )

    def validate_items(self, items):

        product_ids = [
            item["product_id"]
            for item in items
        ]

        if len(product_ids) != len(set(product_ids)):
            raise serializers.ValidationError(
                "Duplicate products are not allowed."
            )

        return items

    @transaction.atomic
    def create(self, validated_data):

        user = self.context["request"].user

        address_id = validated_data["address_id"]

        payment_method = validated_data["payment_method"]

        requested_items = validated_data["items"]

        coupon_code = validated_data.get(
            "coupon_code", ""
        ).strip().upper()

        # Lock and verify user's address
        try:
            address = Address.objects.select_for_update().get(
                id=address_id,
                user=user
            )

        except Address.DoesNotExist:
            raise serializers.ValidationError({
                "address_id": "Invalid delivery address."
            })

        # Collect product IDs
        product_ids = [
            item["product_id"]
            for item in requested_items
        ]

        # Lock active products in consistent order
        products = Product.objects.select_for_update().filter(
            id__in=product_ids,
            is_active=True,
            category__is_active=True
        ).order_by("id")

        product_map = {
            product.id: product
            for product in products
        }

        if len(product_map) != len(product_ids):
            raise serializers.ValidationError({
                "items": "One or more products are unavailable."
            })

        subtotal = Decimal("0.00")

        order_items = []

        # Validate stock and calculate database prices
        for item in requested_items:

            product = product_map[item["product_id"]]

            quantity = item["quantity"]

            if product.stock < quantity:
                raise serializers.ValidationError({
                    "stock": (
                        f"Insufficient stock for {product.name}. "
                        f"Available: {product.stock}"
                    )
                })

            unit_price = product.price

            subtotal += unit_price * quantity

            order_items.append({
                "product": product,
                "quantity": quantity,
                "unit_price": unit_price,
            })

        # Coupon validation
        discount = Decimal("0.00")
        coupon = None

        if coupon_code:

            try:
                coupon = Coupon.objects.select_for_update().get(
                    code__iexact=coupon_code
                )

            except Coupon.DoesNotExist:
                raise serializers.ValidationError({
                    "coupon_code": "Invalid coupon code."
                })

            today = timezone.localdate()

            if not coupon.is_active:
                raise serializers.ValidationError({
                    "coupon_code": "This coupon is currently inactive."
                })

            if today < coupon.start_date:
                raise serializers.ValidationError({
                    "coupon_code": "This coupon is not active yet."
                })

            if today > coupon.expiry_date:
                raise serializers.ValidationError({
                    "coupon_code": "This coupon has expired."
                })

            if coupon.used_count >= coupon.usage_limit:
                raise serializers.ValidationError({
                    "coupon_code": "Coupon usage limit has been reached."
                })

            if subtotal < coupon.min_order:
                raise serializers.ValidationError({
                    "coupon_code": (
                        f"Minimum order amount for this coupon is "
                        f"₹{coupon.min_order}."
                    )
                })

            # Percentage discount
            if coupon.discount_type == Coupon.DiscountType.PERCENTAGE:

                discount = (
                    subtotal * coupon.discount_value
                    / Decimal("100")
                )

                if coupon.max_discount > 0:
                    discount = min(
                        discount,
                        coupon.max_discount
                    )

            # Fixed discount
            elif coupon.discount_type == Coupon.DiscountType.FIXED:

                discount = coupon.discount_value

            discount = min(discount, subtotal)

            discount = discount.quantize(
                Decimal("0.01"),
                rounding=ROUND_HALF_UP
            )

        # Calculate shipping, tax and final amount
        # using StoreSettings
        totals = calculate_order_totals(
            subtotal=subtotal,
            discount=discount
        )

        # Create order
        order = Order.objects.create(
            user=user,

            payment_method=payment_method,

            payment_status=Order.PaymentStatus.PENDING,

            status=Order.Status.PENDING,

            subtotal=subtotal,
            shipping_charge=totals["shipping_charge"],
            discount=discount,
            tax_amount=totals["tax_amount"],
            total_amount=totals["total_amount"],

            coupon_code=coupon.code if coupon else "",

            full_name=address.full_name,
            phone_number=address.phone_number,
            address_line=address.address_line,
            landmark=address.landmark,
            city=address.city,
            state=address.state,
            pincode=address.pincode,
            address_type=address.address_type,
        )

        # Create order items and decrease stock
        for item in order_items:

            product = item["product"]

            quantity = item["quantity"]

            OrderItem.objects.create(
                order=order,

                product_id=str(product.id),

                product_name=product.name,

                product_image=product.image or "",

                unit_price=item["unit_price"],

                quantity=quantity,
            )

            product.stock -= quantity

            product.save(
                update_fields=["stock", "updated_at"]
            )

        # Update coupon usage after successful order creation
        if coupon:

            coupon.used_count += 1

            coupon.save(
                update_fields=["used_count", "updated_at"]
            )

        return order


class CouponSerializer(serializers.ModelSerializer):

    class Meta:
        model = Coupon

        fields = [
            "id",
            "code",
            "discount_type",
            "discount_value",
            "min_order",
            "max_discount",
            "usage_limit",
            "used_count",
            "start_date",
            "expiry_date",
            "is_active",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "used_count",
            "created_at",
            "updated_at",
        ]

    def validate_code(self, value):

        value = value.strip().upper()

        if not value:
            raise serializers.ValidationError(
                "Coupon code cannot be empty."
            )

        existing = Coupon.objects.filter(
            code__iexact=value
        )

        if self.instance:
            existing = existing.exclude(
                pk=self.instance.pk
            )

        if existing.exists():
            raise serializers.ValidationError(
                "This coupon code already exists."
            )

        return value

    def validate(self, attrs):

        instance = self.instance

        discount_type = attrs.get(
            "discount_type",
            getattr(instance, "discount_type", None)
        )

        discount_value = attrs.get(
            "discount_value",
            getattr(instance, "discount_value", None)
        )

        min_order = attrs.get(
            "min_order",
            getattr(instance, "min_order", 0)
        )

        max_discount = attrs.get(
            "max_discount",
            getattr(instance, "max_discount", 0)
        )

        usage_limit = attrs.get(
            "usage_limit",
            getattr(instance, "usage_limit", None)
        )

        used_count = getattr(instance, "used_count", 0)

        start_date = attrs.get(
            "start_date",
            getattr(instance, "start_date", None)
        )

        expiry_date = attrs.get(
            "expiry_date",
            getattr(instance, "expiry_date", None)
        )

        errors = {}

        if discount_value is not None and discount_value <= 0:
            errors["discount_value"] = (
                "Discount value must be greater than zero."
            )

        if (
            discount_type == Coupon.DiscountType.PERCENTAGE
            and discount_value is not None
            and discount_value > 100
        ):
            errors["discount_value"] = (
                "Percentage discount cannot exceed 100%."
            )

        if min_order is not None and min_order < 0:
            errors["min_order"] = (
                "Minimum order amount cannot be negative."
            )

        if max_discount is not None and max_discount < 0:
            errors["max_discount"] = (
                "Maximum discount cannot be negative."
            )

        if usage_limit is not None:

            if usage_limit <= 0:
                errors["usage_limit"] = (
                    "Usage limit must be greater than zero."
                )

            elif usage_limit < used_count:
                errors["usage_limit"] = (
                    "Usage limit cannot be less than already used count."
                )

        if start_date and expiry_date and expiry_date < start_date:
            errors["expiry_date"] = (
                "Expiry date cannot be before the start date."
            )

        if errors:
            raise serializers.ValidationError(errors)

        return attrs
    
class PaymentSerializer(serializers.ModelSerializer):

    order_number = serializers.UUIDField(
        source="order.order_number",
        read_only=True
    )

    class Meta:
        model = Payment

        fields = [
            "id",
            "order",
            "order_number",
            "payment_method",
            "amount",
            "status",
            "gateway",
            "gateway_order_id",
            "transaction_id",
            "failure_reason",
            "refund_amount",
            "refund_reference",
            "paid_at",
            "refunded_at",
            "created_at",
            "updated_at",
        ]

        read_only_fields = fields