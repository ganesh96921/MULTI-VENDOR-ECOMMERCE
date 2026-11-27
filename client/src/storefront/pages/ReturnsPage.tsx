import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { formatCurrency, formatDateTime } from '@/lib/format';
import { cn } from '@/lib/cn';
import { getErrorMessage } from '@/lib/errors';
import { useToast } from '@/components/toast/ToastProvider';
import { useGetOrderQuery } from '@/api/ordersApi';
import { useCreateReturnMutation, useListReturnsQuery } from '@/api/returnsApi';
import type { RefundMethodCode } from '@/api/returnsApi';
import { RETURN_STATUS_LABEL } from '@/storefront/lib/orderStatus';
import { RefreshIcon, SearchIcon, StoreIcon } from '@/storefront/components/icons';

const inputClasses =
  'h-11 w-full rounded-lg border border-surface-border bg-white px-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-100';

const REFUND_METHODS: { value: RefundMethodCode; label: string }[] = [
  { value: 'original', label: 'Original payment method' },
  { value: 'upi', label: 'UPI transfer' },
  { value: 'bank', label: 'Bank account' },
];

function ReturnStatusBadge({ status }: { status: string }) {
  const normalized = status.toUpperCase();
  const tone =
    normalized === 'REFUNDED'
      ? 'bg-emerald-50 text-emerald-700'
      : normalized === 'REJECTED'
        ? 'bg-rose-50 text-rose-700'
        : normalized === 'PICKUP_SCHEDULED'
          ? 'bg-indigo-50 text-indigo-700'
          : 'bg-amber-50 text-amber-700';
  return (
    <span className={cn('rounded-full px-2.5 py-0.5 text-xs font-semibold', tone)}>
      {RETURN_STATUS_LABEL[normalized] ?? status}
    </span>
  );
}

