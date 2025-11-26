export interface Vehicle {
  id: number;
  name: string;
  title?: string;
  brand: Brand;
  model: string;
  trim?: string;
  condition: 'new' | 'used';
  year: number;
  price: number;
  location: string;
  fuelType?: string;
  bodyType?: string;
  engineCapacity?: number;
  mileage?: number;
  description?: string;
  category: Category;
  images: VehicleImage[];
  owner: User;
  createdAt: string;
  isFavorite?: boolean;
}

export interface Brand {
  id: number;
  name: string;
}

export interface Category {
  id: number;
  name: string;
}

export interface VehicleImage {
  id: number;
  image: string;
  imageUrl?: string;
  isPrimary: boolean;
}

export interface User {
  id: number;
  username: string;
  firstName: string;
  lastName: string;
  fullName?: string;
  email: string;
  phone?: string;
  location?: string;
}

export interface Conversation {
  id: number;
  participants: User[];
  messages?: Message[];
  createdAt: string;
  updatedAt: string;
  vehicle?: Vehicle;
  otherUser?: User;
  lastMessage?: Message;
  unreadCount?: number;
}

export interface Message {
  id: number;
  content: string;
  sender: User;
  createdAt: string;
  isRead: boolean;
}

export interface VehicleFilters {
  search?: string;
  brandId?: number;
  categoryId?: number;
  condition?: string;
  minPrice?: number;
  maxPrice?: number;
  minYear?: number;
  maxYear?: number;
}
