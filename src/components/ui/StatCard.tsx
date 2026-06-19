import { type ReactNode } from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  trend?: string | number;
  trendUp?: boolean;
  gradientFrom: string;
  gradientTo: string;
}

export default function StatCard({
  title,
  value,
  icon,
  trend,
  trendUp,
  gradientFrom,
  gradientTo,
}: StatCardProps) {
  const hasTrend = trend !== undefined;

  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-dark-900/60 p-5 backdrop-blur-xl shadow-lg shadow-black/30">
      <div
        className={cn(
          'absolute -right-8 -top-8 h-32 w-32 rounded-full opacity-20 blur-3xl',
          `bg-gradient-to-br from-${gradientFrom} to-${gradientTo}`
        )}
      />
      <div className="relative flex items-start justify-between">
        <div className="space-y-3">
          <p className="text-sm font-medium text-dark-400">{title}</p>
          <p className="text-3xl font-bold text-white">{value}</p>
          {hasTrend && (
            <div
              className={cn(
                'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium',
                trendUp
                  ? 'bg-green-500/10 text-green-400'
                  : 'bg-red-500/10 text-red-400'
              )}
            >
              {trendUp ? (
                <TrendingUp className="h-3.5 w-3.5" />
              ) : (
                <TrendingDown className="h-3.5 w-3.5" />
              )}
              <span>{trend}</span>
            </div>
          )}
        </div>
        <div
          className={cn(
            'flex h-12 w-12 items-center justify-center rounded-xl text-white',
            `bg-gradient-to-br from-${gradientFrom} to-${gradientTo}`,
            'shadow-lg shadow-black/20'
          )}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}
