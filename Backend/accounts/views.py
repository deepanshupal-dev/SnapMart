from django.conf import settings
from django.core.mail import send_mail
from django.contrib.auth.tokens import PasswordResetTokenGenerator
from django.contrib.auth import get_user_model
from django.shortcuts import get_object_or_404
from django.db import transaction

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, viewsets
from rest_framework.permissions import IsAuthenticated, IsAdminUser
from rest_framework.exceptions import ValidationError

from rest_framework_simplejwt.token_blacklist.models import (
    BlacklistedToken,
    OutstandingToken
)

from .serializers import (
    RegisterSerializer,
    LoginSerializer,
    ProfileSerializer,
    ProfileUpdateSerializer,
    ChangePasswordSerializer,
    ForgetPasswordSerializer,
    ResetPasswordSerializer,
    AddressSerializer
)

from .models import CustomUser, Address


token_generator = PasswordResetTokenGenerator()
User = get_user_model()


class RegisterView(APIView):
    def post(self, request):
        serializer = RegisterSerializer(data=request.data)

        if serializer.is_valid():
            user = serializer.save()

            return Response({
                "message": "Registration successful",
                "user": {
                    "full_name": f"{user.first_name} {user.last_name}".strip(),
                    "email": user.email
                }
            }, status=status.HTTP_201_CREATED)

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )


class LoginView(APIView):
    def post(self, request):
        serializer = LoginSerializer(
            data=request.data,
            context={"request": request}
        )

        if not serializer.is_valid():
            return Response(
                serializer.errors,
                status=status.HTTP_400_BAD_REQUEST
            )

        refresh = serializer.validated_data["refresh"]
        access = serializer.validated_data["access"]

        return Response({
            "message": "Login successful",
            "access": access,
            "refresh": refresh
        }, status=status.HTTP_200_OK)


