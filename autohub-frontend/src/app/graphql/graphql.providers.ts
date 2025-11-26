import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject } from '@angular/core';
import { InMemoryCache, split, ApolloLink } from '@apollo/client/core';
import { HttpLink } from 'apollo-angular/http';
import { GraphQLWsLink } from '@apollo/client/link/subscriptions';
import { createClient } from 'graphql-ws';
import { getMainDefinition } from '@apollo/client/utilities';
import { provideApollo } from 'apollo-angular';

const uri = 'http://127.0.0.1:8000/graphql/';
const wsUri = 'ws://127.0.0.1:8000/graphql/';

export const graphqlProvider = provideApollo(() => {
  const httpClient = inject(HttpClient);
  const httpLink = new HttpLink(httpClient).create({ uri });

  const authMiddleware = new ApolloLink((operation, forward) => {
    const token = localStorage.getItem('token');
    
    // Only add Authorization header if token exists and is not empty
    if (token && token.trim() !== '') {
      operation.setContext({
        headers: new HttpHeaders().set('Authorization', `JWT ${token}`)
      });
    } else {
      // Ensure no Authorization header is sent if no token
      operation.setContext({
        headers: new HttpHeaders()
      });
    }
    
    return forward(operation);
  });

  const ws = new GraphQLWsLink(
    createClient({
      url: wsUri,
      connectionParams: () => {
        const token = localStorage.getItem('token');
        if (token && token.trim() !== '') {
          return {
            authorization: `JWT ${token}`,
          };
        }
        return {};
      },
    })
  );

  const link = split(
    ({ query }) => {
      const definition = getMainDefinition(query);
      return (
        definition.kind === 'OperationDefinition' &&
        definition.operation === 'subscription'
      );
    },
    ws,
    authMiddleware.concat(httpLink)
  );

  return {
    link,
    cache: new InMemoryCache(),
  };
});
