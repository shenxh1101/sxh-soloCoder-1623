import { useState } from 'react';
import { Star, StarHalf } from 'lucide-react';
import { cn } from '@/lib/utils';

type StarRatingSize = 'sm' | 'md' | 'lg';

interface StarRatingProps {
  value: number;
  onChange?: (value: number) => void;
  readonly?: boolean;
  size?: StarRatingSize;
}

const sizeClasses: Record<StarRatingSize, { star: string; gap: string }> = {
  sm: { star: 'h-4 w-4', gap: 'gap-0.5' },
  md: { star: 'h-5 w-5', gap: 'gap-1' },
  lg: { star: 'h-7 w-7', gap: 'gap-1.5' },
};

export default function StarRating({
  value,
  onChange,
  readonly = false,
  size = 'md',
}: StarRatingProps) {
  const [hoverValue, setHoverValue] = useState<number | null>(null);
  const displayValue = hoverValue ?? value;
  const classes = sizeClasses[size];

  const handleClick = (rating: number) => {
    if (readonly || !onChange) return;
    onChange(rating);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>, starIndex: number) => {
    if (readonly || !onChange) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const isHalf = x < rect.width / 2;
    setHoverValue(isHalf ? starIndex - 0.5 : starIndex);
  };

  const handleMouseLeave = () => {
    if (readonly || !onChange) return;
    setHoverValue(null);
  };

  return (
    <div
      className={cn('flex items-center', classes.gap, !readonly && onChange && 'cursor-pointer')}
      onMouseLeave={handleMouseLeave}
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = displayValue >= star;
        const halfFilled = !filled && displayValue >= star - 0.5;

        return (
          <div
            key={star}
            className="relative"
            onClick={() => handleClick(star)}
            onMouseMove={(e) => handleMouseMove(e, star)}
          >
            <Star
              className={cn(
                classes.star,
                'transition-colors',
                filled || halfFilled ? 'fill-yellow-400 text-yellow-400' : 'text-dark-500',
                !readonly && onChange && 'hover:scale-110'
              )}
            />
            {halfFilled && (
              <div className="absolute left-0 top-0 overflow-hidden w-1/2">
                <StarHalf className={cn(classes.star, 'fill-yellow-400 text-yellow-400')} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
