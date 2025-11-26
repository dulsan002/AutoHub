import { Component, OnInit, OnDestroy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { VehicleService } from '../../services/vehicle.service';
import { Vehicle, VehicleFilters } from '../../models/vehicle.model';
import { VehicleCardComponent } from '../../shared/components/vehicle-card/vehicle-card.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule, VehicleCardComponent],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent implements OnInit, OnDestroy {
  vehicles = signal<Vehicle[]>([]);
  loading = signal(false);
  searchText = '';
  selectedBrand = '';
  selectedCategory = '';
  selectedCondition = '';
  minPrice: number | null = null;
  maxPrice: number | null = null;
  minYear: number | null = null;
  maxYear: number | null = null;
  showAdvancedFilters = false;
  
  brands = signal<any[]>([]);
  categories = signal<any[]>([]);
  conditions = [
    { value: 'new', label: 'New' },
    { value: 'used', label: 'Used' }
  ];

  private slideInterval: any;
  private currentSlide = 0;
  private totalSlides = 5;

  constructor(private vehicleService: VehicleService) {}

  ngOnInit() {
    this.loadBrands();
    this.loadCategories();
    this.loadVehicles();
    this.startSlideshow();
  }

  ngOnDestroy() {
    if (this.slideInterval) {
      clearInterval(this.slideInterval);
    }
  }

  startSlideshow() {
    this.slideInterval = setInterval(() => {
      this.nextSlide();
    }, 5000); // Change slide every 5 seconds
  }

  nextSlide() {
    const slides = document.querySelectorAll('.hero-slide');
    if (slides.length === 0) return;

    slides[this.currentSlide].classList.remove('active');
    this.currentSlide = (this.currentSlide + 1) % this.totalSlides;
    slides[this.currentSlide].classList.add('active');
  }

  loadBrands() {
    this.vehicleService.getBrands().subscribe({
      next: (data) => this.brands.set(data),
      error: (err) => console.error('Error loading brands:', err)
    });
  }

  loadCategories() {
    this.vehicleService.getCategories().subscribe({
      next: (data) => this.categories.set(data),
      error: (err) => console.error('Error loading categories:', err)
    });
  }

  loadVehicles() {
    this.loading.set(true);
    const filters: VehicleFilters = {
      search: this.searchText || undefined,
      brandId: this.selectedBrand ? parseInt(this.selectedBrand, 10) : undefined,
      categoryId: this.selectedCategory ? parseInt(this.selectedCategory, 10) : undefined,
      condition: this.selectedCondition || undefined,
      minPrice: this.minPrice || undefined,
      maxPrice: this.maxPrice || undefined,
      minYear: this.minYear || undefined,
      maxYear: this.maxYear || undefined
    };

    this.vehicleService.getVehicles(filters).subscribe({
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

  onSearch() {
    this.loadVehicles();
  }

  selectCategory(categoryId: string) {
    this.selectedCategory = this.selectedCategory === categoryId ? '' : categoryId;
    this.loadVehicles();
  }

  toggleAdvancedFilters() {
    this.showAdvancedFilters = !this.showAdvancedFilters;
  }

  clearFilters() {
    this.searchText = '';
    this.selectedBrand = '';
    this.selectedCategory = '';
    this.selectedCondition = '';
    this.minPrice = null;
    this.maxPrice = null;
    this.minYear = null;
    this.maxYear = null;
    this.loadVehicles();
  }

  hasActiveFilters(): boolean {
    return !!(this.searchText || this.selectedBrand || this.selectedCategory || 
              this.selectedCondition || this.minPrice || this.maxPrice || 
              this.minYear || this.maxYear);
  }
}
