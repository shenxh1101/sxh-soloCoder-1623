import { useMemo } from "react";
import { cn } from "@/lib/utils";
import { Item } from "@/types";
import { formatCurrency, formatRelativeTime } from "@/utils/formatters";
import { ITEM_STATUS_COLORS, ITEM_STATUS_LABELS } from "@/utils/constants";
import { Tag, Clock } from "lucide-react";
import { useConfigStore } from "@/store/useConfigStore";

interface ItemCardProps {
  item: Item;
  onClick?: (item: Item) => void;
  className?: string;
  highlight?: boolean;
}

export default function ItemCard({ item, onClick, className, highlight }: ItemCardProps) {
  const categories = useConfigStore((s) => s.categories);

  const categoryName = useMemo(() => {
    const category = categories.find((c) => c.id === item.categoryId);
    return category?.name ?? "未分类";
  }, [categories, item.categoryId]);

  const handleClick = () => {
    onClick?.(item);
  };

  return (
    <div
      onClick={handleClick}
      className={cn(
        "glass-card-hover rounded-2xl overflow-hidden cursor-pointer group transition-all duration-300",
        highlight && "ring-2 ring-primary-500 ring-offset-2 ring-offset-dark-950 animate-pulse",
        className
      )}
    >
      <div className="relative aspect-square overflow-hidden bg-dark-800">
        {item.images.length > 0 ? (
          <img
            src={item.images[0]}
            alt={item.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-dark-800">
            <Tag className="w-12 h-12 text-dark-500" />
          </div>
        )}
        <div className="absolute top-3 left-3">
          <span
            className={cn(
              "status-badge border",
              ITEM_STATUS_COLORS[item.status]
            )}
          >
            {ITEM_STATUS_LABELS[item.status]}
          </span>
        </div>
      </div>

      <div className="p-4 space-y-3">
        <h3 className="font-semibold text-white line-clamp-1 group-hover:text-primary-400 transition-colors duration-200">
          {item.title}
        </h3>

        <div className="flex items-center justify-between">
          <span className="text-xl font-bold bg-gradient-to-r from-primary-400 to-accent-400 bg-clip-text text-transparent">
            {formatCurrency(item.price)}
          </span>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-white/5">
          <span className="text-xs text-dark-400 flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            {formatRelativeTime(item.createdAt)}
          </span>
          <span className="text-xs px-2 py-0.5 rounded-full bg-dark-700 text-dark-300">
            {categoryName}
          </span>
        </div>
      </div>
    </div>
  );
}