class ProfileView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        serializer = ProfileSerializer(user)

        return Response(
            serializer.data,
            status=status.HTTP_200_OK
        )

    def put(self, request):
        user = request.user

        serializer = ProfileUpdateSerializer(
            user,
            data=request.data
        )

        if serializer.is_valid():
            serializer.save()

            return Response(
                serializer.data,
                status=status.HTTP_200_OK
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    def patch(self, request):
        user = request.user

        serializer = ProfileUpdateSerializer(
            user,
            data=request.data,
            partial=True
        )

        if serializer.is_valid():
            serializer.save()

            return Response(
                serializer.data,
                status=status.HTTP_200_OK
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )


class ChangePasswordView(APIView):
    permission_classes = [IsAuthenticated]

    def put(self, request):
        user = request.user

        serializer = ChangePasswordSerializer(
            user,
            data=request.data,
            context={"request": request}
        )

        if serializer.is_valid():
            serializer.save()

            outstanding_tokens = OutstandingToken.objects.filter(
                user=user
            )

            for outstanding_token in outstanding_tokens:
                BlacklistedToken.objects.get_or_create(
                    token=outstanding_token
                )

            return Response(
                {"message": "Password changed successfully"},
                status=status.HTTP_200_OK
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )


class ForgetPasswordView(APIView):
    def post(self, request):
        serializer = ForgetPasswordSerializer(data=request.data)

        if serializer.is_valid():

            email = serializer.validated_data["email"]
            user = CustomUser.objects.filter(email=email).first()

            if user:
                token = token_generator.make_token(user)

                reset_url = (
                    f"http://localhost:5173/"
                    f"reset-password/{user.pk}/{token}"
                )

                user_name = (
                    user.first_name
                    if user.first_name
                    else user.email.split("@")[0]
                )

                send_mail(
                    subject="SnapMart - Password Reset Request",
                    message=(
                        f"Hi {user_name},\n\n"
                        "You have requested to reset your password.\n\n"
                        "Click the link below to reset your password:\n\n"
                        f"{reset_url}\n\n"
                        "If you did not request this, please ignore this email."
                    ),
                    from_email=settings.DEFAULT_FROM_EMAIL,
                    recipient_list=[user.email],
                    fail_silently=False,
                )

            return Response(
                {
                    "message": (
                        "If an account exists with this email, "
                        "password reset instructions will be sent."
                    )
                },
                status=status.HTTP_200_OK
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )


class ResetPasswordView(APIView):
    def post(self, request, uid, token):
        data = {
            "uid": uid,
            "token": token,
            "new_password": request.data.get("new_password"),
            "confirm_new_password": request.data.get(
                "confirm_new_password"
            )
        }

        serializer = ResetPasswordSerializer(data=data)

        if serializer.is_valid():
            user = serializer.save()

            outstanding_tokens = OutstandingToken.objects.filter(
                user=user
            )

            for outstanding_token in outstanding_tokens:
                BlacklistedToken.objects.get_or_create(
                    token=outstanding_token
                )

            return Response(
                {"message": "Password reset successfully."},
                status=status.HTTP_200_OK
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )


class AddressViewSet(viewsets.ModelViewSet):
    serializer_class = AddressSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Address.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        user = self.request.user

        with transaction.atomic():
            User.objects.select_for_update().get(pk=user.pk)

            is_first_address = not Address.objects.filter(
                user=user
            ).exists()

            is_default = serializer.validated_data.get(
                "is_default",
                False
            )

            if is_first_address:
                is_default = True

            if is_default:
                Address.objects.filter(user=user).update(
                    is_default=False
                )

            serializer.save(
                user=user,
                is_default=is_default
            )

    def perform_update(self, serializer):
        user = self.request.user

        with transaction.atomic():
            User.objects.select_for_update().get(pk=user.pk)

            is_default = serializer.validated_data.get(
                "is_default",
                serializer.instance.is_default
            )

            if serializer.instance.is_default and not is_default:
                raise ValidationError({
                    "is_default": (
                        "Select another default address before "
                        "removing the current default."
                    )
                })

            if is_default:
                Address.objects.filter(
                    user=user
                ).exclude(
                    id=serializer.instance.id
                ).update(is_default=False)

            serializer.save(is_default=is_default)

    def perform_destroy(self, instance):
        user = self.request.user

        with transaction.atomic():
            User.objects.select_for_update().get(pk=user.pk)

            was_default = instance.is_default

            instance.delete()

            if was_default:
                next_address = Address.objects.filter(
                    user=user
                ).first()

                if next_address:
                    next_address.is_default = True
                    next_address.save(
                        update_fields=["is_default"]
                    )


class AdminCustomerStatusUpdateView(APIView):
    permission_classes = [IsAdminUser]

    def patch(self, request, pk):
        is_active = request.data.get("is_active")

        if not isinstance(is_active, bool):
            return Response(
                {
                    "error": (
                        "Please provide is_active as true or false."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        customer = get_object_or_404(
            User.objects.filter(
                is_staff=False,
                is_superuser=False
            ),
            pk=pk
        )

        if customer.is_active == is_active:
            return Response(
                {
                    "message": (
                        "Customer account is already "
                        f"{'active' if is_active else 'inactive'}."
                    ),
                    "customer": {
                        "id": customer.id,
                        "email": customer.email,
                        "is_active": customer.is_active
                    }
                },
                status=status.HTTP_200_OK
            )

        with transaction.atomic():
            customer.is_active = is_active
            customer.save(update_fields=["is_active"])

            # Revoke outstanding refresh tokens on deactivation.
            if not is_active:
                outstanding_tokens = OutstandingToken.objects.filter(
                    user=customer
                )

                for outstanding_token in outstanding_tokens:
                    BlacklistedToken.objects.get_or_create(
                        token=outstanding_token
                    )

        return Response(
            {
                "message": (
                    "Customer activated successfully."
                    if is_active
                    else "Customer deactivated successfully."
                ),
                "customer": {
                    "id": customer.id,
                    "email": customer.email,
                    "is_active": customer.is_active
                }
            },
            status=status.HTTP_200_OK
        )