export function ReturnsPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const toast = useToast();

  const [input, setInput] = useState(orderId ?? '');
  const [submitted, setSubmitted] = useState(orderId ?? '');

  const [itemId, setItemId] = useState<string>('all');
  const [reason, setReason] = useState('');
  const [refundMethod, setRefundMethod] = useState<RefundMethodCode>('original');

  useEffect(() => {
    setInput(orderId ?? '');
    setSubmitted(orderId ?? '');
  }, [orderId]);

  const {
    data: order,
    isFetching: loadingOrder,
    isError: orderError,
  } = useGetOrderQuery(submitted, { skip: !submitted });
  const { data: returns, isFetching: loadingReturns } = useListReturnsQuery(submitted, {
    skip: !submitted,
  });
  const [createReturn, { isLoading: creating }] = useCreateReturnMutation();

  const itemOptions = useMemo(
    () =>
      (order?.shipments ?? []).flatMap((shipment) =>
        shipment.items.map((item) => ({
          id: item.id,
          label: `${item.title} · ${shipment.vendorName}`,
          lineTotal: item.lineTotal,
        })),
      ),
    [order],
  );

  const handleLookup = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;
    setSubmitted(trimmed);
    navigate(`/returns/${encodeURIComponent(trimmed)}`, { replace: true });
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!submitted) return;
    if (reason.trim().length < 5) {
      toast.error('Tell us why you are returning this (at least 5 characters).');
      return;
    }

    try {
      const created = await createReturn({
        orderNumber: submitted,
        ...(itemId !== 'all' ? { orderItemId: Number(itemId) } : {}),
        reason: reason.trim(),
        refundMethod,
      }).unwrap();
      toast.success(`Return ${created.reference.slice(0, 8)} requested.`);
      setReason('');
      setItemId('all');
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-surface-border bg-white p-6 sm:p-8">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          Returns &amp; Refunds
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Start a return for an order, then track its refund status here.
        </p>

        <form onSubmit={handleLookup} className="mt-5 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
              <SearchIcon className="h-4 w-4" />
            </span>
            <input
              type="text"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Enter your Order ID"
              aria-label="Order ID"
              className={`${inputClasses} pl-9 font-medium uppercase tracking-wide placeholder:font-normal placeholder:normal-case placeholder:tracking-normal`}
            />
          </div>
          <button
            type="submit"
            className="inline-flex h-11 items-center justify-center rounded-lg bg-brand-600 px-6 text-sm font-semibold text-white transition hover:bg-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-200"
          >
            Find order
          </button>
        </form>
      </div>

      {submitted ? (
        loadingOrder ? (
          <p className="mt-6 text-sm text-slate-500">Loading order…</p>
        ) : orderError || !order ? (
          <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-6 text-center">
            <p className="text-sm font-semibold text-rose-700">
              No order found for “{submitted}”.
            </p>
            <p className="mt-1 text-xs text-rose-600">
              Double-check the Order ID from your confirmation email or the Orders page.
            </p>
          </div>
        ) : (
          <div className="mt-6 space-y-6">
            <div className="rounded-2xl border border-surface-border bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-slate-900">{order.orderNumber}</p>
                  <p className="text-xs text-slate-500">Placed {formatDateTime(order.placedAt)}</p>
                </div>
                <p className="text-sm font-bold text-slate-900">{formatCurrency(order.grandTotal)}</p>
              </div>

              <ul className="mt-4 space-y-3">
                {order.shipments.map((shipment) => (
                  <li key={shipment.vendorId}>
                    <p className="mb-2 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-500">
                      <StoreIcon className="h-3.5 w-3.5" /> {shipment.vendorName}
                    </p>
                    <ul className="space-y-2">
                      {shipment.items.map((item) => (
                        <li key={item.id} className="flex items-center gap-3">
                          <img
                            src={item.image}
                            alt=""
                            className="h-11 w-11 rounded-lg border border-surface-border object-cover"
                          />
                          <p className="line-clamp-1 flex-1 text-sm text-slate-700">{item.title}</p>
                          <p className="text-xs text-slate-500">Qty {item.quantity}</p>
                          <p className="text-sm font-semibold text-slate-900">
                            {formatCurrency(item.lineTotal)}
                          </p>
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ul>
            </div>

            <form
              onSubmit={handleSubmit}
              className="rounded-2xl border border-surface-border bg-white p-5"
            >
              <h2 className="inline-flex items-center gap-2 text-base font-bold text-slate-900">
                <RefreshIcon className="h-5 w-5 text-brand-600" /> Request a return
              </h2>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-sm font-medium text-slate-700" htmlFor="item">
                    What are you returning?
                  </label>
                  <select
                    id="item"
                    value={itemId}
                    onChange={(event) => setItemId(event.target.value)}
                    className={inputClasses}
                  >
                    <option value="all">Entire order ({formatCurrency(order.grandTotal)})</option>
                    {itemOptions.map((option) => (
                      <option key={option.id} value={String(option.id)}>
                        {option.label} ({formatCurrency(option.lineTotal)})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700" htmlFor="refund">
                    Refund method
                  </label>
                  <select
                    id="refund"
                    value={refundMethod}
                    onChange={(event) => setRefundMethod(event.target.value as RefundMethodCode)}
                    className={inputClasses}
                  >
                    {REFUND_METHODS.map((method) => (
                      <option key={method.value} value={method.value}>
                        {method.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-sm font-medium text-slate-700" htmlFor="reason">
                    Reason for return
                  </label>
                  <textarea
                    id="reason"
                    rows={3}
                    value={reason}
                    onChange={(event) => setReason(event.target.value)}
                    placeholder="Tell us what went wrong with this item"
                    className="w-full rounded-lg border border-surface-border bg-white px-3 py-2 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={creating}
                className="mt-4 inline-flex h-11 items-center justify-center rounded-lg bg-accent-500 px-6 text-sm font-semibold text-white transition hover:bg-accent-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-300 disabled:opacity-60"
              >
                {creating ? 'Submitting…' : 'Submit return request'}
              </button>
            </form>

            <div className="rounded-2xl border border-surface-border bg-white p-5">
              <h2 className="text-base font-bold text-slate-900">Return requests</h2>
              {loadingReturns ? (
                <p className="mt-3 text-sm text-slate-500">Loading…</p>
              ) : returns && returns.length > 0 ? (
                <ul className="mt-4 divide-y divide-surface-border">
                  {returns.map((request) => (
                    <li key={request.reference} className="flex flex-wrap items-center justify-between gap-3 py-3">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">
                          {request.reference.slice(0, 8)}
                        </p>
                        <p className="text-xs text-slate-500">
                          {request.reason} · {formatCurrency(request.refundAmount)} ·{' '}
                          {formatDateTime(request.createdAt)}
                        </p>
                      </div>
                      <ReturnStatusBadge status={request.status} />
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-sm text-slate-500">
                  No return requests yet for this order.
                </p>
              )}
            </div>
          </div>
        )
      ) : null}

      <p className="mt-6 text-center text-xs text-slate-400">
        Looking for order status instead?{' '}
        <Link to="/track-order" className="font-semibold text-brand-600 hover:underline">
          Track your order
        </Link>
        .
      </p>
    </div>
  );
}
