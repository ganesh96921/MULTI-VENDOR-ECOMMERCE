import { Link, useParams } from 'react-router-dom';
import { formatCurrency, formatDateTime } from '@/lib/format';
import { useGetOrderQuery } from '@/api/ordersApi';
import { CheckCircleIcon, MailIcon, PackageIcon, StoreIcon } from '@/storefront/components/icons';

export function OrderConfirmationPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const { data: order, isFetching, isError } = useGetOrderQuery(orderId ?? '', { skip: !orderId });

  if (isFetching && !order) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <p className="text-sm text-slate-500">Loading your order…</p>
      </div>
    );
  }

  if (isError || !order) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Order not found</h1>
        <p className="mt-2 text-sm text-slate-500">
          We couldn’t find an order with ID <span className="font-semibold">{orderId}</span>.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link
            to="/track-order"
            className="inline-flex h-11 items-center rounded-lg bg-brand-600 px-5 text-sm font-semibold text-white transition hover:bg-brand-700"
          >
            Track an order
          </Link>
          <Link
            to="/shop"
            className="inline-flex h-11 items-center rounded-lg border border-surface-border px-5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Continue shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-surface-border bg-white p-6 text-center sm:p-8">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
          <CheckCircleIcon className="h-9 w-9" />
        </span>
        <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          Thank you, {order.customerName.split(' ')[0]}!
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Your order has been placed and split across {order.shipments.length}{' '}
          {order.shipments.length === 1 ? 'vendor' : 'vendors'}.
        </p>

        <div className="mt-5 inline-flex flex-wrap items-center justify-center gap-x-6 gap-y-2 rounded-xl bg-surface-muted px-5 py-3 text-sm">
          <span className="text-slate-500">
            Order ID: <span className="font-bold text-slate-900">{order.orderNumber}</span>
          </span>
          <span className="text-slate-500">
            Placed: <span className="font-semibold text-slate-700">{formatDateTime(order.placedAt)}</span>
          </span>
        </div>

        <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-brand-50 px-4 py-2 text-xs font-medium text-brand-700">
          <MailIcon className="h-4 w-4 shrink-0" />
          A confirmation email has been sent to {order.email}
        </div>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            to={`/track-order/${encodeURIComponent(order.orderNumber)}`}
            className="inline-flex h-11 items-center gap-2 rounded-lg bg-accent-500 px-5 text-sm font-semibold text-white transition hover:bg-accent-600"
          >
            <PackageIcon className="h-4 w-4" /> Track this order
          </Link>
          <Link
            to="/shop"
            className="inline-flex h-11 items-center rounded-lg border border-surface-border px-5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Continue shopping
          </Link>
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-surface-border bg-white p-5">
        <h2 className="text-base font-bold text-slate-900">Shipments</h2>
        <ul className="mt-4 space-y-4">
          {order.shipments.map((shipment) => (
            <li key={shipment.vendorId} className="rounded-xl border border-surface-border p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="inline-flex items-center gap-2 text-sm font-bold text-slate-800">
                  <StoreIcon className="h-4 w-4 text-brand-600" /> {shipment.vendorName}
                </p>
                <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700">
                  {shipment.status}
                </span>
              </div>
              <ul className="mt-3 space-y-2">
                {shipment.items.map((item) => (
                  <li key={item.id} className="flex items-center gap-3">
                    <img
                      src={item.image}
                      alt=""
                      className="h-12 w-12 rounded-lg border border-surface-border object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-1 text-sm font-medium text-slate-800">{item.title}</p>
                      <p className="text-xs text-slate-500">
                        Qty {item.quantity} · {formatCurrency(item.price)}
                      </p>
                    </div>
                    <p className="text-sm font-semibold text-slate-900">
                      {formatCurrency(item.lineTotal)}
                    </p>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>

        <dl className="mt-4 space-y-2 border-t border-surface-border pt-4 text-sm">
          <div className="flex items-center justify-between text-slate-600">
            <dt>Items subtotal</dt>
            <dd className="font-semibold text-slate-900">{formatCurrency(order.itemsTotal)}</dd>
          </div>
          <div className="flex items-center justify-between text-slate-600">
            <dt>Shipping</dt>
            <dd className="font-semibold text-slate-900">
              {order.shippingTotal === 0 ? 'Free' : formatCurrency(order.shippingTotal)}
            </dd>
          </div>
          <div className="flex items-center justify-between border-t border-surface-border pt-3 text-base">
            <dt className="font-semibold text-slate-900">Total paid</dt>
            <dd className="font-extrabold text-slate-900">{formatCurrency(order.grandTotal)}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
