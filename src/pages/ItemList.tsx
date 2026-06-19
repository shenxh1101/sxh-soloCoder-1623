import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Filter, ChevronDown, X } from "lucide-react";
import { cn } from "@/lib/utils";
import ItemGrid from "@/components/common/ItemGrid";
import { useItemStore } from "@/store/useItemStore";
import { Item, ItemStatus } from "@/types";
import { ITEM_STATUS_LABELS, ITEM_STATUS_COLORS } from "@/utils/constants";

export default function ItemList() {
  const navigate = useNavigate();
  const { items, categories, searchItems } = useItemStore();

  const [keyword, setKeyword] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<ItemStatus | "">("");
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);
  const [showMobileSidebar, setShowMobileSidebar] = useState(false);

  const statusOptions = Object.keys(ITEM_STATUS_LABELS) as ItemStatus[];

  const filteredItems = useMemo(() => {
    return searchItems(
      keyword,
      selectedCategory || undefined,
      selectedStatus || undefined
    );
  }, [keyword, selectedCategory, selectedStatus, searchItems, items]);

  const handleItemClick = (item: Item) => {
    navigate(`/items/${item.id}`);
  };

  const handleClearFilters = () => {
    setKeyword("");
    setSelectedCategory("");
    setSelectedStatus("");
  };

  const selectedCategoryName = categories.find(
    (c) => c.id === selectedCategory
  )?.name;
  const selectedStatusLabel = selectedStatus
    ? ITEM_STATUS_LABELS[selectedStatus]
    : "";

  const SidebarFilters = (
    <div className="space-y-6">
      <div>
        <h3 className="text-sm font-semibold text-white mb-3">分类</h3>
        <div className="space-y-2">
          <button
            onClick={() => setSelectedCategory("")}
            className={cn(
              "w-full text-left px-3 py-2 rounded-lg text-sm transition-colors",
              !selectedCategory
                ? "bg-primary-500/20 text-primary-400"
                : "text-dark-300 hover:bg-white/5 hover:text-white"
            )}
          >
            全部分类
          </button>
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => {
                setSelectedCategory(category.id);
                setShowMobileSidebar(false);
              }}
              className={cn(
                "w-full text-left px-3 py-2 rounded-lg text-sm transition-colors",
                selectedCategory === category.id
                  ? "bg-primary-500/20 text-primary-400"
                  : "text-dark-300 hover:bg-white/5 hover:text-white"
              )}
            >
              {category.name}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-white mb-3">状态</h3>
        <div className="space-y-2">
          <button
            onClick={() => setSelectedStatus("")}
            className={cn(
              "w-full text-left px-3 py-2 rounded-lg text-sm transition-colors",
              !selectedStatus
                ? "bg-primary-500/20 text-primary-400"
                : "text-dark-300 hover:bg-white/5 hover:text-white"
            )}
          >
            全部状态
          </button>
          {statusOptions.map((status) => (
            <button
              key={status}
              onClick={() => {
                setSelectedStatus(status);
                setShowMobileSidebar(false);
              }}
              className={cn(
                "w-full text-left px-3 py-2 rounded-lg text-sm transition-colors",
                selectedStatus === status
                  ? "bg-primary-500/20 text-primary-400"
                  : "text-dark-300 hover:bg-white/5 hover:text-white"
              )}
            >
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs",
                  ITEM_STATUS_COLORS[status]
                )}
              >
                {ITEM_STATUS_LABELS[status]}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen">
      <div className="sticky top-0 z-30 border-b border-white/10 bg-dark-950/80 backdrop-blur-xl">
        <div className="px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-dark-400" />
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="搜索物品名称或描述..."
                className="w-full h-11 pl-10 pr-4 rounded-xl border border-white/10 bg-dark-800/50 text-white placeholder:text-dark-500 focus:border-primary-500/50 focus:outline-none focus:ring-2 focus:ring-primary-500/20 transition-all"
              />
            </div>

            <div className="flex gap-2">
              <div className="relative">
                <button
                  onClick={() => {
                    setShowCategoryDropdown(!showCategoryDropdown);
                    setShowStatusDropdown(false);
                  }}
                  className="h-11 px-4 rounded-xl border border-white/10 bg-dark-800/50 text-white hover:bg-white/5 transition-colors flex items-center gap-2"
                >
                  <span className="text-dark-400">
                    {selectedCategoryName || "分类"}
                  </span>
                  <ChevronDown className="h-4 w-4 text-dark-400" />
                </button>
                {showCategoryDropdown && (
                  <div className="absolute right-0 mt-2 w-48 rounded-xl border border-white/10 bg-dark-900/95 backdrop-blur-xl shadow-xl z-50 py-1">
                    <button
                      onClick={() => {
                        setSelectedCategory("");
                        setShowCategoryDropdown(false);
                      }}
                      className="w-full text-left px-4 py-2 text-sm text-dark-300 hover:bg-white/5 hover:text-white transition-colors"
                    >
                      全部分类
                    </button>
                    {categories.map((category) => (
                      <button
                        key={category.id}
                        onClick={() => {
                          setSelectedCategory(category.id);
                          setShowCategoryDropdown(false);
                        }}
                        className={cn(
                          "w-full text-left px-4 py-2 text-sm transition-colors",
                          selectedCategory === category.id
                            ? "text-primary-400 bg-primary-500/10"
                            : "text-dark-300 hover:bg-white/5 hover:text-white"
                        )}
                      >
                        {category.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="relative">
                <button
                  onClick={() => {
                    setShowStatusDropdown(!showStatusDropdown);
                    setShowCategoryDropdown(false);
                  }}
                  className="h-11 px-4 rounded-xl border border-white/10 bg-dark-800/50 text-white hover:bg-white/5 transition-colors flex items-center gap-2"
                >
                  <span className="text-dark-400">
                    {selectedStatusLabel || "状态"}
                  </span>
                  <ChevronDown className="h-4 w-4 text-dark-400" />
                </button>
                {showStatusDropdown && (
                  <div className="absolute right-0 mt-2 w-48 rounded-xl border border-white/10 bg-dark-900/95 backdrop-blur-xl shadow-xl z-50 py-1">
                    <button
                      onClick={() => {
                        setSelectedStatus("");
                        setShowStatusDropdown(false);
                      }}
                      className="w-full text-left px-4 py-2 text-sm text-dark-300 hover:bg-white/5 hover:text-white transition-colors"
                    >
                      全部状态
                    </button>
                    {statusOptions.map((status) => (
                      <button
                        key={status}
                        onClick={() => {
                          setSelectedStatus(status);
                          setShowStatusDropdown(false);
                        }}
                        className={cn(
                          "w-full text-left px-4 py-2 text-sm transition-colors",
                          selectedStatus === status
                            ? "text-primary-400 bg-primary-500/10"
                            : "text-dark-300 hover:bg-white/5 hover:text-white"
                        )}
                      >
                        {ITEM_STATUS_LABELS[status]}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <button
                onClick={() => setShowMobileSidebar(true)}
                className="lg:hidden h-11 px-4 rounded-xl border border-white/10 bg-dark-800/50 text-white hover:bg-white/5 transition-colors flex items-center gap-2"
              >
                <Filter className="h-5 w-5" />
              </button>
            </div>
          </div>

          {(selectedCategory || selectedStatus || keyword) && (
            <div className="flex items-center gap-2 mt-3 flex-wrap">
              <span className="text-xs text-dark-400">已选筛选：</span>
              {keyword && (
                <span className="inline-flex items-center gap-1 rounded-full bg-primary-500/20 text-primary-400 px-2.5 py-1 text-xs">
                  关键词: {keyword}
                  <button onClick={() => setKeyword("")}>
                    <X className="h-3 w-3" />
                  </button>
                </span>
              )}
              {selectedCategoryName && (
                <span className="inline-flex items-center gap-1 rounded-full bg-primary-500/20 text-primary-400 px-2.5 py-1 text-xs">
                  分类: {selectedCategoryName}
                  <button onClick={() => setSelectedCategory("")}>
                    <X className="h-3 w-3" />
                  </button>
                </span>
              )}
              {selectedStatusLabel && (
                <span className="inline-flex items-center gap-1 rounded-full bg-primary-500/20 text-primary-400 px-2.5 py-1 text-xs">
                  状态: {selectedStatusLabel}
                  <button onClick={() => setSelectedStatus("")}>
                    <X className="h-3 w-3" />
                  </button>
                </span>
              )}
              <button
                onClick={handleClearFilters}
                className="text-xs text-dark-400 hover:text-white transition-colors"
              >
                清空全部
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex gap-6">
          <aside className="hidden lg:block w-56 flex-shrink-0">
            <div className="sticky top-24 glass-card rounded-2xl p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-semibold text-white">筛选</h2>
                {(selectedCategory || selectedStatus) && (
                  <button
                    onClick={handleClearFilters}
                    className="text-xs text-dark-400 hover:text-white transition-colors"
                  >
                    重置
                  </button>
                )}
              </div>
              {SidebarFilters}
            </div>
          </aside>

          <main className="flex-1 min-w-0">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm text-dark-400">
                共 <span className="text-white font-medium">{filteredItems.length}</span> 件物品
              </p>
            </div>
            <ItemGrid items={filteredItems} onItemClick={handleItemClick} />
          </main>
        </div>
      </div>

      {showMobileSidebar && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-dark-950/70 backdrop-blur-sm"
            onClick={() => setShowMobileSidebar(false)}
          />
          <div className="absolute right-0 top-0 bottom-0 w-72 bg-dark-900/95 backdrop-blur-xl border-l border-white/10 shadow-2xl p-5 overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-base font-semibold text-white">筛选</h2>
              <button
                onClick={() => setShowMobileSidebar(false)}
                className="h-8 w-8 flex items-center justify-center rounded-lg text-dark-400 hover:bg-white/10 hover:text-white transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {SidebarFilters}
            <button
              onClick={() => setShowMobileSidebar(false)}
              className="w-full mt-6 h-10 rounded-xl bg-primary-500 text-white text-sm font-medium hover:bg-primary-600 transition-colors"
            >
              查看结果
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
