from django.urls import path
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView

from .views import (
    ProfileView,
    RegisterView,
    LoginView,
    ChangePasswordView,
    ResetPasswordView,
    ForgetPasswordView,
    AddressViewSet,
    AdminCustomerStatusUpdateView,
)

router = DefaultRouter()

router.register(
    r'addresses',
    AddressViewSet,
    basename='address'
)

urlpatterns = [
    # Authentication
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', LoginView.as_view(), name='login'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),

    # Profile
    path('profile/', ProfileView.as_view(), name='profile'),

    # Password Management
    path('change-password/', ChangePasswordView.as_view(), name='change_password'),
    path('forget-password/', ForgetPasswordView.as_view(), name='forget_password'),
    path(
        'reset-password/<int:uid>/<str:token>/',
        ResetPasswordView.as_view(),
        name='reset_password'
    ),

    # Admin Customer Management
    path(
        'admin/customers/<int:pk>/status/',
        AdminCustomerStatusUpdateView.as_view(),
        name='admin-customer-status-update'
    ),
] + router.urls