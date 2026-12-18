import { ArrowRight, Bookmark, Lock, Package } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookCard } from '../components/BookCard';
import { useAuth } from '../context/AuthContext';
import { useLocale } from '../context/LocaleContext';
import { useStore } from '../context/StoreContext';
import { ADMIN_TRANSLATIONS } from '../data/adminTranslations';
import type { PaymentStatus } from '../types/book';

function paymentStatusClass(status: PaymentStatus): string {
  switch (status) {
    case 'successful':
      return 'text-emerald-400';
    case 'pending':
      return 'text-amber-300';
    case 'failed':
      return 'text-rose-400';
    default:
      return 'text-[#9C978E]';
  }
}

export function OrdersPage() {
  const { locale, t, formatPrice } = useLocale();
  const { user } = useAuth();
  const { orders, savedIds, getBookById } = useStore();
  const adminLabels = ADMIN_TRANSLATIONS[locale].admin;
  const orderStatuses = adminLabels.orderStatuses;
  const paymentStatuses = adminLabels.paymentStatuses;
  const [tab, setTab] = useState<'orders' | 'saved'>('orders');

  const savedBooks = savedIds
    .map((id) => getBookById(id))
    .filter((b): b is NonNullable<typeof b> => Boolean(b));

  return (
    <div className="bg-[#0B0B0D] py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <header className="border-b border-white/[0.08] pb-8">
          <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#F4F1EA]">
            {t.orders.title}
          </h1>
          <p className="mt-3 text-sm text-[#9C978E]">{t.orders.subtitle}</p>
        </header>

        {/* Tabs */}
        <div className="mt-8 flex items-center gap-2 border-b border-white/[0.08]" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'orders'}
            onClick={() => setTab('orders')}
            className={`px-4 py-3 text-xs font-medium border-b-2 transition-colors cursor-pointer ${
              tab === 'orders'
                ? 'border-[#C8A464] text-[#F4F1EA]'
                : 'border-transparent text-[#9C978E] hover:text-[#F4F1EA]'
            }`}
          >
            {t.orders.tabOrders} ({user ? orders.length : 0})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'saved'}
            onClick={() => setTab('saved')}
            className={`px-4 py-3 text-xs font-medium border-b-2 transition-colors cursor-pointer ${
              tab === 'saved'
                ? 'border-[#C8A464] text-[#F4F1EA]'
                : 'border-transparent text-[#9C978E] hover:text-[#F4F1EA]'
            }`}
          >
            {t.orders.tabSaved} ({savedBooks.length})
          </button>
        </div>

        {/* Orders List */}
        {tab === 'orders' && (
          <div className="mt-8">
            {!user ? (
              <div className="border border-white/[0.08] bg-[#131317] px-6 py-16 text-center rounded-sm">
                <Lock className="mx-auto h-9 w-9 text-[#C8A464]" strokeWidth={1.5} />
                <h2 className="mt-4 font-editorial text-2xl font-semibold text-[#F4F1EA]">
                  {t.checkout.signInRequiredTitle}
                </h2>
                <p className="mx-auto mt-2 max-w-md text-sm text-[#9C978E]">
                  {t.orders.signInToViewOrders}
                </p>
                <Link
                  to="/auth"
                  state={{ from: '/orders' }}
                  className="mt-6 inline-flex items-center gap-2 rounded-sm bg-[#C8A464] px-5 py-2.5 text-xs font-semibold text-[#0B0B0D] hover:bg-[#D8B77C] transition-colors"
                >
                  <span>{t.checkout.signInButton}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ) : orders.length === 0 ? (
              <div className="border border-white/[0.08] bg-[#131317] px-6 py-16 text-center rounded-sm">
                <Package className="mx-auto h-9 w-9 text-[#6E6A63]" strokeWidth={1.5} />
                <h2 className="mt-4 font-editorial text-2xl font-semibold text-[#F4F1EA]">
                  {t.orders.noOrdersTitle}
                </h2>
                <p className="mx-auto mt-2 max-w-md text-sm text-[#9C978E]">
                  {t.orders.noOrdersBody}
                </p>
                <Link
                  to="/catalog"
                  className="mt-6 inline-flex items-center gap-2 rounded-sm bg-[#C8A464] px-5 py-2.5 text-xs font-semibold text-[#0B0B0D]"
                >
                  <span>{t.cart.continueShopping}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => {
                  const totalUnits = order.items.reduce((sum, i) => sum + i.quantity, 0);
                  return (
                    <div
                      key={order.id}
                      className="flex flex-col justify-between gap-4 border border-white/[0.08] bg-[#131317] p-6 rounded-sm sm:flex-row sm:items-center"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#9C978E]">
                          <span className="font-mono font-medium text-[#F4F1EA]">
                            {order.orderNumber}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">
                            {order.createdAt.slice(0, 10)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#C8A464]">
                            {orderStatuses[order.status] ?? t.confirmation.statusPreparing}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className={paymentStatusClass(order.paymentStatus)}>
                            {paymentStatuses[order.paymentStatus] ?? order.paymentStatus}
                          </span>
                        </div>
                        <p className="mt-2 text-sm text-[#F4F1EA]">
                          {order.shipping.fullName} — {order.shipping.city},{' '}
                          {order.shipping.country}
                        </p>
                        <p className="mt-1 text-xs text-[#6E6A63]">
                          {totalUnits} {t.orders.itemsCount} · {t.confirmation.estimatedDelivery}:{' '}
                          <span className="font-mono">{order.estimatedDelivery}</span>
                          {order.simulatedRef && (
                            <>
                              {' '}
                              · <span className="font-mono text-[#9C978E]">{order.simulatedRef}</span>
                            </>
                          )}
                        </p>
                      </div>

                      <div className="flex items-center gap-5">
                        <span className="font-mono text-lg font-medium tabular-nums text-[#F4F1EA]">
                          {formatPrice(order.total)}
                        </span>
                        <Link
                          to={`/order-confirmation/${order.id}`}
                          className="rounded-sm border border-white/[0.14] px-4 py-2 text-xs font-medium text-[#F4F1EA] hover:border-[#C8A464] hover:text-[#C8A464] whitespace-nowrap"
                        >
                          {t.orders.viewReceipt}
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Saved Reading List */}
        {tab === 'saved' && (
          <div className="mt-8">
            {savedBooks.length === 0 ? (
              <div className="border border-white/[0.08] bg-[#131317] px-6 py-16 text-center rounded-sm">
                <Bookmark className="mx-auto h-9 w-9 text-[#6E6A63]" strokeWidth={1.5} />
                <h2 className="mt-4 font-editorial text-2xl font-semibold text-[#F4F1EA]">
                  {t.orders.noSavedTitle}
                </h2>
                <p className="mx-auto mt-2 max-w-md text-sm text-[#9C978E]">
                  {t.orders.noSavedBody}
                </p>
                <Link
                  to="/catalog"
                  className="mt-6 inline-flex items-center gap-2 rounded-sm bg-[#C8A464] px-5 py-2.5 text-xs font-semibold text-[#0B0B0D]"
                >
                  <span>{t.cart.continueShopping}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {savedBooks.map((book) => (
                  <BookCard key={book.id} book={book} />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
