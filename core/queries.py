import graphene
from graphene import relay
from graphql import GraphQLError
from django.db.models import Q
from decimal import Decimal
from .types import (
    UserType, VehicleType, CategoryType, BrandType, 
    FavoriteType, ConversationType, MessageType
)
from .models import User, Vehicle, Category, Brand, Favorite, Conversation, Message
from .permissions import login_required


class Query(graphene.ObjectType):
    # User queries
    me = graphene.Field(UserType)
    unread_message_count = graphene.Int()
    
    # Vehicle queries
    vehicles = graphene.List(
        VehicleType,
        page=graphene.Int(default_value=1),
        page_size=graphene.Int(default_value=20),
        search=graphene.String(),
        brand_id=graphene.Int(),
        category_id=graphene.Int(),
        condition=graphene.String(),
        min_price=graphene.Decimal(),
        max_price=graphene.Decimal(),
        location=graphene.String(),
    )
    vehicle = graphene.Field(VehicleType, id=graphene.Int(required=True))
    related_vehicles = graphene.List(VehicleType, vehicle_id=graphene.Int(required=True))
    my_vehicles = graphene.List(VehicleType)
    
    # Category & Brand queries
    categories = graphene.List(CategoryType)
    brands = graphene.List(BrandType)
    
    # Favorites
    my_favorites = graphene.List(FavoriteType)
    
    # Messaging
    conversations = graphene.List(ConversationType)
    conversation = graphene.Field(ConversationType, id=graphene.Int(required=True))
    messages = graphene.List(MessageType, conversation_id=graphene.Int(required=True))
    
    @login_required
    def resolve_me(self, info):
        return info.context.user
    
    def resolve_vehicles(self, info, page=1, page_size=20, search=None, brand_id=None, 
                        category_id=None, condition=None, min_price=None, max_price=None, location=None):
        queryset = Vehicle.objects.filter(is_approved=True).select_related('owner', 'brand', 'category').prefetch_related('images')
        
        if search:
            queryset = queryset.filter(
                Q(name__icontains=search) | 
                Q(model__icontains=search) | 
                Q(description__icontains=search)
            )
        
        if brand_id:
            queryset = queryset.filter(brand_id=brand_id)
        
        if category_id:
            queryset = queryset.filter(category_id=category_id)
        
        if condition:
            queryset = queryset.filter(condition=condition)
        
        if min_price:
            queryset = queryset.filter(price__gte=min_price)
        
        if max_price:
            queryset = queryset.filter(price__lte=max_price)
        
        if location:
            queryset = queryset.filter(location__icontains=location)
        
        start = (page - 1) * page_size
        end = start + page_size
        return queryset[start:end]
    
    def resolve_vehicle(self, info, id):
        try:
            vehicle = Vehicle.objects.select_related('owner', 'brand', 'category').prefetch_related('images').get(id=id, is_approved=True)
            vehicle.increment_view_count()
            return vehicle
        except Vehicle.DoesNotExist:
            raise GraphQLError('Vehicle not found')
    
    def resolve_related_vehicles(self, info, vehicle_id):
        try:
            vehicle = Vehicle.objects.get(id=vehicle_id)
        except Vehicle.DoesNotExist:
            raise GraphQLError('Vehicle not found')
        
        # Priority 1: Same brand and model
        related = Vehicle.objects.filter(
            brand=vehicle.brand,
            model=vehicle.model,
            is_approved=True
        ).exclude(id=vehicle_id)[:6]
        
        if related.count() >= 6:
            return related
        
        # Priority 2: Same category
        related = list(related) + list(Vehicle.objects.filter(
            category=vehicle.category,
            is_approved=True
        ).exclude(id__in=[v.id for v in related] + [vehicle_id])[:6 - len(related)])
        
        if len(related) >= 6:
            return related[:6]
        
        # Priority 3: Price within ±20%
        price_min = vehicle.price * Decimal('0.8')
        price_max = vehicle.price * Decimal('1.2')
        related = related + list(Vehicle.objects.filter(
            price__gte=price_min,
            price__lte=price_max,
            is_approved=True
        ).exclude(id__in=[v.id for v in related] + [vehicle_id])[:6 - len(related)])
        
        if len(related) >= 6:
            return related[:6]
        
        # Priority 4: Same location
        related = related + list(Vehicle.objects.filter(
            location=vehicle.location,
            is_approved=True
        ).exclude(id__in=[v.id for v in related] + [vehicle_id])[:6 - len(related)])
        
        return related[:6]
    
    @login_required
    def resolve_my_vehicles(self, info):
        return Vehicle.objects.filter(owner=info.context.user).select_related('brand', 'category').prefetch_related('images')
    
    def resolve_categories(self, info):
        return Category.objects.all()
    
    def resolve_brands(self, info):
        return Brand.objects.all()
    
    @login_required
    def resolve_my_favorites(self, info):
        return Favorite.objects.filter(user=info.context.user).select_related('vehicle')
    
    @login_required
    def resolve_conversations(self, info):
        return Conversation.objects.filter(participants=info.context.user).prefetch_related('participants', 'messages')
    
    @login_required
    def resolve_conversation(self, info, id):
        try:
            return Conversation.objects.prefetch_related('participants', 'messages').get(
                id=id, 
                participants=info.context.user
            )
        except Conversation.DoesNotExist:
            raise GraphQLError('Conversation not found')
    
    @login_required
    def resolve_messages(self, info, conversation_id):
        try:
            conversation = Conversation.objects.get(id=conversation_id, participants=info.context.user)
            return Message.objects.filter(conversation=conversation).select_related('sender')
        except Conversation.DoesNotExist:
            raise GraphQLError('Conversation not found')
    
    @login_required
    def resolve_unread_message_count(self, info):
        # Get all conversations for the user
        user_conversations = Conversation.objects.filter(participants=info.context.user)
        # Count unread messages in those conversations that are NOT sent by the user
        unread_count = Message.objects.filter(
            conversation__in=user_conversations,
            is_read=False
        ).exclude(sender=info.context.user).count()
        return unread_count
