import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import {
  FolderPlus,
  Edit3,
  Trash2,
  Power,
  Check,
  X,
  Save,
  Settings,
  Tag,
  ShoppingCart,
  AlertTriangle,
  AlertCircle,
  CheckCircle,
  MessageSquare,
  ChevronDown,
  ChevronUp,
  Laptop,
  Armchair,
  BookOpen,
  Dumbbell,
  Home,
  Headphones,
  Camera,
  Watch,
  Gamepad2,
  Music,
  Shirt,
  Backpack,
  Coffee,
  Utensils,
  Car,
  Bike,
  Flower2,
  Gift,
  Wrench,
  Palette,
  type LucideIcon,
} from "lucide-react";
import { useConfigStore } from "@/store/useConfigStore";
import { useTransactionStore } from "@/store/useTransactionStore";
import { useItemStore } from "@/store/useItemStore";
import { useAuthStore } from "@/store/useAuthStore";
import { useToast } from "@/components/ui/Toast";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Modal from "@/components/ui/Modal";
import StarRating from "@/components/ui/StarRating";
import { usePermission } from "@/hooks/usePermission";
import { cn } from "@/lib/utils";
import { formatDate } from "@/utils/formatters";
import type { Category } from "@/types";

type TabKey = "categories" | "rules" | "reviews";

const ICON_OPTIONS: { name: string; icon: LucideIcon }[] = [
  { name: "Laptop", icon: Laptop },
  { name: "Armchair", icon: Armchair },
  { name: "BookOpen", icon: BookOpen },
  { name: "Dumbbell", icon: Dumbbell },
  { name: "Home", icon: Home },
  { name: "Headphones", icon: Headphones },
  { name: "Camera", icon: Camera },
  { name: "Watch", icon: Watch },
  { name: "Gamepad2", icon: Gamepad2 },
  { name: "Music", icon: Music },
  { name: "Shirt", icon: Shirt },
  { name: "Backpack", icon: Backpack },
  { name: "Coffee", icon: Coffee },
  { name: "Utensils", icon: Utensils },
  { name: "Car", icon: Car },
  { name: "Bike", icon: Bike },
  { name: "Flower2", icon: Flower2 },
  { name: "Gift", icon: Gift },
  { name: "Wrench", icon: Wrench },
  { name: "Palette", icon: Palette },
];

function getIconByName(name: string): LucideIcon {
  const found = ICON_OPTIONS.find((i) => i.name === name);
  return found?.icon ?? Tag;
}

const TABS: { key: TabKey; label: string; icon: LucideIcon }[] = [
  { key: "categories", label: "分类管理", icon: Tag },
  { key: "rules", label: "交易规则", icon: ShoppingCart },
  { key: "reviews", label: "低分评价复核", icon: AlertTriangle },
];

export default function SystemConfig() {
  const { canManageConfig } = usePermission();
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();
  const tabParam = searchParams.get("tab");
  const [activeTab, setActiveTab] = useState<TabKey>(() => {
    if (tabParam === "rules") return "rules";
    if (tabParam === "reviews") return "reviews";
    return "categories";
  });

  useEffect(() => {
    if (tabParam === "rules") setActiveTab("rules");
    else if (tabParam === "reviews") setActiveTab("reviews");
    else setActiveTab("categories");
  }, [tabParam]);

  if (!canManageConfig) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="glass-card rounded-2xl p-12 text-center">
          <Settings className="w-16 h-16 mx-auto mb-4 text-dark-500" />
          <h2 className="text-xl font-semibold text-white mb-2">无权限访问</h2>
          <p className="text-dark-400">仅管理员可访问系统配置页面</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white mb-1">系统配置</h1>
          <p className="text-dark-400 text-sm">管理平台分类、交易规则和评价审核</p>
        </div>
      </div>

      <div className="glass-card rounded-2xl overflow-hidden">
        <div className="flex border-b border-white/10">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={cn(
                  "flex items-center gap-2 px-6 py-4 text-sm font-medium transition-all relative",
                  isActive
                    ? "text-primary-400"
                    : "text-dark-400 hover:text-white hover:bg-white/5"
                )}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
                {isActive && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary-500" />
                )}
              </button>
            );
          })}
        </div>

        <div className="p-6">
          {activeTab === "categories" && <CategoriesTab />}
          {activeTab === "rules" && <RulesTab />}
          {activeTab === "reviews" && <ReviewsTab />}
        </div>
      </div>
    </div>
  );
}

