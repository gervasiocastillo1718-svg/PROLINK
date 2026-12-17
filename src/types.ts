export type AccountType = 'personal' | 'company';
export type UserRole = 'user' | 'admin';
export type PlanTier = 'weekly' | 'monthly';
export type PlanStatus = 'inactive' | 'pending' | 'active' | 'rejected';

export interface NotificationSettings {
  comments: boolean;
  followers: boolean;
  planAlerts: boolean;
  partnerUpdates: boolean;
}

export interface User {
  id: string;
  role: UserRole;
  accountType: AccountType;
  name: string; // Full name (personal) or Company name (company)
  email: string;
  phone: string;
  password: string;
  location: string; // Província / Município
  avatarUrl: string;
  // Personal fields
  profession?: string;
  // Company fields
  nif?: string;
  sector?: string;
  address?: string;
  // Social
  followers: string[]; // user IDs following this provider
  following: string[]; // user IDs this user follows
  // Monetization / Plan
  planStatus: PlanStatus;
  planTier: PlanTier | null;
  planActivatedAt: string | null;
  planExpiresAt: string | null;
  // Account control
  suspended: boolean;
  notifications: NotificationSettings;
  createdAt: string;
}

export interface ServiceComment {
  id: string;
  serviceId: string;
  userId: string;
  userName: string;
  userAvatar: string;
  userAccountType: AccountType;
  text: string;
  rating?: number;
  createdAt: string;
}

export interface ServicePost {
  id: string;
  providerId: string;
  title: string;
  description: string;
  category: string;
  priceKz: number;
  priceUnit: string; // e.g., "por projeto", "por hora", "a partir de"
  location: string;
  images: string[];
  likes: string[]; // user IDs
  comments: ServiceComment[];
  createdAt: string;
}

export type PaymentMethod = 'iban' | 'multicaixa';
export type ReceiptStatus = 'pending' | 'approved' | 'rejected';

export interface PaymentReceipt {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  accountType: AccountType;
  planTier: PlanTier;
  amountKz: number;
  paymentMethod: PaymentMethod;
  referenceCode: string;
  fileName: string;
  fileType: string; // 'image/*' | 'application/pdf'
  fileDataUrl: string;
  status: ReceiptStatus;
  rejectionReason?: string;
  createdAt: string;
  reviewedAt?: string;
}

export type BannerPosition = 'top' | 'sidebar' | 'infeed';

export interface AdBanner {
  id: string;
  partnerName: string;
  headline: string;
  description: string;
  ctaText: string;
  targetUrl: string;
  position: BannerPosition;
  imageUrl: string;
  accentTone: 'emerald' | 'deep' | 'slate';
  active: boolean;
  createdAt: string;
}

export type AppView =
  | 'feed'
  | 'plans'
  | 'publish'
  | 'settings'
  | 'admin'
  | 'auth';
