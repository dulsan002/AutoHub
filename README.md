# AutoHub - Vehicle Sales Platform 🚗

A modern vehicle marketplace built with Django (GraphQL) and Angular.

---

## 🚀 Quick Start

### Prerequisites

- Python 3.8+
- Node.js 16+
- npm or yarn

### Setup & Run

**Option 1: Quick Setup (Recommended)**

```bash
quick_setup.bat
```

**Option 2: Manual Setup**

1. **Backend Setup:**

```bash
# Install Python dependencies
pip install -r requirements.txt

# Run migrations
python manage.py migrate

# Create superuser
python manage.py createsuperuser

# Seed data (optional)
python seed_realistic_data.py

# Setup vehicle images (optional)
python setup_vehicle_images.py

# Start Django server
python manage.py runserver
```

2. **Frontend Setup:**

```bash
cd autohub-frontend

# Install dependencies
npm install

# Start Angular dev server
npm start
```

3. **Access the application:**

- Frontend: http://localhost:4200
- Backend: http://localhost:8000
- GraphQL: http://localhost:8000/graphql
- Admin: http://localhost:8000/admin

---

## 📁 Project Structure

```
autohub/
├── autohub_backend/        # Django settings
├── core/                   # Main Django app
│   ├── models.py          # Database models
│   ├── schema.py          # GraphQL schema
│   ├── mutations.py       # GraphQL mutations
│   └── views.py           # Views
├── autohub-frontend/       # Angular application
│   └── src/
│       ├── app/
│       │   ├── pages/     # Page components
│       │   ├── services/  # API services
│       │   └── models/    # TypeScript models
│       └── assets/        # Static assets
├── media/                  # User uploads
├── manage.py              # Django management
└── db.sqlite3             # SQLite database
```

---

## ✨ Features

### User Features

- 🔐 User authentication (register, login, JWT)
- 🚗 Browse vehicles with filters
- 🔍 Search by brand, category, price
- ❤️ Favorites system
- 💬 Real-time messaging between buyers/sellers
- 📱 Responsive design

### Vehicle Management

- ➕ Post vehicles for sale
- 📸 Multiple images per vehicle
- ✏️ Edit/delete own listings
- 📊 View count tracking

### Admin Features

- 👥 User management
- 🚗 Vehicle approval/moderation
- 🏷️ Brand & category management

---

## 🛠️ Tech Stack

### Backend

- Django 4.x
- GraphQL (Graphene)
- Django Channels (WebSocket)
- SQLite (dev) / PostgreSQL (prod)
- JWT Authentication

### Frontend

- Angular 17+
- Apollo Client (GraphQL)
- Tailwind CSS
- TypeScript
- RxJS

---

## 📝 Environment Variables

Create `.env` file in root:

```env
SECRET_KEY=your-secret-key
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1
CORS_ALLOWED_ORIGINS=http://localhost:4200,http://127.0.0.1:4200
USE_SQLITE=True
```

---

## 🔧 Useful Commands

### Django

```bash
# Create migrations
python manage.py makemigrations

# Apply migrations
python manage.py migrate

# Create superuser
python manage.py createsuperuser

# Run server
python manage.py runserver

# Django shell
python manage.py shell
```

### Angular

```bash
# Install dependencies
npm install

# Start dev server
npm start

# Build for production
npm run build

# Run tests
npm test
```

---

## 📊 Database Models

- **User** - Custom user with profile info
- **Vehicle** - Vehicle listings
- **VehicleImage** - Multiple images per vehicle
- **Brand** - Vehicle brands
- **Category** - Vehicle categories
- **Favorite** - User favorites
- **Conversation** - Chat conversations
- **Message** - Chat messages

---

## 🔐 Authentication

Uses JWT tokens via GraphQL:

```graphql
mutation {
  tokenAuth(username: "user", password: "pass") {
    token
    user {
      id
      username
    }
  }
}
```

---

## 📱 API Examples

### Get Vehicles

```graphql
query {
  vehicles {
    id
    name
    brand {
      name
    }
    price
    images {
      image
    }
  }
}
```

### Create Vehicle

```graphql
mutation {
  createVehicle(name: "Toyota Camry", brandId: 1, price: 25000, year: 2020) {
    vehicle {
      id
      name
    }
  }
}
```

---

## 🎨 Assets

Images are stored in:

- `media/vehicles/` - User uploads
- `autohub-frontend/src/assets/images/` - Static assets

See `ASSETS_GUIDE.md` for details.

---

## 🐛 Troubleshooting

**Port already in use:**

```bash
# Kill process on port 8000
netstat -ano | findstr :8000
taskkill /PID <PID> /F
```

**Database issues:**

```bash
# Reset database
del db.sqlite3
python manage.py migrate
python seed_realistic_data.py
```

**Frontend issues:**

```bash
# Clear cache and reinstall
cd autohub-frontend
rmdir /s /q node_modules
del package-lock.json
npm install
```

---

## 📄 License

MIT License

---

## 👨‍💻 Development

Built with ❤️ using Django and Angular

**Happy Coding!** 🚀
