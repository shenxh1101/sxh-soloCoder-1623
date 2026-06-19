import { useState, useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Bell,
  CheckCheck,
  Trash2,
  Check,
  ClipboardCheck,
  ShoppingCart,
  Star,
  ChevronRight,
  type LucideIcon,
} from "lucide-react";
import { useNotificationStore } from "@/store/useNotificationStore";
import { useAuthStore } from "@/store/useAuthStore";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/utils";
import { formatRelativeTime } from "@/utils/formatters";
import {
  NOTIFICATION_TYPE_LABELS,
  NOTIFICATION_TYPE_ICONS,
} from "@/utils/constants";
import type { Notification, NotificationType } from "@/types";

type FilterKey = "all" | "unread" | NotificationType;

const FILTER_TABS: { key: FilterKey; label: string }[] = [
  { key: "all", label: "全部" },
  { key: "unread", label: "未读" },
  { key: "audit", label: "审核通知" },
  { key: "transaction", label: "交易通知" },
  { key: "review", label: "评价通知" },
  { key: "cleanup", label: "清理通知" },
  { key: "system", label: "系统通知" },
];

const TYPE_ICON_MAP: Record<NotificationType, LucideIcon> = {
  audit: ClipboardCheck,
  transaction: ShoppingCart,
  review: Star,
  cleanup: Trash2,
  system: Bell,
};

const TYPE_COLOR_MAP: Record<NotificationType, string> = {
  audit: "from-blue-600 to-blue-800",
  transaction: "from-green-600 to-green-800",
  review: "from-purple-600 to-purple-800",
  cleanup: "from-orange-600 to-orange-800",
  system: "from-primary-600 to-primary-800",
};

const TYPE_BADGE_MAP: Record<NotificationType, string> = {
  audit: "bg-blue-500/10 text-blue-400 border-blue-500/30",
  transaction: "bg-green-500/10 text-green-400 border-green-500/30",
  review: "bg-purple-500/10 text-purple-400 border-purple-500/30",
  cleanup: "bg-orange-500/10 text-orange-400 border-orange-500/30",
  system: "bg-primary-500/10 text-primary-400 border-primary-500/30",
};

function getNotificationRoute(notification: Notification): string | null {
  const { type, relatedId, extra } = notification;
  const params = new URLSearchParams();

  switch (type) {
    case "audit":
      if (relatedId) {
        return `/items/${relatedId}`;
      }
      return "/items";

    case "transaction":
      if (extra?.tab) {
        params.set("tab", extra.tab);
      }
      if (extra?.highlightId) {
        params.set("highlight", extra.highlightId);
      }
      const txQuery = params.toString();
      return `/transactions${txQuery ? `?${txQuery}` : ""}`;

    case "review":
      if (extra?.tab === "reviews") {
        if (extra?.highlightId) {
          params.set("highlight", extra.highlightId);
        }
        const reviewQuery = params.toString();
        return `/config?tab=reviews${reviewQuery ? `&${reviewQuery}` : ""}`;
      }
      if (extra?.tab) {
        params.set("tab", extra.tab);
      }
      if (extra?.highlightId) {
        params.set("highlight", extra.highlightId);
      }
      const reviewTxQuery = params.toString();
      return `/transactions${reviewTxQuery ? `?${reviewTxQuery}` : ""}`;

    case "cleanup":
      params.set("view", "my");
      if (extra?.status) {
        params.set("status", extra.status);
      }
      const cleanupQuery = params.toString();
      return `/items${cleanupQuery ? `?${cleanupQuery}` : ""}`;

    case "system":
      if (extra?.tab) {
        return `/config?tab=${extra.tab}`;
      }
      return "/config";

    default:
      return null;
  }
}