function CategoriesTab() {
  const categories = useConfigStore((s) => s.categories);
  const addCategory = useConfigStore((s) => s.addCategory);
  const updateCategory = useConfigStore((s) => s.updateCategory);
  const toggleCategoryActive = useConfigStore((s) => s.toggleCategoryActive);
  const deleteCategory = useConfigStore((s) => s.deleteCategory);
  const { showToast } = useToast();
  const { getItemsByCategory } = useItemStore();

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [toggleTarget, setToggleTarget] = useState<Category | null>(null);
  const [formName, setFormName] = useState("");
  const [formIcon, setFormIcon] = useState("Laptop");

  const openAddModal = () => {
    setEditingCategory(null);
    setFormName("");
    setFormIcon("Laptop");
    setIsAddModalOpen(true);
  };

  const openEditModal = (category: Category) => {
    setEditingCategory(category);
    setFormName(category.name);
    setFormIcon(category.icon);
    setIsAddModalOpen(true);
  };

  const handleSubmit = () => {
    if (!formName.trim()) {
      showToast("请输入分类名称", "warning");
      return;
    }

    if (editingCategory) {
      updateCategory(editingCategory.id, { name: formName.trim(), icon: formIcon });
      showToast("分类已更新", "success");
    } else {
      addCategory(formName.trim(), formIcon);
      showToast("分类已添加", "success");
    }
    setIsAddModalOpen(false);
  };

  const handleDelete = () => {
    if (deleteTarget) {
      deleteCategory(deleteTarget.id);
      showToast("分类已删除", "success");
      setDeleteTarget(null);
    }
  };

  const handleToggle = (category: Category) => {
    setToggleTarget(category);
  };

  const confirmToggle = () => {
    if (toggleTarget) {
      toggleCategoryActive(toggleTarget.id);
      showToast(
        toggleTarget.active ? "分类已禁用" : "分类已启用",
        "info"
      );
      setToggleTarget(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="card-title flex items-center gap-2">
          <Tag className="w-5 h-5 text-primary-400" />
          物品分类列表
        </h3>
        <button onClick={openAddModal} className="btn-primary flex items-center gap-2">
          <FolderPlus className="w-4 h-4" />
          添加分类
        </button>
      </div>

      <div className="overflow-x-auto rounded-xl border border-white/5">
        <table className="w-full">
          <thead className="bg-dark-800/50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-dark-400 uppercase">图标</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-dark-400 uppercase">名称</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-dark-400 uppercase">物品数</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-dark-400 uppercase">状态</th>
              <th className="px-4 py-3 text-right text-xs font-medium text-dark-400 uppercase">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {categories.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-12 text-center text-dark-500">
                  暂无分类数据
                </td>
              </tr>
            ) : (
              categories.map((category) => {
                const IconComponent = getIconByName(category.icon);
                const itemCount = getItemsByCategory(category.id).length;
                return (
                  <tr key={category.id} className="hover:bg-white/5 transition-colors">
                    <td className="px-4 py-4">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-600/20 to-primary-800/10 flex items-center justify-center border border-primary-500/20">
                        <IconComponent className="w-5 h-5 text-primary-400" />
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <p className="text-sm font-medium text-white">{category.name}</p>
                    </td>
                    <td className="px-4 py-4">
                      <span className="text-sm text-dark-300">
                        {itemCount} 件
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <span
                        className={cn(
                          "status-badge",
                          category.active
                            ? "bg-green-500/10 text-green-400 border-green-500/30"
                            : "bg-gray-500/10 text-gray-400 border-gray-500/30"
                        )}
                      >
                        {category.active ? "已启用" : "已禁用"}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openEditModal(category)}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-dark-400 transition-colors hover:bg-primary-500/10 hover:text-primary-400"
                          title="编辑"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleToggle(category)}
                          className={cn(
                            "flex h-8 w-8 items-center justify-center rounded-lg transition-colors",
                            category.active
                              ? "text-dark-400 hover:bg-yellow-500/10 hover:text-yellow-400"
                              : "text-dark-400 hover:bg-green-500/10 hover:text-green-400"
                          )}
                          title={category.active ? "禁用" : "启用"}
                        >
                          <Power className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeleteTarget(category)}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-dark-400 transition-colors hover:bg-red-500/10 hover:text-red-400"
                          title="删除"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title={editingCategory ? "编辑分类" : "添加分类"}
        size="md"
        footer={
          <>
            <button
              onClick={() => setIsAddModalOpen(false)}
              className="btn-secondary"
            >
              取消
            </button>
            <button onClick={handleSubmit} className="btn-primary flex items-center gap-2">
              <Save className="w-4 h-4" />
              {editingCategory ? "保存" : "添加"}
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="label-text">分类名称</label>
            <input
              type="text"
              className="input-field"
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              placeholder="请输入分类名称"
            />
          </div>
          <div>
            <label className="label-text">选择图标</label>
            <div className="grid grid-cols-5 gap-2 p-3 rounded-xl bg-dark-900/50 border border-white/5">
              {ICON_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                const isSelected = formIcon === opt.name;
                return (
                  <button
                    key={opt.name}
                    type="button"
                    onClick={() => setFormIcon(opt.name)}
                    className={cn(
                      "flex flex-col items-center justify-center gap-1 p-3 rounded-lg transition-all",
                      isSelected
                        ? "bg-primary-500/20 text-primary-400 border border-primary-500/40"
                        : "text-dark-400 hover:bg-white/5 hover:text-white border border-transparent"
                    )}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="text-xs">{opt.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="删除分类"
        confirmText="删除"
        type="danger"
      >
        <div className="space-y-4">
          <p className="text-dark-200">
            确定要删除分类 <span className="text-white font-medium">"{deleteTarget?.name}"</span> 吗？此操作不可撤销。
          </p>
          {deleteTarget && (
            <div className="p-4 rounded-xl bg-yellow-500/10 border border-yellow-500/20">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-yellow-300 mb-1">影响预览</p>
                  <p className="text-sm text-yellow-200/80">
                    此分类下有 <span className="font-bold">{getItemsByCategory(deleteTarget.id).length}</span> 件物品。
                    删除后，这些物品的分类将显示为"未分类"，但物品本身不会被删除。
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </ConfirmDialog>

      <ConfirmDialog
        isOpen={!!toggleTarget}
        onClose={() => setToggleTarget(null)}
        onConfirm={confirmToggle}
        title={toggleTarget?.active ? "禁用分类" : "启用分类"}
        confirmText={toggleTarget?.active ? "禁用" : "启用"}
        type={toggleTarget?.active ? "warning" : "primary"}
      >
        <div className="space-y-4">
          <p className="text-dark-200">
            确定要{toggleTarget?.active ? "禁用" : "启用"}分类{" "}
            <span className="text-white font-medium">"{toggleTarget?.name}"</span> 吗？
          </p>
          {toggleTarget && (
            <div className={cn(
              "p-4 rounded-xl border",
              toggleTarget.active
                ? "bg-yellow-500/10 border-yellow-500/20"
                : "bg-green-500/10 border-green-500/20"
            )}>
              <div className="flex items-start gap-3">
                {toggleTarget.active ? (
                  <AlertTriangle className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
                ) : (
                  <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                )}
                <div>
                  <p className={cn(
                    "text-sm font-medium mb-1",
                    toggleTarget.active ? "text-yellow-300" : "text-green-300"
                  )}>
                    影响预览
                  </p>
                  <p className={cn(
                    "text-sm",
                    toggleTarget.active ? "text-yellow-200/80" : "text-green-200/80"
                  )}>
                    此分类下有 <span className="font-bold">{getItemsByCategory(toggleTarget.id).length}</span> 件物品。
                    {toggleTarget.active
                      ? "禁用后，该分类将不再出现在发布表单和筛选器中，已有物品的分类名称保持不变。"
                      : "启用后，该分类将重新出现在发布表单和筛选器中。"
                    }
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </ConfirmDialog>
    </div>
  );
}

function RulesTab() {
  const tradeRules = useConfigStore((s) => s.tradeRules);
  const updateTradeRules = useConfigStore((s) => s.updateTradeRules);
  const { showToast } = useToast();

  const [formData, setFormData] = useState(tradeRules);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);

  const validateRules = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (formData.autoApproveHours < 1 || formData.autoApproveHours > 720) {
      newErrors.autoApproveHours = "自动审核时长需在1-720小时之间";
    }
    if (formData.cleanupDays < 1 || formData.cleanupDays > 365) {
      newErrors.cleanupDays = "清理天数需在1-365天之间";
    }
    if (formData.lowRatingThreshold < 1 || formData.lowRatingThreshold > 5) {
      newErrors.lowRatingThreshold = "低分阈值需在1-5分之间";
    }
    if (formData.maxPrice < 1 || formData.maxPrice > 999999) {
      newErrors.maxPrice = "最高价格需在1-999999元之间";
    }
    if (formData.autoApproveHours >= formData.cleanupDays * 24) {
      newErrors.autoApproveHours = "自动审核时长不能大于等于清理天数换算的小时数";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (!validateRules()) {
      showToast("请检查规则配置是否正确", "warning");
      return;
    }
    setIsSaving(true);
    setTimeout(() => {
      updateTradeRules(formData);
      setIsSaving(false);
      showToast("交易规则已保存", "success");
    }, 300);
  };

  const handleChange = (field: keyof typeof formData, value: number | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const ruleImpacts = [
    {
      field: "autoApproveHours",
      title: "自动审核通过时长",
      value: `${formData.autoApproveHours} 小时`,
      impact: "物品发布后超过此时长无人审核将自动通过",
      affected: ["审核管理页面", "后台自动审核任务"],
    },
    {
      field: "cleanupDays",
      title: "自动清理天数",
      value: `${formData.cleanupDays} 天`,
      impact: "已上架物品超过此时长未成交将自动清理下架",
      affected: ["物品列表", "后台自动清理任务", "通知中心"],
    },
    {
      field: "lowRatingThreshold",
      title: "低分评价阈值",
      value: `${formData.lowRatingThreshold} 分`,
      impact: "交易评价低于此分数将触发管理员人工复核",
      affected: ["评价流程", "系统配置-低分评价复核"],
    },
    {
      field: "maxPrice",
      title: "最高价格",
      value: `¥${formData.maxPrice.toLocaleString()}`,
      impact: "发布物品时价格不得超过此上限",
      affected: ["发布物品页面", "价格验证逻辑"],
    },
  ];

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h3 className="card-title flex items-center gap-2">
          <ShoppingCart className="w-5 h-5 text-primary-400" />
          交易规则配置
        </h3>
        <p className="text-sm text-dark-400">设置平台交易的自动化规则，保存后立即生效</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label-text">自动审核通过时长 (小时)</label>
              <input
                type="number"
                min={1}
                max={720}
                className={cn(
                  "input-field",
                  errors.autoApproveHours && "border-red-500/50 focus:border-red-500/50 focus:ring-red-500/20"
                )}
                value={formData.autoApproveHours}
                onChange={(e) => handleChange("autoApproveHours", Number(e.target.value))}
              />
              <p className="mt-1 text-xs text-dark-500">物品发布后超过此时长自动审核通过</p>
              {errors.autoApproveHours && (
                <p className="mt-1 text-xs text-red-400 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.autoApproveHours}
                </p>
              )}
            </div>
            <div>
              <label className="label-text">自动清理天数 (天)</label>
              <input
                type="number"
                min={1}
                max={365}
                className={cn(
                  "input-field",
                  errors.cleanupDays && "border-red-500/50 focus:border-red-500/50 focus:ring-red-500/20"
                )}
                value={formData.cleanupDays}
                onChange={(e) => handleChange("cleanupDays", Number(e.target.value))}
              />
              <p className="mt-1 text-xs text-dark-500">物品超过此时长未售出自动清理</p>
              {errors.cleanupDays && (
                <p className="mt-1 text-xs text-red-400 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.cleanupDays}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label-text">低分评价阈值 (分)</label>
              <input
                type="number"
                min={1}
                max={5}
                step={0.5}
                className={cn(
                  "input-field",
                  errors.lowRatingThreshold && "border-red-500/50 focus:border-red-500/50 focus:ring-red-500/20"
                )}
                value={formData.lowRatingThreshold}
                onChange={(e) => handleChange("lowRatingThreshold", Number(e.target.value))}
              />
              <p className="mt-1 text-xs text-dark-500">低于此分数的评价将触发管理员复核</p>
              {errors.lowRatingThreshold && (
                <p className="mt-1 text-xs text-red-400 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.lowRatingThreshold}
                </p>
              )}
            </div>
            <div>
              <label className="label-text">最高价格 (元)</label>
              <input
                type="number"
                min={1}
                max={999999}
                className={cn(
                  "input-field",
                  errors.maxPrice && "border-red-500/50 focus:border-red-500/50 focus:ring-red-500/20"
                )}
                value={formData.maxPrice}
                onChange={(e) => handleChange("maxPrice", Number(e.target.value))}
              />
              <p className="mt-1 text-xs text-dark-500">物品发布价格不得超过此上限</p>
              {errors.maxPrice && (
                <p className="mt-1 text-xs text-red-400 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.maxPrice}
                </p>
              )}
            </div>
          </div>

          <div className="glass-card rounded-xl p-4 border border-white/5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-white">允许物品交换</p>
                <p className="text-xs text-dark-400 mt-0.5">开启后用户可以选择以物换物</p>
              </div>
              <button
                onClick={() => handleChange("allowExchange", !formData.allowExchange)}
                className={cn(
                  "relative h-7 w-12 rounded-full transition-colors",
                  formData.allowExchange ? "bg-primary-500" : "bg-dark-600"
                )}
              >
                <div
                  className={cn(
                    "absolute top-0.5 h-6 w-6 rounded-full bg-white shadow-lg transition-transform",
                    formData.allowExchange ? "translate-x-[22px]" : "translate-x-0.5"
                  )}
                />
              </button>
            </div>
          </div>

          <div className="flex items-center gap-3 pt-4 border-t border-white/10">
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="btn-primary flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              {isSaving ? "保存中..." : "保存规则"}
            </button>
          </div>
        </div>

        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-white flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-primary-400" />
            规则影响预览
          </h4>
          <div className="space-y-3">
            {ruleImpacts.map((rule) => (
              <div
                key={rule.field}
                className="glass-card rounded-xl p-4 border border-white/5 hover:border-primary-500/30 transition-colors"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-white">{rule.title}</span>
                  <span className="text-sm font-bold text-primary-400">{rule.value}</span>
                </div>
                <p className="text-xs text-dark-400 mb-2">{rule.impact}</p>
                <div className="flex flex-wrap gap-1.5">
                  {rule.affected.map((aff) => (
                    <span
                      key={aff}
                      className="text-xs px-2 py-0.5 rounded-full bg-dark-700/50 text-dark-300 border border-white/5"
                    >
                      {aff}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function ReviewsTab() {
  const getPendingAdminReviews = useTransactionStore((s) => s.getPendingAdminReviews);
  const resolveAdminReview = useTransactionStore((s) => s.resolveAdminReview);
  const transactions = useTransactionStore((s) => s.transactions);
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();

  const highlightId = searchParams.get("highlight");
  const pendingReviews = getPendingAdminReviews();

  const [expandedId, setExpandedId] = useState<string | null>(() => highlightId);
  const [adminComment, setAdminComment] = useState("");
  const [submittingId, setSubmittingId] = useState<string | null>(null);

  useEffect(() => {
    if (highlightId && pendingReviews.some(r => r.id === highlightId)) {
      setExpandedId(highlightId);
    }
  }, [highlightId, pendingReviews]);

  const getUserById = (id: string) => {
    const allUsers = [
      { id: "user-1", name: "管理员" },
      { id: "user-2", name: "张主管" },
      { id: "user-3", name: "李主管" },
      { id: "user-4", name: "王主管" },
      { id: "user-5", name: "赵主管" },
      { id: "user-6", name: "陈员工" },
      { id: "user-7", name: "刘员工" },
      { id: "user-8", name: "周员工" },
      { id: "user-9", name: "吴员工" },
      { id: "user-10", name: "郑员工" },
    ];
    return allUsers.find((u) => u.id === id);
  };

  const getTransactionById = (id: string) => {
    return transactions.find((t) => t.id === id);
  };

  const handleResolve = (reviewId: string) => {
    if (!adminComment.trim()) {
      showToast("请输入管理员备注", "warning");
      return;
    }
    setSubmittingId(reviewId);
    setTimeout(() => {
      resolveAdminReview(reviewId, adminComment.trim());
      showToast("评价已处理", "success");
      setExpandedId(null);
      setAdminComment("");
      setSubmittingId(null);
    }, 300);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="card-title flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-yellow-400" />
          待复核评价
        </h3>
        <span className="text-xs px-2.5 py-1 rounded-full bg-yellow-500/10 text-yellow-400 border border-yellow-500/20">
          {pendingReviews.length} 条待处理
        </span>
      </div>

      {pendingReviews.length === 0 ? (
        <div className="py-16 text-center">
          <Check className="w-12 h-12 mx-auto mb-3 text-green-400 opacity-50" />
          <p className="text-dark-400">暂无待复核的低分评价</p>
        </div>
      ) : (
        <div className="space-y-3">
          {pendingReviews.map((review) => {
            const reviewer = getUserById(review.reviewerId);
            const reviewee = getUserById(review.revieweeId);
            const transaction = getTransactionById(review.transactionId);
            const isExpanded = expandedId === review.id;

            return (
              <div
                key={review.id}
                className={cn(
                  "glass-card rounded-xl border overflow-hidden transition-all duration-300",
                  highlightId === review.id
                    ? "border-yellow-500/50 ring-2 ring-yellow-500/30 animate-pulse"
                    : "border-yellow-500/10"
                )}
              >
                <div
                  className="p-4 cursor-pointer hover:bg-white/5 transition-colors"
                  onClick={() => setExpandedId(isExpanded ? null : review.id)}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2">
                        <StarRating value={review.rating} readonly size="sm" />
                        <span className="status-badge bg-yellow-500/10 text-yellow-400 border-yellow-500/30">
                          待复核
                        </span>
                      </div>
                      <p className="text-sm text-white mb-2 line-clamp-2">{review.comment}</p>
                      <div className="flex items-center gap-4 text-xs text-dark-400">
                        <span className="flex items-center gap-1">
                          <MessageSquare className="w-3 h-3" />
                          {reviewer?.name ?? "未知用户"} → {reviewee?.name ?? "未知用户"}
                        </span>
                        {transaction && (
                          <span>交易 #{transaction.id.slice(-8)}</span>
                        )}
                        <span>{formatDate(review.createdAt)}</span>
                      </div>
                    </div>
                    <button className="flex h-8 w-8 items-center justify-center rounded-lg text-dark-400 transition-colors hover:bg-white/5">
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="px-4 pb-4 pt-0 border-t border-white/5">
                    <div className="pt-4 space-y-4">
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-xs text-dark-500 mb-1">评价方</p>
                          <p className="text-white">{reviewer?.name ?? "未知"}</p>
                        </div>
                        <div>
                          <p className="text-xs text-dark-500 mb-1">被评价方</p>
                          <p className="text-white">{reviewee?.name ?? "未知"}</p>
                        </div>
                        <div>
                          <p className="text-xs text-dark-500 mb-1">评分</p>
                          <StarRating value={review.rating} readonly size="sm" />
                        </div>
                        <div>
                          <p className="text-xs text-dark-500 mb-1">评价时间</p>
                          <p className="text-white">{formatDate(review.createdAt)}</p>
                        </div>
                      </div>

                      <div>
                        <p className="text-xs text-dark-500 mb-1">评价内容</p>
                        <p className="text-sm text-white p-3 rounded-lg bg-dark-800/50 border border-white/5">
                          {review.comment}
                        </p>
                      </div>

                      <div>
                        <label className="label-text">管理员处理备注</label>
                        <textarea
                          className="input-field min-h-[80px] resize-none"
                          value={adminComment}
                          onChange={(e) => setAdminComment(e.target.value)}
                          placeholder="请输入处理意见或备注..."
                        />
                      </div>

                      <div className="flex items-center justify-end gap-3">
                        <button
                          onClick={() => {
                            setExpandedId(null);
                            setAdminComment("");
                          }}
                          className="btn-secondary"
                        >
                          <X className="w-4 h-4" />
                          取消
                        </button>
                        <button
                          onClick={() => handleResolve(review.id)}
                          disabled={submittingId === review.id}
                          className="btn-primary flex items-center gap-2"
                        >
                          <Check className="w-4 h-4" />
                          {submittingId === review.id ? "处理中..." : "标记已处理"}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
