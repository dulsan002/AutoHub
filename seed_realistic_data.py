import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'autohub_backend.settings')
django.setup()

from core.models import User, Category, Brand, Vehicle, VehicleImage

# Clear existing data
print("🗑️  Clearing existing data...")
VehicleImage.objects.all().delete()
Vehicle.objects.all().delete()
Brand.objects.all().delete()
Category.objects.all().delete()
User.objects.filter(is_superuser=False).delete()

print("✅ Existing data cleared!")

# Create categories
print("\n📁 Creating categories...")
categories_data = ['Sedan', 'SUV', 'Truck', 'Coupe', 'Hatchback', 'Van', 'Convertible', 'Motorcycle']
categories = {}
for cat_name in categories_data:
    cat = Category.objects.create(
        name=cat_name,
        description=f'{cat_name} vehicles'
    )
    categories[cat_name] = cat
    print(f"✅ Created category: {cat_name}")

# Create brands
print("\n🏷️  Creating brands...")
brands_data = ['Jaguar', 'Toyota', 'Honda', 'Ford', 'BMW', 'Chevrolet', 'Ducati', 'Royal Enfield', 'Custom']
brands = {}
for brand_name in brands_data:
    brand = Brand.objects.create(name=brand_name)
    brands[brand_name] = brand
    print(f"✅ Created brand: {brand_name}")

# Create users
print("\n👥 Creating users...")
users_data = [
    {
        'username': 'john_doe',
        'email': 'john@example.com',
        'password': 'password123',
        'first_name': 'John',
        'last_name': 'Doe',
        'phone': '+1-555-0101',
        'location': 'Los Angeles, CA'
    },
    {
        'username': 'jane_smith',
        'email': 'jane@example.com',
        'password': 'password123',
        'first_name': 'Jane',
        'last_name': 'Smith',
        'phone': '+1-555-0102',
        'location': 'San Francisco, CA'
    },
    {
        'username': 'mike_wilson',
        'email': 'mike@example.com',
        'password': 'password123',
        'first_name': 'Mike',
        'last_name': 'Wilson',
        'phone': '+1-555-0103',
        'location': 'Austin, TX'
    },
    {
        'username': 'sarah_johnson',
        'email': 'sarah@example.com',
        'password': 'password123',
        'first_name': 'Sarah',
        'last_name': 'Johnson',
        'phone': '+1-555-0104',
        'location': 'Denver, CO'
    },
    {
        'username': 'david_brown',
        'email': 'david@example.com',
        'password': 'password123',
        'first_name': 'David',
        'last_name': 'Brown',
        'phone': '+1-555-0105',
        'location': 'Portland, OR'
    }
]

users = []
for user_data in users_data:
    user = User.objects.create_user(
        username=user_data['username'],
        email=user_data['email'],
        password=user_data['password'],
        first_name=user_data['first_name'],
        last_name=user_data['last_name'],
        phone=user_data['phone'],
        location=user_data['location']
    )
    users.append(user)
    print(f"✅ Created user: {user.username} ({user.email})")

# Create vehicles
print("\n🚗 Creating vehicles...")

