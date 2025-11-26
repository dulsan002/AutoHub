import graphene
from graphql import GraphQLError
from channels.db import database_sync_to_async
from .types import MessageType
from .models import Message, Conversation
from .permissions import login_required


class Subscription(graphene.ObjectType):
    on_new_message = graphene.Field(MessageType, conversation_id=graphene.Int(required=True))
    
    @database_sync_to_async
    def resolve_on_new_message(root, info, conversation_id):
        user = info.context.get('user')
        if not user or not user.is_authenticated:
            raise GraphQLError('Authentication required')
        
        try:
            conversation = Conversation.objects.get(id=conversation_id, participants=user)
        except Conversation.DoesNotExist:
            raise GraphQLError('Conversation not found')
        
        # This is a placeholder - actual implementation requires channels integration
        return Message.objects.filter(conversation=conversation).last()
