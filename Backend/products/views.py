from django.db.models import Count
from rest_framework import viewsets, filters, status
from rest_framework.permissions import AllowAny, IsAdminUser, SAFE_METHODS
from rest_framework.response import Response

from .models import Product, Category
from .serializers import ProductSerializer, CategorySerializer


class CategoryViewSet(viewsets.ModelViewSet):
    serializer_class = CategorySerializer
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]

    search_fields = ["name", "description"]
    ordering_fields = ["name", "created_at"]
    ordering = ["name"]

    def get_queryset(self):
        queryset = Category.objects.annotate(
            products_count=Count("products")
        )

        if not (
            self.request.user.is_authenticated
            and self.request.user.is_staff
        ):
            queryset = queryset.filter(is_active=True)

        return queryset

    def get_permissions(self):
        if self.request.method in SAFE_METHODS:
            return [AllowAny()]

        return [IsAdminUser()]

    def destroy(self, request, *args, **kwargs):
        category = self.get_object()

        if category.products.exists():
            return Response(
                {
                    "error": (
                        "This category cannot be deleted because "
                        "products are assigned to it."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        category.delete()

        return Response(
            {"message": "Category deleted successfully."},
            status=status.HTTP_200_OK
        )


class ProductViewSet(viewsets.ModelViewSet):
    serializer_class = ProductSerializer

    filter_backends = [
        filters.SearchFilter,
        filters.OrderingFilter
    ]

    search_fields = ["name", "category__name", "description"]

    ordering_fields = [
        "price",
        "rating",
        "created_at",
        "name"
    ]

    ordering = ["-created_at"]

    def get_queryset(self):
        queryset = Product.objects.select_related("category")

        is_admin = (
            self.request.user.is_authenticated
            and self.request.user.is_staff
        )

        if not is_admin:
            queryset = queryset.filter(
                is_active=True,
                category__is_active=True
            )

        category = self.request.query_params.get("category")

        if category:
            queryset = queryset.filter(
                category__name__iexact=category.strip()
            )

        return queryset

    def get_permissions(self):
        if self.request.method in SAFE_METHODS:
            return [AllowAny()]

        return [IsAdminUser()]

    def destroy(self, request, *args, **kwargs):
        product = self.get_object()

        product.is_active = False

        product.save(
            update_fields=["is_active", "updated_at"]
        )

        return Response(
            {"message": "Product deactivated successfully."},
            status=status.HTTP_200_OK
        )