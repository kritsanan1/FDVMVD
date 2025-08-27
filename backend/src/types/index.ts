export interface User {
  id: string;
  email: string;
  password_hash: string;
  role: UserRole;
  first_name?: string;
  last_name?: string;
  phone?: string;
  address?: any;
  status: UserStatus;
  email_verified: boolean;
  email_verification_token?: string;
  password_reset_token?: string;
  password_reset_expires?: Date;
  last_login?: Date;
  preferences?: any;
  profile_image_url?: string;
  created_at: Date;
  updated_at: Date;
}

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

export interface Vendor {
  id: string;
  user_id: string;
  business_name: string;
  business_type: string;
  description?: string;
  address: any;
  phone: string;
  email: string;
  website?: string;
  commission_rate: number;
  is_verified: boolean;
  is_active: boolean;
  operating_hours?: any;
  delivery_radius: number;
  minimum_order_amount: number;
  delivery_fee: number;
  average_rating: number;
  total_reviews: number;
  total_orders: number;
  image_url?: string;
  banner_url?: string;
  created_at: Date;
  updated_at: Date;
}

export enum VendorStatus {
  PENDING = 'pending',
  ACTIVE = 'active',
  SUSPENDED = 'suspended',
  REJECTED = 'rejected'
}

export interface Address {
  street: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  latitude?: number;
  longitude?: number;
}

export interface OperatingHours {
  day: string;
  open_time: string;
  close_time: string;
  is_closed: boolean;
}

export interface MenuItem {
  id: string;
  vendor_id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  is_available: boolean;
  preparation_time: number;
  nutritional_info?: NutritionalInfo;
  image_url?: string;
  created_at: Date;
}

export interface NutritionalInfo {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber?: number;
  sugar?: number;
}

export interface Order {
  id: string;
  customer_id: string;
  vendor_id: string;
  delivery_person_id?: string;
  status: OrderStatus;
  total_amount: number;
  delivery_fee: number;
  tax_amount: number;
  delivery_address: Address;
  estimated_delivery_time?: Date;
  actual_delivery_time?: Date;
  created_at: Date;
  updated_at: Date;
}

export enum OrderStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  PREPARING = 'preparing',
  READY_FOR_PICKUP = 'ready_for_pickup',
  OUT_FOR_DELIVERY = 'out_for_delivery',
  DELIVERED = 'delivered',
  CANCELLED = 'cancelled',
  REFUNDED = 'refunded'
}

export interface OrderItem {
  id: string;
  order_id: string;
  menu_item_id: string;
  quantity: number;
  unit_price: number;
  special_instructions?: string;
}

export interface Payment {
  id: string;
  order_id: string;
  amount: number;
  payment_method: PaymentMethod;
  payment_gateway: string;
  transaction_id: string;
  status: PaymentStatus;
  created_at: Date;
}

export enum PaymentMethod {
  CREDIT_CARD = 'credit_card',
  DEBIT_CARD = 'debit_card',
  PAYPAL = 'paypal',
  DIGITAL_WALLET = 'digital_wallet',
  CASH_ON_DELIVERY = 'cash_on_delivery'
}

export enum PaymentStatus {
  PENDING = 'pending',
  COMPLETED = 'completed',
  FAILED = 'failed',
  REFUNDED = 'refunded'
}

export interface JWTPayload {
  userId: string;
  role: UserRole;
  permissions: string[];
  iat: number;
  exp: number;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}