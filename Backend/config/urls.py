from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static


urlpatterns = [
    # Django Admin
    path("admin/", admin.site.urls),

    # Accounts APIs
    path("api/", include("accounts.urls")),

    # Products and Categories APIs
    path("api/", include("products.urls")),

    # Orders APIs
    path("api/orders/", include("orders.urls")),

    # Store Settings APIs
    path("api/store/", include("store.urls")),
]


if settings.DEBUG:
    urlpatterns += static(
        settings.MEDIA_URL,
        document_root=settings.MEDIA_ROOT
    )