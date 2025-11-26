from graphene_django.views import GraphQLView
from graphql_jwt.utils import jwt_decode
from django.contrib.auth import get_user_model
import traceback
import logging

logger = logging.getLogger(__name__)
User = get_user_model()


class CustomGraphQLView(GraphQLView):
    def get_context(self, request):
        """Override to add JWT authentication"""
        context = super().get_context(request)
        
        # Try to authenticate with JWT token
        auth_header = request.META.get('HTTP_AUTHORIZATION', '')
        if auth_header.startswith('JWT '):
            token = auth_header[4:]
            try:
                payload = jwt_decode(token)
                username = payload.get('username')
                if username:
                    user = User.objects.get(username=username)
                    context.user = user
            except Exception as e:
                logger.error(f"JWT authentication failed: {e}")
        
        return context
    
    def execute_graphql_request(self, request, data, query, variables, operation_name, show_graphiql=False):
        """Override to add detailed error logging"""
        try:
            result = super().execute_graphql_request(
                request, data, query, variables, operation_name, show_graphiql
            )
            
            if result and result.errors:
                for error in result.errors:
                    logger.error(f"GraphQL Error: {error}")
                    if hasattr(error, 'original_error') and error.original_error:
                        logger.error(f"Original error: {error.original_error}")
                        logger.error(f"Traceback: {''.join(traceback.format_tb(error.original_error.__traceback__))}")
            
            return result
        except Exception as e:
            logger.error(f"Exception in execute_graphql_request: {e}")
            logger.error(f"Traceback: {traceback.format_exc()}")
            raise
