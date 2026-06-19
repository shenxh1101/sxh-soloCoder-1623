import { useState, useEffect, useCallback, useRef } from "react";

interface UseAutoRefreshResult {
  lastRefresh: Date;
  refreshCount: number;
  triggerRefresh: () => void;
}

export function useAutoRefresh(
  callback: () => void,
  interval: number = 10000
): UseAutoRefreshResult {
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());
  const [refreshCount, setRefreshCount] = useState<number>(0);
  const callbackRef = useRef(callback);

  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  const triggerRefresh = useCallback(() => {
    callbackRef.current();
    setLastRefresh(new Date());
    setRefreshCount((prev) => prev + 1);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      triggerRefresh();
    }, interval);

    return () => {
      clearInterval(timer);
    };
  }, [interval, triggerRefresh]);

  return {
    lastRefresh,
    refreshCount,
    triggerRefresh,
  };
}
