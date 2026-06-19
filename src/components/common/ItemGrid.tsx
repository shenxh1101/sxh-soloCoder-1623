import { cn } from "@/lib/utils";
import { Item } from "@/types";
import ItemCard from "./ItemCard";
import { Package } from "lucide-react";

interface ItemGridProps {
  items: Item[];
  onItemClick?: (item: Item) => void;
  loading?: boolean;
  className?: string;
  highlightId?: string;
}

function SkeletonCard() {
  return (
    <div className="glass-card rounded-2xl overflow-hidden animate-pulse">
      <div className="aspect-square bg-dark-800" />
      <div className="p-4 space-y-3">
        <div className="h-5 bg-dark-700 rounded w-3/4" />
        <div className="h-6 bg-dark-700 rounded w-1/3" />
        <div className="flex items-center justify-between pt-2 border-t border-white/5">
          <div className="h-4 bg-dark-700 rounded w-1/4" />
          <div className="h-5 bg-dark-700 rounded w-16" />
        </div>
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="col-span-full flex flex-col items-center justify-center py-20">
      <div className="w-20 h-20 rounded-2xl bg-dark-800/50 flex items-center justify-center mb-4">
        <Package className="w-10 h-10 text-dark-500" />
      </div>
      <h3 className="text-lg font-semibold text-dark-200 mb-1">暂无物品</h3>
      <p className="text-sm text-dark-500">还没有任何物品发布</p>
    </div>
  );
}

export default function ItemGrid({
  items,
  onItemClick,
  loading = false,
  className,
  highlightId,
}: ItemGridProps) {
  if (loading) {
    return (
      <div
        className={cn(
          "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5",
          className
        )}
      >
        {Array.from({ length: 8 }).map((_, index) => (
          <SkeletonCard key={index} />
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div
        className={cn(
          "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5",
          className
        )}
      >
        <EmptyState />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5",
        className
      )}
    >
      {items.map((item) => (
        <ItemCard key={item.id} item={item} onClick={onItemClick} highlight={item.id === highlightId} />
      ))}
    </div>
  );
}
