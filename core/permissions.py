from graphql import GraphQLError


def login_required(func):
    def wrapper(root, info, *args, **kwargs):
        if not info.context.user.is_authenticated:
            raise GraphQLError('Authentication required')
        if info.context.user.is_banned:
            raise GraphQLError('Your account has been banned')
        return func(root, info, *args, **kwargs)
    return wrapper


def owner_required(func):
    def wrapper(root, info, *args, **kwargs):
        if not info.context.user.is_authenticated:
            raise GraphQLError('Authentication required')
        if info.context.user.is_banned:
            raise GraphQLError('Your account has been banned')
        return func(root, info, *args, **kwargs)
    return wrapper
