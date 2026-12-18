import { Eye, ShieldCheck, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { BookCover } from '../../components/BookCover';
import { useLocale } from '../../context/LocaleContext';
import { useStore } from '../../context/StoreContext';
import { ADMIN_TRANSLATIONS } from '../../data/adminTranslations';
import { apiRequest } from '../../lib/apiClient';
import { updateOrderStatusAdmin } from '../../lib/firestoreService';
import type { Order, OrderStatus, PaymentStatus, UserProfile } from '../../types/book';

interface AdminOrdersTabProps {
  orders: Order[];
  users: UserProfile[];
  onChanged: () => Promise<void>;
}

const ORDER_STATUSES: OrderStatus[] = [
  'pending',
  'confirmed',
  'preparing',
  'shipped',
  'delivered',
  'cancelled',
];

const PAYMENT_STATUSES: PaymentStatus[] = ['pending', 'successful', 'failed', 'refunded'];

function paymentStatusTone(status: PaymentStatus): string {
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

export function AdminOrdersTab({ orders, users, onChanged }: AdminOrdersTabProps) {
  const { locale, loc, t, formatPrice } = useLocale();
  const { showToast } = useStore();
  const at = ADMIN_TRANSLATIONS[locale].admin;

  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [nextStatus, setNextStatus] = useState<OrderStatus>('confirmed');
  const [nextPaymentStatus, setNextPaymentStatus] = useState<PaymentStatus>('successful');
  const [nextEta, setNextEta] = useState('');
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState('');

  const filteredOrders = useMemo(() => {
    if (statusFilter === 'all') return orders;
    return orders.filter((o) => o.status === statusFilter);
  }, [orders, statusFilter]);

  const openOrderModal = (order: Order) => {
    setSelectedOrder(order);
    setNextStatus(order.status);
    setNextPaymentStatus(order.paymentStatus);
    setNextEta(order.estimatedDelivery);
    setModalError('');
  };

  const handleUpdateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;
    setSaving(true);
    setModalError('');
    try {
      await apiRequest('/api/admin/validate/order-status', {
        method: 'POST',
        body: {
          orderId: selectedOrder.id,
          status: nextStatus,
          paymentStatus: nextPaymentStatus,
        },
      });
      await updateOrderStatusAdmin(
        selectedOrder.id,
        nextStatus,
        nextPaymentStatus,
        nextEta.trim() || undefined
      );

      // Dispatch Telegram notification for order status change (non-blocking)
      const matchedUser = users.find((u) => u.uid === selectedOrder.userId);
      void apiRequest('/api/telegram/notify-order-status', {
        method: 'POST',
        body: {
          orderId: selectedOrder.id,
          orderNumber: selectedOrder.orderNumber,
          status: nextStatus,
          paymentStatus: nextPaymentStatus,
          customerUserId: selectedOrder.userId,
          customerChatId: matchedUser?.telegramChatId || undefined,
          estimatedDelivery: nextEta.trim() || selectedOrder.estimatedDelivery || undefined,
        },
      }).catch(() => {});

      await onChanged();
      setSelectedOrder(null);
      showToast(at.orders.orderUpdated);
    } catch (err) {
      setModalError(err instanceof Error ? err.message : 'Failed to update order.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <h2 className="font-editorial text-2xl font-semibold text-[#F4F1EA]">
          {at.orders.heading}
        </h2>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | OrderStatus)}
          className="rounded-sm border border-white/[0.12] bg-[#131317] px-3 py-2 text-xs text-[#F4F1EA] focus:border-[#C8A464] focus:outline-none cursor-pointer"
        >
          <option value="all">{at.orders.filterAll}</option>
          {ORDER_STATUSES.map((st) => (
            <option key={st} value={st}>
              {at.orderStatuses[st]}
            </option>
          ))}
        </select>
      </div>

      {filteredOrders.length === 0 ? (
        <div className="border border-white/[0.08] bg-[#131317] p-10 text-center rounded-sm text-sm text-[#9C978E]">
          {at.dashboard.noOrdersYet}
        </div>
      ) : (
        <div className="border border-white/[0.08] bg-[#131317] rounded-sm overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/[0.08] text-[#6E6A63]">
              <tr>
                <th className="px-4 py-3 font-medium">{at.orders.orderNumber}</th>
                <th className="px-4 py-3 font-medium">{at.orders.customer}</th>
                <th className="px-4 py-3 font-medium">{at.orders.date}</th>
                <th className="px-4 py-3 font-medium">{at.orders.orderStatus}</th>
                <th className="px-4 py-3 font-medium">{at.orders.paymentStatus}</th>
                <th className="px-4 py-3 font-medium text-right">{at.orders.total}</th>
                <th className="px-4 py-3 font-medium text-right">{at.orders.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {filteredOrders.map((order) => (
                <tr key={order.id} className="hover:bg-white/[0.02]">
                  <td className="px-4 py-3 font-mono text-[#F4F1EA] whitespace-nowrap">
                    {order.orderNumber}
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-[#F4F1EA] font-medium">{order.shipping.fullName}</p>
                    <p className="text-[11px] text-[#6E6A63] font-mono">{order.shipping.email}</p>
                  </td>
                  <td className="px-4 py-3 font-mono tabular-nums text-[#9C978E] whitespace-nowrap">
                    {order.createdAt.slice(0, 10)}
                  </td>
                  <td className="px-4 py-3 text-[#C8A464] whitespace-nowrap">
                    {at.orderStatuses[order.status]}
                  </td>
                  <td
                    className={`px-4 py-3 whitespace-nowrap ${paymentStatusTone(
                      order.paymentStatus
                    )}`}
                  >
                    {at.paymentStatuses[order.paymentStatus] ?? order.paymentStatus}
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums text-[#F4F1EA] whitespace-nowrap">
                    {formatPrice(order.total)}
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => openOrderModal(order)}
                      className="inline-flex items-center gap-1.5 rounded-sm border border-white/[0.12] px-3 py-1.5 text-xs text-[#F4F1EA] hover:border-[#C8A464] hover:text-[#C8A464] cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>{at.orders.inspect}</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Order Detail & Status Management Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-sm border border-white/[0.12] bg-[#131317] p-6 sm:p-8">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
              <div>
                <p className="font-mono text-xs text-[#C8A464]">{selectedOrder.orderNumber}</p>
                <h2 className="mt-1 font-editorial text-2xl font-semibold text-[#F4F1EA]">
                  {at.orders.detailsTitle}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="p-1.5 text-[#9C978E] hover:text-[#F4F1EA] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 flex items-start gap-2.5 rounded-sm border border-white/[0.08] bg-[#0B0B0D] px-4 py-3 text-xs text-[#9C978E]">
              <ShieldCheck className="h-4 w-4 text-[#C8A464] shrink-0 mt-0.5" />
              <span>{at.orders.simulatedNotice}</span>
            </div>

            {/* Recipient & Delivery */}
            <div className="mt-6 grid grid-cols-1 gap-6 border-b border-white/[0.08] pb-6 sm:grid-cols-2 text-xs">
              <div>
                <h3 className="font-semibold text-[#F4F1EA]">{at.orders.shippingInfo}</h3>
                <p className="mt-2 text-[#F4F1EA]">{selectedOrder.shipping.fullName}</p>
                <p className="mt-0.5 text-[#9C978E]">{selectedOrder.shipping.address}</p>
                <p className="text-[#9C978E]">
                  {selectedOrder.shipping.city}, {selectedOrder.shipping.postalCode} ·{' '}
                  {selectedOrder.shipping.country}
                </p>
                <p className="mt-1 font-mono text-[#6E6A63]">
                  {selectedOrder.shipping.email} · {selectedOrder.shipping.phone}
                </p>
                {selectedOrder.shipping.notes && (
                  <p className="mt-2 italic text-[#9C978E]">“{selectedOrder.shipping.notes}”</p>
                )}
              </div>

              <div className="space-y-1.5 text-right sm:text-left">
                <p className="text-[#9C978E]">
                  {t.cart.subtotal}:{' '}
                  <span className="font-mono text-[#F4F1EA]">
                    {formatPrice(selectedOrder.subtotal)}
                  </span>
                </p>
                {selectedOrder.discount > 0 && (
                  <p className="text-[#C8A464]">
                    {t.cart.discount}:{' '}
                    <span className="font-mono">−{formatPrice(selectedOrder.discount)}</span>
                  </p>
                )}
                <p className="text-[#9C978E]">
                  {t.cart.shipping}:{' '}
                  <span className="font-mono text-[#F4F1EA]">
                    {formatPrice(selectedOrder.shippingCost)}
                  </span>
                </p>
                <p className="pt-1 text-sm font-semibold text-[#F4F1EA]">
                  {t.cart.total}:{' '}
                  <span className="font-mono text-[#C8A464]">
                    {formatPrice(selectedOrder.total)}
                  </span>
                </p>
                {selectedOrder.simulatedRef && (
                  <p className="pt-1 text-[11px] text-[#6E6A63] font-mono">
                    {t.confirmation.paymentRefLabel}: {selectedOrder.simulatedRef}
                  </p>
                )}
              </div>
            </div>

            {/* Ordered Items */}
            <div className="mt-6 border-b border-white/[0.08] pb-6">
              <h3 className="text-xs font-semibold text-[#F4F1EA]">{at.orders.itemsList}</h3>
              <ul className="mt-3 divide-y divide-white/[0.06]">
                {selectedOrder.items.map((item) => (
                  <li
                    key={`${item.bookId}-${item.format}`}
                    className="flex items-center gap-3.5 py-3"
                  >
                    <div className="w-10 shrink-0">
                      <BookCover
                        title={loc(item.title)}
                        author={loc(item.author)}
                        coverImage={item.coverImage}
                        coverStyle={item.coverStyle}
                        compact
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-[#F4F1EA] truncate">
                        {loc(item.title)}
                      </p>
                      <p className="text-[11px] text-[#9C978E]">
                        {t.formats[item.format]} × {item.quantity}
                      </p>
                    </div>
                    <span className="font-mono text-xs tabular-nums text-[#F4F1EA]">
                      {formatPrice(item.unitPrice * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Status Update Form */}
            <form onSubmit={handleUpdateOrder} className="mt-6 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs text-[#9C978E]">{at.orders.orderStatus}</label>
                  <select
                    value={nextStatus}
                    onChange={(e) => setNextStatus(e.target.value as OrderStatus)}
                    className="mt-1 w-full rounded-sm border border-white/[0.12] bg-[#0B0B0D] px-3 py-2 text-xs text-[#F4F1EA] focus:border-[#C8A464] focus:outline-none"
                  >
                    {ORDER_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {at.orderStatuses[st]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-[#9C978E]">{at.orders.paymentStatus}</label>
                  <select
                    value={nextPaymentStatus}
                    onChange={(e) => setNextPaymentStatus(e.target.value as PaymentStatus)}
                    className="mt-1 w-full rounded-sm border border-white/[0.12] bg-[#0B0B0D] px-3 py-2 text-xs text-[#F4F1EA] focus:border-[#C8A464] focus:outline-none"
                  >
                    {PAYMENT_STATUSES.map((pst) => (
                      <option key={pst} value={pst}>
                        {at.paymentStatuses[pst]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-[#9C978E]">
                    {at.orders.estimatedDelivery}
                  </label>
                  <input
                    type="date"
                    value={nextEta}
                    onChange={(e) => setNextEta(e.target.value)}
                    className="mt-1 w-full rounded-sm border border-white/[0.12] bg-[#0B0B0D] px-3 py-2 text-xs font-mono text-[#F4F1EA] focus:border-[#C8A464] focus:outline-none"
                  />
                </div>
              </div>

              {modalError && (
                <div className="rounded-sm border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-300">
                  {modalError}
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  className="rounded-sm border border-white/[0.14] px-4 py-2 text-xs text-[#9C978E] hover:text-[#F4F1EA] cursor-pointer"
                >
                  {at.orders.close}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-sm bg-[#C8A464] px-5 py-2 text-xs font-semibold text-[#0B0B0D] hover:bg-[#D8B77C] transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {saving ? '…' : at.orders.updateOrder}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
