import { cn } from '@/lib/utils';
import {
  ITEM_STATUS_COLORS,
  ITEM_STATUS_LABELS,
  TRANSACTION_STATUS_COLORS,
  TRANSACTION_STATUS_LABELS,
} from '../../utils/constants';

type StatusBadgeType = 'item' | 'transaction';

interface StatusBadgeProps {
  status: string;
  type?: StatusBadgeType;
}

const dotColorMap: Record<string, string> = {
  'bg-yellow-500/20': 'bg-yellow-400',
  'bg-green-500/20': 'bg-green-400',
  'bg-red-500/20': 'bg-red-400',
  'bg-blue-500/20': 'bg-blue-400',
  'bg-gray-500/20': 'bg-gray-400',
};

export default function StatusBadge({ status, type = 'item' }: StatusBadgeProps) {
  const labels = type === 'item' ? ITEM_STATUS_LABELS : TRANSACTION_STATUS_LABELS;
  const colors = type === 'item' ? ITEM_STATUS_COLORS : TRANSACTION_STATUS_COLORS;

  const label = labels[status as keyof typeof labels] || status;
  const colorClass = colors[status as keyof typeof colors] || colors.pending;

  const bgClass = colorClass.split(' ').find((c) => c.startsWith('bg-')) || '';
  const dotColor = dotColorMap[bgClass] || 'bg-dark-400';

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium',
        colorClass
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full', dotColor)} />
      {label}
    </span>
  );
}
