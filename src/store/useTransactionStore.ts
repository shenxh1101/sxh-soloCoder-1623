import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  Transaction,
  TransactionType,
  Review,
} from "../types";
import { mockTransactions, mockReviews } from "../utils/mockData";
import { generateId } from "../utils/formatters";
import { useConfigStore } from "./useConfigStore";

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
      },

      confirmTransaction: (id) => {
        set({
          transactions: get().transactions.map((tx) =>
            tx.id === id ? { ...tx, status: "confirmed" } : tx
          ),
        });
      },

      completeTransaction: (id) => {
        const now = new Date();
        set({
          transactions: get().transactions.map((tx) =>
            tx.id === id
              ? { ...tx, status: "completed", completedAt: now.toISOString() }
              : tx
          ),
        });
      },

      cancelTransaction: (id) => {
        set({
          transactions: get().transactions.map((tx) =>
            tx.id === id ? { ...tx, status: "cancelled" } : tx
          ),
        });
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
        set({
          reviews: get().reviews.map((r) =>
            r.id === reviewId
              ? { ...r, reviewed: true, adminComment }
              : r
          ),
        });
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
