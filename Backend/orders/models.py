import uuid

from decimal import Decimal

from django.conf import settings
from django.db import models


class Order(models.Model):
    class Status(models.TextChoices):
        PENDING = "pending", "Pending"
        CONFIRMED = "confirmed", "Confirmed"
        PROCESSING = "processing", "Processing"
        SHIPPED = "shipped", "Shipped"
        DELIVERED = "delivered", "Delivered"
        CANCELLED = "cancelled", "Cancelled"

    class PaymentMethod(models.TextChoices):
        COD = "cod", "Cash on Delivery"
        ONLINE = "online", "Online Payment"

    class PaymentStatus(models.TextChoices):
        PENDING = "pending", "Pending"
        PAID = "paid", "Paid"
        FAILED = "failed", "Failed"
        REFUNDED = "refunded", "Refunded"

    class AddressType(models.TextChoices):
        HOME = "Home", "Home"
        OFFICE = "Office", "Office"
        OTHER = "Other", "Other"

    # Order identification
    order_number = models.UUIDField(
        default=uuid.uuid4,
        unique=True,
        editable=False
    )

    # Customer
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="orders"
    )

    # Order status
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING
    )

    # Payment information
    payment_method = models.CharField(
        max_length=20,
        choices=PaymentMethod.choices
    )

    payment_status = models.CharField(
        max_length=20,
        choices=PaymentStatus.choices,
        default=PaymentStatus.PENDING
    )

    # Price information
    subtotal = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=Decimal("0.00")
    )

    shipping_charge = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=Decimal("0.00")
    )

    discount = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=Decimal("0.00")
    )

    tax_amount = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=Decimal("0.00")
    )

    total_amount = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=Decimal("0.00")
    )

    coupon_code = models.CharField(
        max_length=50,
        blank=True,
        default=""
    )

    # Delivery address snapshot
    full_name = models.CharField(max_length=150)

    phone_number = models.CharField(max_length=15)

    address_line = models.TextField()

    landmark = models.CharField(
        max_length=255,
        blank=True,
        default=""
    )

    city = models.CharField(max_length=100)

    state = models.CharField(max_length=100)

    pincode = models.CharField(max_length=10)

    address_type = models.CharField(
        max_length=10,
        choices=AddressType.choices,
        default=AddressType.HOME
    )

    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

        indexes = [
            models.Index(
                fields=["user", "-created_at"],
                name="order_user_created_idx"
            ),
            models.Index(
                fields=["status", "-created_at"],
                name="order_status_created_idx"
            ),
        ]

    def __str__(self):
        return f"Order {self.order_number} - {self.user}"
    
    
    
    
class OrderItem(models.Model):
    order = models.ForeignKey(
        Order,
        on_delete=models.CASCADE,
        related_name="items"
    )

    # Product snapshot
    product_id = models.CharField(
        max_length=100,
        blank=True,
        default=""
    )

    product_name = models.CharField(max_length=255)

    product_image = models.CharField(
        max_length=500,
        blank=True,
        default=""
    )

    # Purchase-time pricing
    unit_price = models.DecimalField(
        max_digits=12,
        decimal_places=2
    )

    quantity = models.PositiveIntegerField()

    line_total = models.DecimalField(
        max_digits=14,
        decimal_places=2,
        editable=False
    )

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["id"]

        constraints = [
            models.CheckConstraint(
                condition=models.Q(quantity__gt=0),
                name="order_item_quantity_positive"
            ),
            models.CheckConstraint(
                condition=models.Q(unit_price__gte=0),
                name="order_item_price_nonnegative"
            ),
        ]

        indexes = [
            models.Index(
                fields=["order"],
                name="order_item_order_idx"
            ),
        ]

    def save(self, *args, **kwargs):
        self.line_total = self.unit_price * self.quantity

        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.product_name} x {self.quantity}"
    
    
    
class Coupon(models.Model):

    class DiscountType(models.TextChoices):
        PERCENTAGE = "percentage", "Percentage"
        FIXED = "fixed", "Fixed"

    code = models.CharField(
        max_length=50,
        unique=True
    )

    discount_type = models.CharField(
        max_length=20,
        choices=DiscountType.choices
    )

    discount_value = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )

    min_order = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=0
    )

    max_discount = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=0
    )

    usage_limit = models.PositiveIntegerField()

    used_count = models.PositiveIntegerField(default=0)

    start_date = models.DateField()

    expiry_date = models.DateField()

    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return self.code
    
    
class Payment(models.Model):

    class Status(models.TextChoices):
        PENDING = "pending", "Pending"
        PROCESSING = "processing", "Processing"
        SUCCESSFUL = "successful", "Successful"
        FAILED = "failed", "Failed"
        REFUND_PENDING = "refund_pending", "Refund Pending"
        PARTIALLY_REFUNDED = "partially_refunded", "Partially Refunded"
        REFUNDED = "refunded", "Refunded"

    order = models.ForeignKey(
        Order,
        on_delete=models.PROTECT,
        related_name="payments"
    )

    payment_method = models.CharField(
        max_length=20,
        choices=Order.PaymentMethod.choices
    )

    amount = models.DecimalField(
        max_digits=12,
        decimal_places=2
    )

    status = models.CharField(
        max_length=25,
        choices=Status.choices,
        default=Status.PENDING
    )

    gateway = models.CharField(
        max_length=50,
        blank=True,
        default=""
    )

    gateway_order_id = models.CharField(
        max_length=150,
        blank=True,
        default=""
    )

    transaction_id = models.CharField(
        max_length=150,
        blank=True,
        default=""
    )

    gateway_response = models.JSONField(
        default=dict,
        blank=True
    )

    failure_reason = models.TextField(
        blank=True,
        default=""
    )

    refund_amount = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=0
    )

    refund_reference = models.CharField(
        max_length=150,
        blank=True,
        default=""
    )

    paid_at = models.DateTimeField(
        null=True,
        blank=True
    )

    refunded_at = models.DateTimeField(
        null=True,
        blank=True
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    class Meta:
        ordering = ["-created_at"]

        indexes = [
            models.Index(
                fields=["order", "status"],
                name="payment_order_status_idx"
            ),
            models.Index(
                fields=["transaction_id"],
                name="payment_transaction_idx"
            ),
        ]

        constraints = [
            models.CheckConstraint(
                condition=models.Q(amount__gt=0),
                name="payment_amount_positive"
            ),
            models.CheckConstraint(
                condition=models.Q(refund_amount__gte=0),
                name="payment_refund_nonnegative"
            ),
            models.CheckConstraint(
                condition=models.Q(refund_amount__lte=models.F("amount")),
                name="payment_refund_not_exceed_amount"
            ),
        ]

    def __str__(self):
        return f"Payment #{self.id} - {self.order.order_number}"