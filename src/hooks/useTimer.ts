import { useState, useEffect, useMemo } from "react";

interface UseTimerResult {
  hours: number;
  minutes: number;
  seconds: number;
  isExpired: boolean;
  formatted: string;
}

function padZero(num: number): string {
  return num.toString().padStart(2, "0");
}

export function useTimer(deadline: string): UseTimerResult {
  const [now, setNow] = useState<Date>(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000);

    return () => {
      clearInterval(timer);
    };
  }, []);

  return useMemo(() => {
    const target = new Date(deadline);
    const diffMs = target.getTime() - now.getTime();

    if (diffMs <= 0) {
      return {
        hours: 0,
        minutes: 0,
        seconds: 0,
        isExpired: true,
        formatted: "00:00:00",
      };
    }

    const diffSec = Math.floor(diffMs / 1000);
    const hours = Math.floor(diffSec / 3600);
    const minutes = Math.floor((diffSec % 3600) / 60);
    const seconds = diffSec % 60;

    return {
      hours,
      minutes,
      seconds,
      isExpired: false,
      formatted: `${padZero(hours)}:${padZero(minutes)}:${padZero(seconds)}`,
    };
  }, [deadline, now]);
}
