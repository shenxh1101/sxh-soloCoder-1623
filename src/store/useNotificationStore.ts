import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Notification, NotificationType } from "../types";
import { generateId } from "../utils/formatters";

interface NotificationState {
  notifications: Notification[];
  addNotification: (notification: Omit<Notification, "id" | "createdAt" | "read">) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: (userId: string) => void;
  getUnreadCount: (userId: string) => number;
  clearNotifications: (userId: string) => void;
}

export const useNotificationStore = create<NotificationState>()(
  persist(
    (set, get) => ({
      notifications: [],

      addNotification: (notification) => {
        const newNotification: Notification = {
          ...notification,
          id: generateId(),
          createdAt: new Date().toISOString(),
          read: false,
        };
        set({ notifications: [newNotification, ...get().notifications] });
      },

      markAsRead: (id: string) => {
        set({
          notifications: get().notifications.map((n) =>
            n.id === id ? { ...n, read: true } : n
          ),
        });
      },

      markAllAsRead: (userId: string) => {
        set({
          notifications: get().notifications.map((n) =>
            n.userId === userId ? { ...n, read: true } : n
          ),
        });
      },

      getUnreadCount: (userId: string) => {
        return get().notifications.filter((n) => n.userId === userId && !n.read).length;
      },

      clearNotifications: (userId: string) => {
        set({
          notifications: get().notifications.filter((n) => n.userId !== userId),
        });
      },
    }),
    {
      name: "notification-storage",
    }
  )
);
