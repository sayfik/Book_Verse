import {
  ArrowRight,
  BookOpen,
  FolderTree,
  LayoutDashboard,
  Lock,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Users,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useLocale } from '../../context/LocaleContext';
import { useStore } from '../../context/StoreContext';
import { ADMIN_TRANSLATIONS } from '../../data/adminTranslations';
import { apiRequest } from '../../lib/apiClient';
import {
  fetchAllBooksAdmin,
  fetchAllCategoriesAdmin,
  fetchAllOrdersAdmin,
  fetchAllUsersAdmin,
  seedFirestoreCatalog,
} from '../../lib/firestoreService';
import type { Book, CategoryEntity, Order, UserProfile } from '../../types/book';
import { AdminBooksTab } from './AdminBooksTab';
import { AdminCategoriesTab } from './AdminCategoriesTab';
import { AdminDashboardTab } from './AdminDashboardTab';
import { AdminOrdersTab } from './AdminOrdersTab';
import { AdminUsersTab } from './AdminUsersTab';

type AdminTab = 'dashboard' | 'books' | 'categories' | 'orders' | 'users';

export function AdminPage() {
  const { locale } = useLocale();
  const at = ADMIN_TRANSLATIONS[locale].admin;
  const { user, authReady, isAdmin, backendAdminVerified } = useAuth();
  const { catalogSource, refreshCatalog } = useStore();

  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [books, setBooks] = useState<Book[]>([]);
  const [categories, setCategories] = useState<CategoryEntity[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [serverChecked, setServerChecked] = useState(false);
  const [error, setError] = useState('');

  const loadAdminDatasets = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      // Independent backend Firebase Admin SDK verification on every admin load
      await apiRequest('/api/admin/verify', { method: 'POST' }).then(() => {
        setServerChecked(true);
      }).catch(() => {
        setServerChecked(false);
      });

      const [fsBooks, fsCats, fsOrders, fsUsers] = await Promise.all([
        fetchAllBooksAdmin(),
        fetchAllCategoriesAdmin(),
        fetchAllOrdersAdmin(),
        fetchAllUsersAdmin(),
      ]);
      setBooks(fsBooks);
      setCategories(fsCats);
      setOrders(fsOrders);
      setUsers(fsUsers);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load admin data from Firestore.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authReady || !user || !isAdmin) return;
    void loadAdminDatasets();
  }, [authReady, isAdmin, loadAdminDatasets, user]);

  const handleDataChanged = useCallback(async () => {
    await Promise.all([loadAdminDatasets(), refreshCatalog()]);
  }, [loadAdminDatasets, refreshCatalog]);

  const handleSeedCatalog = useCallback(async () => {
    const result = await seedFirestoreCatalog();
    await handleDataChanged();
    return result;
  }, [handleDataChanged]);

  if (!authReady) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center text-sm text-[#9C978E]">
        {at.verifyingAccess}
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="bg-[#0B0B0D] py-16 sm:py-24">
        <div className="mx-auto max-w-lg px-4 text-center">
          <div className="border border-white/[0.09] bg-[#131317] p-8 sm:p-10 rounded-sm">
            <Lock className="mx-auto h-9 w-9 text-[#C8A464]" />
            <h1 className="mt-4 font-editorial text-3xl font-semibold text-[#F4F1EA]">
              {at.accessDeniedTitle}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#9C978E]">{at.accessDeniedBody}</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link
                to="/auth"
                state={{ from: '/admin' }}
                className="inline-flex items-center gap-2 rounded-sm bg-[#C8A464] px-6 py-3 text-xs font-semibold text-[#0B0B0D] hover:bg-[#D8B77C] transition-colors"
              >
                <span>{at.signInAsAdmin}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                to="/"
                className="rounded-sm border border-white/[0.14] px-5 py-3 text-xs font-medium text-[#F4F1EA] hover:bg-white/[0.06] transition-colors"
              >
                BookVerse
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const tabs: Array<{ id: AdminTab; label: string; icon: typeof LayoutDashboard; count?: number }> = [
    { id: 'dashboard', label: at.tabs.dashboard, icon: LayoutDashboard },
    { id: 'books', label: at.tabs.books, icon: BookOpen, count: books.length },
    { id: 'categories', label: at.tabs.categories, icon: FolderTree, count: categories.length },
    { id: 'orders', label: at.tabs.orders, icon: ShoppingBag, count: orders.length },
    { id: 'users', label: at.tabs.users, icon: Users, count: users.length },
  ];

  return (
    <div className="bg-[#0B0B0D] py-10 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Admin Header */}
        <header className="flex flex-col justify-between gap-4 border-b border-white/[0.08] pb-7 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs tracking-[0.14em] text-[#C8A464]">{at.kicker}</p>
            <h1 className="mt-2 font-editorial text-4xl sm:text-5xl font-semibold text-[#F4F1EA]">
              {at.title}
            </h1>
            <p className="mt-2 text-sm text-[#9C978E]">{at.subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 text-xs text-[#9C978E]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#C8A464]" />
              <span>
                {serverChecked || backendAdminVerified
                  ? at.backendVerified
                  : at.backendUnverified}
              </span>
            </span>

            <button
              type="button"
              onClick={() => void loadAdminDatasets()}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-sm border border-white/[0.14] px-3.5 py-2 text-xs font-medium text-[#F4F1EA] hover:border-[#C8A464] hover:text-[#C8A464] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>{at.refreshData}</span>
            </button>
          </div>
        </header>

        {/* Admin Navigation Tabs */}
        <nav
          aria-label="Admin sections"
          className="mt-6 flex items-center gap-1 overflow-x-auto border-b border-white/[0.08] pb-px"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'border-[#C8A464] text-[#F4F1EA]'
                    : 'border-transparent text-[#9C978E] hover:text-[#F4F1EA]'
                }`}
              >
                <Icon className={`h-3.5 w-3.5 ${active ? 'text-[#C8A464]' : ''}`} />
                <span>{tab.label}</span>
                {tab.count !== undefined && (
                  <span className="font-mono text-[11px] tabular-nums text-[#6E6A63]">
                    ({tab.count})
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {error && (
          <div className="mt-6 rounded-sm border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-300">
            {error}
          </div>
        )}

        {/* Active Tab Content */}
        <div className="mt-8">
          {activeTab === 'dashboard' && (
            <AdminDashboardTab
              books={books}
              categories={categories}
              orders={orders}
              users={users}
              catalogSource={catalogSource}
              onSeedCatalog={handleSeedCatalog}
              onNavigateTab={(tab) => setActiveTab(tab)}
            />
          )}

          {activeTab === 'books' && (
            <AdminBooksTab
              books={books}
              categories={categories}
              onChanged={handleDataChanged}
            />
          )}

          {activeTab === 'categories' && (
            <AdminCategoriesTab
              categories={categories}
              books={books}
              onChanged={handleDataChanged}
            />
          )}

          {activeTab === 'orders' && (
            <AdminOrdersTab orders={orders} users={users} onChanged={handleDataChanged} />
          )}

          {activeTab === 'users' && (
            <AdminUsersTab users={users} onChanged={handleDataChanged} />
          )}
        </div>
      </div>
    </div>
  );
}
