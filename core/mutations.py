import graphene
from graphql import GraphQLError
from django.contrib.auth import get_user_model
from graphql_jwt.shortcuts import create_refresh_token, get_token
from .types import (
    UserType, VehicleType, VehicleImageType, FavoriteType, 
    ConversationType, MessageType
)
from .models import Vehicle, VehicleImage, Category, Brand, Favorite, Conversation, Message
from .permissions import login_required

User = get_user_model()


class LoginUser(graphene.Mutation):
    class Arguments:
        email = graphene.String(required=True)
        password = graphene.String(required=True)
    
    user = graphene.Field(UserType)
    token = graphene.String()
    
    def mutate(self, info, email, password):
        from django.contrib.auth import authenticate
        
        # Try to find user by email
        try:
            user = User.objects.get(email=email)
            username = user.username
        except User.DoesNotExist:
            raise GraphQLError('Invalid credentials')
        
        # Authenticate with username and password
        user = authenticate(username=username, password=password)
        
        if not user:
            raise GraphQLError('Invalid credentials')
        
        if user.is_banned:
            raise GraphQLError('Your account has been banned')
        
        token = get_token(user)
        
        return LoginUser(user=user, token=token)


class RegisterUser(graphene.Mutation):
    class Arguments:
        username = graphene.String()
        email = graphene.String(required=True)
        password = graphene.String(required=True)
        full_name = graphene.String()
        first_name = graphene.String()
        last_name = graphene.String()
        phone = graphene.String()
        location = graphene.String()
    
    user = graphene.Field(UserType)
    token = graphene.String()
    
    def mutate(self, info, email, password, username=None, full_name=None, first_name='', last_name='', phone='', location=''):
        # Handle full_name if provided
        if full_name and not first_name and not last_name:
            name_parts = full_name.strip().split(' ', 1)
            first_name = name_parts[0]
            last_name = name_parts[1] if len(name_parts) > 1 else ''
        
        # Generate username from email if not provided
        if not username:
            username = email.split('@')[0]
            # Ensure username is unique
            base_username = username
            counter = 1
            while User.objects.filter(username=username).exists():
                username = f"{base_username}{counter}"
                counter += 1
        
        if User.objects.filter(username=username).exists():
            raise GraphQLError('Username already exists')
        
        if User.objects.filter(email=email).exists():
            raise GraphQLError('Email already exists')
        
        user = User.objects.create_user(
            username=username,
            email=email,
            password=password,
            first_name=first_name,
            last_name=last_name,
            phone=phone or '',
            location=location or ''
        )
        
        token = get_token(user)
        
        return RegisterUser(user=user, token=token)


class CreateVehicle(graphene.Mutation):
    class Arguments:
        name = graphene.String(required=True)
        brand_id = graphene.Int(required=True)
        model = graphene.String(required=True)
        trim = graphene.String()
        year = graphene.Int(required=True)
        condition = graphene.String(required=True)
        transmission = graphene.String(required=True)
        body_type = graphene.String(required=True)
        fuel_type = graphene.String(required=True)
        engine_capacity = graphene.Decimal(required=True)
        mileage = graphene.Int(required=True)
        price = graphene.Decimal(required=True)
        location = graphene.String(required=True)
        description = graphene.String(required=True)
        category_id = graphene.Int(required=True)
        image_urls = graphene.List(graphene.String)
    
    success = graphene.Boolean()
    vehicle_id = graphene.Int()
    message = graphene.String()
    
    @login_required
    def mutate(self, info, **kwargs):
        brand_id = kwargs.pop('brand_id')
        category_id = kwargs.pop('category_id')
        image_urls = kwargs.pop('image_urls', [])
        
        try:
            brand = Brand.objects.get(id=brand_id)
            category = Category.objects.get(id=category_id)
        except (Brand.DoesNotExist, Category.DoesNotExist):
            raise GraphQLError('Brand or Category not found')
        
        vehicle = Vehicle.objects.create(
            owner=info.context.user,
            brand=brand,
            category=category,
            **kwargs
        )
        
        # Add images
        for idx, url in enumerate(image_urls):
            VehicleImage.objects.create(
                vehicle=vehicle,
                image_url=url,
                is_primary=(idx == 0)
            )
        
        return CreateVehicle(success=True, vehicle_id=vehicle.id, message="Vehicle created successfully")


