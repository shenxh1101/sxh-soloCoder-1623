import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/useAuthStore";
import { usePermission } from "@/hooks/usePermission";
import {
  Home,
  Package,
  PlusCircle,
  ClipboardCheck,
  Receipt,
  Settings,
  Bell,
} from "lucide-react";

interface SidebarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

interface MenuItem {
  path: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  roles?: Array<"employee" | "supervisor" | "admin">;
}

const menuItems: MenuItem[] = [
  { path: "/dashboard", label: "首页", icon: Home },
  { path: "/items", label: "物品列表", icon: Package },
  { path: "/items/publish", label: "发布物品", icon: PlusCircle },
  {
    path: "/audit",
    label: "审核管理",
    icon: ClipboardCheck,
    roles: ["supervisor", "admin"],
  },
  { path: "/transactions", label: "交易记录", icon: Receipt },
  {
    path: "/config",
    label: "系统配置",
    icon: Settings,
    roles: ["admin"],
  },
  { path: "/notifications", label: "通知中心", icon: Bell },
];

export default function Sidebar({ currentPath, onNavigate }: SidebarProps) {
  const currentUser = useAuthStore((state) => state.currentUser);
  const { hasRole } = usePermission();

  const visibleItems = menuItems.filter(
    (item) => !item.roles || hasRole(item.roles)
  );

  return (
    <aside className="w-64 h-full bg-dark-900/80 backdrop-blur-xl border-r border-white/5 flex flex-col">
      <div className="p-6 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shadow-lg shadow-primary-500/30">
            <Package className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white">闲置交易</h1>
            <p className="text-xs text-dark-400">Internal Marketplace</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {visibleItems.map((item) => {
          const isActive =
            currentPath === item.path ||
            (item.path !== "/dashboard" && currentPath.startsWith(item.path));
          const Icon = item.icon;

          return (
            <button
              key={item.path}
              onClick={() => onNavigate(item.path)}
              className={cn(isActive ? "sidebar-item-active" : "sidebar-item", "w-full")}
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              <span className="text-sm font-medium">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {currentUser && (
        <div className="p-4 border-t border-white/5">
          <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-dark-800/50">
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="w-10 h-10 rounded-full object-cover ring-2 ring-primary-500/30"
            />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">
                {currentUser.name}
              </p>
              <p className="text-xs text-dark-400 truncate">
                {currentUser.email}
              </p>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
