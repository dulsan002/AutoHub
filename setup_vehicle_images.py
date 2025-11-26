"""
Setup realistic vehicle images - No prompts, just run it!
"""
import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'autohub_backend.settings')
django.setup()

from core.models import Vehicle, VehicleImage

def create_vehicle_images():
    """Create realistic images for all vehicles using LoremFlickr"""
    vehicles = Vehicle.objects.all()
    
    print(f"Setting up images for {vehicles.count()} vehicles...")
    print("=" * 60)
    
    for vehicle in vehicles:
        # Delete existing images
        old_count = vehicle.images.count()
        vehicle.images.all().delete()
        
        # Determine category
        category = 'motorcycle' if vehicle.category.name == 'Motorcycle' else 'car'
        brand = vehicle.brand.name.lower().replace(' ', '-')
        
        # Create 4 images per vehicle using LoremFlickr
        # LoremFlickr provides real photos from Flickr
        images = [
            f"https://loremflickr.com/800/600/{category},{brand}/all?lock={vehicle.id}1",
            f"https://loremflickr.com/800/600/{category}/all?lock={vehicle.id}2",
            f"https://loremflickr.com/800/600/{category},{brand}/all?lock={vehicle.id}3",
            f"https://loremflickr.com/800/600/{category}/all?lock={vehicle.id}4",
        ]
        
        # Create image records
        for idx, url in enumerate(images):
            VehicleImage.objects.create(
                vehicle=vehicle,
                image=url,
                is_primary=(idx == 0)
            )
        
        status = "Updated" if old_count > 0 else "Created"
        print(f"✓ {vehicle.name} - {status} {len(images)} images")
    
    print("=" * 60)
    print("✅ All vehicle images are ready!")
    
    # Summary
    total_images = VehicleImage.objects.count()
    vehicles_with_images = Vehicle.objects.filter(images__isnull=False).distinct().count()
    
    print(f"\nSummary:")
    print(f"  Total vehicles: {vehicles.count()}")
    print(f"  Vehicles with images: {vehicles_with_images}")
    print(f"  Total images: {total_images}")
    print(f"  Average per vehicle: {total_images / vehicles.count():.1f}")
    
    # Show first vehicle as example
    print("\n" + "=" * 60)
    print("Example - First Vehicle:")
    print("=" * 60)
    first_vehicle = vehicles.first()
    print(f"\n{first_vehicle.name} ({first_vehicle.brand.name} {first_vehicle.model})")
    print(f"Price: ${first_vehicle.price:,.0f}")
    print(f"Images:")
    for img in first_vehicle.images.all():
        primary = "⭐ PRIMARY" if img.is_primary else "  "
        print(f"  {primary} {img.image}")


if __name__ == "__main__":
    print("\n🚗 Vehicle Image Setup")
    print("=" * 60)
    print("Using LoremFlickr for realistic vehicle photos")
    print("=" * 60 + "\n")
    
    create_vehicle_images()
    
    print("\n" + "=" * 60)
    print("✅ Done! Refresh your browser to see the images.")
    print("=" * 60)