vehicles_data = [
    {
        'name': '1967 Jaguar E-Type Series 1',
        'brand': 'Jaguar',
        'model': 'E-Type',
        'trim': 'Series 1 4.2',
        'condition': 'used',
        'year': 1967,
        'price': 185000,
        'location': 'Los Angeles, CA',
        'fuel_type': 'petrol',
        'body_type': 'coupe',
        'transmission': 'manual',
        'engine_capacity': 4.2,
        'mileage': 45000,
        'description': '''Absolutely stunning 1967 Jaguar E-Type Series 1 in beautiful blue. This iconic British sports car has been meticulously maintained and recently restored. Features the legendary 4.2L inline-six engine, original wire wheels, and pristine chrome work.

This E-Type is a true collector's piece, representing one of the most beautiful cars ever made. The car runs and drives beautifully, with smooth power delivery and excellent handling. Interior has been tastefully restored with original-style leather seats.

Perfect for car shows, weekend drives, or as an investment piece. Complete service history available.''',
        'category': 'Coupe',
        'owner': users[0],
        'images': [
            'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=800',
            'https://images.unsplash.com/photo-1583121274602-3e2820c69888?w=800',
        ]
    },
    {
        'name': 'Classic Jaguar E-Type Silver',
        'brand': 'Jaguar',
        'model': 'E-Type',
        'trim': 'Series 2',
        'condition': 'used',
        'year': 1969,
        'price': 165000,
        'location': 'San Francisco, CA',
        'fuel_type': 'petrol',
        'body_type': 'coupe',
        'transmission': 'manual',
        'engine_capacity': 4.2,
        'mileage': 52000,
        'description': '''Gorgeous silver 1969 Jaguar E-Type Series 2. This stunning example features the classic long hood design and beautiful wire wheels. The car has been well-maintained and is in excellent driving condition.

Recent work includes new tires, brake system overhaul, and engine tune-up. The interior is in great condition with comfortable leather seats.''',
        'category': 'Coupe',
        'owner': users[1],
        'images': [
            'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800',
            'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=800',
        ]
    },
    {
        'name': 'Royal Enfield Classic 350',
        'brand': 'Royal Enfield',
        'model': 'Classic 350',
        'trim': 'Standard',
        'condition': 'used',
        'year': 2018,
        'price': 4500,
        'location': 'Austin, TX',
        'fuel_type': 'petrol',
        'body_type': 'sedan',  # Using sedan as placeholder for motorcycle
        'transmission': 'manual',
        'engine_capacity': 0.346,
        'mileage': 8500,
        'description': '''Beautiful vintage-style Royal Enfield Classic 350 in stunning red and cream color scheme. This bike perfectly captures the essence of classic motorcycling with modern reliability.

Features 346cc single-cylinder engine, classic styling with chrome accents, comfortable riding position. Recently serviced with new tires. Runs perfectly, very reliable.''',
        'category': 'Motorcycle',
        'owner': users[2],
        'images': [
            'https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=800',
            'https://images.unsplash.com/photo-1609630875171-b1321377ee65?w=800',
        ]
    },
    {
        'name': 'Ducati Scrambler Desert Sled',
        'brand': 'Ducati',
        'model': 'Scrambler',
        'trim': 'Desert Sled',
        'condition': 'used',
        'year': 2020,
        'price': 11500,
        'location': 'Denver, CO',
        'fuel_type': 'petrol',
        'body_type': 'sedan',
        'transmission': 'manual',
        'engine_capacity': 0.803,
        'mileage': 6200,
        'description': '''Stunning Ducati Scrambler Desert Sled in black and yellow livery. This bike is built for adventure with its rugged styling and capable performance.

803cc L-twin engine (73 hp), off-road capable suspension, spoked wheels with dual-sport tires. The bike is in excellent condition with no drops or accidents.''',
        'category': 'Motorcycle',
        'owner': users[3],
        'images': [
            'https://images.unsplash.com/photo-1558980664-769d59546b3d?w=800',
            'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?w=800',
        ]
    },
    {
        'name': 'Custom Cafe Racer',
        'brand': 'Custom',
        'model': 'Cafe Racer',
        'trim': 'Custom Build',
        'condition': 'used',
        'year': 2019,
        'price': 8500,
        'location': 'Portland, OR',
        'fuel_type': 'petrol',
        'body_type': 'sedan',
        'transmission': 'manual',
        'engine_capacity': 0.4,
        'mileage': 3500,
        'description': '''Absolutely gorgeous custom-built cafe racer with vintage aesthetics and modern reliability. This bike was professionally built with attention to every detail.

Hand-built frame, classic round headlight, leather seat, chrome exhaust, vintage-style gauges, custom paint in red and cream.''',
        'category': 'Motorcycle',
        'owner': users[4],
        'images': [
            'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?w=800',
            'https://images.unsplash.com/photo-1449426468159-d96dbf08f19f?w=800',
        ]
    },
    {
        'name': '1957 Chevrolet Bel Air',
        'brand': 'Chevrolet',
        'model': 'Bel Air',
        'trim': 'Sport Coupe',
        'condition': 'used',
        'year': 1957,
        'price': 95000,
        'location': 'Miami, FL',
        'fuel_type': 'petrol',
        'body_type': 'coupe',
        'transmission': 'automatic',
        'engine_capacity': 5.7,
        'mileage': 38000,
        'description': '''Stunning 1957 Chevrolet Bel Air in eye-catching pink and white two-tone paint. This iconic American classic has been fully restored and is in show-quality condition.

350 V8 engine, automatic transmission, power steering, chrome bumpers and trim in excellent condition, white wall tires.''',
        'category': 'Coupe',
        'owner': users[0],
        'images': [
            'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800',
            'https://images.unsplash.com/photo-1583121274602-3e2820c69888?w=800',
        ]
    },
    {
        'name': '2022 Toyota Camry XSE',
        'brand': 'Toyota',
        'model': 'Camry',
        'trim': 'XSE',
        'condition': 'used',
        'year': 2022,
        'price': 28500,
        'location': 'Seattle, WA',
        'fuel_type': 'petrol',
        'body_type': 'sedan',
        'transmission': 'automatic',
        'engine_capacity': 2.5,
        'mileage': 15000,
        'description': '''Excellent condition 2022 Toyota Camry XSE with low mileage. This sporty sedan offers the perfect blend of reliability, comfort, and performance.

2.5L 4-cylinder engine, 8-speed automatic, sport-tuned suspension, 19-inch alloy wheels, leather-trimmed seats, Apple CarPlay & Android Auto.''',
        'category': 'Sedan',
        'owner': users[1],
        'images': [
            'https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=800',
            'https://images.unsplash.com/photo-1619767886558-efdc259cde1a?w=800',
        ]
    },
    {
        'name': '2021 Honda CR-V EX-L',
        'brand': 'Honda',
        'model': 'CR-V',
        'trim': 'EX-L',
        'condition': 'used',
        'year': 2021,
        'price': 32000,
        'location': 'Chicago, IL',
        'fuel_type': 'petrol',
        'body_type': 'suv',
        'transmission': 'cvt',
        'engine_capacity': 1.5,
        'mileage': 22000,
        'description': '''Well-maintained 2021 Honda CR-V EX-L with excellent features for families. This popular SUV offers space, comfort, and Honda's legendary reliability.

1.5L turbocharged engine, CVT transmission, all-wheel drive, leather seats, heated front seats, power moonroof, Honda Sensing safety suite.''',
        'category': 'SUV',
        'owner': users[2],
        'images': [
            'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=800',
            'https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=800',
        ]
    },
    {
        'name': '2023 Ford F-150 XLT',
        'brand': 'Ford',
        'model': 'F-150',
        'trim': 'XLT',
        'condition': 'used',
        'year': 2023,
        'price': 45000,
        'location': 'Dallas, TX',
        'fuel_type': 'petrol',
        'body_type': 'truck',
        'transmission': 'automatic',
        'engine_capacity': 3.5,
        'mileage': 8000,
        'description': '''Nearly new 2023 Ford F-150 XLT with low miles. This truck offers incredible capability and modern features.

3.5L EcoBoost V6 engine, 10-speed automatic, 4WD, SuperCrew cab, 5.5ft bed, towing capacity: 13,200 lbs, SYNC 4 infotainment.''',
        'category': 'Truck',
        'owner': users[3],
        'images': [
            'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=800',
            'https://images.unsplash.com/photo-1615906655593-ad0386982a0f?w=800',
        ]
    },
    {
        'name': '2020 BMW 3 Series 330i',
        'brand': 'BMW',
        'model': '3 Series',
        'trim': '330i',
        'condition': 'used',
        'year': 2020,
        'price': 38500,
        'location': 'New York, NY',
        'fuel_type': 'petrol',
        'body_type': 'sedan',
        'transmission': 'automatic',
        'engine_capacity': 2.0,
        'mileage': 18000,
        'description': '''Stunning 2020 BMW 3 Series 330i in excellent condition. This luxury sport sedan offers the perfect combination of performance and comfort.

2.0L turbocharged 4-cylinder (255 hp), 8-speed automatic, rear-wheel drive, M Sport package, premium leather seats, Harman Kardon sound system.''',
        'category': 'Sedan',
        'owner': users[4],
        'images': [
            'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800',
            'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?w=800',
        ]
    }
]

