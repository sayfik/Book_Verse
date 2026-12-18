import { ArrowRight, BookOpen, Database, DollarSign, ShoppingBag, Users } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useLocale } from '../../context/LocaleContext';
import { ADMIN_TRANSLATIONS } from '../../data/adminTranslations';
import type { Book, CategoryEntity, Order, OrderStatus, UserProfile } from '../../types/book';

interface AdminDashboardTabProps {
  books: Book[];
  categories: CategoryEntity[];
  orders: Order[];
  users: UserProfile[];
  catalogSource: 'firestore' | 'seed';
  onSeedCatalog: () => Promise<{ categories: number; books: number }>;
  onNavigateTab: (tab: 'books' | 'categories' | 'orders' | 'users') => void;
}

const STATUS_LIST: OrderStatus[] = [
  'pending',
  'confirmed',
  'preparing',
  'shipped',
  'delivered',
  'cancelled',
];

export function AdminDashboardTab({
  books,
  categories,
  orders,
  users,
  catalogSource,
  onSeedCatalog,
  onNavigateTab,
}: AdminDashboardTabProps) {
  const { locale, loc, formatPrice } = useLocale();
  const at = ADMIN_TRANSLATIONS[locale].admin;
  const [seeding, setSeeding] = useState(false);
  const [seedMessage, setSeedMessage] = useState('');
  const [seedError, setSeedError] = useState('');

  const publishedBooksCount = useMemo(
    () => books.filter((b) => b.published).length,
    [books]
  );

  const simulatedRevenue = useMemo(
    () =>
      orders
        .filter((o) => o.status !== 'cancelled' && o.paymentStatus === 'successful')
        .reduce((sum, o) => sum + o.total, 0),
    [orders]
  );

  const revenueByCategory = useMemo(() => {
    const bookMap = new Map(books.map((b) => [b.id, b]));
    const totals = new Map<string, { revenue: number; units: number; label: string }>();

    for (const cat of categories) {
      totals.set(cat.slug, { revenue: 0, units: 0, label: loc(cat.name) });
    }

    for (const order of orders) {
      if (order.status === 'cancelled' || order.paymentStatus !== 'successful') continue;
      for (const item of order.items) {
        const book = bookMap.get(item.bookId);
        const key = book?.category || 'other';
        const existing = totals.get(key) ?? { revenue: 0, units: 0, label: key };
        existing.revenue += item.unitPrice * item.quantity;
        existing.units += item.quantity;
        totals.set(key, existing);
      }
    }

    return Array.from(totals.entries())
      .map(([slug, data]) => ({ slug, ...data }))
      .sort((a, b) => b.revenue - a.revenue);
  }, [books, categories, loc, orders]);

  const maxCategoryRevenue = Math.max(1, ...revenueByCategory.map((c) => c.revenue));

  const statusCounts = useMemo(() => {
    const counts: Record<OrderStatus, number> = {
      pending: 0,
      confirmed: 0,
      preparing: 0,
      shipped: 0,
      delivered: 0,
      cancelled: 0,
    };
    for (const o of orders) {
      if (counts[o.status] !== undefined) {
        counts[o.status] += 1;
      }
    }
    return counts;
  }, [orders]);

  const recentOrders = orders.slice(0, 6);

  const handleSeed = async () => {
    setSeeding(true);
    setSeedMessage('');
    setSeedError('');
    try {
      const result = await onSeedCatalog();
      setSeedMessage(
        `${at.dashboard.seedSuccess} (+${result.categories} ${at.tabs.categories.toLowerCase()}, +${result.books} ${at.tabs.books.toLowerCase()})`
      );
    } catch (err) {
      setSeedError(err instanceof Error ? err.message : 'Failed to initialize catalog.');
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="border border-white/[0.08] bg-[#131317] p-6 rounded-sm">
          <div className="flex items-center justify-between text-xs text-[#9C978E]">
            <span>{at.dashboard.totalBooks}</span>
            <BookOpen className="h-4 w-4 text-[#C8A464]" />
          </div>
          <p className="mt-3 font-mono text-3xl font-semibold tabular-nums text-[#F4F1EA]">
            {books.length}
          </p>
          <p className="mt-1.5 text-xs text-[#6E6A63] font-mono tabular-nums">
            {publishedBooksCount} {at.dashboard.publishedBooks}
          </p>
        </div>

        <div className="border border-white/[0.08] bg-[#131317] p-6 rounded-sm">
          <div className="flex items-center justify-between text-xs text-[#9C978E]">
            <span>{at.dashboard.totalUsers}</span>
            <Users className="h-4 w-4 text-[#C8A464]" />
          </div>
          <p className="mt-3 font-mono text-3xl font-semibold tabular-nums text-[#F4F1EA]">
            {users.length}
          </p>
          <p className="mt-1.5 text-xs text-[#6E6A63] font-mono tabular-nums">
            {users.filter((u) => u.role === 'admin').length} admin
          </p>
        </div>

        <div className="border border-white/[0.08] bg-[#131317] p-6 rounded-sm">
          <div className="flex items-center justify-between text-xs text-[#9C978E]">
            <span>{at.dashboard.totalOrders}</span>
            <ShoppingBag className="h-4 w-4 text-[#C8A464]" />
          </div>
          <p className="mt-3 font-mono text-3xl font-semibold tabular-nums text-[#F4F1EA]">
            {orders.length}
          </p>
          <p className="mt-1.5 text-xs text-[#6E6A63] font-mono tabular-nums">
            {statusCounts.delivered} {at.orderStatuses.delivered.toLowerCase()}
          </p>
        </div>

        <div className="border border-white/[0.08] bg-[#131317] p-6 rounded-sm">
          <div className="flex items-center justify-between text-xs text-[#9C978E]">
            <span>{at.dashboard.simulatedRevenue}</span>
            <DollarSign className="h-4 w-4 text-[#C8A464]" />
          </div>
          <p className="mt-3 font-mono text-3xl font-semibold tabular-nums text-[#C8A464]">
            {formatPrice(simulatedRevenue)}
          </p>
          <p className="mt-1.5 text-xs text-[#6E6A63]">
            {catalogSource === 'firestore'
              ? at.dashboard.catalogSourceFirestore
              : at.dashboard.catalogSourceSeed}
          </p>
        </div>
      </div>

      {/* Admin-Only Firestore Catalog Initialization Card */}
      <div className="flex flex-col justify-between gap-4 border border-[#C8A464]/30 bg-[#131317] p-6 rounded-sm lg:flex-row lg:items-center">
        <div className="flex items-start gap-3.5">
          <Database className="mt-0.5 h-5 w-5 text-[#C8A464] shrink-0" />
          <div>
            <h2 className="font-editorial text-xl font-semibold text-[#F4F1EA]">
              {at.dashboard.seedTitle}
            </h2>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[#9C978E]">
              {at.dashboard.seedBody}
            </p>
            {seedMessage && <p className="mt-2 text-xs text-[#C8A464]">{seedMessage}</p>}
            {seedError && <p className="mt-2 text-xs text-amber-400">{seedError}</p>}
          </div>
        </div>

        <button
          type="button"
          disabled={seeding}
          onClick={handleSeed}
          className="rounded-sm bg-[#C8A464] px-5 py-2.5 text-xs font-semibold text-[#0B0B0D] hover:bg-[#D8B77C] transition-colors disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
        >
          {seeding ? at.dashboard.seeding : at.dashboard.seedButton}
        </button>
      </div>

      {/* Sales Statistics Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Category Revenue Bar Chart */}
        <section className="border border-white/[0.08] bg-[#131317] p-6 rounded-sm lg:col-span-7">
          <h2 className="font-editorial text-2xl font-semibold text-[#F4F1EA]">
            {at.dashboard.salesByCategory}
          </h2>
          <div className="mt-6 space-y-4">
            {revenueByCategory.map((row) => {
              const pct = Math.round((row.revenue / maxCategoryRevenue) * 100);
              return (
                <div key={row.slug}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#F4F1EA]">{row.label}</span>
                    <span className="font-mono tabular-nums text-[#9C978E]">
                      {formatPrice(row.revenue)} · {row.units} {at.dashboard.unitsSold}
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-xs bg-white/[0.06]">
                    <div
                      className="h-full bg-[#C8A464] transition-all duration-300"
                      style={{ width: `${row.revenue > 0 ? Math.max(4, pct) : 0}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Order Status Breakdown */}
        <section className="border border-white/[0.08] bg-[#131317] p-6 rounded-sm lg:col-span-5">
          <h2 className="font-editorial text-2xl font-semibold text-[#F4F1EA]">
            {at.dashboard.orderStatusBreakdown}
          </h2>
          <dl className="mt-6 divide-y divide-white/[0.07] text-sm">
            {STATUS_LIST.map((statusKey) => {
              const count = statusCounts[statusKey];
              const pct = orders.length > 0 ? Math.round((count / orders.length) * 100) : 0;
              return (
                <div key={statusKey} className="flex items-center justify-between py-3">
                  <dt className="text-xs text-[#9C978E]">{at.orderStatuses[statusKey]}</dt>
                  <dd className="font-mono text-xs tabular-nums text-[#F4F1EA]">
                    {count}{' '}
                    <span className="text-[#6E6A63]">({pct}%)</span>
                  </dd>
                </div>
              );
            })}
          </dl>
        </section>
      </div>

      {/* Recent Orders Table */}
      <section className="border border-white/[0.08] bg-[#131317] p-6 rounded-sm">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-editorial text-2xl font-semibold text-[#F4F1EA]">
            {at.dashboard.recentOrders}
          </h2>
          <button
            type="button"
            onClick={() => onNavigateTab('orders')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#C8A464] hover:text-[#D8B77C] whitespace-nowrap cursor-pointer"
          >
            <span>{at.tabs.orders}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {recentOrders.length === 0 ? (
          <p className="mt-6 text-sm text-[#9C978E]">{at.dashboard.noOrdersYet}</p>
        ) : (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-white/[0.08] text-[#6E6A63]">
                <tr>
                  <th className="py-2.5 pr-4 font-medium">{at.orders.orderNumber}</th>
                  <th className="py-2.5 pr-4 font-medium">{at.orders.customer}</th>
                  <th className="py-2.5 pr-4 font-medium">{at.orders.date}</th>
                  <th className="py-2.5 pr-4 font-medium">{at.orders.orderStatus}</th>
                  <th className="py-2.5 pr-4 font-medium">{at.orders.paymentStatus}</th>
                  <th className="py-2.5 text-right font-medium">{at.orders.total}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {recentOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-white/[0.02]">
                    <td className="py-3 pr-4 font-mono text-[#F4F1EA] whitespace-nowrap">
                      {order.orderNumber}
                    </td>
                    <td className="py-3 pr-4 text-[#F4F1EA]">{order.shipping.fullName}</td>
                    <td className="py-3 pr-4 font-mono tabular-nums text-[#9C978E] whitespace-nowrap">
                      {order.createdAt.slice(0, 10)}
                    </td>
                    <td className="py-3 pr-4 text-[#C8A464] whitespace-nowrap">
                      {at.orderStatuses[order.status]}
                    </td>
                    <td className="py-3 pr-4 text-[#9C978E] whitespace-nowrap">
                      {at.paymentStatuses[order.paymentStatus]}
                    </td>
                    <td className="py-3 text-right font-mono tabular-nums text-[#F4F1EA] whitespace-nowrap">
                      {formatPrice(order.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
