import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Item, ItemStatus, DashboardStats } from "../types";
import { mockItems, mockUsers, mockTransactions } from "../utils/mockData";
import { generateId, addDays } from "../utils/formatters";
import { useConfigStore } from "./useConfigStore";
import { useTransactionStore } from "./useTransactionStore";
import { useNotificationStore } from "./useNotificationStore";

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
  addItem: (itemData: AddItemData) => void;
  updateItemStatus: (id: string, status: ItemStatus, comment?: string) => void;
  getItem: (id: string) => Item | undefined;
  getItemsByPublisher: (userId: string) => Item[];
  getItemsByDepartment: (departmentId: string) => Item[];
  getPendingAuditItems: () => Item[];
  getApprovedItems: () => Item[];
  approveItem: (id: string, auditorId: string, comment?: string) => void;
  rejectItem: (id: string, auditorId: string, comment: string) => void;
  autoApproveExpiredItems: () => string[];
  cleanupExpiredItems: () => string[];
  decreaseStock: (id: string) => void;
  getDashboardStats: () => DashboardStats;
  searchItems: (keyword: string, categoryId?: string, status?: ItemStatus) => Item[];
  getMarketItems: (userId: string) => Item[];
}

export const useItemStore = create<ItemStore>()(
  persist(
    (set, get) => ({
      items: mockItems,

      addItem: (itemData) => {
        const now = new Date();
        const { cleanupDays } = useConfigStore.getState().tradeRules;
        const newItem: Item = {
          id: generateId(),
          ...itemData,
          status: "pending",
          createdAt: now.toISOString(),
          expiresAt: addDays(now, cleanupDays).toISOString(),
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
        const item = get().getItem(id);
        set({
          items: get().items.map((item) =>
            item.id === id
              ? { ...item, status: "approved", auditComment: comment }
              : item
          ),
        });
        if (item) {
          const auditor = mockUsers.find((u) => u.id === auditorId);
          useNotificationStore.getState().addNotification({
            userId: item.publisherId,
            type: "audit",
            title: "物品审核通过",
            content: `您发布的「${item.title}」已被${auditor?.name ?? "管理员"}审核通过，现已上架。`,
            relatedId: id,
          });
        }
      },

      rejectItem: (id, auditorId, comment) => {
        const item = get().getItem(id);
        set({
          items: get().items.map((item) =>
            item.id === id
              ? { ...item, status: "rejected", auditComment: comment }
              : item
          ),
        });
        if (item) {
          const auditor = mockUsers.find((u) => u.id === auditorId);
          useNotificationStore.getState().addNotification({
            userId: item.publisherId,
            type: "audit",
            title: "物品审核未通过",
            content: `您发布的「${item.title}」被${auditor?.name ?? "管理员"}拒绝，原因：${comment}`,
            relatedId: id,
          });
        }
      },

      autoApproveExpiredItems: () => {
        const { autoApproveHours } = useConfigStore.getState().tradeRules;
        const now = new Date();
        const approvedIds: string[] = [];
        const updated = get().items.map((item) => {
          if (item.status === "pending") {
            const createdAt = new Date(item.createdAt);
            const diffHours =
              (now.getTime() - createdAt.getTime()) / (1000 * 60 * 60);
            if (diffHours >= autoApproveHours) {
              approvedIds.push(item.id);
              return { ...item, status: "approved" as ItemStatus };
            }
          }
          return item;
        });
        if (approvedIds.length > 0) {
          set({ items: updated });
        }
        return approvedIds;
      },

      cleanupExpiredItems: () => {
        const { cleanupDays } = useConfigStore.getState().tradeRules;
        const now = new Date();
        const cleanedIds: string[] = [];
        const updated = get().items.map((item) => {
          if (item.status === "approved" && !item.cleaned) {
            const createdAt = new Date(item.createdAt);
            const diffDays =
              (now.getTime() - createdAt.getTime()) / (1000 * 60 * 60 * 24);
            if (diffDays >= cleanupDays) {
              cleanedIds.push(item.id);
              return { ...item, status: "cleaned" as ItemStatus, cleaned: true };
            }
          }
          return item;
        });
        if (cleanedIds.length > 0) {
          set({ items: updated });
        }
        return cleanedIds;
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
        const { items } = get();
        const categories = useConfigStore.getState().categories;
        const transactions = useTransactionStore.getState().transactions;
        const totalItems = items.length;
        const approvedItems = items.filter((i) => i.status === "approved").length;
        const pendingItems = items.filter((i) => i.status === "pending").length;
        const soldItems = items.filter((i) => i.status === "sold").length;
        const cleanedItems = items.filter((i) => i.status === "cleaned").length;
        const totalTransactions = transactions.length;
        const completedTransactions = transactions.filter(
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

      getMarketItems: (userId) => {
        return get().items.filter(
          (item) =>
            item.status === "approved" &&
            item.stock > 0 &&
            item.publisherId !== userId
        );
      },
    }),
    {
      name: "item-storage",
    }
  )
);
