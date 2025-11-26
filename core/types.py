import graphene
from graphene_django import DjangoObjectType
from .models import User, Vehicle, VehicleImage, Category, Brand, Favorite, Conversation, Message


class UserType(DjangoObjectType):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'phone', 'location', 'date_joined']


class CategoryType(DjangoObjectType):
    class Meta:
        model = Category
        fields = '__all__'


class BrandType(DjangoObjectType):
    class Meta:
        model = Brand
        fields = '__all__'


class VehicleImageType(DjangoObjectType):
    image_url = graphene.String()
    
    class Meta:
        model = VehicleImage
        fields = '__all__'
    
    def resolve_image_url(self, info):
        # First check if we have a direct URL
        if self.image_url:
            return self.image_url
        # Otherwise check if we have an uploaded file
        if self.image:
            # Check if image is already a full URL (starts with http:// or https://)
            image_str = str(self.image)
            if image_str.startswith('http://') or image_str.startswith('https://'):
                return image_str
            # Otherwise, build absolute URI for local files
            request = info.context
            return request.build_absolute_uri(self.image.url)
        return None


class VehicleType(DjangoObjectType):
    images = graphene.List(VehicleImageType)
    owner = graphene.Field(UserType)
    is_favorite = graphene.Boolean()
    
    class Meta:
        model = Vehicle
        fields = '__all__'
    
    def resolve_images(self, info):
        return self.images.all()
    
    def resolve_owner(self, info):
        return self.owner
    
    def resolve_is_favorite(self, info):
        user = info.context.user
        if user.is_authenticated:
            return Favorite.objects.filter(user=user, vehicle=self).exists()
        return False


class FavoriteType(DjangoObjectType):
    vehicle = graphene.Field(VehicleType)
    
    class Meta:
        model = Favorite
        fields = '__all__'


class MessageType(DjangoObjectType):
    sender = graphene.Field(UserType)
    
    class Meta:
        model = Message
        fields = '__all__'


class ConversationType(DjangoObjectType):
    participants = graphene.List(UserType)
    messages = graphene.List(MessageType)
    last_message = graphene.Field(MessageType)
    unread_count = graphene.Int()
    
    class Meta:
        model = Conversation
        fields = '__all__'
    
    def resolve_participants(self, info):
        return self.participants.all()
    
    def resolve_unread_count(self, info):
        # Count unread messages in this conversation that are NOT sent by the current user
        return self.messages.filter(is_read=False).exclude(sender=info.context.user).count()
    
    def resolve_messages(self, info):
        return self.messages.all()
    
    def resolve_last_message(self, info):
        return self.messages.last()
