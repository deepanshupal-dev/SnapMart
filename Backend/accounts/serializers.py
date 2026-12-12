from rest_framework import serializers
from .models import CustomUser, Address
from django.contrib.auth.password_validation import validate_password
from django.contrib.auth import authenticate
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth.tokens import PasswordResetTokenGenerator


class RegisterSerializer(serializers.ModelSerializer):

    full_name = serializers.CharField(write_only=True)
    confirm_password = serializers.CharField(write_only=True)

    class Meta:
        model = CustomUser
        fields = (
            'id',
            'full_name',
            'email',
            'password',
            'confirm_password',
            'phone_number',
            'profile_image'
        )
        extra_kwargs = {
            'password': {'write_only': True}
        }

    def validate(self, attrs):

        if attrs['password'] != attrs['confirm_password']:
            raise serializers.ValidationError({
                'confirm_password': 'Passwords do not match.'
            })

        validate_password(attrs['password'])

        return attrs

    def create(self, validated_data):

        full_name = validated_data.pop('full_name')
        validated_data.pop('confirm_password')

        name_parts = full_name.strip().split(maxsplit=1)

        first_name = name_parts[0]
        last_name = name_parts[1] if len(name_parts) > 1 else ''

        email = validated_data['email']

        user = CustomUser.objects.create_user(
            username=email,
            email=email,
            password=validated_data['password'],
            first_name=first_name,
            last_name=last_name,
            phone_number=validated_data.get('phone_number'),
            profile_image=validated_data.get('profile_image')
        )

        return user


class LoginSerializer(serializers.Serializer):

    email = serializers.EmailField()
    password = serializers.CharField(
        write_only=True,
        trim_whitespace=False
    )

    def validate(self, attrs):

        email = attrs.get('email')
        password = attrs.get('password')

        user = authenticate(
            request=self.context.get('request'),
            username=email,
            password=password
        )

        if not user:
            raise serializers.ValidationError(
                'Invalid email or password.',
                code='authorization'
            )

        refresh = RefreshToken.for_user(user)

        attrs['user'] = user
        attrs['refresh'] = str(refresh)
        attrs['access'] = str(refresh.access_token)

        return attrs


class ProfileSerializer(serializers.ModelSerializer):

    class Meta:
        model = CustomUser

        fields = (
            'id',
            'first_name',
            'last_name',
            'email',
            'phone_number',
            'profile_image',
            'created_at',
            'is_staff',
            'is_superuser',
        )

        read_only_fields = fields


class ProfileUpdateSerializer(serializers.ModelSerializer):

    class Meta:
        model = CustomUser

        fields = (
            'first_name',
            'last_name',
            'phone_number',
            'profile_image'
        )


class ChangePasswordSerializer(serializers.Serializer):

    current_password = serializers.CharField(
        write_only=True,
        trim_whitespace=False
    )

    new_password = serializers.CharField(
        write_only=True,
        trim_whitespace=False
    )

    confirm_new_password = serializers.CharField(
        write_only=True,
        trim_whitespace=False
    )

    def validate(self, attrs):

        current_password = attrs.get('current_password')
        new_password = attrs.get('new_password')
        confirm_new_password = attrs.get('confirm_new_password')

        user = self.context['request'].user

        if not user.check_password(current_password):
            raise serializers.ValidationError({
                'current_password': 'Current password is incorrect.'
            })

        if new_password == current_password:
            raise serializers.ValidationError({
                'new_password': 'New password cannot be the same as the current password.'
            })

        if new_password != confirm_new_password:
            raise serializers.ValidationError({
                'confirm_new_password': 'New passwords do not match.'
            })

        validate_password(new_password, user=user)

        return attrs

    def update(self, instance, validated_data):

        new_password = validated_data.get('new_password')

        instance.set_password(new_password)
        instance.save(update_fields=['password'])

        return instance


class ForgetPasswordSerializer(serializers.Serializer):

    email = serializers.EmailField(required=True)


class ResetPasswordSerializer(serializers.Serializer):

    uid = serializers.IntegerField(required=True)

    token = serializers.CharField(write_only=True)

    new_password = serializers.CharField(
        write_only=True,
        trim_whitespace=False
    )

    confirm_new_password = serializers.CharField(
        write_only=True,
        trim_whitespace=False
    )

    def validate(self, attrs):

        uid = attrs.get('uid')
        token = attrs.get('token')
        new_password = attrs.get('new_password')
        confirm_new_password = attrs.get('confirm_new_password')

        user = CustomUser.objects.filter(pk=uid).first()

        if not user:
            raise serializers.ValidationError({
                'uid': 'Invalid user ID or reset token.'
            })

        token_generator = PasswordResetTokenGenerator()

        if not token_generator.check_token(user, token):
            raise serializers.ValidationError({
                'token': 'Invalid or expired reset token.'
            })

        if new_password != confirm_new_password:
            raise serializers.ValidationError({
                'confirm_new_password': 'New passwords do not match.'
            })

        validate_password(new_password, user=user)

        attrs['user'] = user

        return attrs

    def create(self, validated_data):

        user = validated_data.get('user')
        new_password = validated_data.get('new_password')

        user.set_password(new_password)
        user.save(update_fields=['password'])

        return user


class AddressSerializer(serializers.ModelSerializer):

    class Meta:
        model = Address

        fields = (
            'id',
            'user',
            'full_name',
            'phone_number',
            'address_line',
            'landmark',
            'city',
            'state',
            'pincode',
            'address_type',
            'is_default',
            'created_at',
            'updated_at'
        )

        read_only_fields = (
            'id',
            'user',
            'created_at',
            'updated_at'
        )