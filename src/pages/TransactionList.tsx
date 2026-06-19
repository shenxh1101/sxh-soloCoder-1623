import { useState, useMemo, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Package,
  ShoppingCart,
  ArrowRightLeft,
  User,
  Calendar,
  CheckCircle,
  XCircle,
  Star,
  Clock,
  DollarSign,
} from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";
import { useTransactionStore } from "@/store/useTransactionStore";
import { useItemStore } from "@/store/useItemStore";
import { useToast } from "@/components/ui/Toast";
import { Transaction, Item, Review } from "@/types";
import { mockUsers } from "@/utils/mockData";
import {
  formatCurrency,
  formatDate,
} from "@/utils/formatters";
import {
  TRANSACTION_STATUS_LABELS,
  TRANSACTION_STATUS_COLORS,
  TRANSACTION_TYPE_LABELS,
} from "@/utils/constants";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import StarRating from "@/components/ui/StarRating";
import { cn } from "@/lib/utils";

type TabType = "all" | "buyer" | "seller" | "pending" | "completed";

export default function TransactionList() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const currentUser = useAuthStore((s) => s.currentUser);
  const transactions = useTransactionStore((s) => s.transactions);
  const reviews = useTransactionStore((s) => s.reviews);
  const getReviewsByTransaction = useTransactionStore((s) => s.getReviewsByTransaction);
  const canReview = useTransactionStore((s) => s.canReview);
  const confirmTransaction = useTransactionStore((s) => s.confirmTransaction);
  const completeTransaction = useTransactionStore((s) => s.completeTransaction);
  const cancelTransaction = useTransactionStore((s) => s.cancelTransaction);
  const items = useItemStore((s) => s.items);
  const { showToast } = useToast();

  const tabParam = searchParams.get("tab") as TabType | null;
  const highlightId = searchParams.get("highlight");

  const [activeTab, setActiveTab] = useState<TabType>(() => {
    if (tabParam && ["all", "buyer", "seller", "pending", "completed"].includes(tabParam)) {
      return tabParam;
    }
    return "all";
  });
  const [cancelDialog, setCancelDialog] = useState<{ open: boolean; id: string | null }>({
    open: false,
    id: null,
  });
  const [completeDialog, setCompleteDialog] = useState<{ open: boolean; id: string | null }>({
    open: false,
    id: null,
  });

  useEffect(() => {
    if (tabParam && ["all", "buyer", "seller", "pending", "completed"].includes(tabParam)) {
      setActiveTab(tabParam);
    }
  }, [tabParam]);

  const handleTabChange = (tab: TabType) => {
    setActiveTab(tab);
    const params = new URLSearchParams(searchParams);
    params.set("tab", tab);
    if (highlightId) params.set("highlight", highlightId);
    navigate(`/transactions?${params.toString()}`, { replace: true });
  };

  const filteredTransactions = useMemo(() => {
    if (!currentUser) return [];
    let result = transactions.filter(
      (tx) => tx.buyerId === currentUser.id || tx.sellerId === currentUser.id
    );
    switch (activeTab) {
      case "buyer":
        result = result.filter((tx) => tx.buyerId === currentUser.id);
        break;
      case "seller":
        result = result.filter((tx) => tx.sellerId === currentUser.id);
        break;
      case "pending":
        result = result.filter((tx) => tx.status === "pending" || tx.status === "confirmed");
        break;
      case "completed":
        result = result.filter((tx) => tx.status === "completed");
        break;
    }
    return result;
  }, [transactions, activeTab, currentUser]);

  const tabs: { key: TabType; label: string }[] = [
    { key: "all", label: "全部" },
    { key: "buyer", label: "作为买家" },
    { key: "seller", label: "作为卖家" },
    { key: "pending", label: "待确认" },
    { key: "completed", label: "已完成" },
  ];

  const getTabCount = (tab: TabType): number => {
    if (!currentUser) return 0;
    let result = transactions.filter(
      (tx) => tx.buyerId === currentUser.id || tx.sellerId === currentUser.id
    );
    switch (tab) {
      case "buyer":
        return result.filter((tx) => tx.buyerId === currentUser.id).length;
      case "seller":
        return result.filter((tx) => tx.sellerId === currentUser.id).length;
      case "pending":
        return result.filter((tx) => tx.status === "pending" || tx.status === "confirmed").length;
      case "completed":
        return result.filter((tx) => tx.status === "completed").length;
      default:
        return result.length;
    }
  };

  const handleConfirm = (id: string) => {
    confirmTransaction(id);
    showToast("交易已确认", "success");
  };

  const handleComplete = () => {
    if (!completeDialog.id) return;
    completeTransaction(completeDialog.id);
    showToast("交易已完成，请进行评价", "success");
    const id = completeDialog.id;
    setCompleteDialog({ open: false, id: null });
    navigate(`/review/${id}`);
  };

  const handleCancel = () => {
    if (!cancelDialog.id) return;
    cancelTransaction(cancelDialog.id);
    showToast("交易已取消", "success");
    setCancelDialog({ open: false, id: null });
  };

  const handleGoReview = (txId: string) => {
    navigate(`/review/${txId}`);
  };

  const getItem = (itemId: string): Item | undefined => {
    return items.find((i) => i.id === itemId);
  };

  const getOtherUser = (tx: Transaction) => {
    if (!currentUser) return null;
    const otherId = tx.buyerId === currentUser.id ? tx.sellerId : tx.buyerId;
    return mockUsers.find((u) => u.id === otherId);
  };

  const getMyRole = (tx: Transaction): "buyer" | "seller" => {
    if (!currentUser) return "buyer";
    return tx.buyerId === currentUser.id ? "buyer" : "seller";
  };

  const getUserReview = (txId: string): Review | undefined => {
    if (!currentUser) return undefined;
    const txReviews = getReviewsByTransaction(txId);
    return txReviews.find((r) => r.reviewerId === currentUser.id);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-dark-950 via-dark-900 to-dark-950">
      <div className="absolute inset-0 grid-bg opacity-30 pointer-events-none" />
      <div className="relative z-10 p-6 lg:p-8">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">交易记录</h1>
          <p className="text-dark-400">查看您的所有交易记录并进行相应操作</p>
        </header>

        <div className="glass-card rounded-2xl p-6">
          <div className="flex gap-2 mb-6 flex-wrap">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => handleTabChange(tab.key)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  activeTab === tab.key
                    ? "bg-primary-500 text-white shadow-lg shadow-primary-500/30"
                    : "bg-white/5 text-dark-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                {tab.label}
                <span className="ml-2 text-xs opacity-70">({getTabCount(tab.key)})</span>
              </button>
            ))}
          </div>

          {filteredTransactions.length === 0 ? (
            <div className="py-16 text-center">
              <ShoppingCart className="w-16 h-16 mx-auto mb-4 text-dark-600 opacity-50" />
              <p className="text-dark-400 mb-2">暂无交易记录</p>
              <p className="text-sm text-dark-500">快去浏览心仪的物品吧</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredTransactions.map((tx) => {
                const item = getItem(tx.itemId);
                const otherUser = getOtherUser(tx);
                const myRole = getMyRole(tx);
                const myReview = getUserReview(tx.id);
                const canReviewNow = currentUser ? canReview(tx.id, currentUser.id) : false;
                const isHighlighted = highlightId === tx.id;

                return (
                  <TransactionCard
                    key={tx.id}
                    tx={tx}
                    item={item}
                    otherUser={otherUser}
                    myRole={myRole}
                    myReview={myReview}
                    canReview={canReviewNow}
                    highlight={isHighlighted}
                    onConfirm={() => handleConfirm(tx.id)}
                    onComplete={() => setCompleteDialog({ open: true, id: tx.id })}
                    onCancel={() => setCancelDialog({ open: true, id: tx.id })}
                    onGoReview={() => handleGoReview(tx.id)}
                  />
                );
              })}
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        isOpen={cancelDialog.open}
        onClose={() => setCancelDialog({ open: false, id: null })}
        onConfirm={handleCancel}
        title="取消交易"
        message="确定要取消这笔交易吗？取消后将无法恢复。"
        confirmText="确认取消"
        type="danger"
      />

      <ConfirmDialog
        isOpen={completeDialog.open}
        onClose={() => setCompleteDialog({ open: false, id: null })}
        onConfirm={handleComplete}
        title="完成交易"
        message="请确认交易已完成，物品或款项已交接。完成后将跳转至评价页面。"
        confirmText="确认完成"
        type="primary"
      />
    </div>
  );
}

