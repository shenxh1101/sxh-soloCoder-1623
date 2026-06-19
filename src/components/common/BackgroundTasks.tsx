import { useEffect, useRef } from "react";
import { useItemStore } from "@/store/useItemStore";
import { useConfigStore } from "@/store/useConfigStore";
import { useNotificationStore } from "@/store/useNotificationStore";
import { BACKGROUND_TASK_INTERVAL } from "@/utils/constants";

export default function BackgroundTasks() {
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const runTasks = () => {
      const { autoApproveExpiredItems, cleanupExpiredItems, items } =
        useItemStore.getState();
      const { addNotification } = useNotificationStore.getState();

      const approvedIds = autoApproveExpiredItems();
      if (approvedIds.length > 0) {
        approvedIds.forEach((id) => {
          const item = useItemStore.getState().getItem(id);
          if (item) {
            addNotification({
              userId: item.publisherId,
              type: "audit",
              title: "物品自动审核通过",
              content: `您发布的「${item.title}」因超过审核时限已自动通过，现已上架。`,
              relatedId: id,
            });
          }
        });
      }

      const cleanedIds = cleanupExpiredItems();
      if (cleanedIds.length > 0) {
        cleanedIds.forEach((id) => {
          const item = useItemStore.getState().getItem(id);
          if (item) {
            addNotification({
              userId: item.publisherId,
              type: "cleanup",
              title: "物品已自动清理",
              content: `您发布的「${item.title}」因超过${useConfigStore.getState().tradeRules.cleanupDays}天未成交，已被系统自动清理。`,
              relatedId: id,
            });
          }
        });
      }
    };

    runTasks();

    intervalRef.current = setInterval(runTasks, BACKGROUND_TASK_INTERVAL);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  return null;
}
