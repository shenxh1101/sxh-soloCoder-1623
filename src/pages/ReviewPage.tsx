import { useState, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Package,
  User,
  ArrowLeft,
  Star,
  Send,
  AlertTriangle,
  ShoppingCart,
  DollarSign,
} from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";
import { useTransactionStore } from "@/store/useTransactionStore";
import { useItemStore } from "@/store/useItemStore";
import { useToast } from "@/components/ui/Toast";
import StarRating from "@/components/ui/StarRating";
import { mockUsers } from "@/utils/mockData";
import { formatCurrency, formatDate } from "@/utils/formatters";
import { TRANSACTION_TYPE_LABELS } from "@/utils/constants";

export default function ReviewPage() {
  const navigate = useNavigate();
  const { transactionId } = useParams<{ transactionId: string }>();
  const currentUser = useAuthStore((s) => s.currentUser);
  const getTransaction = useTransactionStore((s) => s.getTransaction);
  const addReview = useTransactionStore((s) => s.addReview);
  const canReview = useTransactionStore((s) => s.canReview);
  const items = useItemStore((s) => s.items);
  const { showToast } = useToast();

  const [rating, setRating] = useState<number>(0);
  const [comment, setComment] = useState("");
  const [errors, setErrors] = useState<{ rating?: string; comment?: string }>({});

  const transaction = useMemo(() => {
    if (!transactionId) return undefined;
    return getTransaction(transactionId);
  }, [transactionId, getTransaction]);

  const item = useMemo(() => {
    if (!transaction) return undefined;
    return items.find((i) => i.id === transaction.itemId);
  }, [transaction, items]);

  const otherUser = useMemo(() => {
    if (!transaction || !currentUser) return undefined;
    const otherId = transaction.buyerId === currentUser.id ? transaction.sellerId : transaction.buyerId;
    return mockUsers.find((u) => u.id === otherId);
  }, [transaction, currentUser]);

  const myRole = useMemo(() => {
    if (!transaction || !currentUser) return "buyer";
    return transaction.buyerId === currentUser.id ? "buyer" : "seller";
  }, [transaction, currentUser]);

  const isAllowed = useMemo(() => {
    if (!transactionId || !currentUser) return false;
    return canReview(transactionId, currentUser.id);
  }, [transactionId, currentUser, canReview]);

  const validate = (): boolean => {
    const newErrors: { rating?: string; comment?: string } = {};
    if (rating < 1 || rating > 5) {
      newErrors.rating = "请选择评分（1-5星）";
    }
    if (!comment.trim() || comment.trim().length < 5) {
      newErrors.comment = "评价内容至少需要5个字";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    if (!transaction || !currentUser || !otherUser) return;

    addReview({
      transactionId: transaction.id,
      reviewerId: currentUser.id,
      revieweeId: otherUser.id,
      rating,
      comment: comment.trim(),
    });

    if (rating < 3) {
      showToast("已提交，评分较低将由管理员复核", "warning");
    } else {
      showToast("评价提交成功", "success");
    }

    navigate("/transactions");
  };

  if (!transaction || !item) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-dark-950 via-dark-900 to-dark-950 flex items-center justify-center">
        <div className="text-center">
          <Package className="w-16 h-16 mx-auto mb-4 text-dark-600 opacity-50" />
          <p className="text-dark-400 mb-4">交易不存在或已删除</p>
          <button
            onClick={() => navigate("/transactions")}
            className="btn-primary inline-flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            返回交易记录
          </button>
        </div>
      </div>
    );
  }

  if (!isAllowed) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-dark-950 via-dark-900 to-dark-950 flex items-center justify-center">
        <div className="text-center">
          <AlertTriangle className="w-16 h-16 mx-auto mb-4 text-yellow-500 opacity-50" />
          <p className="text-dark-400 mb-4">您无法评价此交易</p>
          <button
            onClick={() => navigate("/transactions")}
            className="btn-primary inline-flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            返回交易记录
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-dark-950 via-dark-900 to-dark-950">
      <div className="absolute inset-0 grid-bg opacity-30 pointer-events-none" />
      <div className="relative z-10 p-6 lg:p-8 max-w-3xl mx-auto">
        <button
          onClick={() => navigate("/transactions")}
          className="inline-flex items-center gap-2 text-sm text-dark-400 hover:text-white transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          返回交易记录
        </button>

        <header className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">交易评价</h1>
          <p className="text-dark-400">请对本次交易进行评价，您的反馈对其他用户很重要</p>
        </header>

        <div className="glass-card rounded-2xl p-6 mb-6">
          <h2 className="card-title flex items-center gap-2 mb-4">
            <ShoppingCart className="w-5 h-5 text-primary-400" />
            交易概要
          </h2>

          <div className="flex flex-col sm:flex-row gap-4">
            <div className="w-full sm:w-28 h-28 rounded-xl bg-dark-800 overflow-hidden flex-shrink-0 border border-white/10">
              {item.images[0] ? (
                <img src={item.images[0]} alt={item.title} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Package className="w-10 h-10 text-dark-500" />
                </div>
              )}
            </div>

            <div className="flex-1">
              <h3 className="text-lg font-medium text-white mb-2">{item.title}</h3>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-dark-300">
                  <ShoppingCart className="w-4 h-4 text-dark-500" />
                  <span>交易类型:</span>
                  <span className="text-white">{TRANSACTION_TYPE_LABELS[transaction.type]}</span>
                </div>
                <div className="flex items-center gap-2 text-dark-300">
                  <DollarSign className="w-4 h-4 text-dark-500" />
                  <span>交易金额:</span>
                  <span className="text-accent-400 font-mono font-bold">{formatCurrency(transaction.price)}</span>
                </div>
                <div className="flex items-center gap-2 text-dark-300">
                  <User className="w-4 h-4 text-dark-500" />
                  <span>{myRole === "buyer" ? "卖家:" : "买家:"}</span>
                  <div className="flex items-center gap-2">
                    {otherUser?.avatar ? (
                      <img src={otherUser.avatar} alt="" className="w-5 h-5 rounded-full" />
                    ) : (
                      <div className="w-5 h-5 rounded-full bg-dark-700 flex items-center justify-center">
                        <User className="w-3 h-3 text-dark-400" />
                      </div>
                    )}
                    <span className="text-white">{otherUser?.name ?? "未知用户"}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-dark-300">
                  <Star className="w-4 h-4 text-dark-500" />
                  <span>交易时间:</span>
                  <span className="text-white">{formatDate(transaction.createdAt)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-6">
          <div className="mb-6">
            <label className="block text-sm font-medium text-dark-300 mb-3">
              评分 <span className="text-red-400">*</span>
            </label>
            <div className="flex items-center gap-4">
              <StarRating value={rating} onChange={setRating} size="lg" />
              <span className="text-sm text-dark-400">
                {rating > 0 ? (
                  rating >= 4 ? (
                    <span className="text-green-400">非常满意</span>
                  ) : rating >= 3 ? (
                    <span className="text-yellow-400">一般</span>
                  ) : (
                    <span className="text-red-400">不满意</span>
                  )
                ) : (
                  "请点击星星进行评分"
                )}
              </span>
            </div>
            {errors.rating && (
              <p className="mt-2 text-sm text-red-400 flex items-center gap-1">
                <AlertTriangle className="w-4 h-4" />
                {errors.rating}
              </p>
            )}
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-dark-300 mb-3">
              评价内容 <span className="text-red-400">*</span>
            </label>
            <textarea
              value={comment}
              onChange={(e) => {
                setComment(e.target.value);
                if (errors.comment) {
                  setErrors((prev) => ({ ...prev, comment: undefined }));
                }
              }}
              placeholder="请分享您的交易体验，物品质量、沟通情况等...（至少5个字）"
              rows={5}
              className={`w-full rounded-lg border px-4 py-3 text-sm text-white placeholder:text-dark-500 focus:outline-none focus:ring-2 transition-all ${
                errors.comment
                  ? "border-red-500/50 bg-red-500/5 focus:border-red-500 focus:ring-red-500/20"
                  : "border-white/10 bg-dark-800/50 focus:border-primary-500/50 focus:ring-primary-500/20"
              }`}
            />
            <div className="mt-2 flex items-center justify-between">
              {errors.comment ? (
                <p className="text-sm text-red-400 flex items-center gap-1">
                  <AlertTriangle className="w-4 h-4" />
                  {errors.comment}
                </p>
              ) : (
                <p className="text-xs text-dark-500">
                  提示: 详细真实的评价可以帮助其他用户做出更好的选择
                </p>
              )}
              <span className="text-xs text-dark-500">{comment.length} 字</span>
            </div>
          </div>

          {rating > 0 && rating < 3 && (
            <div className="mb-6 p-4 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-yellow-300 mb-1">低评分提醒</p>
                  <p className="text-xs text-yellow-400/80">
                    评分低于3星的评价将由管理员进行复核，以确保评价内容真实有效。请确保评价内容客观真实。
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="flex items-center justify-end gap-3">
            <button
              onClick={() => navigate("/transactions")}
              className="rounded-lg border border-white/10 bg-white/5 px-5 py-2.5 text-sm font-medium text-dark-300 transition-colors hover:bg-white/10 hover:text-white"
            >
              取消
            </button>
            <button
              onClick={handleSubmit}
              className="btn-primary flex items-center gap-2 px-6 py-2.5"
            >
              <Send className="w-4 h-4" />
              提交评价
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
