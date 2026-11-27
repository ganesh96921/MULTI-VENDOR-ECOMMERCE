import { Link } from 'react-router-dom';
import type { Category } from '@/storefront/types';
import { generatedImage } from '@/storefront/lib/images';
import { cn } from '@/lib/cn';

export interface CategoryPillsProps {
  categories: Category[];
  loading?: boolean;
}

const scrollRowClasses =
  '-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden';

function PillSkeleton() {
  return (
    <div className="flex w-[88px] shrink-0 flex-col items-center gap-2 p-2">
      <div className="h-16 w-16 animate-pulse rounded-full bg-slate-200" />
      <div className="h-3 w-14 animate-pulse rounded-full bg-slate-200" />
    </div>
  );
}

export function CategoryPills({ categories, loading = false }: CategoryPillsProps) {
  if (loading) {
    return (
      <div className={scrollRowClasses}>
        {Array.from({ length: 9 }).map((_, index) => (
          <PillSkeleton key={index} />
        ))}
      </div>
    );
  }

  return (
    <div className={scrollRowClasses}>
      <Link
        to="/shop"
        className="flex w-[88px] shrink-0 snap-start flex-col items-center gap-2 rounded-2xl border border-transparent p-2 transition hover:-translate-y-0.5 hover:border-surface-border hover:bg-white hover:shadow-card focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-200"
      >
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-white ring-2 ring-white">
          <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden="true">
            <path
              d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
          </svg>
        </span>
        <span className="text-center text-xs font-semibold text-slate-700">All</span>
      </Link>

      {categories.map((category) => (
        <Link
          key={category.slug}
          to={`/category/${category.slug}`}
          className={cn(
            'flex w-[88px] shrink-0 snap-start flex-col items-center gap-2 rounded-2xl border border-transparent p-2 transition',
            'hover:-translate-y-0.5 hover:border-surface-border hover:bg-white hover:shadow-card',
            'focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-200',
          )}
        >
          <img
            src={generatedImage(category.imagePrompt)}
            alt=""
            loading="lazy"
            className="h-16 w-16 rounded-full object-cover ring-2 ring-white"
          />
          <span className="line-clamp-1 text-center text-xs font-semibold text-slate-700">
            {category.name}
          </span>
        </Link>
      ))}
    </div>
  );
}
