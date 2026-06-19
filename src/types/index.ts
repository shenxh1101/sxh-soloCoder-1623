export type UserRole = "employee" | "supervisor" | "admin";

export type ItemStatus = "pending" | "approved" | "rejected" | "sold" | "cleaned";

export type TransactionStatus = "pending" | "confirmed" | "completed" | "cancelled";

export type TransactionType = "purchase" | "exchange";

export type NotificationType =
  | "audit"
  | "transaction"
  | "review"
  | "cleanup"
  | "system";

export interface User {
  id: string;
  name: string;
  role: UserRole;
  departmentId: string;
  avatar: string;
  email: string;
}

export interface Department {
  id: string;
  name: string;
  managerId: string;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  active: boolean;
}

export interface Item {
  id: string;
  title: string;
  description: string;
  price: number;
  categoryId: string;
  publisherId: string;
  images: string[];
  stock: number;
  status: ItemStatus;
  createdAt: string;
  expiresAt: string;
  cleaned: boolean;
  auditComment?: string;
  auditLogs?: AuditLog[];
}

export interface Transaction {
  id: string;
  itemId: string;
  buyerId: string;
  sellerId: string;
  type: TransactionType;
  price: number;
  status: TransactionStatus;
  createdAt: string;
  completedAt?: string;
  exchangeItemId?: string;
}

export interface Review {
  id: string;
  transactionId: string;
  reviewerId: string;
  revieweeId: string;
  rating: number;
  comment: string;
  createdAt: string;
  needAdminReview: boolean;
  reviewed?: boolean;
  adminComment?: string;
}

export interface AuditLog {
  id: string;
  itemId: string;
  auditorId: string;
  status: ItemStatus;
  comment: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  content: string;
  read: boolean;
  createdAt: string;
  relatedId?: string;
  relatedType?: "item" | "transaction" | "review";
  extra?: {
    status?: ItemStatus;
    tab?: string;
    highlightId?: string;
  };
}

export interface TradeRules {
  autoApproveHours: number;
  cleanupDays: number;
  lowRatingThreshold: number;
  maxPrice: number;
  allowExchange: boolean;
}

export interface DashboardStats {
  totalItems: number;
  approvedItems: number;
  pendingItems: number;
  soldItems: number;
  cleanedItems: number;
  transactionRate: number;
  totalTransactions: number;
  completedTransactions: number;
  categoryStats: { categoryId: string; categoryName: string; count: number }[];
  recentItems: Item[];
  pendingAuditItems: Item[];
}