export default function Notifications() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const currentUser = useAuthStore((s) => s.currentUser);
  const notifications = useNotificationStore((s) => s.notifications);
  const markAsRead = useNotificationStore((s) => s.markAsRead);
  const markAllAsRead = useNotificationStore((s) => s.markAllAsRead);
  const clearNotifications = useNotificationStore((s) => s.clearNotifications);
  const getUnreadCount = useNotificationStore((s) => s.getUnreadCount);

  const [activeFilter, setActiveFilter] = useState<FilterKey>("all");

  const userNotifications = useMemo(() => {
    if (!currentUser) return [];
    return notifications.filter((n) => n.userId === currentUser.id);
  }, [notifications, currentUser]);

  const filteredNotifications = useMemo(() => {
    if (activeFilter === "all") return userNotifications;
    if (activeFilter === "unread") return userNotifications.filter((n) => !n.read);
    return userNotifications.filter((n) => n.type === activeFilter);
  }, [userNotifications, activeFilter]);

  const unreadCount = currentUser ? getUnreadCount(currentUser.id) : 0;

  const handleClickNotification = (notification: Notification) => {
    if (!notification.read) {
      markAsRead(notification.id);
    }
    const route = getNotificationRoute(notification);
    if (route) {
      navigate(route);
    }
  };

  const handleMarkAllRead = () => {
    if (!currentUser) return;
    markAllAsRead(currentUser.id);
    showToast("已全部标记为已读", "success");
  };

  const handleClearAll = () => {
    if (!currentUser) return;
    clearNotifications(currentUser.id);
    showToast("通知已清空", "success");
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white mb-1">通知中心</h1>
          <p className="text-dark-400 text-sm">
            查看您的系统通知、审核通知和交易提醒
            {unreadCount > 0 && (
              <span className="ml-2 px-2 py-0.5 rounded-full bg-red-500/20 text-red-400 text-xs border border-red-500/30">
                {unreadCount} 条未读
              </span>
            )}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleMarkAllRead}
            disabled={unreadCount === 0}
            className={cn(
              "btn-secondary flex items-center gap-2",
              unreadCount === 0 && "opacity-50 cursor-not-allowed"
            )}
          >
            <CheckCheck className="w-4 h-4" />
            全部已读
          </button>
          <button
            onClick={handleClearAll}
            disabled={userNotifications.length === 0}
            className={cn(
              "btn-secondary flex items-center gap-2",
              userNotifications.length === 0 && "opacity-50 cursor-not-allowed"
            )}
          >
            <Trash2 className="w-4 h-4" />
            清空
          </button>
        </div>
      </div>

      <div className="glass-card rounded-2xl overflow-hidden">
        <div className="flex border-b border-white/10 px-2">
          {FILTER_TABS.map((tab) => {
            const isActive = activeFilter === tab.key;
            let count = 0;
            if (tab.key === "all") count = userNotifications.length;
            else if (tab.key === "unread") count = unreadCount;
            else count = userNotifications.filter((n) => n.type === tab.key).length;

            return (
              <button
                key={tab.key}
                onClick={() => setActiveFilter(tab.key)}
                className={cn(
                  "relative flex items-center gap-2 px-4 py-3 text-sm font-medium transition-all",
                  isActive
                    ? "text-primary-400"
                    : "text-dark-400 hover:text-white hover:bg-white/5"
                )}
              >
                {tab.label}
                {count > 0 && (
                  <span
                    className={cn(
                      "px-1.5 py-0.5 rounded-full text-xs font-medium",
                      isActive
                        ? "bg-primary-500/20 text-primary-400"
                        : "bg-dark-700 text-dark-300"
                    )}
                  >
                    {count}
                  </span>
                )}
                {isActive && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary-500" />
                )}
              </button>
            );
          })}
        </div>

        <div className="p-4">
          {filteredNotifications.length === 0 ? (
            <div className="py-16 text-center">
              <Bell className="w-16 h-16 mx-auto mb-4 text-dark-600" />
              <p className="text-dark-400 mb-1">
                {activeFilter === "unread" ? "暂无未读通知" : "暂无通知"}
              </p>
              <p className="text-xs text-dark-500">
                有新消息时会在这里显示
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {filteredNotifications.map((notification) => {
                const Icon = TYPE_ICON_MAP[notification.type];
                return (
                  <div
                    key={notification.id}
                    onClick={() => handleClickNotification(notification)}
                    className={cn(
                      "group relative flex items-start gap-4 p-4 rounded-xl cursor-pointer transition-all",
                      notification.read
                        ? "bg-dark-800/30 border border-transparent hover:bg-dark-800/50"
                        : "bg-primary-500/5 border border-primary-500/20 hover:bg-primary-500/10"
                    )}
                  >
                    {!notification.read && (
                      <div className="absolute top-4 left-4 w-2 h-2 rounded-full bg-primary-500 animate-pulse" />
                    )}

                    <div
                      className={cn(
                        "w-10 h-10 rounded-xl bg-gradient-to-br flex items-center justify-center flex-shrink-0 shadow-lg",
                        TYPE_COLOR_MAP[notification.type]
                      )}
                    >
                      <Icon className="w-5 h-5 text-white" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-3 mb-1">
                        <div className="flex items-center gap-2">
                          <span
                            className={cn(
                              "status-badge",
                              TYPE_BADGE_MAP[notification.type]
                            )}
                          >
                            {NOTIFICATION_TYPE_LABELS[notification.type]}
                          </span>
                          {!notification.read && (
                            <span className="text-xs font-medium text-primary-400">
                              新消息
                            </span>
                          )}
                        </div>
                        <span className="text-xs text-dark-500 flex-shrink-0">
                          {formatRelativeTime(notification.createdAt)}
                        </span>
                      </div>
                      <h4
                        className={cn(
                          "text-sm font-medium mb-1",
                          notification.read ? "text-dark-200" : "text-white"
                        )}
                      >
                        {notification.title}
                      </h4>
                      <p className="text-sm text-dark-400 line-clamp-2">
                        {notification.content}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0">
                      {!notification.read && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            markAsRead(notification.id);
                            showToast("已标记为已读", "success");
                          }}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-dark-400 transition-colors hover:bg-green-500/10 hover:text-green-400 opacity-0 group-hover:opacity-100"
                          title="标记已读"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                      )}
                      <ChevronRight
                        className={cn(
                          "w-5 h-5 transition-colors",
                          notification.read
                            ? "text-dark-600"
                            : "text-dark-500 group-hover:text-primary-400"
                        )}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
