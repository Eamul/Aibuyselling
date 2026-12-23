export type ProductCategory = 'AI Assistants' | 'Video & Editing' | 'Voice & Audio';

export interface ProductPlan {
  id: string;
  label: string;
  duration: string;
  priceBdt: number;
  note: string;
}

export interface ProductSpecRow {
  label: string;
  value: string;
  highlight?: boolean;
}

export interface ProductAccountSpec {
  title: string;
  accountType?: string;
  subscription?: string;
  validity?: string;
  features?: string;
  deliveryTime?: string;
  rows?: ProductSpecRow[];
}

export interface ProductFaqItem {
  q: string;
  a: string;
}

export interface ProductDescriptionSection {
  heading: string;
  body: string;
  bullets?: { label: string; detail: string }[];
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  brandName?: string;
  category: ProductCategory;
  tagline: string;
  description: string;
  seoKeywords: string;
  imageUrl: string;
  deliveryTime: string;
  warrantyNote: string;
  inStock: boolean;
  sortOrder: number;
  features: string[];
  plans: ProductPlan[];
  seoH1?: string;
  seoTitle?: string;
  seoDescription?: string;
  productTags?: string[];
  accountSpecs?: ProductAccountSpec[];
  importantNotices?: string[];
  longDescription?: ProductDescriptionSection[];
  faqs?: ProductFaqItem[];
}

export interface StoreSettings {
  bkashNumber: string;
  nagadNumber: string;
  whatsappNumber: string;
  announcementText: string;
  supportHours: string;
}

export interface CartItem {
  productId: string;
  productName: string;
  planId: string;
  planLabel: string;
  duration: string;
  priceBdt: number;
  quantity: number;
  imageUrl: string;
}

export type OrderStatus = 'pending' | 'processing' | 'delivered' | 'cancelled';

export interface OrderRecord {
  id: string;
  orderCode: string;
  customerName: string;
  customerEmail?: string;
  whatsappNumber: string;
  paymentMethod: 'bKash' | 'Nagad';
  senderNumber: string;
  trxId: string;
  items: {
    productId: string;
    productName: string;
    planLabel: string;
    duration: string;
    priceBdt: number;
    quantity: number;
  }[];
  totalBdt: number;
  status: OrderStatus;
  deliveryNote: string;
  userId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface OrderTrackingRecord {
  orderCode: string;
  status: OrderStatus;
  productSummary: string;
  totalBdt: number;
  paymentMethod: 'bKash' | 'Nagad';
  phoneLast4: string;
  statusNote: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type ReviewAccountType = 'Shared' | 'Personal' | 'General';
export type ReviewStatus = 'pending' | 'published' | 'spam';
export type ReviewSource = 'website' | 'whatsapp_link' | 'admin_import';

export interface ReviewRecord {
  id: string;
  productId: string;
  productSlug: string;
  productName: string;
  planLabel: string;
  accountType: ReviewAccountType;
  displayName: string;
  avatarUrl: string;
  rating: number;
  comment: string;
  productAnswer: string;
  screenshotUrl: string;
  isVerified: boolean;
  source: ReviewSource;
  status: ReviewStatus;
  orderItemKey: string;
  userId: string;
  helpfulCount: number;
  adminReply: string;
  adminRepliedAt?: unknown;
  createdAt?: unknown;
  updatedAt?: unknown;
  isDemo?: boolean;
}

export interface ReviewTokenItem {
  productId: string;
  productSlug: string;
  productName: string;
  planLabel: string;
  accountType: ReviewAccountType;
  orderItemKey: string;
}

export interface ReviewTokenRecord {
  id: string;
  orderCode: string;
  displayName: string;
  items: ReviewTokenItem[];
  status: 'active' | 'revoked';
  createdAt?: unknown;
  expiresAt?: unknown;
}

export interface ProductRatingSummary {
  average: number;
  count: number;
  verifiedCount: number;
  distribution: Record<1 | 2 | 3 | 4 | 5, number>;
}

