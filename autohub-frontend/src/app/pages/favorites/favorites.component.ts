import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FavoritesService } from '../../services/favorites.service';
import { Vehicle } from '../../models/vehicle.model';
import { VehicleCardComponent } from '../../shared/components/vehicle-card/vehicle-card.component';

@Component({
  selector: 'app-favorites',
  standalone: true,
  imports: [CommonModule, VehicleCardComponent],
  templateUrl: './favorites.component.html',
  styleUrls: ['./favorites.component.css']
})
export class FavoritesComponent implements OnInit {
  favorites = signal<Vehicle[]>([]);
  loading = signal(true);

  constructor(private favoritesService: FavoritesService) {}

  ngOnInit() {
    this.loadFavorites();
  }

  loadFavorites() {
    this.loading.set(true);
    this.favoritesService.getFavorites().subscribe({
      next: (data) => {
        this.favorites.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Error loading favorites:', err);
        this.loading.set(false);
      }
    });
  }

  onFavoriteToggled(vehicleId: number) {
    // Remove the vehicle from the favorites list when unfavorited
    this.favorites.set(this.favorites().filter(v => v.id !== vehicleId));
  }
}
