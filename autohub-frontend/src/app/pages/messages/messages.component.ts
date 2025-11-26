import { Component, OnInit, signal, effect, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { ChatService } from '../../services/chat.service';
import { AuthService } from '../../services/auth.service';
import { Conversation, Message } from '../../models/vehicle.model';

@Component({
  selector: 'app-messages',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './messages.component.html',
  styleUrls: ['./messages.component.css']
})
export class MessagesComponent implements OnInit {
  conversations = signal<Conversation[]>([]);
  selectedConversation = signal<Conversation | null>(null);
  messages = signal<Message[]>([]);
  newMessage = '';
  loading = signal(true);
  showEmojiPicker = signal(false);
  
  // Common emojis for quick access
  emojis = ['😊', '😂', '❤️', '👍', '🎉', '🔥', '✨', '💯', '🚗', '🏎️', '🚙', '🚕', '💰', '✅', '❌', '👋', '🙏', '💪', '🎯', '⭐'];

  constructor(
    private chatService: ChatService,
    public authService: AuthService,
    private route: ActivatedRoute
  ) {
    effect(() => {
      const conversation = this.selectedConversation();
      if (conversation) {
        const conversationId = parseInt(String(conversation.id), 10);
        this.loadMessages(conversationId);
        this.subscribeToMessages(conversationId);
      }
    });
  }

  ngOnInit() {
    this.loadConversations();
    
    // Check if we need to create a conversation with a specific seller
    this.route.queryParams.subscribe(params => {
      const sellerId = params['sellerId'];
      if (sellerId) {
        this.createOrOpenConversation(parseInt(sellerId));
      }
    });
  }
  
  createOrOpenConversation(sellerId: number) {
    // Check if conversation already exists
    const existing = this.conversations().find(conv => 
      conv.participants?.some(p => parseInt(String(p.id), 10) === sellerId)
    );
    
    if (existing) {
      this.selectConversation(existing);
    } else {
      // Create new conversation
      this.chatService.createConversation(sellerId).subscribe({
        next: (conversation) => {
          this.conversations.set([conversation, ...this.conversations()]);
          this.selectConversation(conversation);
        },
        error: (err) => {
          console.error('Error creating conversation:', err);
        }
      });
    }
  }

  loadConversations() {
    this.loading.set(true);
    this.chatService.getConversations().subscribe({
      next: (data) => {
        this.conversations.set(data);
        this.loading.set(false);
        if (data.length > 0 && !this.selectedConversation()) {
          this.selectConversation(data[0]);
        }
      },
      error: (err) => {
        console.error('Error loading conversations:', err);
        this.loading.set(false);
      }
    });
  }

  selectConversation(conversation: Conversation) {
    this.selectedConversation.set(conversation);
  }

  loadMessages(conversationId: number) {
    this.chatService.getMessages(conversationId).subscribe({
      next: (data) => {
        this.messages.set(data);
        setTimeout(() => this.scrollToBottom(), 100);
        
        // Mark messages as read
        this.chatService.markMessagesAsRead(conversationId).subscribe({
          next: () => {
            // Reload conversations to update unread counts
            this.loadConversations();
          },
          error: (err) => console.error('Error marking messages as read:', err)
        });
      },
      error: (err) => {
        console.error('Error loading messages:', err);
      }
    });
  }

  subscribeToMessages(conversationId: number) {
    this.chatService.subscribeToMessages(conversationId.toString()).subscribe({
      next: (message) => {
        this.messages.set([...this.messages(), message]);
        setTimeout(() => this.scrollToBottom(), 100);
      }
    });
  }

  sendMessage() {
    if (!this.newMessage.trim() || !this.selectedConversation()) return;

    const conversationId = parseInt(String(this.selectedConversation()!.id), 10);
    this.chatService.sendMessage(conversationId, this.newMessage).subscribe({
      next: (message) => {
        this.messages.set([...this.messages(), message]);
        this.newMessage = '';
        setTimeout(() => this.scrollToBottom(), 100);
      },
      error: (err) => {
        console.error('Error sending message:', err);
      }
    });
  }

  getOtherUser(conversation: Conversation) {
    const currentUserId = this.authService.currentUser()?.id;
    return conversation.participants?.find(p => parseInt(String(p.id), 10) !== currentUserId);
  }

  getLastMessage(conversation: Conversation) {
    const messages = conversation.messages || [];
    return messages.length > 0 ? messages[messages.length - 1] : null;
  }

  scrollToBottom() {
    const messagesContainer = document.getElementById('messages-container');
    if (messagesContainer) {
      messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }
  }

  isMyMessage(message: Message): boolean {
    return parseInt(String(message.sender.id), 10) === this.authService.currentUser()?.id;
  }

  formatTime(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  }

  toggleEmojiPicker() {
    this.showEmojiPicker.set(!this.showEmojiPicker());
  }

  insertEmoji(emoji: string) {
    this.newMessage += emoji;
    this.showEmojiPicker.set(false);
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    const target = event.target as HTMLElement;
    const emojiButton = target.closest('.emoji-picker-button');
    const emojiPicker = target.closest('.emoji-picker-popup');
    
    if (!emojiButton && !emojiPicker && this.showEmojiPicker()) {
      this.showEmojiPicker.set(false);
    }
  }

  getUserInitial(conversation: Conversation): string {
    const otherUser = this.getOtherUser(conversation);
    if (otherUser?.firstName) {
      return otherUser.firstName.charAt(0).toUpperCase();
    }
    return otherUser?.username?.charAt(0).toUpperCase() || 'U';
  }

  getUserName(conversation: Conversation): string {
    const otherUser = this.getOtherUser(conversation);
    if (otherUser?.firstName && otherUser?.lastName) {
      return `${otherUser.firstName} ${otherUser.lastName}`;
    }
    return otherUser?.username || 'User';
  }
}
