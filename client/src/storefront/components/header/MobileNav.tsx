import { Link } from 'react-router-dom';
import { getCategories } from '@/storefront/data';
import { useLiveCatalog } from '@/storefront/lib/liveCatalog';
import { CartIcon } from '@/storefront/components/icons';
import { SearchBar } from './SearchBar';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { selectAuthUser, selectIsAuthenticated, signOut } from '@/features/auth/authSlice';

const accountLinks: { label: string; to: string }[] = [
  { label: 'Orders', to: '/orders' },
  { label: 'Returns & Refunds', to: '/returns' },
  { label: 'Wishlist', to: '/wishlist' },
  { label: 'Track Order', to: '/track-order' },
  { label: 'Sell on Platform', to: '/admin' },
];

export interface MobileNavProps {
  open: boolean;
  onClose: () => void;
  onOpenCart: () => void;
}

export function MobileNav({ open, onClose, onOpenCart }: MobileNavProps) {
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectAuthUser);
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  // Re-read on live catalog updates so API-backed categories appear in the menu.
  useLiveCatalog();
  const categories = getCategories();

  if (!open) return null;

  const displayName = user?.name ?? user?.phone ?? null;

  return (
    <div className="animate-fade-in border-t border-surface-border bg-white lg:hidden">
      <div className="space-y-5 px-4 py-5 sm:px-6">
        <SearchBar />

        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">Categories</p>
          <div className="grid grid-cols-2 gap-1.5">
            {categories.map((category) => (
              <Link
                key={category.slug}
                to={`/category/${category.slug}`}
                onClick={onClose}
                className="rounded-lg border border-surface-border px-3 py-2 text-left text-sm font-medium text-slate-700 transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700"
              >
                {category.name}
              </Link>
            ))}
          </div>
        </div>

        <div className="border-t border-surface-border pt-5">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">Account</p>

          {isAuthenticated ? (
            <div className="mb-2 flex items-center justify-between rounded-lg bg-surface-muted px-3 py-2">
              <span className="truncate text-sm font-semibold text-slate-800">Hi, {displayName}</span>
              <button
                type="button"
                onClick={() => {
                  dispatch(signOut());
                  onClose();
                }}
                className="text-xs font-semibold text-rose-600"
              >
                Sign out
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              onClick={onClose}
              className="mb-2 block rounded-lg bg-brand-600 px-3 py-2 text-center text-sm font-semibold text-white transition hover:bg-brand-700"
            >
              Sign in
            </Link>
          )}

          <div className="grid grid-cols-2 gap-1.5">
            {accountLinks.map((link) => (
              <Link
                key={link.label}
                to={link.to}
                onClick={onClose}
                className="rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-700 transition hover:bg-slate-100"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            onClose();
            onOpenCart();
          }}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700"
        >
          <CartIcon className="h-5 w-5" />
          View cart
        </button>
      </div>
    </div>
  );
}
