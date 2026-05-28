export interface User {
  _id: string;
  username: string;
  email: string;
  phoneNumber?: string;
  profilePicture?: string;
  rating: number;
  reviews: Review[];
  preferences: UserPreferences;
}

export interface Review {
  reviewer: User;
  rating: number;
  comment: string;
  createdAt: Date;
}

export interface UserPreferences {
  notifications: {
    email: boolean;
    push: boolean;
  };
  privacyLevel: 'public' | 'private' | 'contacts-only';
}

export interface Item {
  _id: string;
  title: string;
  description: string;
  category: string;
  images: string[];
  isFree: boolean;
  price?: number;
  postedBy: User;
  status: 'available' | 'pending' | 'claimed';
  confirmed: boolean;
  pickupLocation: {
    address: string;
    coordinates: {
      type: 'Point';
      coordinates: [number, number];
    };
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface Message {
  _id: string;
  sender: User;
  recipient: User;
  item?: Item;
  content: string;
  read: boolean;
  readAt?: Date;
  conversationId: string;
  createdAt: Date;
}

export interface AuthResponse {
  token: string;
  user: User;
  privateKey?: string;
}

export interface ApiError {
  message: string;
  status?: number;
} 