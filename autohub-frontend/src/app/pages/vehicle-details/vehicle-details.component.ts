import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { VehicleService } from '../../services/vehicle.service';
import { FavoritesService } from '../../services/favorites.service';
import { AuthService } from '../../services/auth.service';
import { Vehicle } from '../../models/vehicle.model';

@Component({
  selector: 'app-vehicle-details',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './vehicle-details.component.html',
  styleUrls: ['./vehicle-details.component.css']
})
export class VehicleDetailsComponent implements OnInit {
  vehicle = signal<Vehicle | null>(null);
  loading = signal(true);
  currentImageIndex = 0;
  isFavorite = signal(false);

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private vehicleService: VehicleService,
    private favoritesService: FavoritesService,
    public authService: AuthService
  ) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadVehicle(parseInt(id, 10));
    }
  }

  loadVehicle(id: number) {
    this.loading.set(true);
    this.vehicleService.getVehicle(id).subscribe({
      next: (data) => {
        this.vehicle.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Error loading vehicle:', err);
        this.loading.set(false);
      }
    });
  }

  getImages(): string[] {
    const images = this.vehicle()?.images || [];
    return images.map(img => img.imageUrl || img.image || 'https://via.placeholder.com/800x600?text=No+Image');
  }

  nextImage() {
    const images = this.getImages();
    this.currentImageIndex = (this.currentImageIndex + 1) % images.length;
  }

  prevImage() {
    const images = this.getImages();
    this.currentImageIndex = (this.currentImageIndex - 1 + images.length) % images.length;
  }

  selectImage(index: number) {
    this.currentImageIndex = index;
  }

  toggleFavorite() {
    if (!this.authService.isAuthenticated()) {
      this.router.navigate(['/login']);
      return;
    }

    const vehicleId = this.vehicle()?.id;
    if (!vehicleId) return;

    const id = parseInt(String(vehicleId), 10);

    if (this.isFavorite()) {
      this.favoritesService.removeFavorite(id).subscribe({
        next: () => this.isFavorite.set(false),
        error: (err) => console.error('Error removing favorite:', err)
      });
    } else {
      this.favoritesService.addFavorite(id).subscribe({
        next: () => this.isFavorite.set(true),
        error: (err) => console.error('Error adding favorite:', err)
      });
    }
  }

  chatWithSeller() {
    if (!this.authService.isAuthenticated()) {
      this.router.navigate(['/login']);
      return;
    }
    
    const sellerId = this.vehicle()?.owner?.id;
    if (!sellerId) return;
    
    // Navigate to messages page with seller ID to create/open conversation
    const id = parseInt(String(sellerId), 10);
    this.router.navigate(['/messages'], { queryParams: { sellerId: id } });
  }

  formatPrice(price: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0
    }).format(price);
  }

  getConditionClass(): string {
    switch (this.vehicle()?.condition) {
      case 'new': return 'bg-green-100 text-green-800';
      case 'used': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  }
}