class UpdateVehicle(graphene.Mutation):
    class Arguments:
        id = graphene.Int(required=True)
        name = graphene.String()
        brand_id = graphene.Int()
        model = graphene.String()
        trim = graphene.String()
        year = graphene.Int()
        condition = graphene.String()
        transmission = graphene.String()
        body_type = graphene.String()
        fuel_type = graphene.String()
        engine_capacity = graphene.Decimal()
        mileage = graphene.Int()
        price = graphene.Decimal()
        location = graphene.String()
        description = graphene.String()
        category_id = graphene.Int()
        image_urls = graphene.List(graphene.String)
        replace_images = graphene.Boolean(default_value=False)
    
    success = graphene.Boolean()
    message = graphene.String()
    
    @login_required
    def mutate(self, info, id, **kwargs):
        try:
            vehicle = Vehicle.objects.get(id=id)
        except Vehicle.DoesNotExist:
            raise GraphQLError('Vehicle not found')
        
        if vehicle.owner != info.context.user:
            raise GraphQLError('You do not have permission to update this vehicle')
        
        image_urls = kwargs.pop('image_urls', None)
        replace_images = kwargs.pop('replace_images', False)
        
        if 'brand_id' in kwargs:
            try:
                vehicle.brand = Brand.objects.get(id=kwargs.pop('brand_id'))
            except Brand.DoesNotExist:
                raise GraphQLError('Brand not found')
        
        if 'category_id' in kwargs:
            try:
                vehicle.category = Category.objects.get(id=kwargs.pop('category_id'))
            except Category.DoesNotExist:
                raise GraphQLError('Category not found')
        
        # Handle images
        if image_urls is not None:
            if replace_images:
                # Delete existing images
                vehicle.images.all().delete()
            # Add new images
            for idx, url in enumerate(image_urls):
                VehicleImage.objects.create(
                    vehicle=vehicle,
                    image_url=url,
                    is_primary=(idx == 0 and replace_images)
                )
        
        for key, value in kwargs.items():
            setattr(vehicle, key, value)
        
        vehicle.save()
        return UpdateVehicle(success=True, message="Vehicle updated successfully")


class DeleteVehicle(graphene.Mutation):
    class Arguments:
        id = graphene.Int(required=True)
    
    success = graphene.Boolean()
    
    @login_required
    def mutate(self, info, id):
        try:
            vehicle = Vehicle.objects.get(id=id)
        except Vehicle.DoesNotExist:
            raise GraphQLError('Vehicle not found')
        
        if vehicle.owner != info.context.user:
            raise GraphQLError('You do not have permission to delete this vehicle')
        
        vehicle.delete()
        return DeleteVehicle(success=True)


class UploadVehicleImage(graphene.Mutation):
    class Arguments:
        vehicle_id = graphene.Int(required=True)
        image_url = graphene.String(required=True)
        is_primary = graphene.Boolean(default_value=False)
    
    success = graphene.Boolean()
    message = graphene.String()
    
    @login_required
    def mutate(self, info, vehicle_id, image_url, is_primary=False):
        try:
            vehicle = Vehicle.objects.get(id=vehicle_id)
        except Vehicle.DoesNotExist:
            raise GraphQLError('Vehicle not found')
        
        if vehicle.owner != info.context.user:
            raise GraphQLError('You do not have permission to upload images for this vehicle')
        
        if is_primary:
            VehicleImage.objects.filter(vehicle=vehicle).update(is_primary=False)
        
        # Store the URL in the image_url field
        vehicle_image = VehicleImage.objects.create(
            vehicle=vehicle,
            image_url=image_url,
            is_primary=is_primary
        )
        
        return UploadVehicleImage(success=True, message="Image added successfully")


