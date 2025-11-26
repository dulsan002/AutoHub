import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { ChatService } from '../../../services/chat.service';
import { interval } from 'rxjs';
import { startWith, switchMap } from 'rxjs/operators';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css']
})
export class NavbarComponent implements OnInit {
  showProfileMenu = false;
  showMobileMenu = false;
  unreadCount = signal<number>(0);

  constructor(
    public authService: AuthService,
    private chatService: ChatService
  ) {}

  ngOnInit() {
    // Poll for unread messages every 30 seconds if user is authenticated
    if (this.authService.isAuthenticated()) {
      interval(30000).pipe(
        startWith(0),
        switchMap(() => this.chatService.getUnreadCount())
      ).subscribe({
        next: (count) => this.unreadCount.set(count),
        error: (err) => console.error('Error fetching unread count:', err)
      });
    }
  }

  toggleProfileMenu() {
    this.showProfileMenu = !this.showProfileMenu;
  }

  toggleMobileMenu() {
    this.showMobileMenu = !this.showMobileMenu;
  }

  logout() {
    this.authService.logout();
    this.showProfileMenu = false;
  }
}
