import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Package,
  CheckCircle,
  XCircle,
  Clock,
  User,
  Building,
  Calendar,
  CheckSquare,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Building2,
  History,
  FileText,
} from "lucide-react";
import { usePermission } from "@/hooks/usePermission";
import { useTimer } from "@/hooks/useTimer";
import { useItemStore } from "@/store/useItemStore";
import { useConfigStore } from "@/store/useConfigStore";
import { useAuthStore } from "@/store/useAuthStore";
import { useToast } from "@/components/ui/Toast";
import { Item, ItemStatus } from "@/types";
import { mockUsers, mockDepartments } from "@/utils/mockData";
import { formatDate, addHours } from "@/utils/formatters";
import { ITEM_STATUS_LABELS, ITEM_STATUS_COLORS } from "@/utils/constants";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import Modal from "@/components/ui/Modal";
import { cn } from "@/lib/utils";

type TabType = "pending" | "approved" | "rejected";

export default function AuditList() {
  const navigate = useNavigate();
  const { canAudit, isAdmin } = usePermission();
  const currentUser = useAuthStore((s) => s.currentUser);
  const items = useItemStore((s) => s.items);
  const approveItem = useItemStore((s) => s.approveItem);
  const rejectItem = useItemStore((s) => s.rejectItem);
  const batchApproveItems = useItemStore((s) => s.batchApproveItems);
  const batchRejectItems = useItemStore((s) => s.batchRejectItems);
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<TabType>("pending");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectItemId, setRejectItemId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [batchConfirmOpen, setBatchConfirmOpen] = useState(false);
  const [batchRejectOpen, setBatchRejectOpen] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [selectedDeptId, setSelectedDeptId] = useState<string>("");
  const [showDeptDropdown, setShowDeptDropdown] = useState(false);

  useEffect(() => {
    if (!canAudit) {
      navigate("/");
    }
  }, [canAudit, navigate]);

  const deptFilteredItems = useMemo(() => {
    let result = items;
    if (isAdmin && selectedDeptId) {
      result = result.filter((item) => {
        const publisher = mockUsers.find((u) => u.id === item.publisherId);
        return publisher?.departmentId === selectedDeptId;
      });
    } else if (!isAdmin && currentUser) {
      result = result.filter((item) => {
        const publisher = mockUsers.find((u) => u.id === item.publisherId);
        return publisher?.departmentId === currentUser.departmentId;
      });
    }
    return result;
  }, [items, isAdmin, currentUser, selectedDeptId]);

  const filteredItems = useMemo(() => {
    return deptFilteredItems.filter((item) => item.status === activeTab);
  }, [deptFilteredItems, activeTab]);

  const tabs: { key: TabType; label: string }[] = [
    { key: "pending", label: "待审核" },
    { key: "approved", label: "已通过" },
    { key: "rejected", label: "已拒绝" },
  ];

  const getTabCount = (status: ItemStatus) => {
    return deptFilteredItems.filter((i) => i.status === status).length;
  };

  const currentDeptName = useMemo(() => {
    if (isAdmin) {
      if (!selectedDeptId) return "全部部门";
      return mockDepartments.find((d) => d.id === selectedDeptId)?.name || "全部部门";
    }
    return mockDepartments.find((d) => d.id === currentUser?.departmentId)?.name || "";
  }, [isAdmin, selectedDeptId, currentUser]);

  const getDeadline = (createdAt: string): string => {
    const { autoApproveHours } = useConfigStore.getState().tradeRules;
    return addHours(new Date(createdAt), autoApproveHours).toISOString();
  };

  const handleSelectAll = () => {
    if (selectedIds.size === filteredItems.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredItems.map((i) => i.id)));
    }
  };

  const handleSelectOne = (id: string) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  const handleApprove = (id: string) => {
    if (!currentUser) return;
    approveItem(id, currentUser.id);
    showToast("审核通过成功", "success");
  };

  const handleBatchApprove = () => {
    if (!currentUser) return;
    batchApproveItems(Array.from(selectedIds), currentUser.id);
    showToast(`已批量通过 ${selectedIds.size} 条审核`, "success");
    setSelectedIds(new Set());
    setBatchConfirmOpen(false);
  };

  const handleBatchReject = () => {
    if (!currentUser) return;
    if (!rejectReason.trim()) {
      showToast("请填写拒绝原因", "warning");
      return;
    }
    batchRejectItems(Array.from(selectedIds), currentUser.id, rejectReason.trim());
    showToast(`已批量拒绝 ${selectedIds.size} 条审核`, "success");
    setSelectedIds(new Set());
    setBatchRejectOpen(false);
    setRejectReason("");
  };

  const openBatchRejectModal = () => {
    setRejectReason("");
    setBatchRejectOpen(true);
  };

  const openRejectModal = (id: string) => {
    setRejectItemId(id);
    setRejectReason("");
    setRejectModalOpen(true);
  };

  const handleReject = () => {
    if (!currentUser || !rejectItemId) return;
    if (!rejectReason.trim()) {
      showToast("请填写拒绝原因", "warning");
      return;
    }
    rejectItem(rejectItemId, currentUser.id, rejectReason.trim());
    showToast("已拒绝该物品", "success");
    setRejectModalOpen(false);
    setRejectItemId(null);
    setRejectReason("");
  };

  if (!canAudit) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-dark-950 via-dark-900 to-dark-950">
      <div className="absolute inset-0 grid-bg opacity-30 pointer-events-none" />
      <div className="relative z-10 p-6 lg:p-8">
        <header className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">审核管理</h1>
              <p className="text-dark-400">
                管理物品发布审核，{isAdmin ? "可按部门筛选查看" : "仅可查看本部门"}待审核物品
              </p>
            </div>
            {isAdmin && (
              <div className="relative">
                <button
                  onClick={() => setShowDeptDropdown(!showDeptDropdown)}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl border border-white/10 bg-dark-800/50 text-white hover:bg-white/5 transition-colors"
                >
                  <Building2 className="w-4 h-4 text-dark-400" />
                  <span className="text-sm">{currentDeptName}</span>
                  <ChevronDown className="w-4 h-4 text-dark-400" />
                </button>
                {showDeptDropdown && (
                  <div className="absolute right-0 mt-2 w-56 rounded-xl border border-white/10 bg-dark-900/95 backdrop-blur-xl shadow-xl z-50 py-1">
                    <button
                      onClick={() => {
                        setSelectedDeptId("");
                        setShowDeptDropdown(false);
                        setSelectedIds(new Set());
                      }}
                      className={`w-full text-left px-4 py-2.5 text-sm transition-colors ${
                        selectedDeptId === ""
                          ? "text-primary-400 bg-primary-500/10"
                          : "text-dark-300 hover:bg-white/5 hover:text-white"
                      }`}
                    >
                      全部部门
                    </button>
                    {mockDepartments.map((dept) => (
                      <button
                        key={dept.id}
                        onClick={() => {
                          setSelectedDeptId(dept.id);
                          setShowDeptDropdown(false);
                          setSelectedIds(new Set());
                        }}
                        className={`w-full text-left px-4 py-2.5 text-sm transition-colors ${
                          selectedDeptId === dept.id
                            ? "text-primary-400 bg-primary-500/10"
                            : "text-dark-300 hover:bg-white/5 hover:text-white"
                        }`}
                      >
                        {dept.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </header>

        <div className="glass-card rounded-2xl p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <div className="flex gap-2">
              {tabs.map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => {
                    setActiveTab(tab.key);
                    setSelectedIds(new Set());
                  }}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    activeTab === tab.key
                      ? "bg-primary-500 text-white shadow-lg shadow-primary-500/30"
                      : "bg-white/5 text-dark-300 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {tab.label}
                  <span className="ml-2 text-xs opacity-70">
                    ({getTabCount(tab.key as ItemStatus)})
                  </span>
                </button>
              ))}
            </div>
            {activeTab === "pending" && selectedIds.size > 0 && (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setBatchConfirmOpen(true)}
                  className="btn-primary flex items-center gap-2"
                >
                  <CheckSquare className="w-4 h-4" />
                  批量通过 ({selectedIds.size})
                </button>
                <button
                  onClick={openBatchRejectModal}
                  className="btn-danger flex items-center gap-2"
                >
                  <XCircle className="w-4 h-4" />
                  批量拒绝 ({selectedIds.size})
                </button>
              </div>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10">
                  {activeTab === "pending" && (
                    <th className="text-left py-3 px-4">
                      <input
                        type="checkbox"
                        checked={selectedIds.size === filteredItems.length && filteredItems.length > 0}
                        onChange={handleSelectAll}
                        className="w-4 h-4 rounded border-white/20 bg-white/5"
                      />
                    </th>
                  )}
                  <th className="text-left py-3 px-4 text-xs font-medium text-dark-400 uppercase tracking-wider">
                    物品
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-dark-400 uppercase tracking-wider">
                    发布者
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-dark-400 uppercase tracking-wider">
                    部门
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-dark-400 uppercase tracking-wider">
                    发布时间
                  </th>
                  {activeTab === "pending" && (
                    <th className="text-left py-3 px-4 text-xs font-medium text-dark-400 uppercase tracking-wider">
                      剩余时间
                    </th>
                  )}
                  <th className="text-left py-3 px-4 text-xs font-medium text-dark-400 uppercase tracking-wider">
                    状态
                  </th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-dark-400 uppercase tracking-wider">
                    操作
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredItems.length === 0 ? (
                  <tr>
                    <td colSpan={activeTab === "pending" ? 8 : 7} className="py-12 text-center">
                      <div className="text-dark-500">
                        <Package className="w-12 h-12 mx-auto mb-3 opacity-30" />
                        <p>暂无数据</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredItems.map((item) => (
                    <AuditRow
                      key={item.id}
                      item={item}
                      activeTab={activeTab}
                      isSelected={selectedIds.has(item.id)}
                      isExpanded={expandedId === item.id}
                      onSelect={() => handleSelectOne(item.id)}
                      onToggleExpand={() => setExpandedId(expandedId === item.id ? null : item.id)}
                      onApprove={() => handleApprove(item.id)}
                      onReject={() => openRejectModal(item.id)}
                      getDeadline={getDeadline}
                    />
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <ConfirmDialog
        isOpen={batchConfirmOpen}
        onClose={() => setBatchConfirmOpen(false)}
        onConfirm={handleBatchApprove}
        title="批量通过确认"
        message={`确定要通过选中的 ${selectedIds.size} 条物品审核吗？`}
        confirmText="确认通过"
        type="primary"
      />

      <Modal
        isOpen={batchRejectOpen}
        onClose={() => setBatchRejectOpen(false)}
        title="批量拒绝审核"
        size="md"
        footer={
          <>
            <button
              onClick={() => setBatchRejectOpen(false)}
              className="rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-dark-300 transition-colors hover:bg-white/10 hover:text-white"
            >
              取消
            </button>
            <button
              onClick={handleBatchReject}
              className="rounded-lg bg-red-500 px-4 py-2 text-sm font-medium text-white hover:bg-red-600 shadow-lg shadow-red-500/30"
            >
              确认拒绝
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="flex items-center gap-2 p-3 rounded-lg bg-red-500/10 border border-red-500/20">
            <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
            <p className="text-sm text-red-300">即将拒绝 {selectedIds.size} 条物品审核，请填写拒绝原因，发布者将收到通知</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-dark-300 mb-2">
              拒绝原因 <span className="text-red-400">*</span>
            </label>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="请输入拒绝原因..."
              rows={4}
              className="w-full rounded-lg border border-white/10 bg-dark-800/50 px-4 py-3 text-sm text-white placeholder:text-dark-500 focus:border-red-500/50 focus:outline-none focus:ring-2 focus:ring-red-500/20"
            />
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={rejectModalOpen}
        onClose={() => setRejectModalOpen(false)}
        title="拒绝审核"
        size="md"
        footer={
          <>
            <button
              onClick={() => setRejectModalOpen(false)}
              className="rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-dark-300 transition-colors hover:bg-white/10 hover:text-white"
            >
              取消
            </button>
            <button
              onClick={handleReject}
              className="rounded-lg bg-red-500 px-4 py-2 text-sm font-medium text-white hover:bg-red-600 shadow-lg shadow-red-500/30"
            >
              确认拒绝
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="flex items-center gap-2 p-3 rounded-lg bg-red-500/10 border border-red-500/20">
            <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
            <p className="text-sm text-red-300">请填写拒绝原因，发布者将收到通知</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-dark-300 mb-2">
              拒绝原因 <span className="text-red-400">*</span>
            </label>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="请输入拒绝原因..."
              rows={4}
              className="w-full rounded-lg border border-white/10 bg-dark-800/50 px-4 py-3 text-sm text-white placeholder:text-dark-500 focus:border-red-500/50 focus:outline-none focus:ring-2 focus:ring-red-500/20"
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}

interface AuditRowProps {
  item: Item;
  activeTab: TabType;
  isSelected: boolean;
  isExpanded: boolean;
  onSelect: () => void;
  onToggleExpand: () => void;
  onApprove: () => void;
  onReject: () => void;
  getDeadline: (createdAt: string) => string;
}

function AuditRow({
  item,
  activeTab,
  isSelected,
  isExpanded,
  onSelect,
  onToggleExpand,
  onApprove,
  onReject,
  getDeadline,
}: AuditRowProps) {
  const publisher = mockUsers.find((u) => u.id === item.publisherId);
  const department = mockDepartments.find((d) => d.id === publisher?.departmentId);
  const deadline = getDeadline(item.createdAt);
  const timer = useTimer(deadline);

  const getAuditorName = (auditorId: string) => {
    const auditor = mockUsers.find((u) => u.id === auditorId);
    return auditor?.name ?? "系统";
  };

  const hasAuditLogs = item.auditLogs && item.auditLogs.length > 0;

  return (
    <>
      <tr className="border-b border-white/5 hover:bg-white/5 transition-colors">
        {activeTab === "pending" && (
          <td className="py-4 px-4">
            <input
              type="checkbox"
              checked={isSelected}
              onChange={onSelect}
              className="w-4 h-4 rounded border-white/20 bg-white/5"
            />
          </td>
        )}
        <td className="py-4 px-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-dark-800 overflow-hidden flex-shrink-0 border border-white/10">
              {item.images[0] ? (
                <img src={item.images[0]} alt={item.title} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Package className="w-5 h-5 text-dark-500" />
                </div>
              )}
            </div>
            <div>
              <p className="text-sm font-medium text-white truncate max-w-[200px]">{item.title}</p>
              <p className="text-xs text-dark-400">¥{item.price.toFixed(2)}</p>
            </div>
          </div>
        </td>
        <td className="py-4 px-4">
          <div className="flex items-center gap-2">
            {publisher?.avatar ? (
              <img src={publisher.avatar} alt="" className="w-6 h-6 rounded-full" />
            ) : (
              <div className="w-6 h-6 rounded-full bg-dark-700 flex items-center justify-center">
                <User className="w-3 h-3 text-dark-400" />
              </div>
            )}
            <span className="text-sm text-dark-200">{publisher?.name ?? "-"}</span>
          </div>
        </td>
        <td className="py-4 px-4">
          <div className="flex items-center gap-1.5 text-sm text-dark-300">
            <Building className="w-4 h-4 text-dark-500" />
            {department?.name ?? "-"}
          </div>
        </td>
        <td className="py-4 px-4">
          <div className="flex items-center gap-1.5 text-sm text-dark-300">
            <Calendar className="w-4 h-4 text-dark-500" />
            {formatDate(item.createdAt)}
          </div>
        </td>
        {activeTab === "pending" && (
          <td className="py-4 px-4">
            <div
              className={`flex items-center gap-1.5 text-sm font-mono ${
                timer.isExpired ? "text-green-400" : timer.hours < 6 ? "text-red-400" : "text-dark-200"
              }`}
            >
              <Clock className="w-4 h-4" />
              {timer.isExpired ? "已超时(自动通过)" : timer.formatted}
            </div>
          </td>
        )}
        <td className="py-4 px-4">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${
              ITEM_STATUS_COLORS[item.status as keyof typeof ITEM_STATUS_COLORS]
            }`}
          >
            {ITEM_STATUS_LABELS[item.status as keyof typeof ITEM_STATUS_LABELS]}
          </span>
          {item.auditComment && activeTab === "rejected" && (
            <p className="text-xs text-dark-400 mt-1 max-w-[180px] truncate" title={item.auditComment}>
              原因: {item.auditComment}
            </p>
          )}
        </td>
        <td className="py-4 px-4">
          <div className="flex items-center gap-2">
            {activeTab === "pending" && (
              <>
                <button
                  onClick={onApprove}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-green-500/10 text-green-400 border border-green-500/20 hover:bg-green-500/20 transition-colors"
                >
                  <CheckCircle className="w-3.5 h-3.5" />
                  通过
                </button>
                <button
                  onClick={onReject}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 transition-colors"
                >
                  <XCircle className="w-3.5 h-3.5" />
                  拒绝
                </button>
              </>
            )}
            {activeTab !== "pending" && hasAuditLogs && (
              <button
                onClick={onToggleExpand}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-primary-500/10 text-primary-400 border border-primary-500/20 hover:bg-primary-500/20 transition-colors"
              >
                <History className="w-3.5 h-3.5" />
                {isExpanded ? "收起" : "操作痕迹"}
                {isExpanded ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </button>
            )}
            {activeTab !== "pending" && !hasAuditLogs && (
              <span className="text-sm text-dark-500">-</span>
            )}
          </div>
        </td>
      </tr>
      {isExpanded && hasAuditLogs && (
        <tr className="bg-dark-800/30">
          <td colSpan={activeTab === "pending" ? 8 : 7} className="px-4 py-4">
            <div className="pl-4 border-l-2 border-primary-500/30">
              <div className="flex items-center gap-2 mb-3">
                <FileText className="w-4 h-4 text-primary-400" />
                <span className="text-sm font-medium text-white">操作痕迹</span>
              </div>
              <div className="space-y-3">
                {item.auditLogs?.map((log) => (
                  <div
                    key={log.id}
                    className="flex items-start gap-3 p-3 rounded-lg bg-dark-900/50 border border-white/5"
                  >
                    <div className="w-8 h-8 rounded-full bg-dark-700 flex items-center justify-center flex-shrink-0">
                      <User className="w-4 h-4 text-dark-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-medium text-white">
                          {getAuditorName(log.auditorId)}
                        </span>
                        <span
                          className={cn(
                            "text-xs px-2 py-0.5 rounded-full border",
                            log.status === "approved"
                              ? "bg-green-500/10 text-green-400 border-green-500/20"
                              : log.status === "rejected"
                              ? "bg-red-500/10 text-red-400 border-red-500/20"
                              : "bg-dark-600 text-dark-300 border-white/10"
                          )}
                        >
                          {log.status === "approved"
                            ? "审核通过"
                            : log.status === "rejected"
                            ? "审核拒绝"
                            : log.status}
                        </span>
                      </div>
                      {log.comment && (
                        <p className="text-sm text-dark-300 mb-1">
                          <span className="text-dark-500">备注：</span>
                          {log.comment}
                        </p>
                      )}
                      <p className="text-xs text-dark-500">
                        {formatDate(log.createdAt)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}
