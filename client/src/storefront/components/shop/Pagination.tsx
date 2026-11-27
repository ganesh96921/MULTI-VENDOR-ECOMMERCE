import { cn } from '@/lib/cn';
import { ChevronLeftIcon, ChevronRightIcon } from '@/storefront/components/icons';

export interface PaginationProps {
  page: number;
  pageCount: number;
  onChange: (page: number) => void;
}

/** Compact numeric pager with windowing so long result sets stay readable. */
export function Pagination({ page, pageCount, onChange }: PaginationProps) {
  if (pageCount <= 1) return null;

  const windowSize = 2;
  const pages: number[] = [];
  for (let candidate = 1; candidate <= pageCount; candidate += 1) {
    if (
      candidate === 1 ||
      candidate === pageCount ||
      Math.abs(candidate - page) <= windowSize
    ) {
      pages.push(candidate);
    }
  }

  const withGaps: Array<number | 'gap'> = [];
  pages.forEach((value, index) => {
    if (index > 0 && value - pages[index - 1] > 1) {
      withGaps.push('gap');
    }
    withGaps.push(value);
  });

  const buttonBase =
    'inline-flex h-9 min-w-9 items-center justify-center rounded-lg border px-2 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-200';

  return (
    <nav aria-label="Pagination" className="flex items-center justify-center gap-1.5">
      <button
        type="button"
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
        aria-label="Previous page"
        className={cn(
          buttonBase,
          'border-surface-border text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40',
        )}
      >
        <ChevronLeftIcon className="h-4 w-4" />
      </button>

      {withGaps.map((entry, index) =>
        entry === 'gap' ? (
          <span key={`gap-${index}`} className="px-1 text-slate-400">
            …
          </span>
        ) : (
          <button
            key={entry}
            type="button"
            onClick={() => onChange(entry)}
            aria-current={entry === page ? 'page' : undefined}
            className={cn(
              buttonBase,
              entry === page
                ? 'border-brand-600 bg-brand-600 text-white'
                : 'border-surface-border text-slate-600 hover:bg-slate-50',
            )}
          >
            {entry}
          </button>
        ),
      )}

      <button
        type="button"
        onClick={() => onChange(page + 1)}
        disabled={page >= pageCount}
        aria-label="Next page"
        className={cn(
          buttonBase,
          'border-surface-border text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40',
        )}
      >
        <ChevronRightIcon className="h-4 w-4" />
      </button>
    </nav>
  );
}
