import { create } from "zustand";
import { Item, ItemStatus, Category, DashboardStats } from "../types";
import { mockItems, mockCategories, mockUsers, mockTransactions } from "../utils/mockData";
import { generateId, addDays, addHours } from "../utils/formatters";
import { AUTO_APPROVE_HOURS, CLEANUP_DAYS } from "../utils/constants";

interface AddItemData {
  title: string;
  description: string;
  price: number;
  categoryId: string;
  publisherId: string;
  images: string[];
  stock: number;
}

interface ItemStore {
  items: Item[];
  categories: Category[];
  addItem: (itemData: AddItemData) => void;
  updateItemStatus: (id: string, status: ItemStatus, comment?: string) => void;
  getItem: (id: string) => Item | undefined;
  getItemsByPublisher: (userId: string) => Item[];
  getItemsByDepartment: (departmentId: string) => Item[];
  getPendingAuditItems: () => Item[];
  getApprovedItems: () => Item[];
  approveItem: (id: string, auditorId: string, comment?: string) => void;
  rejectItem: (id: string, auditorId: string, comment: string) => void;
  autoApproveExpiredItems: () => void;
  cleanupExpiredItems: () => void;
  decreaseStock: (id: string) => void;
  getDashboardStats: () => DashboardStats;
  searchItems: (keyword: string, categoryId?: string, status?: ItemStatus) => Item[];
}

export const useItemStore = create<ItemStore>((set, get) => ({
  items: mockItems,
  categories: mockCategories,

  addItem: (itemData) => {
    const now = new Date();
    const newItem: Item = {
      id: generateId(),
      ...itemData,
      status: "pending",
      createdAt: now.toISOString(),
      expiresAt: addDays(now, 30).toISOString(),
      cleaned: false,
    };
    set({ items: [newItem, ...get().items] });
  },

  updateItemStatus: (id, status, comment) => {
    set({
      items: get().items.map((item) =>
        item.id === id
          ? { ...item, status, auditComment: comment }
          : item
      ),
    });
  },

  getItem: (id) => {
    return get().items.find((item) => item.id === id);
  },

  getItemsByPublisher: (userId) => {
    return get().items.filter((item) => item.publisherId === userId);
  },

  getItemsByDepartment: (departmentId) => {
    return get().items.filter((item) => {
      const publisher = mockUsers.find((u) => u.id === item.publisherId);
      return publisher?.departmentId === departmentId;
    });
  },

  getPendingAuditItems: () => {
    return get().items.filter((item) => item.status === "pending");
  },

  getApprovedItems: () => {
    return get().items.filter((item) => item.status === "approved");
  },

  approveItem: (id, auditorId, comment) => {
    set({
      items: get().items.map((item) =>
        item.id === id
          ? { ...item, status: "approved", auditComment: comment }
          : item
      ),
    });
  },

  rejectItem: (id, auditorId, comment) => {
    set({
      items: get().items.map((item) =>
        item.id === id
          ? { ...item, status: "rejected", auditComment: comment }
          : item
      ),
    });
  },

  autoApproveExpiredItems: () => {
    const now = new Date();
    set({
      items: get().items.map((item) => {
        if (item.status === "pending") {
          const createdAt = new Date(item.createdAt);
          const diffHours =
            (now.getTime() - createdAt.getTime()) / (1000 * 60 * 60);
          if (diffHours >= AUTO_APPROVE_HOURS) {
            return { ...item, status: "approved" };
          }
        }
        return item;
      }),
    });
  },

  cleanupExpiredItems: () => {
    const now = new Date();
    set({
      items: get().items.map((item) => {
        if (item.status === "approved" && !item.cleaned) {
          const createdAt = new Date(item.createdAt);
          const diffDays =
            (now.getTime() - createdAt.getTime()) / (1000 * 60 * 60 * 24);
          if (diffDays >= CLEANUP_DAYS) {
            return { ...item, status: "cleaned", cleaned: true };
          }
        }
        return item;
      }),
    });
  },

  decreaseStock: (id) => {
    set({
      items: get().items.map((item) =>
        item.id === id
          ? {
              ...item,
              stock: Math.max(0, item.stock - 1),
              status: item.stock - 1 <= 0 ? "sold" : item.status,
            }
          : item
      ),
    });
  },

  getDashboardStats: () => {
    const { items, categories } = get();
    const totalItems = items.length;
    const approvedItems = items.filter((i) => i.status === "approved").length;
    const pendingItems = items.filter((i) => i.status === "pending").length;
    const soldItems = items.filter((i) => i.status === "sold").length;
    const cleanedItems = items.filter((i) => i.status === "cleaned").length;
    const totalTransactions = mockTransactions.length;
    const completedTransactions = mockTransactions.filter(
      (tx) => tx.status === "completed"
    ).length;
    const transactionRate =
      totalTransactions > 0
        ? completedTransactions / totalTransactions
        : 0;

    const categoryStats = categories.map((cat) => ({
      categoryId: cat.id,
      categoryName: cat.name,
      count: items.filter((i) => i.categoryId === cat.id).length,
    }));

    const recentItems = [...items]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
      .slice(0, 5);

    const pendingAuditItems = items.filter((i) => i.status === "pending");

    return {
      totalItems,
      approvedItems,
      pendingItems,
      soldItems,
      cleanedItems,
      transactionRate,
      totalTransactions,
      completedTransactions,
      categoryStats,
      recentItems,
      pendingAuditItems,
    };
  },

  searchItems: (keyword, categoryId, status) => {
    return get().items.filter((item) => {
      const matchKeyword =
        !keyword ||
        item.title.toLowerCase().includes(keyword.toLowerCase()) ||
        item.description.toLowerCase().includes(keyword.toLowerCase());
      const matchCategory = !categoryId || item.categoryId === categoryId;
      const matchStatus = !status || item.status === status;
      return matchKeyword && matchCategory && matchStatus;
    });
  },
}));
