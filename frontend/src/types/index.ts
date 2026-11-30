export interface Category {
  id: number;
  name: string;
  slug?: string;
  description?: string;
  sortOrder: number;
  isActive: boolean;
}

export interface ProductImage {
  id: number;
  productId: number;
  imageUrl: string;
  isMain: boolean;
  sortOrder: number;
}

export interface Inventory {
  id: number;
  productId: number;
  currentQty: number;
  lowStockThreshold: number;
  availableQty: number;
}

export interface Product {
  id: number;
  categoryId: number;
  name: string;
  description?: string;
  price: number;
  isActive: boolean;
  isFeatured: boolean;
  sortOrder: number;
  category?: Category;
  images?: ProductImage[];
  inventory?: Inventory;
  createdAt?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface OrderItem {
  id?: number;
  productId: number;
  productName: string;
  quantity: number;
  unitPrice: number;
  total: number;
  product?: Product;
}

export interface Order {
  id: number;
  orderNumber: string;
  customerId?: number;
  guestName?: string;
  guestPhone?: string;
  guestEmail?: string;
  city: string;
  address: string;
  deliveryNotes?: string;
  subTotal: number;
  total: number;
  status: 'New' | 'Confirming' | 'Preparing' | 'OutForDelivery' | 'Completed' | 'Cancelled';
  paymentMethod: string;
  paymentStatus: 'Pending' | 'UnderReview' | 'Confirmed' | 'Rejected';
  paymentProofUrl?: string;
  agentCode?: string;
  adminNotes?: string;
  createdAt: string;
  items?: OrderItem[];
  customer?: {
    id: number;
    name: string;
    phone: string;
    email?: string;
  };
}

export interface Agent {
  id: number;
  name: string;
  phone?: string;
  email?: string;
  code: string;
  isActive: boolean;
  notes?: string;
  createdAt: string;
  totalOrders?: number;
  completedOrders?: number;
  totalSales?: number;
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: 'Admin' | 'Customer';
}

export interface StoreSettings {
  StoreName?: string;
  StorePhone?: string;
  StoreEmail?: string;
  BankAccountName?: string;
  BankAccountNumber?: string;
  BankName?: string;
  LowStockThreshold?: string;
  [key: string]: string | undefined;
}
