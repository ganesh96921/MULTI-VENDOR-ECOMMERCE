import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { formatCurrency } from '@/lib/format';
import { cn } from '@/lib/cn';
import { getErrorMessage } from '@/lib/errors';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { useToast } from '@/components/toast/ToastProvider';
import { clearCart, selectCartItems } from '@/features/cart/cartSlice';
import { selectAuthUser } from '@/features/auth/authSlice';
import { useCreateOrderMutation } from '@/api/ordersApi';
import type { CreateOrderItemInput, PaymentMethodCode } from '@/api/ordersApi';
import {
  useCreatePaymentOrderMutation,
  useGetPaymentConfigQuery,
  useVerifyPaymentMutation,
} from '@/api/paymentsApi';
import { openRazorpayCheckout } from '@/storefront/lib/razorpay';
import { buildUpiUri, upiQrSrc } from '@/storefront/lib/upi';
import { addRecentOrder } from '@/storefront/lib/recentOrders';
import { roundCurrency, shippingFor } from '@/storefront/lib/pricing';
import {
  CheckCircleIcon,
  CreditCardIcon,
  StoreIcon,
  TruckIcon,
} from '@/storefront/components/icons';

type PaymentOption = 'card' | 'upi' | 'cod';

const PAYMENT_LABELS: Record<PaymentOption, string> = {
  card: 'Card / Netbanking',
  upi: 'UPI',
  cod: 'Cash on Delivery',
};

const PAYMENT_METHOD_CODE: Record<PaymentOption, PaymentMethodCode> = {
  card: 'CARD',
  upi: 'UPI',
  cod: 'COD',
};

const checkoutSchema = z.object({
  fullName: z.string().trim().min(2, 'Please enter your full name'),
  email: z.string().trim().email('Enter a valid email address'),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9]{7,15}$/u, 'Enter a valid phone number (7–15 digits, optional +)'),
  address: z.string().trim().min(5, 'Enter your street address'),
  city: z.string().trim().min(2, 'Enter your city'),
  zip: z.string().trim().min(3, 'Enter your postal / ZIP code'),
  paymentMethod: z.enum(['card', 'upi', 'cod'], {
    errorMap: () => ({ message: 'Select a payment method' }),
  }),
});

type CheckoutFormValues = z.infer<typeof checkoutSchema>;

const inputClasses =
  'h-11 w-full rounded-lg border border-surface-border bg-white px-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-100';

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1 text-xs font-medium text-rose-600">{message}</p>;
}

