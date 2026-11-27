import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { formatCurrency, formatDateTime } from '@/lib/format';
import { cn } from '@/lib/cn';
import { useLazyGetOrderQuery } from '@/api/ordersApi';
import { getRecentOrders } from '@/storefront/lib/recentOrders';
import { ORDER_STATUS_FLOW } from '@/storefront/lib/orderStatus';
import type { OrderStatus } from '@/storefront/types';
import {
  CheckCircleIcon,
  ClockIcon,
  PackageIcon,
  SearchIcon,
  StoreIcon,
  TruckIcon,
} from '@/storefront/components/icons';

const STATUS_ICON: Record<OrderStatus, typeof PackageIcon> = {
  Pending: ClockIcon,
  Confirmed: PackageIcon,
  Shipped: TruckIcon,
  'Out for Delivery': TruckIcon,
  Delivered: CheckCircleIcon,
  Cancelled: ClockIcon,
};

function StatusStepper({ status }: { status: OrderStatus }) {
  const currentIndex = ORDER_STATUS_FLOW.indexOf(status);

  return (
    <ol className="mt-4 grid gap-3 sm:grid-cols-5 sm:gap-2">
      {ORDER_STATUS_FLOW.map((step, index) => {
        const done = currentIndex >= 0 && index < currentIndex;
        const current = index === currentIndex;
        const Icon = STATUS_ICON[step];
        return (
          <li key={step} className="flex items-center gap-2 sm:flex-col sm:items-start sm:gap-1.5">
            <span
              className={cn(
                'inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border',
                done && 'border-emerald-500 bg-emerald-500 text-white',
                current && 'border-brand-600 bg-brand-600 text-white',
                !done && !current && 'border-surface-border bg-white text-slate-400',
              )}
            >
              <Icon className="h-4 w-4" />
            </span>
            <span
              className={cn(
                'text-xs font-semibold',
                current ? 'text-brand-700' : done ? 'text-emerald-600' : 'text-slate-400',
              )}
            >
              {step}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function StatusBadge({ status }: { status: OrderStatus }) {
  const styles: Record<OrderStatus, string> = {
    Pending: 'bg-amber-50 text-amber-700',
    Confirmed: 'bg-slate-100 text-slate-700',
    Shipped: 'bg-brand-50 text-brand-700',
    'Out for Delivery': 'bg-indigo-50 text-indigo-700',
    Delivered: 'bg-emerald-50 text-emerald-700',
    Cancelled: 'bg-rose-50 text-rose-700',
  };
  return (
    <span className={cn('rounded-full px-2.5 py-0.5 text-xs font-semibold', styles[status])}>
      {status}
    </span>
  );
}

export function TrackOrderPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const [input, setInput] = useState(orderId ?? '');

  const [lookup, { data: order, isFetching, isError }] = useLazyGetOrderQuery();
  const recentOrders = useMemo(() => getRecentOrders(), []);

  useEffect(() => {
    setInput(orderId ?? '');
    if (orderId) {
      void lookup(orderId);
    }
  }, [orderId, lookup]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = input.trim();
    if (trimmed) {
      navigate(`/track-order/${encodeURIComponent(trimmed)}`);
    }
  };

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-surface-border bg-white p-6 sm:p-8">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          Track your order
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Enter your Order ID to see live status updates for each vendor in your order.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
              <SearchIcon className="h-4 w-4" />
            </span>
            <input
              type="text"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="e.g. MKT-8K2M4Q7P"
              aria-label="Order ID"
              className="h-11 w-full rounded-lg border border-surface-border bg-white pl-9 pr-3 text-sm font-medium uppercase tracking-wide text-slate-900 outline-none placeholder:font-normal placeholder:normal-case placeholder:tracking-normal placeholder:text-slate-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
            />
          </div>
          <button
            type="submit"
            className="inline-flex h-11 items-center justify-center rounded-lg bg-brand-600 px-6 text-sm font-semibold text-white transition hover:bg-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-200"
          >
            Track order
          </button>
        </form>

        <p className="mt-3 text-xs text-slate-400">
          You’ll find your Order ID in the confirmation email and on the Orders page.
        </p>
      </div>

      {orderId ? (
        isFetching ? (
          <p className="mt-6 text-sm text-slate-500">Loading order…</p>
        ) : isError || !order ? (
          <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-6 text-center">
            <p className="text-sm font-semibold text-rose-700">No order found for “{orderId}”.</p>
            <p className="mt-1 text-xs text-rose-600">
              Double-check the Order ID, or pick one of your recent orders below.
            </p>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-surface-border bg-white px-5 py-4">
              <div>
                <p className="text-sm text-slate-500">
                  Order <span className="font-bold text-slate-900">{order.orderNumber}</span>
                </p>
                <p className="text-xs text-slate-400">Placed {formatDateTime(order.placedAt)}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold text-slate-900">{formatCurrency(order.grandTotal)}</p>
                <p className="text-xs text-slate-500">{order.paymentStatus}</p>
              </div>
            </div>

            {order.shipments.map((shipment) => (
              <div key={shipment.vendorId} className="rounded-2xl border border-surface-border bg-white p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="inline-flex items-center gap-2 text-sm font-bold text-slate-800">
                    <StoreIcon className="h-4 w-4 text-brand-600" /> {shipment.vendorName}
                  </p>
                  <StatusBadge status={shipment.status} />
                </div>

                <StatusStepper status={shipment.status} />

                <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-1 border-t border-surface-border pt-3 text-xs text-slate-500">
                  <span>
                    Tracking #:{' '}
                    <span className="font-semibold text-slate-700">{shipment.trackingNumber}</span>
                  </span>
                  <span>
                    ETA: <span className="font-semibold text-slate-700">{shipment.estimatedDelivery}</span>
                  </span>
                </div>

                <ul className="mt-3 space-y-2">
                  {shipment.items.map((item) => (
                    <li key={`${shipment.vendorId}-${item.productId}`} className="flex items-center gap-3">
                      <img
                        src={item.image}
                        alt=""
                        className="h-11 w-11 rounded-lg border border-surface-border object-cover"
                      />
                      <p className="line-clamp-1 flex-1 text-sm text-slate-700">{item.title}</p>
                      <p className="text-xs text-slate-500">Qty {item.quantity}</p>
                    </li>
                  ))}
                </ul>
              </div>
            ))}

            <div className="flex flex-wrap gap-3">
              <Link
                to={`/returns/${order.orderNumber}`}
                className="inline-flex h-10 items-center rounded-lg border border-surface-border px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Return or refund
              </Link>
            </div>
          </div>
        )
      ) : null}

      {recentOrders.length > 0 ? (
        <div className="mt-8">
          <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-slate-500">
            Recent orders
          </h2>
          <ul className="divide-y divide-surface-border overflow-hidden rounded-2xl border border-surface-border bg-white">
            {recentOrders.map((recent) => (
              <li key={recent} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
                <p className="text-sm font-semibold text-slate-900">{recent}</p>
                <Link
                  to={`/track-order/${encodeURIComponent(recent)}`}
                  className="inline-flex h-9 items-center rounded-lg border border-surface-border px-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Track
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
