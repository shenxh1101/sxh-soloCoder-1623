import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/useAuthStore";
import { useNotificationStore } from "@/store/useNotificationStore";
import { ROLE_LABELS } from "@/utils/constants";
import { Bell, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface HeaderProps {
  className?: string;
}

export default function Header({ className }: HeaderProps) {
  const navigate = useNavigate();
  const currentUser = useAuthStore((state) => state.currentUser);
  const logout = useAuthStore((state) => state.logout);
  const getUnreadCount = useNotificationStore((state) => state.getUnreadCount);

  const unreadCount = currentUser ? getUnreadCount(currentUser.id) : 0;

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleNotificationClick = () => {
    navigate("/notifications");
  };

  return (
    <header
      className={cn(
        "h-16 bg-dark-900/60 backdrop-blur-xl border-b border-white/5 flex items-center justify-between px-6",
        className
      )}
    >
      <div className="flex items-center gap-4">
        <h2 className="text-lg font-semibold text-white">欢迎回来</h2>
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={handleNotificationClick}
          className="relative p-2.5 rounded-xl bg-dark-800/50 hover:bg-dark-700/50 text-dark-300 hover:text-white transition-all duration-200"
        >
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-xs font-bold flex items-center justify-center">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </button>

        {currentUser && (
          <div className="flex items-center gap-3 pl-3 border-l border-white/10">
            <div className="text-right">
              <p className="text-sm font-medium text-white">{currentUser.name}</p>
              <p className="text-xs text-dark-400">
                {ROLE_LABELS[currentUser.role]}
              </p>
            </div>
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="w-9 h-9 rounded-full object-cover ring-2 ring-primary-500/30"
            />
          </div>
        )}

        <button
          onClick={handleLogout}
          className="p-2.5 rounded-xl bg-dark-800/50 hover:bg-red-500/20 text-dark-300 hover:text-red-400 transition-all duration-200"
          title="退出登录"
        >
          <LogOut className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
}
