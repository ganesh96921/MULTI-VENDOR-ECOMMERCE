import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import type { CartItem } from '@/storefront/types';
import { formatCurrency } from '@/lib/format';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import {
  clearCart,
  decrementQuantity,
  incrementQuantity,
  removeFromCart,
  selectCartItems,
  selectCartCount,
  selectCartSubtotal,
} from '@/features/cart/cartSlice';
import { CartIcon, CloseIcon, MinusIcon, PlusIcon, TrashIcon } from '@/storefront/components/icons';

export interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function CartDrawer({ open, onClose }: CartDrawerProps) {
  const dispatch = useAppDispatch();
  const items = useAppSelector(selectCartItems);
  const count = useAppSelector(selectCartCount);
  const subtotal = useAppSelector(selectCartSubtotal);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const groups = items.reduce<Record<string, CartItem[]>>((acc, item) => {
    if (!acc[item.vendorName]) acc[item.vendorName] = [];
    acc[item.vendorName].push(item);
    return acc;
  }, {});

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="presentation">
      <div className="absolute inset-0 animate-fade-in bg-slate-900/50" onMouseDown={onClose} />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
        className="relative flex h-full w-full max-w-md animate-drawer-in flex-col bg-white shadow-xl"
      >
        <header className="flex items-center justify-between border-b border-surface-border px-5 py-4">
          <div className="flex items-center gap-2">
            <CartIcon className="h-5 w-5 text-brand-600" />
            <h2 className="text-base font-bold text-slate-900">Your cart</h2>
            <span className="rounded-full bg-brand-50 px-2 py-0.5 text-xs font-semibold text-brand-700">
              {count} {count === 1 ? 'item' : 'items'}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-200"
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        </header>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-surface-muted text-slate-400">
              <CartIcon className="h-8 w-8" />
            </span>
            <div>
              <p className="text-sm font-semibold text-slate-800">Your cart is empty</p>
              <p className="mt-1 text-sm text-slate-500">Add products to see them here.</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-200"
            >
              Continue shopping
            </button>
          </div>
        ) : (
          <>
            <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
              {Object.entries(groups).map(([vendorName, vendorItems]) => {
                const vendorTotal = vendorItems.reduce(
                  (sum, item) => sum + item.price * item.quantity,
                  0,
                );
                return (
                  <div key={vendorName} className="overflow-hidden rounded-xl border border-surface-border">
                    <div className="flex items-center justify-between gap-3 border-b border-surface-border bg-surface-muted px-3 py-2">
                      <p className="truncate text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Sold by {vendorName}
                      </p>
                      <p className="shrink-0 text-xs font-semibold text-slate-700">
                        {formatCurrency(vendorTotal)}
                      </p>
                    </div>

                    <ul className="divide-y divide-surface-border">
                      {vendorItems.map((item) => (
                        <li key={item.lineId} className="flex gap-3 p-3">
                          <img
                            src={item.image}
                            alt=""
                            className="h-16 w-16 shrink-0 rounded-lg border border-surface-border object-cover"
                          />
                          <div className="flex min-w-0 flex-1 flex-col">
                            <p className="line-clamp-2 text-sm font-semibold text-slate-900">
                              {item.title}
                            </p>
                            <p className="mt-0.5 text-sm font-bold text-slate-900">
                              {formatCurrency(item.price)}
                            </p>
                            <div className="mt-2 flex items-center justify-between">
                              <div className="inline-flex items-center rounded-lg border border-surface-border">
                                <button
                                  type="button"
                                  onClick={() => dispatch(decrementQuantity(item.lineId))}
                                  aria-label={`Decrease quantity of ${item.title}`}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-l-lg text-slate-600 transition hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-200"
                                >
                                  <MinusIcon className="h-4 w-4" />
                                </button>
                                <span className="w-8 text-center text-sm font-semibold text-slate-900">
                                  {item.quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => dispatch(incrementQuantity(item.lineId))}
                                  aria-label={`Increase quantity of ${item.title}`}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-r-lg text-slate-600 transition hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-200"
                                >
                                  <PlusIcon className="h-4 w-4" />
                                </button>
                              </div>
                              <button
                                type="button"
                                onClick={() => dispatch(removeFromCart(item.lineId))}
                                aria-label={`Remove ${item.title} from cart`}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-200"
                              >
                                <TrashIcon className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}

              <button
                type="button"
                onClick={() => dispatch(clearCart())}
                className="w-full rounded-lg py-2 text-xs font-semibold text-slate-400 transition hover:text-rose-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-200"
              >
                Clear cart
              </button>
            </div>

            <footer className="space-y-3 border-t border-surface-border px-5 py-4">
              <div className="space-y-1.5 text-sm">
                <div className="flex items-center justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span className="font-semibold text-slate-900">{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex items-center justify-between text-slate-600">
                  <span>Shipping</span>
                  <span className="font-medium text-slate-500">Calculated at checkout</span>
                </div>
                <div className="flex items-center justify-between border-t border-surface-border pt-2 text-base">
                  <span className="font-semibold text-slate-900">Total</span>
                  <span className="font-bold text-slate-900">{formatCurrency(subtotal)}</span>
                </div>
              </div>

              <Link
                to="/checkout"
                onClick={onClose}
                className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-accent-500 text-sm font-semibold text-white transition hover:bg-accent-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-300"
              >
                Proceed to Checkout
              </Link>
              <Link
                to="/cart"
                onClick={onClose}
                className="inline-flex h-10 w-full items-center justify-center rounded-lg border border-surface-border text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-200"
              >
                View full cart
              </Link>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}
