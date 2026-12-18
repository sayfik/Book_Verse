import {
  AlertTriangle,
  ArrowRight,
  Check,
  Clock,
  Loader2,
  Printer,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { BookCover } from '../components/BookCover';
import { useAuth } from '../context/AuthContext';
import { useLocale } from '../context/LocaleContext';
import { useStore } from '../context/StoreContext';
import { ADMIN_TRANSLATIONS } from '../data/adminTranslations';
import { apiRequest } from '../lib/apiClient';
import { fetchOrderPayment, fetchUserOrderById } from '../lib/firestoreService';
import type { Order, PaymentRecord, SimulatedPaymentOutcome } from '../types/book';

export function OrderConfirmationPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const { locale, t, loc, formatPrice } = useLocale();
  const { user, authReady } = useAuth();
  const authLoading = !authReady;
  const { getOrderById, retrySimulatedPayment } = useStore();
  const adminLabels = ADMIN_TRANSLATIONS[locale].admin;

  const storeOrder = orderId ? getOrderById(orderId) : undefined;
  const [fetchedOrder, setFetchedOrder] = useState<Order | null>(null);
  const [paymentRecord, setPaymentRecord] = useState<PaymentRecord | null>(null);
  const [loadingOrder, setLoadingOrder] = useState(false);
  const [retrying, setRetrying] = useState(false);
  const [retryError, setRetryError] = useState('');

  const order = storeOrder ?? fetchedOrder ?? undefined;

  useEffect(() => {
    if (!orderId || authLoading || !user) return;
    let active = true;

    const loadDetails = async () => {
      if (!storeOrder) {
        setLoadingOrder(true);
      }
      try {
        // Try secure Express backend first (uses Admin SDK when available)
        const apiData = await apiRequest<{ order?: Order; payment?: PaymentRecord | null }>(
          `/api/orders/${encodeURIComponent(orderId)}`
        ).catch(() => null);

        if (!active) return;

        if (apiData?.order) {
          setFetchedOrder(apiData.order);
          if (apiData.payment) setPaymentRecord(apiData.payment);
          return;
        }

        // Fallback to direct authenticated Firestore read (enforced by firestore.rules)
        const [fsOrder, fsPayment] = await Promise.all([
          storeOrder ? Promise.resolve(storeOrder) : fetchUserOrderById(orderId).catch(() => null),
          fetchOrderPayment(orderId).catch(() => null),
        ]);
        if (!active) return;
        if (fsOrder) setFetchedOrder(fsOrder);
        if (fsPayment) setPaymentRecord(fsPayment);
      } finally {
        if (active) setLoadingOrder(false);
      }
    };

    void loadDetails();
    return () => {
      active = false;
    };
  }, [orderId, authLoading, user, storeOrder]);

  if (authLoading || (loadingOrder && !order)) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <Loader2 className="mx-auto h-7 w-7 animate-spin text-[#C8A464]" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1 className="font-editorial text-4xl font-semibold text-[#F4F1EA]">
          {t.confirmation.notFoundTitle}
        </h1>
        <Link
          to={user ? '/orders' : '/auth'}
          className="mt-8 inline-flex items-center gap-2 rounded-sm bg-[#C8A464] px-5 py-2.5 text-xs font-semibold text-[#0B0B0D]"
        >
          <span>{user ? t.confirmation.viewOrderHistory : t.checkout.signInButton}</span>
        </Link>
      </div>
    );
  }

  const paymentLabel =
    order.paymentMethod === 'card'
      ? t.checkout.paymentCard
      : order.paymentMethod === 'uzcard'
      ? t.checkout.paymentUzcard
      : t.checkout.paymentCod;

  const paymentStatus = order.paymentStatus;
  const simulatedRef = order.simulatedRef || paymentRecord?.simulatedRef || `SIM-${order.orderNumber}`;

  const isFailed = paymentStatus === 'failed';
  const isPending = paymentStatus === 'pending';
  const canRetryPayment =
    (isPending || isFailed) &&
    order.status !== 'cancelled' &&
    order.status !== 'shipped' &&
    order.status !== 'delivered';

  const kickerText = isFailed
    ? t.confirmation.kickerFailed
    : isPending
    ? t.confirmation.kickerPending
    : t.confirmation.kicker;

  const headingText = isFailed
    ? t.confirmation.titleFailed
    : isPending
    ? t.confirmation.titlePending
    : t.confirmation.title;

  const subtitleText = isFailed
    ? t.confirmation.subtitleFailed
    : isPending
    ? t.confirmation.subtitlePending
    : t.confirmation.subtitle;

  const paymentStatusColor =
    paymentStatus === 'successful'
      ? 'text-emerald-400'
      : paymentStatus === 'pending'
      ? 'text-amber-300'
      : paymentStatus === 'failed'
      ? 'text-rose-400'
      : 'text-[#9C978E]';

  const handleSimulatedTransition = async (outcome: SimulatedPaymentOutcome) => {
    setRetrying(true);
    setRetryError('');
    try {
      const updated = await retrySimulatedPayment(order.id, outcome);
      setFetchedOrder((prev) =>
        prev
          ? {
              ...prev,
              status: updated.status,
              paymentStatus: updated.paymentStatus,
              inventoryDeducted:
                updated.paymentStatus === 'successful' ? true : prev.inventoryDeducted,
            }
          : prev
      );
      const updatedPayment = await fetchOrderPayment(order.id).catch(() => null);
      if (updatedPayment) setPaymentRecord(updatedPayment);
    } catch (err) {
      setRetryError(
        err instanceof Error ? err.message : 'Unable to update simulated payment.'
      );
    } finally {
      setRetrying(false);
    }
  };

  return (
    <div className="bg-[#0B0B0D] py-12 sm:py-16">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="border border-white/[0.09] bg-[#131317] p-7 sm:p-10 rounded-sm">
          {/* Header Confirmation */}
          <div className="flex flex-col justify-between gap-4 border-b border-white/[0.08] pb-8 sm:flex-row sm:items-start">
            <div>
              <div
                className={`inline-flex items-center gap-2 text-xs font-medium ${
                  isFailed
                    ? 'text-rose-400'
                    : isPending
                    ? 'text-amber-300'
                    : 'text-[#C8A464]'
                }`}
              >
                {isFailed ? (
                  <AlertTriangle className="h-4 w-4" />
                ) : isPending ? (
                  <Clock className="h-4 w-4" />
                ) : (
                  <Check className="h-4 w-4" />
                )}
                <span>{kickerText}</span>
              </div>
              <h1 className="mt-3 font-editorial text-4xl sm:text-5xl font-semibold text-[#F4F1EA]">
                {headingText}
              </h1>
              <p className="mt-2 max-w-xl text-sm text-[#9C978E]">{subtitleText}</p>
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-sm border border-white/[0.14] px-4 py-2 text-xs font-medium text-[#F4F1EA] hover:bg-white/[0.06] whitespace-nowrap shrink-0 cursor-pointer print:hidden"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>{t.confirmation.printReceipt}</span>
            </button>
          </div>

          {/* Retry / Complete Simulated Payment Panel for pending or failed orders */}
          {canRetryPayment && (
            <div
              className={`mt-6 rounded-sm border p-5 print:hidden ${
                isFailed
                  ? 'border-rose-500/30 bg-rose-500/[0.06]'
                  : 'border-amber-500/30 bg-amber-500/[0.06]'
              }`}
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-sm font-semibold text-[#F4F1EA]">
                    {t.confirmation.retryPaymentTitle}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#9C978E]">
                    {t.confirmation.retryPaymentBody}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    disabled={retrying}
                    onClick={() => handleSimulatedTransition('successful')}
                    className="inline-flex items-center gap-2 rounded-sm bg-[#C8A464] px-4 py-2.5 text-xs font-semibold text-[#0B0B0D] hover:bg-[#D8B77C] transition-colors disabled:opacity-60 cursor-pointer"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${retrying ? 'animate-spin' : ''}`} />
                    <span>
                      {retrying
                        ? t.confirmation.retryingPayment
                        : t.confirmation.completeSimulatedPayment}
                    </span>
                  </button>
                  {isPending && (
                    <button
                      type="button"
                      disabled={retrying}
                      onClick={() => handleSimulatedTransition('failed')}
                      className="rounded-sm border border-rose-400/30 px-3.5 py-2.5 text-xs font-medium text-rose-300 hover:bg-rose-500/10 transition-colors disabled:opacity-60 cursor-pointer"
                    >
                      {t.confirmation.retryAsFailed}
                    </button>
                  )}
                </div>
              </div>

              {retryError && (
                <p className="mt-3 text-xs text-rose-300">{retryError}</p>
              )}
            </div>
          )}

          {/* Key Metadata Strip */}
          <dl className="mt-8 grid grid-cols-1 gap-6 border-b border-white/[0.08] pb-8 sm:grid-cols-2 lg:grid-cols-4 text-sm">
            <div>
              <dt className="text-xs text-[#6E6A63]">{t.confirmation.orderNumber}</dt>
              <dd className="mt-1 font-mono font-medium text-[#F4F1EA]">{order.orderNumber}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#6E6A63]">{t.confirmation.date}</dt>
              <dd className="mt-1 font-mono tabular-nums text-[#F4F1EA]">
                {order.createdAt.slice(0, 10)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#6E6A63]">{t.confirmation.estimatedDelivery}</dt>
              <dd className="mt-1 font-mono tabular-nums text-[#F4F1EA]">
                {order.estimatedDelivery}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#6E6A63]">{t.confirmation.status}</dt>
              <dd className="mt-1 text-xs font-medium text-[#C8A464]">
                {adminLabels.orderStatuses[order.status] ?? t.confirmation.statusPreparing}
              </dd>
            </div>
          </dl>

          {/* Shipping & Payment Info */}
          <div className="mt-8 grid grid-cols-1 gap-8 border-b border-white/[0.08] pb-8 sm:grid-cols-2 text-sm">
            <div>
              <h2 className="text-xs font-semibold text-[#9C978E]">{t.confirmation.shippingTo}</h2>
              <p className="mt-2 font-medium text-[#F4F1EA]">{order.shipping.fullName}</p>
              <p className="mt-1 text-[#9C978E]">{order.shipping.address}</p>
              <p className="text-[#9C978E]">
                {order.shipping.city}, {order.shipping.postalCode} · {order.shipping.country}
              </p>
              <p className="mt-1 font-mono text-xs text-[#6E6A63]">
                {order.shipping.email} · {order.shipping.phone}
              </p>
            </div>

            <div>
              <h2 className="text-xs font-semibold text-[#9C978E]">
                {t.confirmation.paymentMethod}
              </h2>
              <p className="mt-2 text-[#F4F1EA]">{paymentLabel}</p>

              <div className="mt-3 space-y-1.5 text-xs">
                <p className="text-[#9C978E]">
                  {t.confirmation.paymentStatusLabel}:{' '}
                  <span className={`font-medium ${paymentStatusColor}`}>
                    {adminLabels.paymentStatuses[paymentStatus] ?? paymentStatus}
                  </span>
                </p>
                <p className="text-[#9C978E]">
                  {t.confirmation.paymentRefLabel}:{' '}
                  <span className="font-mono text-[#F4F1EA]">{simulatedRef}</span>
                </p>
                <p className="inline-flex items-center gap-1.5 text-[#9C978E]">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#C8A464] shrink-0" />
                  <span>
                    {order.inventoryDeducted
                      ? t.confirmation.inventoryUpdatedLabel
                      : t.confirmation.inventoryReservedLabel}
                  </span>
                </p>
              </div>

              {order.shipping.notes && (
                <p className="mt-3 text-xs text-[#9C978E] italic">“{order.shipping.notes}”</p>
              )}
            </div>
          </div>

          {/* Itemized Receipt */}
          <div className="mt-8">
            <h2 className="font-editorial text-2xl font-semibold text-[#F4F1EA]">
              {t.confirmation.itemsOrdered}
            </h2>

            <ul className="mt-4 divide-y divide-white/[0.07]">
              {order.items.map((item) => (
                <li
                  key={`${item.bookId}-${item.format}`}
                  className="flex items-center gap-4 py-4"
                >
                  <div className="w-12 shrink-0">
                    <BookCover
                      title={loc(item.title)}
                      author={loc(item.author)}
                      coverImage={item.coverImage}
                      coverStyle={item.coverStyle}
                      compact
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <Link
                      to={`/book/${item.slug}`}
                      className="font-editorial text-lg font-semibold text-[#F4F1EA] hover:text-[#D8B77C]"
                    >
                      {loc(item.title)}
                    </Link>
                    <p className="text-xs text-[#9C978E]">
                      {loc(item.author)} · {t.formats[item.format]} × {item.quantity}
                    </p>
                  </div>
                  <span className="font-mono text-sm tabular-nums text-[#F4F1EA]">
                    {formatPrice(item.unitPrice * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            <dl className="mt-6 space-y-2.5 border-t border-white/[0.08] pt-5 text-sm">
              <div className="flex justify-between text-[#9C978E]">
                <dt>{t.cart.subtotal}</dt>
                <dd className="font-mono tabular-nums text-[#F4F1EA]">
                  {formatPrice(order.subtotal)}
                </dd>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-[#C8A464]">
                  <dt>
                    {t.cart.discount} {order.promoCode ? `(${order.promoCode})` : ''}
                  </dt>
                  <dd className="font-mono tabular-nums">−{formatPrice(order.discount)}</dd>
                </div>
              )}
              <div className="flex justify-between text-[#9C978E]">
                <dt>{t.cart.shipping}</dt>
                <dd className="font-mono tabular-nums text-[#F4F1EA]">
                  {order.shippingCost === 0
                    ? t.cart.shippingFree
                    : formatPrice(order.shippingCost)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-white/[0.08] pt-4 text-base font-semibold text-[#F4F1EA]">
                <dt>{t.cart.total}</dt>
                <dd className="font-mono tabular-nums">{formatPrice(order.total)}</dd>
              </div>
            </dl>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-4 print:hidden">
            <Link
              to="/catalog"
              className="inline-flex items-center gap-2 rounded-sm bg-[#C8A464] px-6 py-3 text-xs font-semibold text-[#0B0B0D] hover:bg-[#D8B77C] transition-colors"
            >
              <span>{t.confirmation.backToStore}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              to="/orders"
              className="rounded-sm border border-white/[0.14] px-5 py-3 text-xs font-medium text-[#F4F1EA] hover:bg-white/[0.06] transition-colors"
            >
              {t.confirmation.viewOrderHistory}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
