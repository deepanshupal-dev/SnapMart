from django.contrib import admin
from django.contrib.auth.admin import UserAdmin

from .models import CustomUser, Address


class CustomUserAdmin(UserAdmin):

    list_display = (
        'username',
        'email',
        'first_name',
        'last_name',
        'is_staff',
        'phone_number',
        'profile_image',
        'created_at'
    )

    fieldsets = UserAdmin.fieldsets + (
        ('Additional Information', {
            'fields': (
                'phone_number',
                'profile_image',
                'created_at',
                'updated_at'
            )
        }),
    )

    readonly_fields = ('created_at', 'updated_at')


class AddressAdmin(admin.ModelAdmin):

    list_display = (
        'id',
        'user',
        'full_name',
        'phone_number',
        'city',
        'state',
        'address_type',
        'is_default',
        'created_at'
    )

    list_filter = (
        'address_type',
        'is_default',
        'state',
        'city'
    )

    search_fields = (
        'full_name',
        'phone_number',
        'city',
        'pincode',
        'user__email'
    )

    readonly_fields = ('created_at', 'updated_at')


admin.site.register(CustomUser, CustomUserAdmin)
admin.site.register(Address, AddressAdmin)