import graphene
import graphql_jwt
from .queries import Query
from .mutations import Mutation
from .subscriptions import Subscription


class AuthMutation(graphene.ObjectType):
    verify_token = graphql_jwt.Verify.Field()


class RootMutation(Mutation, AuthMutation, graphene.ObjectType):
    pass


schema = graphene.Schema(
    query=Query,
    mutation=RootMutation,
    subscription=Subscription
)
