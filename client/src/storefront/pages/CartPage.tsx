import { Link } from 'react-router-dom';
import { formatCurrency } from '@/lib/format';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import {
  clearCart,
  decrementQuantity,
  incrementQuantity,
  removeFromCart,
  selectCartItems,
} from '@/features/cart/cartSlice';
import { roundCurrency, shippingFor } from '@/storefront/lib/pricing';
import { getProductById } from '@/storefront/data';
import {
  ArrowLeftIcon,
  CartIcon,
  MinusIcon,
  PlusIcon,
  StoreIcon,
  TrashIcon,
  TruckIcon,
} from '@/storefront/components/icons';

export function CartPage() {
  const dispatch = useAppDispatch();
  const items = useAppSelector(selectCartItems);

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white text-slate-400 shadow-card">
          <CartIcon className="h-8 w-8" />
        </span>
        <h1 className="mt-5 text-2xl font-bold text-slate-900">Your cart is empty</h1>
        <p className="mt-2 text-sm text-slate-500">
          Browse the marketplace and add products from your favourite vendors.
        </p>
        <Link
          to="/shop"
          className="mt-6 inline-flex h-11 items-center rounded-lg bg-brand-600 px-5 text-sm font-semibold text-white transition hover:bg-brand-700"
        >
          Start shopping
        </Link>
      </div>
    );
  }

  const groups = items.reduce<Record<string, typeof items>>((acc, item) => {
    if (!acc[item.vendorId]) acc[item.vendorId] = [];
    acc[item.vendorId].push(item);
    return acc;
  }, {});

  const itemsTotal = roundCurrency(
    items.reduce((sum, item) => sum + item.price * item.quantity, 0),
  );
  const shippingTotal = roundCurrency(
    Object.values(groups).reduce((sum, groupItems) => {
      const vendorSubtotal = groupItems.reduce((s, item) => s + item.price * item.quantity, 0);
      return sum + shippingFor(vendorSubtotal);
    }, 0),
  );
  const grandTotal = roundCurrency(itemsTotal + shippingTotal);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <nav aria-label="Breadcrumb" className="mb-4 text-xs text-slate-500">
        <Link to="/" className="transition hover:text-brand-700">
          Home
        </Link>
        <span className="mx-1.5">/</span>
        <span className="font-medium text-slate-700">Cart</span>
      </nav>

      <div className="mb-6 flex items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          Shopping cart
        </h1>
        <button
          type="button"
          onClick={() => dispatch(clearCart())}
          className="text-sm font-semibold text-slate-400 transition hover:text-rose-600"
        >
          Clear cart
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          {Object.entries(groups).map(([vendorId, vendorItems]) => {
            const vendorSubtotal = roundCurrency(
              vendorItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
            );
            const shipping = shippingFor(vendorSubtotal);
            return (
              <div key={vendorId} className="overflow-hidden rounded-2xl border border-surface-border bg-white">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-surface-border bg-surface-muted px-4 py-3">
                  <p className="inline-flex items-center gap-2 text-sm font-bold text-slate-800">
                    <StoreIcon className="h-4 w-4 text-brand-600" />
                    {vendorItems[0].vendorName}
                  </p>
                  <p className="inline-flex items-center gap-2 text-xs text-slate-500">
                    <TruckIcon className="h-4 w-4 text-slate-400" />
                    {shipping === 0 ? 'Free delivery' : `Shipping ${formatCurrency(shipping)}`}
                  </p>
                </div>

                <ul className="divide-y divide-surface-border">
                  {vendorItems.map((item) => {
                    const productSlug = getProductById(item.productId)?.slug ?? item.productId;
                    return (
                    <li key={item.lineId} className="flex gap-4 p-4">
                      <Link to={`/product/${productSlug}`} className="shrink-0">
                        <img
                          src={item.image}
                          alt=""
                          className="h-20 w-20 rounded-lg border border-surface-border object-cover"
                        />
                      </Link>
                      <div className="flex min-w-0 flex-1 flex-col">
                        <div className="flex items-start justify-between gap-3">
                          <p className="line-clamp-2 text-sm font-semibold text-slate-900">
                            {item.title}
                          </p>
                          <p className="shrink-0 text-sm font-bold text-slate-900">
                            {formatCurrency(item.price * item.quantity)}
                          </p>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {formatCurrency(item.price)} each
                        </p>

                        <div className="mt-auto flex items-center justify-between pt-3">
                          <div className="inline-flex items-center rounded-lg border border-surface-border">
                            <button
                              type="button"
                              onClick={() => dispatch(decrementQuantity(item.lineId))}
                              aria-label={`Decrease quantity of ${item.title}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-l-lg text-slate-600 transition hover:bg-slate-100"
                            >
                              <MinusIcon className="h-4 w-4" />
                            </button>
                            <span className="w-9 text-center text-sm font-semibold text-slate-900">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => dispatch(incrementQuantity(item.lineId))}
                              aria-label={`Increase quantity of ${item.title}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-r-lg text-slate-600 transition hover:bg-slate-100"
                            >
                              <PlusIcon className="h-4 w-4" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => dispatch(removeFromCart(item.lineId))}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 transition hover:text-rose-600"
                          >
                            <TrashIcon className="h-4 w-4" /> Remove
                          </button>
                        </div>
                      </div>
                    </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}

          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 transition hover:text-brand-700"
          >
            <ArrowLeftIcon className="h-4 w-4" /> Continue shopping
          </Link>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-surface-border bg-white p-5">
            <h2 className="text-base font-bold text-slate-900">Order summary</h2>
            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex items-center justify-between text-slate-600">
                <dt>Items subtotal</dt>
                <dd className="font-semibold text-slate-900">{formatCurrency(itemsTotal)}</dd>
              </div>
              <div className="flex items-center justify-between text-slate-600">
                <dt>Shipping ({Object.keys(groups).length} vendors)</dt>
                <dd className="font-semibold text-slate-900">
                  {shippingTotal === 0 ? 'Free' : formatCurrency(shippingTotal)}
                </dd>
              </div>
              <div className="flex items-center justify-between border-t border-surface-border pt-3 text-base">
                <dt className="font-semibold text-slate-900">Total</dt>
                <dd className="font-extrabold text-slate-900">{formatCurrency(grandTotal)}</dd>
              </div>
            </dl>

            <Link
              to="/checkout"
              className="mt-5 inline-flex h-12 w-full items-center justify-center rounded-lg bg-accent-500 text-sm font-bold text-white transition hover:bg-accent-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-300"
            >
              Proceed to Checkout
            </Link>
            <p className="mt-3 text-center text-xs text-slate-400">
              Taxes calculated at checkout · Secure payment
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
