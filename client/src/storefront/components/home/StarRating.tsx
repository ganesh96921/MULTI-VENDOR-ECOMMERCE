import { cn } from '@/lib/cn';
import { StarIcon } from '@/storefront/components/icons';

export interface StarRatingProps {
  value: number;
  className?: string;
}

const STARS = [0, 1, 2, 3, 4];

export function StarRating({ value, className }: StarRatingProps) {
  const clamped = Math.max(0, Math.min(5, value));
  const percent = (clamped / 5) * 100;

  return (
    <span
      role="img"
      aria-label={`${clamped.toFixed(1)} out of 5 stars`}
      className={cn('relative inline-flex', className)}
    >
      <span className="flex text-slate-200">
        {STARS.map((star) => (
          <StarIcon key={star} filled className="h-4 w-4" />
        ))}
      </span>
      <span
        className="absolute left-0 top-0 flex h-4 overflow-hidden text-amber-400"
        style={{ width: `${percent}%` }}
      >
        {STARS.map((star) => (
          <StarIcon key={star} filled className="h-4 w-4 shrink-0" />
        ))}
      </span>
    </span>
  );
}
