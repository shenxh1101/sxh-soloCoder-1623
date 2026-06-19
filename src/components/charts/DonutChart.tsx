import { useEffect, useState, useRef } from "react";
import { PieChart } from "lucide-react";

interface DonutChartProps {
  value: number;
  size?: number;
  label?: string;
}

export default function DonutChart({ value, size = 220, label = "成交率" }: DonutChartProps) {
  const [animatedValue, setAnimatedValue] = useState(0);
  const clampedValue = Math.max(0, Math.min(1, value));
  const startValueRef = useRef(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      const startTime = Date.now();
      const startValue = startValueRef.current;
      const duration = 1000;

      const animate = () => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const easeOut = 1 - Math.pow(1 - progress, 3);
        const current = startValue + (clampedValue - startValue) * easeOut;
        setAnimatedValue(current);
        startValueRef.current = current;

        if (progress < 1) {
          requestAnimationFrame(animate);
        }
      };

      requestAnimationFrame(animate);
    }, 100);

    return () => clearTimeout(timer);
  }, [clampedValue]);

  const strokeWidth = 18;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - animatedValue);
  const percentage = Math.round(animatedValue * 100);

  const gradientId = `donut-gradient-${label.replace(/\s+/g, "-")}`;

  return (
    <div className="glass-card rounded-2xl p-6 h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <h3 className="card-title flex items-center gap-2">
          <PieChart className="w-5 h-5 text-accent-400" />
          {label}
        </h3>
      </div>

      <div className="flex-1 flex items-center justify-center">
        <div className="relative" style={{ width: size, height: size }}>
          <svg width={size} height={size} className="transform -rotate-90">
            <defs>
              <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#3b82f6" />
                <stop offset="50%" stopColor="#8b5cf6" />
                <stop offset="100%" stopColor="#f97316" />
              </linearGradient>
              <filter id={`${gradientId}-glow`}>
                <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                <feMerge>
                  <feMergeNode in="coloredBlur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke="rgba(30, 41, 59, 0.8)"
              strokeWidth={strokeWidth}
            />

            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={`url(#${gradientId})`}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              style={{
                transition: "stroke-dashoffset 0.1s linear",
                filter: `url(#${gradientId}-glow)`,
              }}
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-5xl font-bold font-mono bg-gradient-to-r from-primary-400 via-purple-400 to-accent-400 bg-clip-text text-transparent">
              {percentage}
            </span>
            <span className="text-2xl font-semibold text-dark-300 mt-1">%</span>
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 text-center">
        <div className="bg-dark-900/40 rounded-xl py-2.5 px-3 border border-white/5">
          <p className="text-xs text-dark-400 mb-0.5">完成</p>
          <p className="text-lg font-bold text-green-400 font-mono">
            {Math.round(clampedValue * 100)}%
          </p>
        </div>
        <div className="bg-dark-900/40 rounded-xl py-2.5 px-3 border border-white/5">
          <p className="text-xs text-dark-400 mb-0.5">待提升</p>
          <p className="text-lg font-bold text-yellow-400 font-mono">
            {Math.round((1 - clampedValue) * 100)}%
          </p>
        </div>
      </div>
    </div>
  );
}
