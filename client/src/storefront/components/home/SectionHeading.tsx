import { Link } from 'react-router-dom';
import { ArrowRightIcon } from '@/storefront/components/icons';

export interface SectionHeadingProps {
  title: string;
  subtitle?: string;
  viewAllHref?: string;
  viewAllLabel?: string;
}

export function SectionHeading({
  title,
  subtitle,
  viewAllHref,
  viewAllLabel = 'View all',
}: SectionHeadingProps) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">{title}</h2>
        {subtitle ? <p className="mt-1 text-sm text-slate-500">{subtitle}</p> : null}
      </div>
      {viewAllHref ? (
        <Link
          to={viewAllHref}
          className="group inline-flex shrink-0 items-center gap-1 rounded text-sm font-semibold text-brand-600 transition-colors hover:text-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-200"
        >
          {viewAllLabel}
          <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      ) : null}
    </div>
  );
}
