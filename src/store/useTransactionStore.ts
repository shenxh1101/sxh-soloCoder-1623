import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  Transaction,
  TransactionType,
  Review,
} from "../types";
import { mockTransactions, mockReviews, mockUsers } from "../utils/mockData";
import { generateId } from "../utils/formatters";
import { useConfigStore } from "./useConfigStore";
import { useNotificationStore } from "./useNotificationStore";
import { useItemStore } from "./useItemStore";

interface CreateTransactionData {
  itemId: string;
  buyerId: string;
  sellerId: string;
  type: TransactionType;
  price: number;
  exchangeItemId?: string;
}

interface AddReviewData {
  transactionId: string;
  reviewerId: string;
  revieweeId: string;
  rating: number;
  comment: string;
}

interface TransactionStore {
  transactions: Transaction[];
  reviews: Review[];
  createTransaction: (data: CreateTransactionData) => void;
  confirmTransaction: (id: string) => void;
  completeTransaction: (id: string) => void;
  cancelTransaction: (id: string) => void;
  getTransactionsByUser: (userId: string) => Transaction[];
  getTransaction: (id: string) => Transaction | undefined;
  addReview: (data: AddReviewData) => void;
  getReviewsByUser: (userId: string) => Review[];
  getReviewsByTransaction: (transactionId: string) => Review[];
  getPendingAdminReviews: () => Review[];
  resolveAdminReview: (reviewId: string, adminComment: string) => void;
  canReview: (transactionId: string, userId: string) => boolean;
}

