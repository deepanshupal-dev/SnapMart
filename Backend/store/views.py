from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAdminUser
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser

from .models import StoreSettings
from .serializers import StoreSettingsSerializer


class StoreSettingsView(APIView):

    parser_classes = [
        MultiPartParser,
        FormParser,
        JSONParser
    ]

    def get_permissions(self):
        if self.request.method == "GET":
            return [AllowAny()]

        return [IsAdminUser()]

    def get(self, request):
        settings, created = StoreSettings.objects.get_or_create(
            pk=1
        )

        serializer = StoreSettingsSerializer(
            settings,
            context={"request": request}
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK
        )

    def patch(self, request):
        settings, created = StoreSettings.objects.get_or_create(
            pk=1
        )

        serializer = StoreSettingsSerializer(
            settings,
            data=request.data,
            partial=True,
            context={"request": request}
        )

        serializer.is_valid(raise_exception=True)
        serializer.save()

        return Response(
            {
                "message": "Store settings updated successfully.",
                "settings": serializer.data
            },
            status=status.HTTP_200_OK
        )