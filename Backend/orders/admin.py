from django.contrib import admin
from .models import Payment


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):

    list_display = (
        "id",
        "order",
        "payment_method",
        "amount",
        "status",
        "gateway",
        "transaction_id",
        "created_at",
    )

    list_filter = (
        "status",
        "payment_method",
        "gateway",
        "created_at",
    )

    search_fields = (
        "order__order_number",
        "transaction_id",
        "gateway_order_id",
        "refund_reference",
    )

    readonly_fields = (
        "order",
        "payment_method",
        "amount",
        "status",
        "gateway",
        "gateway_order_id",
        "transaction_id",
        "gateway_response",
        "failure_reason",
        "refund_amount",
        "refund_reference",
        "paid_at",
        "refunded_at",
        "created_at",
        "updated_at",
    )

    ordering = ("-created_at",)

    def has_add_permission(self, request):
        return False

    def has_delete_permission(self, request, obj=None):
        return False