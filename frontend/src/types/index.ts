export enum UserRole {
  CUSTOMER = 'customer',
  VENDOR = 'vendor',
  DELIVERY_PERSON = 'delivery_person',
  ADMIN = 'admin',
  SUPER_ADMIN = 'super_admin'
}

export enum UserStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  SUSPENDED = 'suspended',
  PENDING_VERIFICATION = 'pending_verification'
}

export interface User {
  id: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  first_name?: string;
  last_name?: string;
  phone?: string;
  created_at: Date;
  updated_at: Date;
  // Add other user-related fields as needed, but exclude sensitive ones like password_hash
}

export interface CartItem {
  id: string; // Unique ID for the item in the cart (can be generated client-side)
  menuItemId: string; // ID of the actual menu item
  name: string;
  price: number;
  quantity: number;
  specialInstructions?: string;
  vendorId: string;
  vendorName: string;
}

// Define RootState and AppDispatch for Redux store
import { store } from '../store'; // Import the store to infer types
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;