from django.urls import path

from .views import (
    OrderCreateView,
    OrderListView,
    OrderDetailView,
    OrderCancelView,

    AdminOrderListView,
    AdminOrderStatusUpdateView,
    AdminCustomerListView,

    AdminCouponListCreateView,
    AdminCouponDetailView,
    CouponValidateView,

    PaymentListView,
    AdminPaymentListView,
)

from .tracking_views import (
    CustomerOrderTrackingView,
    AdminOrderTrackingView,
)

from .mock_payment_views import (
    MockPaymentProcessView,
    MockPaymentRetryView,
    MockPaymentRefundView,
)


urlpatterns = [

    # Customer Orders
    path(
        "",
        OrderListView.as_view(),
        name="order-list",
    ),

    path(
        "create/",
        OrderCreateView.as_view(),
        name="order-create",
    ),

    path(
        "<int:pk>/cancel/",
        OrderCancelView.as_view(),
        name="order-cancel",
    ),

    # Customer Order Tracking
    path(
        "<int:pk>/tracking/",
        CustomerOrderTrackingView.as_view(),
        name="customer-order-tracking",
    ),

    # Coupons
    path(
        "coupons/validate/",
        CouponValidateView.as_view(),
        name="coupon-validate",
    ),

    # Customer Payments
    path(
        "payments/",
        PaymentListView.as_view(),
        name="payment-list",
    ),

    path(
        "payments/<int:payment_id>/mock/",
        MockPaymentProcessView.as_view(),
        name="mock-payment-process",
    ),

    path(
        "payments/<int:payment_id>/retry/",
        MockPaymentRetryView.as_view(),
        name="mock-payment-retry",
    ),

    path(
        "payments/<int:payment_id>/refund/",
        MockPaymentRefundView.as_view(),
        name="mock-payment-refund",
    ),

    # Admin Payments
    path(
        "admin/payments/",
        AdminPaymentListView.as_view(),
        name="admin-payment-list",
    ),

    # Admin Orders
    path(
        "admin/",
        AdminOrderListView.as_view(),
        name="admin-order-list",
    ),

    path(
        "admin/<int:pk>/status/",
        AdminOrderStatusUpdateView.as_view(),
        name="admin-order-status-update",
    ),

    # Admin Order Tracking
    path(
        "admin/<int:pk>/tracking/",
        AdminOrderTrackingView.as_view(),
        name="admin-order-tracking",
    ),

    # Admin Customers
    path(
        "admin/customers/",
        AdminCustomerListView.as_view(),
        name="admin-customer-list",
    ),

    # Admin Coupons
    path(
        "admin/coupons/",
        AdminCouponListCreateView.as_view(),
        name="admin-coupon-list-create",
    ),

    path(
        "admin/coupons/<int:pk>/",
        AdminCouponDetailView.as_view(),
        name="admin-coupon-detail",
    ),

    # Order Detail
    path(
        "<int:pk>/",
        OrderDetailView.as_view(),
        name="order-detail",
    ),

]