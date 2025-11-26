import { Injectable } from '@angular/core';
import { Apollo, gql } from 'apollo-angular';
import { Observable, map, catchError, EMPTY } from 'rxjs';
import { Conversation, Message } from '../models/vehicle.model';

const GET_CONVERSATIONS_QUERY = gql`
  query GetConversations {
    conversations {
      id
      participants {
        id
        username
        firstName
        lastName
      }
      messages {
        id
        content
        sender {
          id
          username
        }
        createdAt
      }
      unreadCount
      createdAt
      updatedAt
    }
  }
`;

const GET_UNREAD_COUNT_QUERY = gql`
  query GetUnreadCount {
    unreadMessageCount
  }
`;

const GET_MESSAGES_QUERY = gql`
  query GetMessages($conversationId: Int!) {
    messages(conversationId: $conversationId) {
      id
      content
      sender {
        id
        username
        firstName
        lastName
      }
      createdAt
      isRead
    }
  }
`;

const SEND_MESSAGE_MUTATION = gql`
  mutation SendMessage($conversationId: Int!, $content: String!) {
    sendMessage(conversationId: $conversationId, content: $content) {
      message {
        id
        content
        sender {
          id
          username
          firstName
          lastName
        }
        createdAt
      }
    }
  }
`;

const MARK_AS_READ_MUTATION = gql`
  mutation MarkMessagesAsRead($conversationId: Int!) {
    markMessagesAsRead(conversationId: $conversationId) {
      success
    }
  }
`;

const MESSAGE_SUBSCRIPTION = gql`
  subscription OnMessageReceived($conversationId: ID!) {
    messageReceived(conversationId: $conversationId) {
      id
      content
      sender {
        id
        fullName
      }
      createdAt
      isRead
    }
  }
`;

@Injectable({
  providedIn: 'root'
})
export class ChatService {
  constructor(private apollo: Apollo) {}

  getConversations(): Observable<Conversation[]> {
    return this.apollo.query<{ conversations: Conversation[] }>({
      query: GET_CONVERSATIONS_QUERY,
      fetchPolicy: 'network-only'
    }).pipe(
      map(result => result.data?.conversations || [])
    );
  }

  getMessages(conversationId: number): Observable<Message[]> {
    return this.apollo.query<{ messages: Message[] }>({
      query: GET_MESSAGES_QUERY,
      variables: { conversationId },
      fetchPolicy: 'network-only'
    }).pipe(
      map(result => result.data?.messages || [])
    );
  }

  sendMessage(conversationId: number, content: string): Observable<Message> {
    return this.apollo.mutate<{ sendMessage: { message: Message } }>({
      mutation: SEND_MESSAGE_MUTATION,
      variables: { conversationId, content }
    }).pipe(
      map(result => result.data!.sendMessage.message)
    );
  }

  createConversation(participantId: number): Observable<Conversation> {
    const CREATE_CONVERSATION_MUTATION = gql`
      mutation CreateConversation($participantId: Int!) {
        createConversation(participantId: $participantId) {
          conversation {
            id
            participants {
              id
              username
              firstName
              lastName
            }
          }
        }
      }
    `;
    
    return this.apollo.mutate<{ createConversation: { conversation: Conversation } }>({
      mutation: CREATE_CONVERSATION_MUTATION,
      variables: { participantId }
    }).pipe(
      map(result => result.data!.createConversation.conversation)
    );
  }

  subscribeToMessages(conversationId: string): Observable<Message> {
    return this.apollo.subscribe<{ messageReceived: Message }>({
      query: MESSAGE_SUBSCRIPTION,
      variables: { conversationId }
    }).pipe(
      catchError(error => {
        console.warn('WebSocket subscription failed:', error);
        return EMPTY;
      }),
      map(result => {
        if (!result?.data?.messageReceived) {
          throw new Error('Invalid subscription data');
        }
        return result.data.messageReceived;
      }),
      catchError(error => {
        console.warn('Subscription data error:', error.message);
        return EMPTY;
      })
    );
  }

  getUnreadCount(): Observable<number> {
    return this.apollo.query<{ unreadMessageCount: number }>({
      query: GET_UNREAD_COUNT_QUERY,
      fetchPolicy: 'network-only'
    }).pipe(
      map(result => result.data?.unreadMessageCount || 0)
    );
  }

  markMessagesAsRead(conversationId: number): Observable<boolean> {
    return this.apollo.mutate<{ markMessagesAsRead: { success: boolean } }>({
      mutation: MARK_AS_READ_MUTATION,
      variables: { conversationId }
    }).pipe(
      map(result => result.data?.markMessagesAsRead?.success || false)
    );
  }
}
