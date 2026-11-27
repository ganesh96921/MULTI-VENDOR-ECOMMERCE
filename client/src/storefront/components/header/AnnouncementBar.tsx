import { Link } from 'react-router-dom';
import { GlobeIcon, TruckIcon } from '@/storefront/components/icons';

const utilityLinks: { label: string; to: string }[] = [
  { label: 'Sell on Platform', to: '/admin' },
  { label: 'Track Order', to: '/track-order' },
  { label: 'Orders', to: '/orders' },
];

export function AnnouncementBar() {
  return (
    <div className="bg-brand-700 text-white">
      <div className="mx-auto flex h-9 w-full max-w-7xl items-center justify-between gap-4 px-4 text-xs sm:px-6 lg:px-8">
        <p className="flex min-w-0 items-center gap-1.5 font-medium">
          <TruckIcon className="h-4 w-4 shrink-0" />
          <span className="truncate">Free shipping over $49 · New deals added daily</span>
        </p>

        <div className="hidden items-center gap-5 sm:flex">
          {utilityLinks.map((link) => (
            <Link
              key={link.label}
              to={link.to}
              className="font-medium text-white/85 transition hover:text-white focus:outline-none focus-visible:underline"
            >
              {link.label}
            </Link>
          ))}
        </div>

        <button
          type="button"
          className="hidden items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 font-medium text-white/90 transition hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60 sm:inline-flex"
        >
          <GlobeIcon className="h-3.5 w-3.5" />
          USD / EN
        </button>
      </div>
    </div>
  );
}
