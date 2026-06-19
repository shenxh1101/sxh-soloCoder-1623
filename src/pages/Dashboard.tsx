import { useCallback, useState, useEffect } from "react";
import {
  Package,
  ShoppingCart,
  Target,
  Clock,
  RefreshCw,
  Zap,
  Calendar,
  ChevronRight,
  AlertCircle,
} from "lucide-react";
import CategoryChart from "@/components/charts/CategoryChart";
import DonutChart from "@/components/charts/DonutChart";
import { useAutoRefresh } from "@/hooks/useAutoRefresh";
import { useItemStore } from "@/store/useItemStore";
import { useAuthStore } from "@/store/useAuthStore";
import { DashboardStats, Item } from "@/types";
import {
  formatCurrency,
  formatDate,
  formatRelativeTime,
  formatPercentage,
} from "@/utils/formatters";
import {
  ITEM_STATUS_LABELS,
  ITEM_STATUS_COLORS,
  ROLE_LABELS,
} from "@/utils/constants";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  trend?: string;
  gradient: string;
  glow: string;
}

function StatCard({ title, value, icon, trend, gradient, glow }: StatCardProps) {
  const [displayValue, setDisplayValue] = useState(0);
  const numericValue = typeof value === "number" ? value : parseFloat(value as string) || 0;

  useEffect(() => {
    const duration = 800;
    const startTime = Date.now();
    const startValue = 0;

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easeOut = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(startValue + (numericValue - startValue) * easeOut));

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  }, [numericValue]);

  return (
    <div className={`glass-card rounded-2xl p-6 relative overflow-hidden hover:${glow} transition-all duration-300 group`}>
      <div className={`absolute -right-8 -top-8 w-32 h-32 bg-gradient-to-br ${gradient} opacity-10 rounded-full blur-2xl group-hover:opacity-20 transition-opacity`} />

      <div className="relative z-10">
        <div className="flex items-start justify-between mb-4">
          <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center shadow-lg`}>
            {icon}
          </div>
          {trend && (
            <span className="text-xs px-2 py-1 rounded-full bg-green-500/10 text-green-400 border border-green-500/20">
              {trend}
            </span>
          )}
        </div>

        <p className="text-sm text-dark-400 mb-1">{title}</p>
        <p className="text-3xl font-bold font-mono bg-gradient-to-r from-white to-dark-300 bg-clip-text text-transparent">
          {typeof value === "number" ? displayValue.toLocaleString() : value}
        </p>
      </div>
    </div>
  );
}

function ItemRow({ item }: { item: Item }) {
  return (
    <div className="flex items-center gap-4 p-4 rounded-xl bg-dark-900/30 border border-white/5 hover:bg-dark-800/40 hover:border-primary-500/20 transition-all duration-300 group cursor-pointer">
      <div className="w-12 h-12 rounded-xl bg-dark-800 overflow-hidden flex-shrink-0 border border-white/10">
        {item.images[0] ? (
          <img
            src={item.images[0]}
            alt={item.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Package className="w-5 h-5 text-dark-500" />
          </div>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <h4 className="text-sm font-medium text-white truncate group-hover:text-primary-400 transition-colors">
          {item.title}
        </h4>
        <div className="flex items-center gap-2 mt-1">
          <span className={`status-badge ${ITEM_STATUS_COLORS[item.status]}`}>
            {ITEM_STATUS_LABELS[item.status]}
          </span>
          <span className="text-xs text-dark-500 flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {formatRelativeTime(item.createdAt)}
          </span>
        </div>
      </div>

      <div className="text-right flex-shrink-0">
        <p className="text-lg font-bold text-accent-400 font-mono">
          {formatCurrency(item.price)}
        </p>
        <p className="text-xs text-dark-500">库存: {item.stock}</p>
      </div>

      <ChevronRight className="w-5 h-5 text-dark-600 group-hover:text-primary-400 group-hover:translate-x-1 transition-all flex-shrink-0" />
    </div>
  );
}

function PendingItemRow({ item }: { item: Item }) {
  return (
    <div className="flex items-center gap-4 p-4 rounded-xl bg-yellow-500/5 border border-yellow-500/10 hover:bg-yellow-500/10 hover:border-yellow-500/20 transition-all duration-300 group cursor-pointer">
      <div className="w-12 h-12 rounded-xl bg-dark-800 overflow-hidden flex-shrink-0 border border-yellow-500/20">
        {item.images[0] ? (
          <img
            src={item.images[0]}
            alt={item.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Package className="w-5 h-5 text-dark-500" />
          </div>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <h4 className="text-sm font-medium text-white truncate group-hover:text-yellow-400 transition-colors">
            {item.title}
          </h4>
          <AlertCircle className="w-4 h-4 text-yellow-400 flex-shrink-0" />
        </div>
        <p className="text-xs text-dark-400 flex items-center gap-1">
          <Calendar className="w-3 h-3" />
          提交于 {formatDate(item.createdAt)}
        </p>
      </div>

      <div className="text-right flex-shrink-0">
        <p className="text-lg font-bold text-accent-400 font-mono">
          {formatCurrency(item.price)}
        </p>
        <span className={`status-badge ${ITEM_STATUS_COLORS[item.status]}`}>
          {ITEM_STATUS_LABELS[item.status]}
        </span>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const currentUser = useAuthStore((s) => s.currentUser);
  const getDashboardStats = useItemStore((s) => s.getDashboardStats);
  const [stats, setStats] = useState<DashboardStats>(() => getDashboardStats());

  const refreshData = useCallback(() => {
    setStats(getDashboardStats());
  }, [getDashboardStats]);

  const { lastRefresh, refreshCount, triggerRefresh } = useAutoRefresh(
    refreshData,
    10000
  );

  const formatLastRefresh = (date: Date) => {
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    const seconds = String(date.getSeconds()).padStart(2, "0");
    return `${hours}:${minutes}:${seconds}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-dark-950 via-dark-900 to-dark-950">
      <div className="absolute inset-0 grid-bg opacity-30 pointer-events-none" />

      <div className="relative z-10 p-6 lg:p-8">
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-3xl font-bold text-white">数据大屏</h1>
              <div className="pulse-dot" />
              <span className="text-sm text-green-400">实时监控中</span>
            </div>
            <p className="text-dark-400">
              欢迎回来，
              <span className="text-primary-400 font-medium">
                {currentUser?.name ?? "访客"}
              </span>
              <span className="text-dark-500 ml-2">
                ({currentUser ? ROLE_LABELS[currentUser.role] : ""})
              </span>
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="glass-card rounded-xl px-4 py-2.5 flex items-center gap-3">
              <RefreshCw
                className={`w-4 h-4 text-primary-400 ${refreshCount > 0 ? "animate-spin" : ""}`}
                style={{ animationDuration: "0.6s" }}
                onAnimationEnd={(e) => {
                  (e.target as HTMLElement).classList.remove("animate-spin");
                }}
              />
              <div className="text-sm">
                <p className="text-dark-300">
                  上次刷新:{" "}
                  <span className="text-white font-mono">
                    {formatLastRefresh(lastRefresh)}
                  </span>
                </p>
                <p className="text-xs text-dark-500">
                  每10秒自动刷新 · 已刷新 {refreshCount} 次
                </p>
              </div>
            </div>
            <button
              onClick={triggerRefresh}
              className="btn-primary flex items-center gap-2"
            >
              <Zap className="w-4 h-4" />
              立即刷新
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="总发布量"
            value={stats.totalItems}
            icon={<Package className="w-6 h-6 text-white" />}
            trend="+12%"
            gradient="from-primary-600 to-primary-800"
            glow="shadow-glow-blue"
          />
          <StatCard
            title="成交量"
            value={stats.completedTransactions}
            icon={<ShoppingCart className="w-6 h-6 text-white" />}
            trend="+8%"
            gradient="from-green-600 to-green-800"
            glow="shadow-[0_0_25px_rgba(34,197,94,0.4)]"
          />
          <StatCard
            title="成交率"
            value={formatPercentage(stats.transactionRate, 0)}
            icon={<Target className="w-6 h-6 text-white" />}
            gradient="from-purple-600 to-purple-800"
            glow="shadow-[0_0_25px_rgba(139,92,246,0.4)]"
          />
          <StatCard
            title="待审核"
            value={stats.pendingItems}
            icon={<Clock className="w-6 h-6 text-white" />}
            gradient="from-accent-500 to-accent-700"
            glow="shadow-glow-orange"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-2">
            <CategoryChart data={stats.categoryStats} />
          </div>
          <div>
            <DonutChart value={stats.transactionRate} />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="glass-card rounded-2xl p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="card-title flex items-center gap-2">
                <Calendar className="w-5 h-5 text-primary-400" />
                最近发布
              </h3>
              <span className="text-xs text-dark-400">
                共 {stats.recentItems.length} 条
              </span>
            </div>
            <div className="space-y-3">
              {stats.recentItems.length > 0 ? (
                stats.recentItems.map((item) => (
                  <ItemRow key={item.id} item={item} />
                ))
              ) : (
                <div className="py-12 text-center text-dark-500">
                  <Package className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <p>暂无发布记录</p>
                </div>
              )}
            </div>
          </div>

          <div className="glass-card rounded-2xl p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="card-title flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-yellow-400" />
                待审核列表
              </h3>
              <span className="text-xs px-2.5 py-1 rounded-full bg-yellow-500/10 text-yellow-400 border border-yellow-500/20">
                {stats.pendingAuditItems.length} 条待处理
              </span>
            </div>
            <div className="space-y-3">
              {stats.pendingAuditItems.length > 0 ? (
                stats.pendingAuditItems.map((item) => (
                  <PendingItemRow key={item.id} item={item} />
                ))
              ) : (
                <div className="py-12 text-center text-dark-500">
                  <AlertCircle className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <p>暂无待审核物品</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