interface TransactionCardProps {
  tx: Transaction;
  item: Item | undefined;
  otherUser: ReturnType<typeof mockUsers.find>;
  myRole: "buyer" | "seller";
  myReview: Review | undefined;
  canReview: boolean;
  highlight?: boolean;
  onConfirm: () => void;
  onComplete: () => void;
  onCancel: () => void;
  onGoReview: () => void;
}

function TransactionCard({
  tx,
  item,
  otherUser,
  myRole,
  myReview,
  canReview,
  highlight = false,
  onConfirm,
  onComplete,
  onCancel,
  onGoReview,
}: TransactionCardProps) {
  return (
    <div className={cn(
      "rounded-xl border bg-dark-900/30 hover:bg-dark-800/40 hover:border-primary-500/20 transition-all duration-300 overflow-hidden",
      highlight
        ? "border-primary-500/50 ring-2 ring-primary-500/30 animate-pulse"
        : "border-white/10"
    )}>
      <div className="p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="w-full sm:w-24 h-24 sm:h-24 rounded-xl bg-dark-800 overflow-hidden flex-shrink-0 border border-white/10">
            {item?.images[0] ? (
              <img src={item.images[0]} alt={item.title} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Package className="w-8 h-8 text-dark-500" />
              </div>
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="text-base font-medium text-white truncate">
                    {item?.title ?? "未知物品"}
                  </h3>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium ${
                      TRANSACTION_STATUS_COLORS[tx.status]
                    }`}
                  >
                    {TRANSACTION_STATUS_LABELS[tx.status]}
                  </span>
                </div>
                <div className="flex items-center gap-3 text-xs text-dark-400">
                  <span className="inline-flex items-center gap-1">
                    {tx.type === "purchase" ? (
                      <ShoppingCart className="w-3.5 h-3.5" />
                    ) : (
                      <ArrowRightLeft className="w-3.5 h-3.5" />
                    )}
                    {TRANSACTION_TYPE_LABELS[tx.type]}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    {formatDate(tx.createdAt)}
                  </span>
                </div>
              </div>

              <div className="text-left sm:text-right">
                <div className="flex items-center gap-1.5 text-dark-400 text-xs mb-1">
                  {myRole === "buyer" ? (
                    <>
                      <span className="text-dark-500">卖家:</span>
                      {otherUser?.avatar ? (
                        <img src={otherUser.avatar} alt="" className="w-4 h-4 rounded-full" />
                      ) : (
                        <User className="w-4 h-4" />
                      )}
                      <span className="text-dark-300">{otherUser?.name ?? "未知用户"}</span>
                    </>
                  ) : (
                    <>
                      <span className="text-dark-500">买家:</span>
                      {otherUser?.avatar ? (
                        <img src={otherUser.avatar} alt="" className="w-4 h-4 rounded-full" />
                      ) : (
                        <User className="w-4 h-4" />
                      )}
                      <span className="text-dark-300">{otherUser?.name ?? "未知用户"}</span>
                    </>
                  )}
                </div>
                <div className="flex items-center gap-1 text-lg font-bold text-accent-400 font-mono">
                  <DollarSign className="w-4 h-4" />
                  {formatCurrency(tx.price)}
                </div>
              </div>
            </div>

            {tx.status === "completed" && (
              <div className="mb-3 p-3 rounded-lg bg-dark-800/50 border border-white/5">
                {myReview ? (
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-xs text-dark-400">我的评价:</span>
                    <StarRating value={myReview.rating} readonly size="sm" />
                    <p className="text-sm text-dark-300 flex-1 min-w-[200px]">{myReview.comment}</p>
                  </div>
                ) : canReview ? (
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm text-yellow-400">
                      <Star className="w-4 h-4" />
                      <span>等待您的评价</span>
                    </div>
                    <button
                      onClick={onGoReview}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-yellow-500/10 text-yellow-400 border border-yellow-500/20 hover:bg-yellow-500/20 transition-colors"
                    >
                      <Star className="w-3.5 h-3.5" />
                      去评价
                    </button>
                  </div>
                ) : null}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2">
              {tx.status === "pending" && myRole === "seller" && (
                <button
                  onClick={onConfirm}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20 hover:bg-blue-500/20 transition-colors"
                >
                  <CheckCircle className="w-3.5 h-3.5" />
                  确认交易
                </button>
              )}
              {(tx.status === "pending" || tx.status === "confirmed") && (
                <>
                  <button
                    onClick={onComplete}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-green-500/10 text-green-400 border border-green-500/20 hover:bg-green-500/20 transition-colors"
                  >
                    <CheckCircle className="w-3.5 h-3.5" />
                    完成交易
                  </button>
                  <button
                    onClick={onCancel}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 transition-colors"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    取消交易
                  </button>
                </>
              )}
              {tx.status === "cancelled" && (
                <span className="inline-flex items-center gap-1.5 text-xs text-dark-400">
                  <Clock className="w-3.5 h-3.5" />
                  交易已取消
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
