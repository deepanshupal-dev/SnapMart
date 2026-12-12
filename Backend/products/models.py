from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator


class Category(models.Model):
    name = models.CharField(max_length=100, unique=True)

    description = models.TextField(blank=True, default="")

    icon = models.CharField(
        max_length=50,
        default="Package"
    )

    color = models.CharField(
        max_length=100,
        default="bg-gray-100 text-gray-600"
    )

    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name


class Product(models.Model):

    # Temporary field to preserve existing category names
    category_name = models.CharField(
        max_length=100,
        blank=True,
        default=""
    )

    category = models.ForeignKey(
        Category,
        on_delete=models.PROTECT,
        related_name="products",
        null=True,
        blank=True
    )

    name = models.CharField(max_length=255)

    price = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        validators=[MinValueValidator(0.01)]
    )

    old_price = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        blank=True,
        null=True,
        validators=[MinValueValidator(0)]
    )

    stock = models.PositiveIntegerField(default=0)

    image = models.URLField(
        max_length=500,
        blank=True,
        default=""
    )

    rating = models.DecimalField(
        max_digits=3,
        decimal_places=2,
        default=0,
        validators=[
            MinValueValidator(0),
            MaxValueValidator(5)
        ]
    )

    reviews = models.PositiveIntegerField(default=0)

    description = models.TextField(blank=True, default="")

    features = models.JSONField(default=list, blank=True)

    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

        indexes = [
            models.Index(
                fields=["category", "is_active"],
                name="product_category_active_idx"
            ),
            models.Index(
                fields=["-created_at"],
                name="product_created_idx"
            ),
        ]

        constraints = [
            models.CheckConstraint(
                condition=models.Q(price__gt=0),
                name="product_price_positive"
            ),
            models.CheckConstraint(
                condition=models.Q(stock__gte=0),
                name="product_stock_nonnegative"
            ),
            models.CheckConstraint(
                condition=models.Q(rating__gte=0) &
                models.Q(rating__lte=5),
                name="product_rating_valid"
            ),
            models.CheckConstraint(
                condition=models.Q(reviews__gte=0),
                name="product_reviews_nonnegative"
            ),
        ]

    def __str__(self):
        return self.name