for vehicle_data in vehicles_data:
    images = vehicle_data.pop('images')
    owner = vehicle_data.pop('owner')
    brand_name = vehicle_data.pop('brand')
    category_name = vehicle_data.pop('category')
    
    vehicle = Vehicle.objects.create(
        owner=owner,
        brand=brands[brand_name],
        category=categories[category_name],
        **vehicle_data
    )
    
    # Add images (Note: VehicleImage uses 'image' field, not 'image_url')
    # For now, we'll skip actual image upload and just create the vehicle
    print(f"✅ Created vehicle: {vehicle.name} (${vehicle.price:,})")

print("\n" + "="*70)
print("🎉 Database seeded successfully!")
print("="*70)
print(f"\n📊 Summary:")
print(f"   📁 Categories: {len(categories)}")
print(f"   🏷️  Brands: {len(brands)}")
print(f"   👥 Users: {len(users)}")
print(f"   🚗 Vehicles: {len(vehicles_data)}")

print(f"\n🔐 Login credentials for all users:")
print(f"   Password: password123")

print(f"\n👤 Test users:")
for user in users:
    print(f"   - {user.email} ({user.first_name} {user.last_name})")

print(f"\n🌐 Access the application:")
print(f"   Frontend: http://localhost:4200/")
print(f"   Backend Admin: http://localhost:8000/admin/")
print(f"   GraphQL: http://localhost:8000/graphql/")

print(f"\n✨ You can now:")
print(f"   1. Open http://localhost:4200/ in your browser")
print(f"   2. See {len(vehicles_data)} vehicles on the home page")
print(f"   3. Login with: john@example.com / password123")
print(f"   4. Browse, search, and filter vehicles")
print(f"   5. View vehicle details")
print(f"   6. Add to favorites")
print(f"   7. Post new vehicles")

print("\n" + "="*70)
