import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLocale } from '../context/LocaleContext';
import { ADMIN_TRANSLATIONS } from '../data/adminTranslations';
import { COLLECTIONS } from '../data/books';
import type { Locale } from '../types/book';

const LOCALES: { code: Locale; label: string }[] = [
  { code: 'en', label: 'English' },
  { code: 'ru', label: 'Русский' },
  { code: 'uz', label: 'O‘zbekcha' },
];

export function Footer() {
  const { locale, setLocale, t, loc } = useLocale();
  const { user, isAdmin } = useAuth();
  const at = ADMIN_TRANSLATIONS[locale].nav;

  return (
    <footer className="border-t border-white/[0.08] bg-[#09090B] text-[#9C978E]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-4">
            <Link
              to="/"
              className="font-editorial text-2xl font-semibold text-[#F4F1EA] hover:text-[#D8B77C] transition-colors"
            >
              BookVerse
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#9C978E]">
              {t.footer.description}
            </p>
            <p className="mt-5 text-xs text-[#6E6A63]">{t.footer.showroomLine}</p>
          </div>

          {/* Navigation */}
          <div className="md:col-span-2">
            <h3 className="font-sans text-xs font-semibold tracking-wider text-[#F4F1EA]">
              {t.footer.colExplore}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/catalog" className="hover:text-[#F4F1EA] transition-colors">
                  {t.nav.catalog}
                </Link>
              </li>
              <li>
                <Link to="/collections" className="hover:text-[#F4F1EA] transition-colors">
                  {t.nav.collections}
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#F4F1EA] transition-colors">
                  {t.nav.about}
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#F4F1EA] transition-colors">
                  {t.nav.contact}
                </Link>
              </li>
            </ul>
          </div>

          {/* Curated Shelves */}
          <div className="md:col-span-3">
            <h3 className="font-sans text-xs font-semibold tracking-wider text-[#F4F1EA]">
              {t.footer.colCollections}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {COLLECTIONS.map((col) => (
                <li key={col.id}>
                  <Link
                    to={`/catalog?collection=${col.id}`}
                    className="hover:text-[#F4F1EA] transition-colors"
                  >
                    {loc(col.title)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Reader Services & Language */}
          <div className="md:col-span-3">
            <h3 className="font-sans text-xs font-semibold tracking-wider text-[#F4F1EA]">
              {t.footer.colService}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/cart" className="hover:text-[#F4F1EA] transition-colors">
                  {t.nav.bag}
                </Link>
              </li>
              <li>
                <Link to="/orders" className="hover:text-[#F4F1EA] transition-colors">
                  {t.footer.readingListAndOrders}
                </Link>
              </li>
              <li>
                <Link to="/checkout" className="hover:text-[#F4F1EA] transition-colors">
                  {t.cart.checkout}
                </Link>
              </li>
              <li>
                <Link
                  to={user ? '/profile' : '/auth'}
                  className="hover:text-[#F4F1EA] transition-colors"
                >
                  {user ? at.profile : at.signIn}
                </Link>
              </li>
              {isAdmin && (
                <li>
                  <Link to="/admin" className="text-[#C8A464] hover:text-[#D8B77C] transition-colors">
                    {at.admin}
                  </Link>
                </li>
              )}
            </ul>

            <div className="mt-6">
              <p className="text-xs text-[#6E6A63]">{t.footer.languageLabel}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {LOCALES.map((item) => (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => setLocale(item.code)}
                    className={`px-2.5 py-1 text-xs rounded-sm border transition-colors cursor-pointer ${
                      locale === item.code
                        ? 'border-[#C8A464] text-[#C8A464]'
                        : 'border-white/[0.08] text-[#9C978E] hover:border-white/20 hover:text-[#F4F1EA]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/[0.07] pt-6 text-xs text-[#6E6A63] sm:flex-row sm:items-center">
          <p>{t.footer.rights}</p>
          <p>EN · RU · UZ</p>
        </div>
      </div>
    </footer>
  );
}
