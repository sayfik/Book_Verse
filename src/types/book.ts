export type Locale = 'en' | 'ru' | 'uz';

export interface LocalizedText {
  en: string;
  ru: string;
  uz: string;
}

export type BookCategory =
  | 'fiction'
  | 'heritage'
  | 'architecture'
  | 'philosophy'
  | 'science'
  | 'classics';

export type BookFormat = 'hardcover' | 'paperback' | 'collectors' | 'ebook';

export type EditionLanguage = 'en' | 'ru' | 'uz';

export type UserRole = 'customer' | 'admin';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  avatarUrl?: string;
  phone?: string;
  city?: string;
  country?: string;
  address?: string;
  postalCode?: string;
  telegramChatId?: string;
  telegramUsername?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CategoryEntity {
  id: string;
  slug: string;
  name: LocalizedText;
  description: LocalizedText;
  displayOrder: number;
  published: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface BookEditionOption {
  format: BookFormat;
  price: number;
  originalPrice?: number;
  isbn: string;
  inStock: boolean;
  stockCount: number;
  weightGrams?: number;
}

export interface BookReview {
  id: string;
  bookId?: string;
  userId?: string;
  author: string;
  location: string;
  date: string;
  rating: number;
  title: LocalizedText;
  comment: LocalizedText;
  verified: boolean;
}

export type CoverMotif =
  | 'samarkand'
  | 'arch'
  | 'astrolabe'
  | 'cypress'
  | 'compass'
  | 'prism'
  | 'lattice'
  | 'seal';

export interface BookCoverStyle {
  bgFrom: string;
  bgTo: string;
  foilColor: string;
  motif: CoverMotif;
  imprint: string;
}

export interface Book {
  id: string;
  slug: string;
  title: LocalizedText;
  subtitle: LocalizedText;
  author: LocalizedText;
  category: string;
  categoryId: string;
  collectionIds: string[];
  editionLanguage: EditionLanguage;
  availableLanguages: EditionLanguage[];
  publishedYear: number;
  pages: number;
  publisher: LocalizedText;
  dimensions: string;
  paperStock: LocalizedText;
  rating: number;
  reviewCount: number;
  featured: boolean;
  bestseller?: boolean;
  newRelease?: boolean;
  published: boolean;
  price: number;
  stock: number;
  isbn: string;
  coverImage?: string;
  coverStyle: BookCoverStyle;
  editions: BookEditionOption[];
  synopsis: LocalizedText;
  editorialNote: LocalizedText;
  excerptChapterTitle: LocalizedText;
  excerpt: LocalizedText;
  reviews: BookReview[];
}

export interface CuratedCollection {
  id: string;
  slug: string;
  number: string;
  title: LocalizedText;
  subtitle: LocalizedText;
  description: LocalizedText;
  curator: LocalizedText;
  accentTone: string;
  featuredImage?: string;
}

export interface CartItem {
  bookId: string;
  format: BookFormat;
  quantity: number;
}

export type DeliveryMethod = 'standard' | 'express' | 'pickup';
export type PaymentMethod = 'card' | 'uzcard' | 'cod';
export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'preparing'
  | 'shipped'
  | 'delivered'
  | 'cancelled';
export type PaymentStatus = 'pending' | 'successful' | 'failed' | 'refunded';
export type SimulatedPaymentOutcome = 'successful' | 'pending' | 'failed';

export interface ShippingDetails {
  fullName: string;
  email: string;
  phone: string;
  country: string;
  city: string;
  address: string;
  postalCode: string;
  notes?: string;
}

export interface OrderItemSnapshot {
  bookId: string;
  slug: string;
  title: LocalizedText;
  author: LocalizedText;
  format: BookFormat;
  isbn?: string;
  unitPrice: number;
  quantity: number;
  lineTotal?: number;
  coverImage?: string;
  coverStyle: BookCoverStyle;
}

export interface OrderItemRecord extends OrderItemSnapshot {
  id: string;
  orderId: string;
  userId: string;
  lineTotal: number;
  createdAt: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId?: string;
  createdAt: string;
  updatedAt?: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentId?: string;
  simulatedRef?: string;
  inventoryDeducted?: boolean;
  items: OrderItemSnapshot[];
  subtotal: number;
  discount: number;
  promoCode?: string;
  shippingCost: number;
  total: number;
  deliveryMethod: DeliveryMethod;
  paymentMethod: PaymentMethod;
  shipping: ShippingDetails;
  estimatedDelivery: string;
}

export interface PaymentRecord {
  id: string;
  orderId: string;
  orderNumber: string;
  userId: string;
  amount: number;
  currency: 'USD';
  method: PaymentMethod;
  status: PaymentStatus;
  simulatedRef: string;
  failureReason?: string;
  createdAt: string;
  updatedAt?: string;
}
