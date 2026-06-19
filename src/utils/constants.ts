export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/gif", "image/webp"];

export const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

export const MAX_IMAGES_PER_ITEM = 5;

export const AUTO_APPROVE_HOURS = 48;

export const CLEANUP_DAYS = 30;

export const LOW_RATING_THRESHOLD = 3;

export const DASHBOARD_REFRESH_INTERVAL = 10000;

export const BACKGROUND_TASK_INTERVAL = 60000;

export const ROLE_LABELS = {
  employee: "员工",
  supervisor: "主管",
  admin: "管理员",
};

export const ITEM_STATUS_LABELS = {
  pending: "待审核",
  approved: "已上架",
  rejected: "已拒绝",
  sold: "已售出",
  cleaned: "已清理",
};

export const ITEM_STATUS_COLORS = {
  pending: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  approved: "bg-green-500/20 text-green-400 border-green-500/30",
  rejected: "bg-red-500/20 text-red-400 border-red-500/30",
  sold: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  cleaned: "bg-gray-500/20 text-gray-400 border-gray-500/30",
};

export const TRANSACTION_STATUS_LABELS = {
  pending: "待确认",
  confirmed: "已确认",
  completed: "已完成",
  cancelled: "已取消",
};

export const TRANSACTION_STATUS_COLORS = {
  pending: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  confirmed: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  completed: "bg-green-500/20 text-green-400 border-green-500/30",
  cancelled: "bg-gray-500/20 text-gray-400 border-gray-500/30",
};

export const TRANSACTION_TYPE_LABELS = {
  purchase: "购买",
  exchange: "交换",
};

export const NOTIFICATION_TYPE_LABELS = {
  audit: "审核通知",
  transaction: "交易通知",
  review: "评价通知",
  cleanup: "清理通知",
  system: "系统通知",
};

export const NOTIFICATION_TYPE_ICONS = {
  audit: "ClipboardCheck",
  transaction: "ShoppingCart",
  review: "Star",
  cleanup: "Trash2",
  system: "Bell",
};
