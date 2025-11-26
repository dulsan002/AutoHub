import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Vehicle } from '../../../models/vehicle.model';
import { FavoritesService } from '../../../services/favorites.service';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-vehicle-card',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './vehicle-card.component.html',
  styleUrls: ['./vehicle-card.component.css']
})
export class VehicleCardComponent implements OnInit {
  @Input() vehicle!: Vehicle;
  @Input() showActions = false;
  @Output() favoriteToggled = new EventEmitter<void>();

  constructor(
    private favoritesService: FavoritesService,
    private authService: AuthService
  ) {}

  ngOnInit() {
    console.log('Vehicle card initialized:', this.vehicle.id, 'isFavorite:', this.vehicle.isFavorite);
  }

  getPrimaryImage(): string {
    const primary = this.vehicle.images?.find(img => img.isPrimary);
    const fallback = this.vehicle.images?.[0];
    
    // Try imageUrl first, then image, then placeholder
    return primary?.imageUrl || primary?.image || 
           fallback?.imageUrl || fallback?.image || 
           'https://via.placeholder.com/400x300?text=No+Image';
  }

  getConditionClass(): string {
    switch (this.vehicle.condition) {
      case 'new': return 'bg-green-100 text-green-800';
      case 'used': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  }

  formatPrice(price: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0
    }).format(price);
  }

  toggleFavorite(event: Event) {
    event.preventDefault();
    event.stopPropagation();

    if (!this.authService.isAuthenticated()) {
      // Redirect to login or show message
      return;
    }

    if (this.vehicle.isFavorite) {
      this.favoritesService.removeFavorite(this.vehicle.id).subscribe({
        next: () => {
          this.vehicle.isFavorite = false;
          this.favoriteToggled.emit();
        },
        error: (err) => console.error('Error removing favorite:', err)
      });
    } else {
      this.favoritesService.addFavorite(this.vehicle.id).subscribe({
        next: () => {
          this.vehicle.isFavorite = true;
          this.favoriteToggled.emit();
        },
        error: (err) => console.error('Error adding favorite:', err)
      });
    }
  }
}
