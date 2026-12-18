import { Menu, ShoppingBag, User, X } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLocale } from '../context/LocaleContext';
import { useStore } from '../context/StoreContext';
import { ADMIN_TRANSLATIONS } from '../data/adminTranslations';
import type { Locale } from '../types/book';

const LOCALES: Locale[] = ['en', 'ru', 'uz'];

export function Header() {
  const { locale, setLocale, t } = useLocale();
  const { user, isAdmin } = useAuth();
  const { totalCartCount, setCartDrawerOpen } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const at = ADMIN_TRANSLATIONS[locale].nav;

  const navItems = [
    { to: '/catalog', label: t.nav.catalog },
    { to: '/collections', label: t.nav.collections },
    { to: '/about', label: t.nav.about },
    { to: '/contact', label: t.nav.contact },
    ...(isAdmin ? [{ to: '/admin', label: at.admin }] : []),
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#0B0B0D]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Brand Wordmark */}
        <Link
          to="/"
          className="font-editorial text-2xl font-semibold tracking-tight text-[#F4F1EA] whitespace-nowrap shrink-0 transition-colors hover:text-[#D8B77C]"
        >
          BookVerse
        </Link>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-[#9C978E]"
        >
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `relative py-1 transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'text-[#F4F1EA] after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:bg-[#C8A464]'
                    : item.to === '/admin'
                    ? 'text-[#C8A464] hover:text-[#D8B77C]'
                    : 'hover:text-[#F4F1EA]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Zone 3: Language selector + Account link + Primary Bag Action */}
        <div className="flex items-center gap-3 sm:gap-4 shrink-0">
          <div
            className="hidden lg:flex items-center gap-0.5 text-xs font-mono"
            role="group"
            aria-label={t.footer.languageLabel}
          >
            {LOCALES.map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setLocale(code)}
                className={`px-2 py-1 uppercase transition-colors rounded-sm whitespace-nowrap shrink-0 cursor-pointer ${
                  locale === code
                    ? 'text-[#0B0B0D] bg-[#C8A464] font-medium'
                    : 'text-[#9C978E] hover:text-[#F4F1EA]'
                }`}
              >
                {code}
              </button>
            ))}
          </div>

          <Link
            to={user ? '/profile' : '/auth'}
            className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-[#9C978E] hover:text-[#F4F1EA] transition-colors whitespace-nowrap shrink-0"
          >
            <User className="h-3.5 w-3.5" />
            <span>{user ? at.profile : at.signIn}</span>
          </Link>

          <button
            type="button"
            onClick={() => setCartDrawerOpen(true)}
            className="inline-flex items-center gap-2 rounded-sm bg-[#C8A464] px-3.5 py-2 text-xs font-semibold text-[#0B0B0D] transition-colors hover:bg-[#D8B77C] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>{t.nav.bag}</span>
            <span className="font-mono tabular-nums">({totalCartCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? t.nav.close : t.nav.menu}
            aria-expanded={mobileMenuOpen}
            className="inline-flex md:hidden items-center justify-center rounded-sm border border-white/[0.1] p-2 text-[#F4F1EA] hover:bg-white/[0.06] cursor-pointer"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-white/[0.08] bg-[#111115] px-4 py-5">
          <nav className="flex flex-col gap-1" aria-label="Mobile Primary">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `px-3 py-2.5 text-sm font-medium rounded-sm transition-colors ${
                    isActive
                      ? 'bg-white/[0.06] text-[#C8A464]'
                      : 'text-[#F4F1EA] hover:bg-white/[0.04]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <NavLink
              to={user ? '/profile' : '/auth'}
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `px-3 py-2.5 text-sm font-medium rounded-sm transition-colors ${
                  isActive
                    ? 'bg-white/[0.06] text-[#C8A464]'
                    : 'text-[#9C978E] hover:bg-white/[0.04] hover:text-[#F4F1EA]'
                }`
              }
            >
              {user ? at.profile : at.signIn}
            </NavLink>
            <NavLink
              to="/orders"
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `px-3 py-2.5 text-sm font-medium rounded-sm transition-colors ${
                  isActive
                    ? 'bg-white/[0.06] text-[#C8A464]'
                    : 'text-[#9C978E] hover:bg-white/[0.04] hover:text-[#F4F1EA]'
                }`
              }
            >
              {t.nav.orders}
            </NavLink>
          </nav>

          <div className="mt-4 flex items-center justify-between border-t border-white/[0.08] pt-4">
            <span className="text-xs text-[#9C978E]">{t.footer.languageLabel}</span>
            <div className="flex items-center gap-1 font-mono text-xs">
              {LOCALES.map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLocale(code)}
                  className={`px-2.5 py-1.5 uppercase rounded-sm cursor-pointer ${
                    locale === code
                      ? 'bg-[#C8A464] text-[#0B0B0D] font-medium'
                      : 'text-[#9C978E] hover:text-[#F4F1EA]'
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
