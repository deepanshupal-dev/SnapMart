import django.db.models.deletion
from django.db import migrations, models


def migrate_existing_categories(apps, schema_editor):
    Category = apps.get_model("products", "Category")
    Product = apps.get_model("products", "Product")

    database = schema_editor.connection.alias

    category_map = {}

    products = Product.objects.using(database).all().iterator()

    for product in products:
        name = (product.category or "").strip()

        if not name:
            continue

        key = name.casefold()

        if key not in category_map:
            category = (
                Category.objects.using(database)
                .filter(name__iexact=name)
                .first()
            )

            if category is None:
                category = Category.objects.using(database).create(
                    name=name,
                    description="Explore products in this category.",
                    icon="Package",
                    color="bg-gray-100 text-gray-600",
                )

            category_map[key] = category.id

        category_id = category_map[key]

        Product.objects.using(database).filter(
            pk=product.pk
        ).update(
            category_name=name,
            category_ref_id=category_id
        )


class Migration(migrations.Migration):

    dependencies = [
        ("products", "0001_initial"),
    ]

    operations = [
        migrations.CreateModel(
            name="Category",
            fields=[
                (
                    "id",
                    models.BigAutoField(
                        auto_created=True,
                        primary_key=True,
                        serialize=False,
                        verbose_name="ID",
                    ),
                ),
                ("name", models.CharField(max_length=100, unique=True)),
                ("description", models.TextField(blank=True, default="")),
                ("icon", models.CharField(default="Package", max_length=50)),
                (
                    "color",
                    models.CharField(
                        default="bg-gray-100 text-gray-600",
                        max_length=100,
                    ),
                ),
                ("is_active", models.BooleanField(default=True)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
            ],
            options={
                "ordering": ["name"],
            },
        ),

        migrations.AddField(
            model_name="product",
            name="category_ref",
            field=models.ForeignKey(
                to="products.category",
                on_delete=django.db.models.deletion.PROTECT,
                related_name="products",
                null=True,
                blank=True,
            ),
        ),

        migrations.AddField(
            model_name="product",
            name="category_name",
            field=models.CharField(
                max_length=100,
                blank=True,
                default="",
            ),
        ),

        migrations.RunPython(
            migrate_existing_categories,
            migrations.RunPython.noop,
        ),

        migrations.RemoveIndex(
            model_name="product",
            name="product_category_active_idx",
        ),

        migrations.RemoveField(
            model_name="product",
            name="category",
        ),

        migrations.RenameField(
            model_name="product",
            old_name="category_ref",
            new_name="category",
        ),

        migrations.AddIndex(
            model_name="product",
            index=models.Index(
                fields=["category", "is_active"],
                name="product_category_active_idx",
            ),
        ),
    ]