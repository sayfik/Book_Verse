import { ArrowRight, Search } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BookCard } from '../components/BookCard';
import { useLocale } from '../context/LocaleContext';
import { useStore } from '../context/StoreContext';
import {
  COLLECTIONS,
  CRAFT_BINDING_IMAGE,
  HERO_LIBRARY_IMAGE,
  TESTIMONIALS,
} from '../data/books';

export function HomePage() {
  const { t, loc } = useLocale();
  const { books } = useStore();
  const navigate = useNavigate();
  const [heroQuery, setHeroQuery] = useState('');

  const featuredBooks = books.filter((b) => b.featured).slice(0, 6);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = heroQuery.trim();
    if (trimmed) {
      navigate(`/catalog?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/catalog');
    }
  };

  return (
    <div className="bg-[#0B0B0D]">
      {/* Section 1: Storefront Split Hero */}
      <section className="border-b border-white/[0.08]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch lg:gap-12">
            {/* Left Copy & Search */}
            <div className="flex flex-col justify-between lg:col-span-5">
              <div>
                <p className="text-xs tracking-[0.14em] text-[#C8A464]">{t.home.kicker}</p>
                <h1
                  className="mt-5 font-editorial font-semibold tracking-tight text-[#F4F1EA] leading-[1.04]"
                  style={{ fontSize: 'clamp(2.5rem, 4.4vw, 4rem)' }}
                >
                  {t.home.heroTitle}
                </h1>
                <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-[#9C978E]">
                  {t.home.heroSubtitle}
                </p>

                {/* Functional Catalog Search Input */}
                <form onSubmit={handleHeroSearch} className="mt-8">
                  <div className="flex items-center border border-white/[0.12] bg-[#131317] rounded-sm focus-within:border-[#C8A464] transition-colors">
                    <Search className="ml-3.5 h-4 w-4 text-[#6E6A63] shrink-0" />
                    <input
                      type="search"
                      value={heroQuery}
                      onChange={(e) => setHeroQuery(e.target.value)}
                      placeholder={t.home.searchPlaceholder}
                      aria-label={t.home.searchPlaceholder}
                      className="w-full bg-transparent px-3 py-3 text-sm text-[#F4F1EA] placeholder:text-[#6E6A63] focus:outline-none"
                    />
                    <button
                      type="submit"
                      aria-label={t.home.exploreCatalog}
                      className="mr-1.5 rounded-sm px-3 py-1.5 text-xs font-medium text-[#C8A464] hover:bg-white/[0.06] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </form>

                {/* Primary CTA + Secondary Text Link */}
                <div className="mt-6 flex flex-wrap items-center gap-6">
                  <Link
                    to="/catalog"
                    className="inline-flex items-center gap-2 rounded-sm bg-[#C8A464] px-6 py-3 text-xs font-semibold text-[#0B0B0D] transition-colors hover:bg-[#D8B77C] whitespace-nowrap shrink-0"
                  >
                    <span>{t.home.exploreCatalog}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    to="/collections"
                    className="text-sm font-medium text-[#F4F1EA] underline-offset-4 hover:text-[#D8B77C] hover:underline whitespace-nowrap shrink-0"
                  >
                    {t.home.browseCollections}
                  </Link>
                </div>
              </div>

              {/* Quiet Editorial Index Footer inside Hero */}
              <div className="mt-10 grid grid-cols-3 gap-6 border-t border-white/[0.08] pt-6">
                <div>
                  <p className="font-mono text-lg font-medium tabular-nums text-[#F4F1EA]">
                    {books.length}
                  </p>
                  <p className="mt-0.5 text-xs text-[#9C978E]">{t.catalog.resultsCount}</p>
                </div>
                <div>
                  <p className="font-mono text-lg font-medium tabular-nums text-[#F4F1EA]">
                    EN · RU · UZ
                  </p>
                  <p className="mt-0.5 text-xs text-[#9C978E]">{t.catalog.filterLanguage}</p>
                </div>
                <div>
                  <p className="font-mono text-lg font-medium tabular-nums text-[#F4F1EA]">$60+</p>
                  <p className="mt-0.5 text-xs text-[#9C978E]">{t.cart.shippingFree}</p>
                </div>
              </div>
            </div>

            {/* Right Editorial Photography */}
            <div className="relative overflow-hidden rounded-sm border border-white/[0.08] bg-[#131317] min-h-[320px] lg:col-span-7">
              <img
                src={HERO_LIBRARY_IMAGE}
                alt={t.home.heroCaptionTitle}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0B0D]/85 via-[#0B0B0D]/20 to-transparent"
                aria-hidden="true"
              />
              <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
                <p className="font-editorial text-2xl font-medium text-[#F4F1EA]">
                  {t.home.heroCaptionTitle}
                </p>
                <p className="mt-1 text-xs text-[#9C978E]">{t.home.heroCaptionMeta}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Featured Editions Grid */}
      <section className="border-b border-white/[0.08] py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#F4F1EA]">
                {t.home.featuredHeading}
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-[#9C978E]">{t.home.featuredSubtitle}</p>
            </div>
            <Link
              to="/catalog"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#C8A464] hover:text-[#D8B77C] whitespace-nowrap shrink-0"
            >
              <span>{t.home.viewAllBooks}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
            {featuredBooks.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        </div>
      </section>

      {/* Section 3: Curated Literary Worlds */}
      <section className="border-b border-white/[0.08] bg-[#0F0F13] py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#F4F1EA]">
                {t.home.collectionsHeading}
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-[#9C978E]">{t.home.collectionsSubtitle}</p>
            </div>
            <Link
              to="/collections"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#C8A464] hover:text-[#D8B77C] whitespace-nowrap shrink-0"
            >
              <span>{t.home.browseCollections}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
            {COLLECTIONS.map((col) => {
              const count = books.filter((b) => b.collectionIds.includes(col.id)).length;
              return (
                <Link
                  key={col.id}
                  to={`/catalog?collection=${col.id}`}
                  className="group flex flex-col justify-between border border-white/[0.08] bg-[#131317] p-7 sm:p-8 rounded-sm transition-all duration-200 hover:border-[#C8A464]/45"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs text-[#9C978E]">
                      <span className="font-mono text-[#C8A464]">{col.number}</span>
                      <span className="font-mono tabular-nums">
                        {count} {t.collections.editionsCount}
                      </span>
                    </div>
                    <h3 className="mt-4 font-editorial text-2xl sm:text-3xl font-semibold text-[#F4F1EA] group-hover:text-[#D8B77C] transition-colors">
                      {loc(col.title)}
                    </h3>
                    <p className="mt-2 text-xs text-[#9C978E]">{loc(col.subtitle)}</p>
                    <p className="mt-4 text-sm leading-relaxed text-[#9C978E]">
                      {loc(col.description)}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-white/[0.07] pt-4 text-xs">
                    <span className="text-[#6E6A63] truncate">{loc(col.curator)}</span>
                    <span className="inline-flex items-center gap-1 font-medium text-[#F4F1EA] group-hover:text-[#C8A464] whitespace-nowrap shrink-0 ml-4">
                      {t.home.exploreCollection}
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 4: Craftsmanship & Reader Proof */}
      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-stretch">
            <div className="overflow-hidden rounded-sm border border-white/[0.08] bg-[#131317] lg:col-span-6">
              <img
                src={CRAFT_BINDING_IMAGE}
                alt={t.home.craftHeading}
                referrerPolicy="no-referrer"
                loading="lazy"
                className="h-full w-full object-cover min-h-[300px]"
              />
            </div>

            <div className="flex flex-col justify-between lg:col-span-6">
              <div>
                <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#F4F1EA]">
                  {t.home.craftHeading}
                </h2>
                <p className="mt-4 text-base text-[#F4F1EA]/90 leading-relaxed">
                  {t.home.craftLead}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[#9C978E]">{t.home.craftBody}</p>

                <div className="mt-8 space-y-6 border-t border-white/[0.08] pt-8">
                  <div>
                    <h3 className="font-sans text-sm font-semibold text-[#F4F1EA]">
                      {t.home.craftPoint1Title}
                    </h3>
                    <p className="mt-1.5 text-sm text-[#9C978E] leading-relaxed">
                      {t.home.craftPoint1Body}
                    </p>
                  </div>
                  <div>
                    <h3 className="font-sans text-sm font-semibold text-[#F4F1EA]">
                      {t.home.craftPoint2Title}
                    </h3>
                    <p className="mt-1.5 text-sm text-[#9C978E] leading-relaxed">
                      {t.home.craftPoint2Body}
                    </p>
                  </div>
                  <div>
                    <h3 className="font-sans text-sm font-semibold text-[#F4F1EA]">
                      {t.home.craftPoint3Title}
                    </h3>
                    <p className="mt-1.5 text-sm text-[#9C978E] leading-relaxed">
                      {t.home.craftPoint3Body}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-8">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 text-sm font-medium text-[#C8A464] hover:text-[#D8B77C]"
                >
                  <span>{t.home.readAbout}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>

          {/* Attributable Reader Reflections adjacent to craft claims */}
          <div className="mt-20 border-t border-white/[0.08] pt-14">
            <h3 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#F4F1EA]">
              {t.home.readersHeading}
            </h3>
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
              {TESTIMONIALS.map((item) => (
                <figure
                  key={item.id}
                  className="flex flex-col justify-between border border-white/[0.07] bg-[#131317] p-6 rounded-sm"
                >
                  <blockquote className="text-sm leading-relaxed text-[#F4F1EA]/90">
                    “{loc(item.quote)}”
                  </blockquote>
                  <figcaption className="mt-6 border-t border-white/[0.07] pt-4 text-xs">
                    <p className="font-medium text-[#F4F1EA]">{item.name}</p>
                    <p className="mt-0.5 text-[#9C978E]">
                      {loc(item.role)} · {loc(item.city)}
                    </p>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
