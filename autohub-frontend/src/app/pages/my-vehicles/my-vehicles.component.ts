import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { VehicleService } from '../../services/vehicle.service';
import { Vehicle } from '../../models/vehicle.model';

@Component({
  selector: 'app-my-vehicles',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './my-vehicles.component.html',
  styleUrls: ['./my-vehicles.component.css']
})
export class MyVehiclesComponent implements OnInit {
  vehicles = signal<Vehicle[]>([]);
  loading = signal(true);

  constructor(private vehicleService: VehicleService) {}

  ngOnInit() {
    this.loadVehicles();
  }

  loadVehicles() {
    this.loading.set(true);
    this.vehicleService.getMyVehicles().subscribe({
      next: (data) => {
        this.vehicles.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Error loading vehicles:', err);
        this.loading.set(false);
      }
    });
  }

  deleteVehicle(id: number) {
    if (confirm('Are you sure you want to delete this vehicle?')) {
      this.vehicleService.deleteVehicle(id).subscribe({
        next: (response) => {
          console.log('Delete response:', response);
          if (response?.deleteVehicle?.success) {
            this.vehicles.set(this.vehicles().filter(v => v.id !== id));
            alert('Vehicle deleted successfully');
          } else {
            alert('Failed to delete vehicle - no success response');
          }
        },
        error: (err) => {
          console.error('Error deleting vehicle:', err);
          console.error('Error details:', JSON.stringify(err, null, 2));
          
          let errorMessage = 'Failed to delete vehicle';
          if (err.graphQLErrors && err.graphQLErrors.length > 0) {
            errorMessage = err.graphQLErrors[0].message;
          } else if (err.networkError) {
            errorMessage = 'Network error: ' + err.networkError.message;
          } else if (err.message) {
            errorMessage = err.message;
          }
          
          alert(errorMessage);
        }
      });
    }
  }

  getPrimaryImage(vehicle: Vehicle): string {
    const primary = vehicle.images?.find(img => img.isPrimary);
    return primary?.imageUrl || primary?.image || vehicle.images?.[0]?.imageUrl || vehicle.images?.[0]?.image || 'https://via.placeholder.com/400x300?text=No+Image';
  }

  formatPrice(price: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0
    }).format(price);
  }
}
