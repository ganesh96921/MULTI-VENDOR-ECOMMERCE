import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { formatCurrency, formatDateTime } from '@/lib/format';
import { useAppSelector } from '@/app/hooks';
import { selectAuthUser } from '@/features/auth/authSlice';
import { useGetOrderQuery, useListOrdersQuery } from '@/api/ordersApi';
import { getRecentOrders } from '@/storefront/lib/recentOrders';
import type { Order } from '@/storefront/types';
import { PackageIcon } from '@/storefront/components/icons';

function statusTone(status: string): string {
  if (status === 'Delivered') return 'text-emerald-600';
  if (status === 'Pending' || status === 'Cancelled') return 'text-amber-600';
  return 'text-brand-600';
}

function OrderCard({ order }: { order: Order }) {
  const itemCount = order.shipments.reduce(
    (sum, shipment) => sum + shipment.items.reduce((s, item) => s + item.quantity, 0),
    0,
  );
  const allDelivered = order.shipments.every((shipment) => shipment.status === 'Delivered');

  return (
    <li className="rounded-2xl border border-surface-border bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-slate-900">{order.orderNumber}</p>
          <p className="text-xs text-slate-500">
            {formatDateTime(order.placedAt)} · {itemCount} {itemCount === 1 ? 'item' : 'items'} ·{' '}
            {order.shipments.length} {order.shipments.length === 1 ? 'shipment' : 'shipments'}
          </p>
        </div>
        <div className="text-right">
          <p className="text-sm font-bold text-slate-900">{formatCurrency(order.grandTotal)}</p>
          <p className="text-xs text-slate-500">{order.paymentMethod}</p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {order.shipments.map((shipment) => (
          <span
            key={shipment.vendorId}
            className="inline-flex items-center gap-1.5 rounded-full bg-surface-muted px-2.5 py-1 text-xs font-medium text-slate-600"
          >
            <span className="font-semibold text-slate-800">{shipment.vendorName}</span>
            <span className={statusTone(shipment.status)}>{shipment.status}</span>
          </span>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap gap-3">
        <Link
          to={`/track-order/${encodeURIComponent(order.orderNumber)}`}
          className="inline-flex h-10 items-center rounded-lg bg-brand-600 px-4 text-sm font-semibold text-white transition hover:bg-brand-700"
        >
          {allDelivered ? 'View order' : 'Track order'}
        </Link>
        <Link
          to="/shop"
          className="inline-flex h-10 items-center rounded-lg border border-surface-border px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          Buy again
        </Link>
      </div>
    </li>
  );
}

function RecentOrderCard({ orderNumber }: { orderNumber: string }) {
  const { data, isFetching, isError } = useGetOrderQuery(orderNumber);

  if (isFetching) {
    return (
      <li className="rounded-2xl border border-surface-border bg-white p-5 text-sm text-slate-500">
        Loading {orderNumber}…
      </li>
    );
  }
  if (isError || !data) return null;
  return <OrderCard order={data} />;
}

function EmptyState() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-20 text-center">
      <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white text-slate-400 shadow-card">
        <PackageIcon className="h-8 w-8" />
      </span>
      <h1 className="mt-5 text-2xl font-bold text-slate-900">No orders yet</h1>
      <p className="mt-2 text-sm text-slate-500">Your placed orders will appear here.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          to="/shop"
          className="inline-flex h-11 items-center rounded-lg bg-brand-600 px-5 text-sm font-semibold text-white transition hover:bg-brand-700"
        >
          Start shopping
        </Link>
        <Link
          to="/login"
          className="inline-flex h-11 items-center rounded-lg border border-surface-border px-5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          Sign in
        </Link>
      </div>
    </div>
  );
}

export function OrdersPage() {
  const user = useAppSelector(selectAuthUser);
  const phone = user?.phone;
  const { data: serverOrders, isFetching } = useListOrdersQuery(phone ?? '', { skip: !phone });
  const recentOrders = useMemo(() => getRecentOrders(), []);

  if (phone) {
    if (isFetching && !serverOrders) {
      return (
        <div className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
          <p className="text-sm text-slate-500">Loading your orders…</p>
        </div>
      );
    }
    if (!serverOrders || serverOrders.length === 0) {
      return <EmptyState />;
    }
    return (
      <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <h1 className="mb-6 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          Your orders
        </h1>
        <ul className="space-y-4">
          {serverOrders.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </ul>
      </div>
    );
  }

  if (recentOrders.length === 0) {
    return <EmptyState />;
  }

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="mb-6 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
        Your orders
      </h1>
      <ul className="space-y-4">
        {recentOrders.map((orderNumber) => (
          <RecentOrderCard key={orderNumber} orderNumber={orderNumber} />
        ))}
      </ul>
    </div>
  );
}