export function CheckoutPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const toast = useToast();
  const items = useAppSelector(selectCartItems);
  const authUser = useAppSelector(selectAuthUser);

  const { data: paymentConfig } = useGetPaymentConfigQuery();
  const [createPaymentOrder] = useCreatePaymentOrderMutation();
  const [verifyPayment] = useVerifyPaymentMutation();
  const [createOrder] = useCreateOrderMutation();

  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [qrFailed, setQrFailed] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      paymentMethod: 'card',
      fullName: authUser?.name ?? '',
      email: authUser?.email ?? '',
      phone: authUser?.phone ?? '',
      address: '',
      city: '',
      zip: '',
    },
  });

  const selectedMethod = watch('paymentMethod');

  if (items.length === 0) {
    return <Navigate to="/cart" replace />;
  }

  const groups = items.reduce<Record<string, typeof items>>((acc, item) => {
    if (!acc[item.vendorId]) acc[item.vendorId] = [];
    acc[item.vendorId].push(item);
    return acc;
  }, {});

  const itemsTotal = roundCurrency(items.reduce((sum, item) => sum + item.price * item.quantity, 0));
  const shippingTotal = roundCurrency(
    Object.values(groups).reduce((sum, groupItems) => {
      const vendorSubtotal = groupItems.reduce((s, item) => s + item.price * item.quantity, 0);
      return sum + shippingFor(vendorSubtotal);
    }, 0),
  );
  const grandTotal = roundCurrency(itemsTotal + shippingTotal);

  const upiVpa = paymentConfig?.upiVpa?.trim() ?? '';
  const upiUri =
    upiVpa && grandTotal > 0
      ? buildUpiUri({
          vpa: upiVpa,
          payeeName: 'Marketly',
          amount: grandTotal,
          currency: paymentConfig?.currency ?? 'INR',
          note: 'Marketly order',
        })
      : '';

  /** Opens Razorpay's modal and resolves with the signed payment response. */
  const collectRazorpayPayment = (
    order: { id: string; amount: number; currency: string },
    prefill: { name: string; email: string; phone: string },
  ): Promise<{ paymentId: string; signature: string }> =>
    new Promise((resolve, reject) => {
      openRazorpayCheckout({
        key: paymentConfig?.keyId as string,
        amount: order.amount,
        currency: order.currency,
        name: 'Marketly',
        description: 'Marketplace order payment',
        order_id: order.id,
        prefill: { name: prefill.name, email: prefill.email, contact: prefill.phone },
        theme: { color: '#2563EB' },
        handler: (response) =>
          resolve({
            paymentId: response.razorpay_payment_id,
            signature: response.razorpay_signature,
          }),
        modal: { ondismiss: () => reject(new Error('Payment was cancelled.')) },
      }).catch(reject);
    });

  const onSubmit = async (values: CheckoutFormValues) => {
    setPaymentError(null);

    const orderItems: CreateOrderItemInput[] = items.map((item) => ({
      productId: item.productId,
      ...(item.variant ? { variant: item.variant } : {}),
      title: item.title,
      price: item.price,
      image: item.image,
      quantity: item.quantity,
      vendorId: item.vendorId,
      vendorName: item.vendorName,
    }));

    const methodCode = PAYMENT_METHOD_CODE[values.paymentMethod];
    const base = {
      customerName: values.fullName.trim(),
      email: values.email.trim(),
      phone: values.phone.trim(),
      address: `${values.address.trim()}, ${values.city.trim()} ${values.zip.trim()}`,
      paymentMethod: methodCode,
      currency: paymentConfig?.currency ?? 'INR',
      items: orderItems,
    };

    try {
      let payment: { status: 'PENDING' | 'PAID'; orderId?: string; paymentId?: string } = {
        status: 'PENDING',
      };

      if (values.paymentMethod !== 'cod') {
        const online = await createPaymentOrder({
          amount: grandTotal,
          currency: base.currency,
          receipt: `rcpt_${Date.now().toString(36)}`,
        }).unwrap();

        if (paymentConfig?.enabled && online.keyId) {
          const result = await collectRazorpayPayment(online, {
            name: base.customerName,
            email: base.email,
            phone: base.phone,
          });
          await verifyPayment({
            razorpay_order_id: online.id,
            razorpay_payment_id: result.paymentId,
            razorpay_signature: result.signature,
          }).unwrap();
          payment = { status: 'PAID', orderId: online.id, paymentId: result.paymentId };
        } else if (values.paymentMethod === 'upi' && upiVpa) {
          // Paying straight to the merchant's UPI VPA; pending until confirmed.
          payment = { status: 'PENDING' };
        } else {
          // No gateway configured: complete the flow in an explicit dev mode.
          toast.info('Card payments run in demo mode (no Razorpay keys configured).');
          payment = {
            status: 'PAID',
            orderId: online.id,
            paymentId: `dev_${Date.now().toString(36)}`,
          };
        }
      }

      const order = await createOrder({
        ...base,
        paymentStatus: payment.status,
        ...(payment.orderId ? { razorpayOrderId: payment.orderId } : {}),
        ...(payment.paymentId ? { razorpayPaymentId: payment.paymentId } : {}),
      }).unwrap();

      addRecentOrder(order.orderNumber);
      dispatch(clearCart());
      toast.success(
        payment.status === 'PENDING'
          ? 'Order placed. We\'ll confirm it once your UPI payment is received.'
          : 'Order placed successfully.',
      );
      navigate(`/order-confirmation/${order.orderNumber}`, { replace: true });
    } catch (error) {
      const message = getErrorMessage(error);
      setPaymentError(message);
      toast.error(message);
    }
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <nav aria-label="Breadcrumb" className="mb-4 text-xs text-slate-500">
        <Link to="/cart" className="transition hover:text-brand-700">
          Cart
        </Link>
        <span className="mx-1.5">/</span>
        <span className="font-medium text-slate-700">Checkout</span>
      </nav>

      <h1 className="mb-6 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
        Secure checkout
      </h1>

      <form onSubmit={handleSubmit(onSubmit)} className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <section className="rounded-2xl border border-surface-border bg-white p-5">
            <h2 className="mb-4 inline-flex items-center gap-2 text-base font-bold text-slate-900">
              <TruckIcon className="h-5 w-5 text-brand-600" /> Shipping details
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-sm font-medium text-slate-700" htmlFor="fullName">
                  Full name
                </label>
                <input id="fullName" className={inputClasses} placeholder="Jane Doe" {...register('fullName')} />
                <FieldError message={errors.fullName?.message} />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700" htmlFor="email">
                  Email
                </label>
                <input id="email" type="email" className={inputClasses} placeholder="jane@example.com" {...register('email')} />
                <FieldError message={errors.email?.message} />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700" htmlFor="phone">
                  Phone
                </label>
                <input id="phone" type="tel" className={inputClasses} placeholder="+91 98765 43210" {...register('phone')} />
                <FieldError message={errors.phone?.message} />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-sm font-medium text-slate-700" htmlFor="address">
                  Street address
                </label>
                <input id="address" className={inputClasses} placeholder="221B Baker Street" {...register('address')} />
                <FieldError message={errors.address?.message} />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700" htmlFor="city">
                  City
                </label>
                <input id="city" className={inputClasses} placeholder="London" {...register('city')} />
                <FieldError message={errors.city?.message} />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700" htmlFor="zip">
                  Postal / ZIP code
                </label>
                <input id="zip" className={inputClasses} placeholder="NW1 6XE" {...register('zip')} />
                <FieldError message={errors.zip?.message} />
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-surface-border bg-white p-5">
            <h2 className="mb-4 inline-flex items-center gap-2 text-base font-bold text-slate-900">
              <CreditCardIcon className="h-5 w-5 text-brand-600" /> Payment method
            </h2>
            <div className="grid gap-3 sm:grid-cols-3">
              {(Object.keys(PAYMENT_LABELS) as PaymentOption[]).map((method) => (
                <label
                  key={method}
                  className="flex cursor-pointer items-center gap-2 rounded-xl border border-surface-border px-4 py-3 text-sm font-medium text-slate-700 transition has-[:checked]:border-brand-600 has-[:checked]:bg-brand-50 has-[:checked]:text-brand-700"
                >
                  <input type="radio" value={method} className="h-4 w-4 accent-brand-600" {...register('paymentMethod')} />
                  {PAYMENT_LABELS[method]}
                </label>
              ))}
            </div>
            <FieldError message={errors.paymentMethod?.message} />

            {selectedMethod === 'upi' && upiVpa && !paymentConfig?.enabled ? (
              <div className="mt-3 rounded-xl border border-surface-border bg-surface-muted p-4">
                <p className="text-xs text-slate-600">
                  Scan the QR or open a UPI app to pay{' '}
                  <span className="font-semibold text-slate-900">{formatCurrency(grandTotal)}</span> to{' '}
                  <span className="font-semibold text-slate-900">{upiVpa}</span> (Google Pay / PhonePe / Paytm).
                </p>
                <div className="mt-3 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
                  {!qrFailed && upiUri ? (
                    <img
                      src={upiQrSrc(upiUri)}
                      alt="UPI payment QR code"
                      onError={() => setQrFailed(true)}
                      className="h-40 w-40 rounded-lg border border-surface-border bg-white p-1"
                    />
                  ) : null}
                  <div className="space-y-2">
                    <a
                      href={upiUri}
                      className="inline-flex h-10 items-center justify-center rounded-lg bg-brand-600 px-4 text-sm font-semibold text-white transition hover:bg-brand-700"
                    >
                      Open UPI app
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        void navigator.clipboard?.writeText(upiVpa);
                        toast.success('UPI ID copied.');
                      }}
                      className="block text-xs font-medium text-brand-700 underline-offset-2 hover:underline"
                    >
                      Copy UPI ID
                    </button>
                  </div>
                </div>
                <p className="mt-3 text-xs text-slate-500">
                  After paying, place the order — it is confirmed once the payment is received.
                </p>
              </div>
            ) : null}

            {selectedMethod === 'card' && paymentConfig && !paymentConfig.enabled ? (
              <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-700">
                Card payments run in demo mode (Razorpay keys not configured).
              </p>
            ) : null}

            {paymentError ? (
              <p className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                {paymentError}
              </p>
            ) : null}
          </section>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-surface-border bg-white p-5">
            <h2 className="text-base font-bold text-slate-900">Your order</h2>

            <div className="mt-4 max-h-72 space-y-4 overflow-y-auto pr-1">
              {Object.entries(groups).map(([vendorId, vendorItems]) => (
                <div key={vendorId}>
                  <p className="mb-2 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-500">
                    <StoreIcon className="h-3.5 w-3.5" /> {vendorItems[0].vendorName}
                  </p>
                  <ul className="space-y-2">
                    {vendorItems.map((item) => (
                      <li key={item.lineId} className="flex items-center gap-3">
                        <img
                          src={item.image}
                          alt=""
                          className="h-12 w-12 shrink-0 rounded-lg border border-surface-border object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="line-clamp-1 text-sm font-medium text-slate-800">{item.title}</p>
                          <p className="text-xs text-slate-500">Qty {item.quantity}</p>
                        </div>
                        <p className="shrink-0 text-sm font-semibold text-slate-900">
                          {formatCurrency(item.price * item.quantity)}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <dl className="mt-4 space-y-2.5 border-t border-surface-border pt-4 text-sm">
              <div className="flex items-center justify-between text-slate-600">
                <dt>Items subtotal</dt>
                <dd className="font-semibold text-slate-900">{formatCurrency(itemsTotal)}</dd>
              </div>
              <div className="flex items-center justify-between text-slate-600">
                <dt>Shipping</dt>
                <dd className="font-semibold text-slate-900">
                  {shippingTotal === 0 ? 'Free' : formatCurrency(shippingTotal)}
                </dd>
              </div>
              <div className="flex items-center justify-between border-t border-surface-border pt-3 text-base">
                <dt className="font-semibold text-slate-900">Total payable</dt>
                <dd className="font-extrabold text-slate-900">{formatCurrency(grandTotal)}</dd>
              </div>
            </dl>

            <button
              type="submit"
              disabled={isSubmitting}
              className={cn(
                'mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-accent-500 text-sm font-bold text-white transition hover:bg-accent-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-300 disabled:opacity-60',
              )}
            >
              <CheckCircleIcon className="h-5 w-5" />
              {isSubmitting
                ? 'Processing…'
                : selectedMethod === 'cod'
                  ? 'Place order'
                  : `Pay ${formatCurrency(grandTotal)}`}
            </button>
            <p className="mt-3 text-center text-xs text-slate-400">
              By placing this order you agree to the Marketplace terms.
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}
