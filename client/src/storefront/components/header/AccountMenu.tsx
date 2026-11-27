import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDownIcon, UserIcon } from '@/storefront/components/icons';
import { cn } from '@/lib/cn';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { selectAuthUser, selectIsAuthenticated, signOut } from '@/features/auth/authSlice';

const menuItems: { label: string; to: string }[] = [
  { label: 'Orders', to: '/orders' },
  { label: 'Track Order', to: '/track-order' },
  { label: 'Returns & Refunds', to: '/returns' },
  { label: 'Wishlist', to: '/wishlist' },
  { label: 'Sell on Platform', to: '/admin' },
];

export function AccountMenu() {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectAuthUser);
  const isAuthenticated = useAppSelector(selectIsAuthenticated);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const displayName = user?.name ?? user?.phone ?? null;

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
        className="inline-flex h-10 items-center gap-2 rounded-lg px-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-200"
      >
        <UserIcon className="h-5 w-5" />
        <span className="hidden lg:inline">{isAuthenticated ? displayName : 'Account'}</span>
        <ChevronDownIcon className={cn('hidden h-4 w-4 transition-transform lg:block', open && 'rotate-180')} />
      </button>

      {open ? (
        <div
          role="menu"
          className="absolute right-0 top-full z-50 mt-2 w-60 animate-fade-in overflow-hidden rounded-xl border border-surface-border bg-white shadow-lift"
        >
          <div className="border-b border-surface-border bg-surface-muted px-4 py-3">
            {isAuthenticated ? (
              <>
                <p className="truncate text-sm font-semibold text-slate-900">Hi, {displayName}</p>
                <p className="text-xs text-slate-500">Signed in</p>
              </>
            ) : (
              <>
                <p className="text-sm font-semibold text-slate-900">Hi there</p>
                <p className="text-xs text-slate-500">Sign in for faster checkout</p>
              </>
            )}
          </div>

          {!isAuthenticated ? (
            <div className="border-b border-surface-border p-1.5">
              <Link
                role="menuitem"
                to="/login"
                onClick={() => setOpen(false)}
                className="block rounded-lg bg-brand-600 px-3 py-2 text-center text-sm font-semibold text-white transition hover:bg-brand-700"
              >
                Sign in
              </Link>
            </div>
          ) : null}

          <ul className="p-1.5">
            {menuItems.map((link) => (
              <li key={link.label}>
                <Link
                  role="menuitem"
                  to={link.to}
                  onClick={() => setOpen(false)}
                  className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 focus:outline-none focus-visible:bg-slate-100"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          {isAuthenticated ? (
            <div className="border-t border-surface-border p-1.5">
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  dispatch(signOut());
                  setOpen(false);
                }}
                className="block w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-rose-600 transition hover:bg-rose-50"
              >
                Sign out
              </button>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
