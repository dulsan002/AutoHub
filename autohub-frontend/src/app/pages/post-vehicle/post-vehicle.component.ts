import { Component, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { VehicleService } from '../../services/vehicle.service';

@Component({
  selector: 'app-post-vehicle',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './post-vehicle.component.html',
  styleUrls: ['./post-vehicle.component.css']
})
export class PostVehicleComponent implements OnInit {
  loading = signal(false);
  error = signal('');
  isEditMode = false;
  vehicleId: number | null = null;
  
  formData = {
    title: '',
    brandId: 0,
    model: '',
    trim: '',
    condition: 'used',
    transmission: 'automatic',
    year: new Date().getFullYear(),
    price: 0,
    location: '',
    fuelType: 'petrol',
    bodyType: 'sedan',
    engineCapacity: 2.0,
    mileage: 0,
    description: '',
    categoryId: 0
  };

  brands: Array<{id: number, name: string}> = [];
  categories: Array<{id: number, name: string}> = [];
  conditions = [
    { value: 'new', label: 'New' },
    { value: 'used', label: 'Used' }
  ];
  transmissions = [
    { value: 'manual', label: 'Manual' },
    { value: 'automatic', label: 'Automatic' },
    { value: 'cvt', label: 'CVT' }
  ];
  fuelTypes = [
    { value: 'petrol', label: 'Petrol' },
    { value: 'diesel', label: 'Diesel' },
    { value: 'electric', label: 'Electric' },
    { value: 'hybrid', label: 'Hybrid' }
  ];
  bodyTypes = [
    { value: 'sedan', label: 'Sedan' },
    { value: 'suv', label: 'SUV' },
    { value: 'hatchback', label: 'Hatchback' },
    { value: 'coupe', label: 'Coupe' },
    { value: 'truck', label: 'Truck' },
    { value: 'van', label: 'Van' },
    { value: 'convertible', label: 'Convertible' }
  ];
  
  years: number[] = [];
  imageUrl: string = '';
  imagePreviews: Array<{url: string, file?: File, isUrl: boolean, isPrimary: boolean}> = [];

  constructor(
    private vehicleService: VehicleService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    const currentYear = new Date().getFullYear();
    for (let year = currentYear; year >= 1990; year--) {
      this.years.push(year);
    }
  }

  ngOnInit() {
    // Load brands and categories from API
    this.loadBrandsAndCategories();
    
    // Check if we're in edit mode
    this.route.params.subscribe(params => {
      if (params['id']) {
        this.isEditMode = true;
        this.vehicleId = parseInt(params['id'], 10);
        this.loadVehicleData();
      }
    });
  }
  
  loadBrandsAndCategories() {
    // Load brands
    this.vehicleService.getBrands().subscribe({
      next: (brands) => {
        this.brands = brands;
      },
      error: (err) => {
        console.error('Error loading brands:', err);
      }
    });
    
    // Load categories
    this.vehicleService.getCategories().subscribe({
      next: (categories) => {
        this.categories = categories;
      },
      error: (err) => {
        console.error('Error loading categories:', err);
      }
    });
  }

  loadVehicleData() {
    if (!this.vehicleId) return;
    
    this.loading.set(true);
    this.vehicleService.getVehicle(this.vehicleId).subscribe({
      next: (vehicle) => {
        this.formData = {
          title: vehicle.name,
          brandId: vehicle.brand.id,
          model: vehicle.model,
          trim: vehicle.trim || '',
          condition: vehicle.condition,
          transmission: 'automatic', // Default if not in vehicle
          year: vehicle.year,
          price: vehicle.price,
          location: vehicle.location,
          fuelType: vehicle.fuelType || 'petrol',
          bodyType: vehicle.bodyType || 'sedan',
          engineCapacity: vehicle.engineCapacity || 2.0,
          mileage: vehicle.mileage || 0,
          description: vehicle.description || '',
          categoryId: vehicle.category.id
        };
        
        // Load existing images
        if (vehicle.images && vehicle.images.length > 0) {
          this.imagePreviews = vehicle.images.map(img => ({
            url: img.imageUrl || img.image,
            isUrl: true,
            isPrimary: img.isPrimary
          }));
        }
        
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Error loading vehicle:', err);
        this.error.set('Failed to load vehicle data');
        this.loading.set(false);
      }
    });
  }

  onImageSelect(event: any) {
    const files = event.target.files;
    if (files) {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        
        const reader = new FileReader();
        reader.onload = (e: any) => {
          this.imagePreviews.push({
            url: e.target.result,
            file: file,
            isUrl: false,
            isPrimary: this.imagePreviews.length === 0
          });
        };
        reader.readAsDataURL(file);
      }
    }
    // Reset the input
    event.target.value = '';
  }

  addImageUrl() {
    if (this.imageUrl && this.imageUrl.trim()) {
      this.imagePreviews.push({
        url: this.imageUrl.trim(),
        isUrl: true,
        isPrimary: this.imagePreviews.length === 0
      });
      this.imageUrl = '';
    }
  }

  addSampleImage(url: string) {
    this.imagePreviews.push({
      url: url,
      isUrl: true,
      isPrimary: this.imagePreviews.length === 0
    });
  }

  removeImage(index: number) {
    this.imagePreviews.splice(index, 1);
    // If we removed the primary image, make the first one primary
    if (this.imagePreviews.length > 0 && !this.imagePreviews.some(img => img.isPrimary)) {
      this.imagePreviews[0].isPrimary = true;
    }
  }

  setPrimaryImage(index: number) {
    this.imagePreviews.forEach((img, i) => {
      img.isPrimary = i === index;
    });
  }

  onSubmit() {
    if (!this.validateForm()) {
      return;
    }

    this.loading.set(true);
    this.error.set('');

    // Ensure IDs are numbers, not strings
    const brandId = parseInt(this.formData.brandId.toString(), 10);
    const categoryId = parseInt(this.formData.categoryId.toString(), 10);

    // Collect image URLs (only actual URLs, not data URLs from file uploads)
    const imageUrls = this.imagePreviews
      .filter(img => img.isUrl) // Only include URL-based images
      .map(img => img.url);
    
    console.log('Submitting with images:', imageUrls);
    
    const input = {
      name: this.formData.title,
      brandId: brandId,
      model: this.formData.model,
      trim: this.formData.trim || '',
      year: parseInt(this.formData.year.toString(), 10),
      condition: this.formData.condition,
      transmission: this.formData.transmission,
      bodyType: this.formData.bodyType,
      fuelType: this.formData.fuelType,
      engineCapacity: parseFloat(this.formData.engineCapacity.toString()),
      mileage: parseInt(this.formData.mileage.toString(), 10),
      price: parseFloat(this.formData.price.toString()),
      location: this.formData.location,
      description: this.formData.description || 'No description provided',
      categoryId: categoryId,
      imageUrls: imageUrls,
      replaceImages: this.isEditMode
    };

    if (this.isEditMode && this.vehicleId) {
      // Update existing vehicle
      this.vehicleService.updateVehicle(this.vehicleId, input).subscribe({
        next: (response) => {
          console.log('Vehicle updated successfully:', response);
          this.loading.set(false);
          this.router.navigate(['/my-vehicles']);
        },
        error: (err) => {
          this.loading.set(false);
          this.handleError(err);
        }
      });
    } else {
      // Create new vehicle
      this.vehicleService.createVehicle(input).subscribe({
        next: (response) => {
          console.log('Vehicle created successfully:', response);
          this.loading.set(false);
          this.router.navigate(['/my-vehicles']);
        },
        error: (err) => {
          this.loading.set(false);
          this.handleError(err);
        }
      });
    }
  }

  handleError(err: any) {
    console.error('Full error object:', err);
    
    // Extract more detailed error message
    let errorMessage = 'Failed to save vehicle. Please try again.';
    
    if (err.error && err.error.errors && err.error.errors.length > 0) {
      errorMessage = err.error.errors[0].message;
    } else if (err.graphQLErrors && err.graphQLErrors.length > 0) {
      errorMessage = err.graphQLErrors[0].message;
    } else if (err.message) {
      errorMessage = err.message;
    }
    
    this.error.set(errorMessage);
  }

  validateForm(): boolean {
    console.log('Validating form data:', this.formData);
    
    if (!this.formData.title) {
      this.error.set('Please enter a title');
      return false;
    }
    if (!this.formData.brandId || this.formData.brandId === 0) {
      this.error.set('Please select a brand');
      return false;
    }
    if (!this.formData.model) {
      this.error.set('Please enter a model');
      return false;
    }
    if (!this.formData.categoryId || this.formData.categoryId === 0) {
      this.error.set('Please select a category');
      return false;
    }
    if (!this.formData.location) {
      this.error.set('Please enter a location');
      return false;
    }
    if (!this.formData.description) {
      this.error.set('Please enter a description');
      return false;
    }
    if (this.formData.price <= 0) {
      this.error.set('Please enter a valid price (greater than 0)');
      return false;
    }
    if (this.formData.mileage < 0) {
      this.error.set('Please enter a valid mileage (0 or greater)');
      return false;
    }
    if (this.formData.engineCapacity <= 0) {
      this.error.set('Please enter a valid engine capacity (greater than 0)');
      return false;
    }
    if (this.imagePreviews.length === 0) {
      this.error.set('Please add at least one image');
      return false;
    }
    
    console.log('Form validation passed!');
    return true;
  }
}
