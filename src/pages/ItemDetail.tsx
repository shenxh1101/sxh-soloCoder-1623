import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ChevronLeft,
  ChevronRight,
  ArrowLeft,
  ShoppingCart,
  Repeat,
  Package,
  User,
  Calendar,
  Tag,
  AlertCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import StatusBadge from "@/components/ui/StatusBadge";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { useToast } from "@/components/ui/Toast";
import { useItemStore } from "@/store/useItemStore";
import { useAuthStore } from "@/store/useAuthStore";
import { useTransactionStore } from "@/store/useTransactionStore";
import { useConfigStore } from "@/store/useConfigStore";
import { TransactionType } from "@/types";
import { formatCurrency, formatDate } from "@/utils/formatters";
import { mockUsers } from "@/utils/mockData";

export default function ItemDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { getItem, categories, decreaseStock } = useItemStore();
  const { currentUser } = useAuthStore();
  const { createTransaction } = useTransactionStore();
  const { tradeRules } = useConfigStore();

  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [transactionType, setTransactionType] =
    useState<TransactionType>("purchase");

  const item = id ? getItem(id) : undefined;

  if (!item) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center">
          <div className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-dark-800/50 flex items-center justify-center">
            <Package className="w-10 h-10 text-dark-500" />
          </div>
          <h2 className="text-xl font-semibold text-white mb-2">物品不存在</h2>
          <p className="text-sm text-dark-400 mb-6">该物品可能已被删除或下架</p>
          <button
            onClick={() => navigate("/items")}
            className="px-6 h-10 rounded-xl bg-primary-500 text-white text-sm font-medium hover:bg-primary-600 transition-colors"
          >
            返回列表
          </button>
        </div>
      </div>
    );
  }

  const publisher = mockUsers.find((u) => u.id === item.publisherId);
  const category = categories.find((c) => c.id === item.categoryId);

  const isDisabled = item.stock <= 0 || item.status !== "approved";
  const isOwnItem = currentUser?.id === item.publisherId;

  const handlePrevImage = () => {
    setCurrentImageIndex((prev) =>
      prev === 0 ? item.images.length - 1 : prev - 1
    );
  };

  const handleNextImage = () => {
    setCurrentImageIndex((prev) =>
      prev === item.images.length - 1 ? 0 : prev + 1
    );
  };

  const handleTransaction = (type: TransactionType) => {
    if (isDisabled || isOwnItem) return;
    if (!currentUser) {
      showToast("请先登录", "error");
      return;
    }
    setTransactionType(type);
    setShowConfirmDialog(true);
  };

  const confirmTransaction = () => {
    if (!currentUser || !publisher) return;

    createTransaction({
      itemId: item.id,
      buyerId: currentUser.id,
      sellerId: publisher.id,
      type: transactionType,
      price: item.price,
    });

    decreaseStock(item.id);

    showToast(
      transactionType === "purchase" ? "购买申请已提交" : "交换申请已提交",
      "success"
    );
    setShowConfirmDialog(false);
  };

  return (
    <div className="min-h-screen">
      <div className="border-b border-white/10 bg-dark-950/80 backdrop-blur-xl sticky top-0 z-30">
        <div className="px-4 sm:px-6 lg:px-8 py-4">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-dark-300 hover:text-white transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
            <span className="text-sm">返回</span>
          </button>
        </div>
      </div>

      <div className="px-4 sm:px-6 lg:px-8 py-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-4">
              <div className="relative glass-card rounded-2xl overflow-hidden aspect-square bg-dark-800">
                {item.images.length > 0 ? (
                  <img
                    src={item.images[currentImageIndex]}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Tag className="w-16 h-16 text-dark-500" />
                  </div>
                )}
                {item.images.length > 1 && (
                  <>
                    <button
                      onClick={handlePrevImage}
                      className="absolute left-3 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-dark-900/70 backdrop-blur-sm flex items-center justify-center text-white hover:bg-dark-900 transition-colors"
                    >
                      <ChevronLeft className="h-6 w-6" />
                    </button>
                    <button
                      onClick={handleNextImage}
                      className="absolute right-3 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-dark-900/70 backdrop-blur-sm flex items-center justify-center text-white hover:bg-dark-900 transition-colors"
                    >
                      <ChevronRight className="h-6 w-6" />
                    </button>
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2">
                      {item.images.map((_, index) => (
                        <button
                          key={index}
                          onClick={() => setCurrentImageIndex(index)}
                          className={cn(
                            "h-2 rounded-full transition-all",
                            index === currentImageIndex
                              ? "w-6 bg-primary-500"
                              : "w-2 bg-white/40 hover:bg-white/60"
                          )}
                        />
                      ))}
                    </div>
                  </>
                )}
              </div>

              {item.images.length > 1 && (
                <div className="grid grid-cols-5 gap-2">
                  {item.images.map((img, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentImageIndex(index)}
                      className={cn(
                        "aspect-square rounded-xl overflow-hidden border-2 transition-all",
                        index === currentImageIndex
                          ? "border-primary-500"
                          : "border-transparent hover:border-white/20"
                      )}
                    >
                      <img
                        src={img}
                        alt={`缩略图${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-6">
              <div>
                <div className="flex items-start gap-3 mb-3">
                  <h1 className="text-2xl font-bold text-white">{item.title}</h1>
                  <StatusBadge status={item.status} />
                </div>
                <div className="text-3xl font-bold bg-gradient-to-r from-primary-400 to-accent-400 bg-clip-text text-transparent">
                  {formatCurrency(item.price)}
                </div>
              </div>

              <div className="glass-card rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between py-2 border-b border-white/5">
                  <div className="flex items-center gap-2 text-dark-400">
                    <Package className="h-4 w-4" />
                    <span className="text-sm">库存</span>
                  </div>
                  <span
                    className={cn(
                      "text-sm font-medium",
                      item.stock > 0 ? "text-green-400" : "text-red-400"
                    )}
                  >
                    {item.stock} 件
                  </span>
                </div>

                <div className="flex items-center justify-between py-2 border-b border-white/5">
                  <div className="flex items-center gap-2 text-dark-400">
                    <Tag className="h-4 w-4" />
                    <span className="text-sm">分类</span>
                  </div>
                  <span className="text-sm text-white">
                    {category?.name || "未知分类"}
                  </span>
                </div>

                {publisher && (
                  <div className="flex items-center justify-between py-2 border-b border-white/5">
                    <div className="flex items-center gap-2 text-dark-400">
                      <User className="h-4 w-4" />
                      <span className="text-sm">发布者</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <img
                        src={publisher.avatar}
                        alt={publisher.name}
                        className="h-6 w-6 rounded-full object-cover"
                      />
                      <span className="text-sm text-white">{publisher.name}</span>
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between py-2">
                  <div className="flex items-center gap-2 text-dark-400">
                    <Calendar className="h-4 w-4" />
                    <span className="text-sm">发布时间</span>
                  </div>
                  <span className="text-sm text-white">
                    {formatDate(item.createdAt)}
                  </span>
                </div>
              </div>

              {isDisabled && (
                <div className="glass-card rounded-2xl p-4 bg-yellow-500/5 border-yellow-500/20">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="h-5 w-5 text-yellow-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-yellow-400">
                        {item.status !== "approved"
                          ? "该物品暂不可交易"
                          : "该物品已售罄"}
                      </p>
                      <p className="text-xs text-dark-400 mt-1">
                        {item.status !== "approved"
                          ? "请等待审核通过后再进行交易"
                          : "库存不足，暂时无法购买或交换"}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {isOwnItem && (
                <div className="glass-card rounded-2xl p-4 bg-blue-500/5 border-blue-500/20">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="h-5 w-5 text-blue-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-blue-400">
                        这是您发布的物品
                      </p>
                      <p className="text-xs text-dark-400 mt-1">
                        您无法对自己发布的物品进行购买或交换操作
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => handleTransaction("purchase")}
                  disabled={isDisabled || isOwnItem}
                  className={cn(
                    "flex-1 h-12 rounded-xl font-medium text-sm transition-all flex items-center justify-center gap-2",
                    isDisabled || isOwnItem
                      ? "bg-dark-800 text-dark-500 cursor-not-allowed"
                      : "bg-primary-500 text-white hover:bg-primary-600 shadow-lg shadow-primary-500/30"
                  )}
                >
                  <ShoppingCart className="h-5 w-5" />
                  发起购买
                </button>

                {tradeRules.allowExchange && (
                  <button
                    onClick={() => handleTransaction("exchange")}
                    disabled={isDisabled || isOwnItem}
                    className={cn(
                      "flex-1 h-12 rounded-xl font-medium text-sm transition-all flex items-center justify-center gap-2",
                      isDisabled || isOwnItem
                        ? "bg-dark-800 text-dark-500 cursor-not-allowed"
                        : "bg-accent-500 text-white hover:bg-accent-600 shadow-lg shadow-accent-500/30"
                    )}
                  >
                    <Repeat className="h-5 w-5" />
                    发起交换
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="mt-10">
            <div className="glass-card rounded-2xl p-6 sm:p-8">
              <h2 className="text-lg font-semibold text-white mb-4">物品描述</h2>
              <p className="text-sm text-dark-300 leading-relaxed whitespace-pre-wrap">
                {item.description}
              </p>
            </div>
          </div>
        </div>
      </div>

      <ConfirmDialog
        isOpen={showConfirmDialog}
        onClose={() => setShowConfirmDialog(false)}
        onConfirm={confirmTransaction}
        title={transactionType === "purchase" ? "确认购买" : "确认交换"}
        message={
          transactionType === "purchase"
            ? `确定要以 ${formatCurrency(item.price)} 的价格购买「${item.title}」吗？`
            : `确定要发起与「${item.title}」的交换申请吗？`
        }
        confirmText={transactionType === "purchase" ? "确认购买" : "确认交换"}
        type="primary"
      />
    </div>
  );
}