export const useTransactionStore = create<TransactionStore>()(
  persist(
    (set, get) => ({
      transactions: mockTransactions,
      reviews: mockReviews,

      createTransaction: (data) => {
        const now = new Date();
        const newTransaction: Transaction = {
          id: generateId(),
          ...data,
          status: "pending",
          createdAt: now.toISOString(),
        };
        set({ transactions: [newTransaction, ...get().transactions] });

        const item = useItemStore.getState().getItem(data.itemId);
        const buyer = mockUsers.find((u) => u.id === data.buyerId);
        const seller = mockUsers.find((u) => u.id === data.sellerId);
        const typeLabel = data.type === "purchase" ? "购买" : "交换";

        useNotificationStore.getState().addNotification({
          userId: data.buyerId,
          type: "transaction",
          title: `已发起${typeLabel}申请`,
          content: `您已对「${item?.title ?? "物品"}」发起${typeLabel}申请，等待对方确认。`,
          relatedId: newTransaction.id,
          relatedType: "transaction",
          extra: { highlightId: newTransaction.id },
        });

        useNotificationStore.getState().addNotification({
          userId: data.sellerId,
          type: "transaction",
          title: `收到新的${typeLabel}申请`,
          content: `${buyer?.name ?? "用户"}对您的「${item?.title ?? "物品"}」发起了${typeLabel}申请，请及时处理。`,
          relatedId: newTransaction.id,
          relatedType: "transaction",
          extra: { highlightId: newTransaction.id, tab: "pending" },
        });
      },

      confirmTransaction: (id) => {
        const tx = get().getTransaction(id);
        set({
          transactions: get().transactions.map((tx) =>
            tx.id === id ? { ...tx, status: "confirmed" } : tx
          ),
        });

        if (tx) {
          const item = useItemStore.getState().getItem(tx.itemId);
          const typeLabel = tx.type === "purchase" ? "购买" : "交换";

          useNotificationStore.getState().addNotification({
            userId: tx.buyerId,
            type: "transaction",
            title: `${typeLabel}申请已确认`,
            content: `您对「${item?.title ?? "物品"}」的${typeLabel}申请已被确认，请完成交易后进行评价。`,
            relatedId: id,
            relatedType: "transaction",
            extra: { highlightId: id },
          });

          useNotificationStore.getState().addNotification({
            userId: tx.sellerId,
            type: "transaction",
            title: `已确认${typeLabel}申请`,
            content: `您已确认「${item?.title ?? "物品"}」的${typeLabel}申请，交易进行中。`,
            relatedId: id,
            relatedType: "transaction",
            extra: { highlightId: id, tab: "pending" },
          });
        }
      },

      completeTransaction: (id) => {
        const now = new Date();
        const tx = get().getTransaction(id);
        set({
          transactions: get().transactions.map((tx) =>
            tx.id === id
              ? { ...tx, status: "completed", completedAt: now.toISOString() }
              : tx
          ),
        });

        if (tx) {
          const item = useItemStore.getState().getItem(tx.itemId);
          const typeLabel = tx.type === "purchase" ? "购买" : "交换";

          useNotificationStore.getState().addNotification({
            userId: tx.buyerId,
            type: "transaction",
            title: `${typeLabel}交易已完成`,
            content: `您与「${item?.title ?? "物品"}」的${typeLabel}交易已完成，请记得给对方评价。`,
            relatedId: id,
            relatedType: "transaction",
            extra: { highlightId: id, tab: "completed" },
          });

          useNotificationStore.getState().addNotification({
            userId: tx.sellerId,
            type: "transaction",
            title: `${typeLabel}交易已完成`,
            content: `您的「${item?.title ?? "物品"}」${typeLabel}交易已完成，请记得给对方评价。`,
            relatedId: id,
            relatedType: "transaction",
            extra: { highlightId: id, tab: "completed" },
          });
        }
      },

      cancelTransaction: (id) => {
        const tx = get().getTransaction(id);
        set({
          transactions: get().transactions.map((tx) =>
            tx.id === id ? { ...tx, status: "cancelled" } : tx
          ),
        });

        if (tx) {
          const item = useItemStore.getState().getItem(tx.itemId);
          const typeLabel = tx.type === "purchase" ? "购买" : "交换";

          useNotificationStore.getState().addNotification({
            userId: tx.buyerId,
            type: "transaction",
            title: `${typeLabel}申请已取消`,
            content: `您对「${item?.title ?? "物品"}」的${typeLabel}申请已被取消。`,
            relatedId: id,
            relatedType: "transaction",
            extra: { highlightId: id },
          });

          useNotificationStore.getState().addNotification({
            userId: tx.sellerId,
            type: "transaction",
            title: `${typeLabel}申请已取消`,
            content: `「${item?.title ?? "物品"}」的${typeLabel}申请已被取消。`,
            relatedId: id,
            relatedType: "transaction",
            extra: { highlightId: id },
          });
        }
      },

      getTransactionsByUser: (userId) => {
        return get().transactions.filter(
          (tx) => tx.buyerId === userId || tx.sellerId === userId
        );
      },

      getTransaction: (id) => {
        return get().transactions.find((tx) => tx.id === id);
      },

      addReview: (data) => {
        const { lowRatingThreshold } = useConfigStore.getState().tradeRules;
        const now = new Date();
        const newReview: Review = {
          id: generateId(),
          ...data,
          createdAt: now.toISOString(),
          needAdminReview: data.rating < lowRatingThreshold,
        };
        set({ reviews: [...get().reviews, newReview] });

        const reviewer = mockUsers.find((u) => u.id === data.reviewerId);
        const reviewee = mockUsers.find((u) => u.id === data.revieweeId);
        const tx = get().getTransaction(data.transactionId);
        const item = tx ? useItemStore.getState().getItem(tx.itemId) : null;

        useNotificationStore.getState().addNotification({
          userId: data.revieweeId,
          type: "review",
          title: "收到新的评价",
          content: `${reviewer?.name ?? "用户"}对您在「${item?.title ?? "物品"}」交易中的表现给出了 ${data.rating} 星评价。`,
          relatedId: data.transactionId,
          relatedType: "transaction",
          extra: { highlightId: data.transactionId, tab: "completed" },
        });

        if (newReview.needAdminReview) {
          const admins = mockUsers.filter((u) => u.role === "admin");
          admins.forEach((admin) => {
            useNotificationStore.getState().addNotification({
              userId: admin.id,
              type: "review",
              title: "低分评价待复核",
              content: `${reviewer?.name ?? "用户"}对${reviewee?.name ?? "用户"}给出了 ${data.rating} 星低分评价，需要管理员复核。`,
              relatedId: newReview.id,
              relatedType: "review",
              extra: { highlightId: newReview.id, tab: "reviews" },
            });
          });
        }
      },

      getReviewsByUser: (userId) => {
        return get().reviews.filter(
          (r) => r.reviewerId === userId || r.revieweeId === userId
        );
      },

      getReviewsByTransaction: (transactionId) => {
        return get().reviews.filter((r) => r.transactionId === transactionId);
      },

      getPendingAdminReviews: () => {
        return get().reviews.filter(
          (r) => r.needAdminReview && !r.reviewed
        );
      },

      resolveAdminReview: (reviewId, adminComment) => {
        const review = get().reviews.find((r) => r.id === reviewId);
        set({
          reviews: get().reviews.map((r) =>
            r.id === reviewId
              ? { ...r, reviewed: true, adminComment }
              : r
          ),
        });

        if (review) {
          const tx = get().getTransaction(review.transactionId);
          const item = tx ? useItemStore.getState().getItem(tx.itemId) : null;

          useNotificationStore.getState().addNotification({
            userId: review.reviewerId,
            type: "review",
            title: "低分评价已复核处理",
            content: `您对「${item?.title ?? "物品"}」交易给出的低分评价已被管理员复核处理。管理员备注：${adminComment}`,
            relatedId: review.transactionId,
            relatedType: "transaction",
            extra: { highlightId: review.transactionId, tab: "completed" },
          });

          useNotificationStore.getState().addNotification({
            userId: review.revieweeId,
            type: "review",
            title: "涉及您的低分评价已复核",
            content: `涉及您的「${item?.title ?? "物品"}」交易低分评价已被管理员复核处理。管理员备注：${adminComment}`,
            relatedId: review.transactionId,
            relatedType: "transaction",
            extra: { highlightId: review.transactionId, tab: "completed" },
          });
        }
      },

      canReview: (transactionId, userId) => {
        const transaction = get().transactions.find(
          (tx) => tx.id === transactionId
        );
        if (!transaction || transaction.status !== "completed") {
          return false;
        }
        const existingReviews = get()
          .getReviewsByTransaction(transactionId)
          .filter((r) => r.reviewerId === userId);
        return existingReviews.length === 0;
      },
    }),
    {
      name: "transaction-storage",
    }
  )
);
