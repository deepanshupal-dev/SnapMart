from decimal import Decimal, ROUND_HALF_UP

from .models import StoreSettings


def get_store_settings():
    settings, created = StoreSettings.objects.get_or_create(
        pk=1
    )

    return settings


def calculate_order_totals(subtotal, discount=Decimal("0.00")):
    store_settings = get_store_settings()

    subtotal = Decimal(str(subtotal))
    discount = Decimal(str(discount))

    # Shipping calculation from StoreSettings
    if subtotal >= store_settings.free_shipping_minimum:
        shipping_charge = Decimal("0.00")
    else:
        shipping_charge = store_settings.default_shipping_charge

    # Tax calculation after discount
    taxable_amount = max(
        subtotal - discount,
        Decimal("0.00")
    )

    tax_amount = (
        taxable_amount
        * store_settings.tax_percentage
        / Decimal("100")
    )

    tax_amount = tax_amount.quantize(
        Decimal("0.01"),
        rounding=ROUND_HALF_UP
    )

    total_amount = (
        subtotal
        + shipping_charge
        - discount
        + tax_amount
    )

    total_amount = total_amount.quantize(
        Decimal("0.01"),
        rounding=ROUND_HALF_UP
    )

    return {
        "shipping_charge": shipping_charge,
        "tax_amount": tax_amount,
        "total_amount": total_amount,
    }