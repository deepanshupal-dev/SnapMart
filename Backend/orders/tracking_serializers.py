from rest_framework import serializers

from .tracking_models import OrderTracking


class OrderTrackingSerializer(serializers.ModelSerializer):

    status_display = serializers.CharField(
        source="get_status_display",
        read_only=True
    )

    updated_by_name = serializers.SerializerMethodField()

    class Meta:
        model = OrderTracking

        fields = [
            "id",
            "status",
            "status_display",
            "title",
            "description",
            "location",
            "updated_by_name",
            "created_at",
        ]

        read_only_fields = fields

    def get_updated_by_name(self, obj):
        if not obj.updated_by:
            return "System"

        return (
            obj.updated_by.get_full_name()
            or obj.updated_by.email
        )