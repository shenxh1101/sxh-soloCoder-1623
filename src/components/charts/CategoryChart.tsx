import { useEffect, useState } from "react";
import { TrendingUp } from "lucide-react";

interface CategoryData {
  categoryName: string;
  count: number;
}

interface CategoryChartProps {
  data: CategoryData[];
}

export default function CategoryChart({ data }: CategoryChartProps) {
  const [animated, setAnimated] = useState(false);

  const sortedData = [...data].sort((a, b) => b.count - a.count);
  const maxCount = Math.max(...sortedData.map((d) => d.count), 1);

  const gradients = [
    "from-primary-600 to-primary-400",
    "from-primary-500 to-accent-400",
    "from-accent-500 to-accent-400",
    "from-primary-700 to-primary-500",
    "from-accent-600 to-primary-500",
    "from-primary-500 to-primary-300",
  ];

  useEffect(() => {
    const timer = setTimeout(() => setAnimated(true), 100);
    return () => clearTimeout(timer);
  }, [data]);

  return (
    <div className="glass-card rounded-2xl p-6 h-full">
      <div className="flex items-center justify-between mb-6">
        <h3 className="card-title flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-primary-400" />
          热门分类
        </h3>
        <span className="text-xs text-dark-400">共 {sortedData.length} 个分类</span>
      </div>

      <div className="space-y-4">
        {sortedData.map((item, index) => {
          const percentage = (item.count / maxCount) * 100;
          const gradient = gradients[index % gradients.length];

          return (
            <div key={item.categoryName} className="group">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-sm font-medium text-dark-200 group-hover:text-white transition-colors">
                  {item.categoryName}
                </span>
                <span className="text-sm font-mono font-bold text-dark-300 group-hover:text-primary-400 transition-colors">
                  {item.count}
                </span>
              </div>
              <div className="relative h-8 bg-dark-900/50 rounded-lg overflow-hidden border border-white/5">
                <div
                  className={`absolute inset-y-0 left-0 bg-gradient-to-r ${gradient} rounded-lg transition-all duration-700 ease-out flex items-center justify-end pr-3`}
                  style={{
                    width: animated ? `${percentage}%` : "0%",
                    transitionDelay: `${index * 80}ms`,
                  }}
                >
                  {percentage > 20 && (
                    <span className="text-xs font-bold text-white/90 font-mono opacity-0 group-hover:opacity-100 transition-opacity">
                      {item.count}
                    </span>
                  )}
                </div>
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