class AddFavorite(graphene.Mutation):
    class Arguments:
        vehicle_id = graphene.Int(required=True)
    
    favorite = graphene.Field(FavoriteType)
    
    @login_required
    def mutate(self, info, vehicle_id):
        try:
            vehicle = Vehicle.objects.get(id=vehicle_id)
        except Vehicle.DoesNotExist:
            raise GraphQLError('Vehicle not found')
        
        favorite, created = Favorite.objects.get_or_create(
            user=info.context.user,
            vehicle=vehicle
        )
        
        if not created:
            raise GraphQLError('Vehicle already in favorites')
        
        return AddFavorite(favorite=favorite)


class RemoveFavorite(graphene.Mutation):
    class Arguments:
        vehicle_id = graphene.Int(required=True)
    
    success = graphene.Boolean()
    
    @login_required
    def mutate(self, info, vehicle_id):
        try:
            favorite = Favorite.objects.get(user=info.context.user, vehicle_id=vehicle_id)
            favorite.delete()
            return RemoveFavorite(success=True)
        except Favorite.DoesNotExist:
            raise GraphQLError('Favorite not found')


class CreateConversation(graphene.Mutation):
    class Arguments:
        participant_id = graphene.Int(required=True)
    
    conversation = graphene.Field(ConversationType)
    
    @login_required
    def mutate(self, info, participant_id):
        try:
            participant = User.objects.get(id=participant_id)
        except User.DoesNotExist:
            raise GraphQLError('User not found')
        
        if participant == info.context.user:
            raise GraphQLError('Cannot create conversation with yourself')
        
        # Check if conversation already exists
        existing = Conversation.objects.filter(participants=info.context.user).filter(participants=participant)
        if existing.exists():
            return CreateConversation(conversation=existing.first())
        
        conversation = Conversation.objects.create()
        conversation.participants.add(info.context.user, participant)
        
        return CreateConversation(conversation=conversation)


class SendMessage(graphene.Mutation):
    class Arguments:
        conversation_id = graphene.Int(required=True)
        content = graphene.String(required=True)
    
    message = graphene.Field(MessageType)
    
    @login_required
    def mutate(self, info, conversation_id, content):
        try:
            conversation = Conversation.objects.get(id=conversation_id, participants=info.context.user)
        except Conversation.DoesNotExist:
            raise GraphQLError('Conversation not found')
        
        message = Message.objects.create(
            conversation=conversation,
            sender=info.context.user,
            content=content
        )
        
        conversation.save()  # Update updated_at
        
        return SendMessage(message=message)


class MarkMessagesAsRead(graphene.Mutation):
    class Arguments:
        conversation_id = graphene.Int(required=True)
    
    success = graphene.Boolean()
    
    @login_required
    def mutate(self, info, conversation_id):
        try:
            conversation = Conversation.objects.get(id=conversation_id, participants=info.context.user)
        except Conversation.DoesNotExist:
            raise GraphQLError('Conversation not found')
        
        # Mark all messages in this conversation as read (except user's own messages)
        Message.objects.filter(
            conversation=conversation,
            is_read=False
        ).exclude(sender=info.context.user).update(is_read=True)
        
        return MarkMessagesAsRead(success=True)


class Mutation(graphene.ObjectType):
    token_auth = LoginUser.Field()
    register = RegisterUser.Field()
    
    create_vehicle = CreateVehicle.Field()
    update_vehicle = UpdateVehicle.Field()
    delete_vehicle = DeleteVehicle.Field()
    upload_vehicle_image = UploadVehicleImage.Field()
    
    add_favorite = AddFavorite.Field()
    remove_favorite = RemoveFavorite.Field()
    
    create_conversation = CreateConversation.Field()
    send_message = SendMessage.Field()
    mark_messages_as_read = MarkMessagesAsRead.Field()
