import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { BookCard } from '../components/BookCard';
import { useLocale } from '../context/LocaleContext';
import { useStore } from '../context/StoreContext';
import { COLLECTIONS, getDefaultEdition } from '../data/books';
import type { BookFormat, EditionLanguage } from '../types/book';

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating' | 'newest';

const LANGUAGES: Array<'all' | EditionLanguage> = ['all', 'en', 'ru', 'uz'];
const FORMATS: Array<'all' | BookFormat> = ['all', 'hardcover', 'paperback', 'collectors', 'ebook'];

export function CatalogPage() {
  const { t, loc } = useLocale();
  const { books, categories } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const query = searchParams.get('q') ?? '';
  const category = searchParams.get('category') || 'all';
  const language = (searchParams.get('lang') as 'all' | EditionLanguage) || 'all';
  const format = (searchParams.get('format') as 'all' | BookFormat) || 'all';
  const collectionId = searchParams.get('collection') ?? '';
  const inStockOnly = searchParams.get('stock') === '1';
  const sort = (searchParams.get('sort') as SortOption) || 'featured';

  const activeCollection = useMemo(
    () => COLLECTIONS.find((c) => c.id === collectionId) ?? null,
    [collectionId]
  );

  const updateParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'all' || value === 'featured') {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next, { replace: true });
  };

  const clearAllFilters = () => {
    setSearchParams({}, { replace: true });
  };

  const hasActiveFilters = Boolean(
    query.trim() ||
      category !== 'all' ||
      language !== 'all' ||
      format !== 'all' ||
      collectionId ||
      inStockOnly
  );

  const filteredBooks = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    const matches = books.filter((book) => {
      if (category !== 'all' && book.category !== category && book.categoryId !== category) {
        return false;
      }
      if (collectionId && !book.collectionIds.includes(collectionId)) return false;
      if (language !== 'all' && book.editionLanguage !== language) return false;
      if (format !== 'all' && !book.editions.some((e) => e.format === format)) return false;
      if (inStockOnly && !book.editions.some((e) => e.inStock)) return false;

      if (normalizedQuery) {
        const haystack = [
          book.title.en,
          book.title.ru,
          book.title.uz,
          book.subtitle.en,
          book.subtitle.ru,
          book.subtitle.uz,
          book.author.en,
          book.author.ru,
          book.author.uz,
          book.synopsis.en,
          book.synopsis.ru,
          book.synopsis.uz,
          ...book.editions.map((e) => e.isbn),
        ]
          .join(' ')
          .toLowerCase();

        if (!haystack.includes(normalizedQuery)) return false;
      }

      return true;
    });

    const sorted = [...matches];
    sorted.sort((a, b) => {
      switch (sort) {
        case 'price-asc':
          return getDefaultEdition(a).price - getDefaultEdition(b).price;
        case 'price-desc':
          return getDefaultEdition(b).price - getDefaultEdition(a).price;
        case 'rating':
          return b.rating - a.rating || b.reviewCount - a.reviewCount;
        case 'newest':
          return b.publishedYear - a.publishedYear;
        case 'featured':
        default:
          return Number(b.featured) - Number(a.featured) || b.reviewCount - a.reviewCount;
      }
    });

    return sorted;
  }, [books, category, collectionId, format, inStockOnly, language, query, sort]);

  return (
    <div className="bg-[#0B0B0D] py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Page Header */}
        <header className="border-b border-white/[0.08] pb-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#F4F1EA]">
                {activeCollection ? loc(activeCollection.title) : t.catalog.title}
              </h1>
              <p className="mt-3 max-w-2xl text-sm text-[#9C978E]">
                {activeCollection ? loc(activeCollection.description) : t.catalog.subtitle}
              </p>
            </div>
            <p className="font-mono text-xs tabular-nums text-[#9C978E] whitespace-nowrap shrink-0">
              {filteredBooks.length} {t.catalog.resultsCount}
            </p>
          </div>
        </header>

        {/* Search & Sort Toolbar */}
        <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 max-w-xl">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E6A63]" />
            <input
              type="search"
              value={query}
              onChange={(e) => updateParam('q', e.target.value)}
              placeholder={t.catalog.searchPlaceholder}
              aria-label={t.catalog.searchPlaceholder}
              className="w-full rounded-sm border border-white/[0.12] bg-[#131317] py-2.5 pl-10 pr-10 text-sm text-[#F4F1EA] placeholder:text-[#6E6A63] focus:border-[#C8A464] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => updateParam('q', null)}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#9C978E] hover:text-[#F4F1EA] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Edition Language Select */}
            <div className="flex items-center gap-2">
              <label htmlFor="catalog-lang" className="text-xs text-[#9C978E] whitespace-nowrap">
                {t.catalog.filterLanguage}
              </label>
              <select
                id="catalog-lang"
                value={language}
                onChange={(e) => updateParam('lang', e.target.value)}
                className="rounded-sm border border-white/[0.12] bg-[#131317] px-3 py-2 text-xs text-[#F4F1EA] focus:border-[#C8A464] focus:outline-none cursor-pointer"
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>
                    {t.languages[lang]}
                  </option>
                ))}
              </select>
            </div>

            {/* Binding Format Select */}
            <div className="flex items-center gap-2">
              <label htmlFor="catalog-format" className="text-xs text-[#9C978E] whitespace-nowrap">
                {t.catalog.filterFormat}
              </label>
              <select
                id="catalog-format"
                value={format}
                onChange={(e) => updateParam('format', e.target.value)}
                className="rounded-sm border border-white/[0.12] bg-[#131317] px-3 py-2 text-xs text-[#F4F1EA] focus:border-[#C8A464] focus:outline-none cursor-pointer"
              >
                {FORMATS.map((fmt) => (
                  <option key={fmt} value={fmt}>
                    {t.formats[fmt]}
                  </option>
                ))}
              </select>
            </div>

            {/* Sort Select */}
            <div className="flex items-center gap-2">
              <label htmlFor="catalog-sort" className="text-xs text-[#9C978E] whitespace-nowrap">
                {t.catalog.sortBy}
              </label>
              <select
                id="catalog-sort"
                value={sort}
                onChange={(e) => updateParam('sort', e.target.value)}
                className="rounded-sm border border-white/[0.12] bg-[#131317] px-3 py-2 text-xs text-[#F4F1EA] focus:border-[#C8A464] focus:outline-none cursor-pointer"
              >
                <option value="featured">{t.catalog.sortFeatured}</option>
                <option value="price-asc">{t.catalog.sortPriceAsc}</option>
                <option value="price-desc">{t.catalog.sortPriceDesc}</option>
                <option value="rating">{t.catalog.sortRating}</option>
                <option value="newest">{t.catalog.sortNewest}</option>
              </select>
            </div>
          </div>
        </div>

        {/* Interactive Category Tabs + Stock Toggle */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-y border-white/[0.08] py-4">
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="tablist"
            aria-label={t.catalog.filterCategory}
          >
            <button
              type="button"
              role="tab"
              aria-selected={category === 'all'}
              onClick={() => updateParam('category', 'all')}
              className={`rounded-sm px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                category === 'all'
                  ? 'bg-[#C8A464] text-[#0B0B0D]'
                  : 'text-[#9C978E] hover:bg-white/[0.06] hover:text-[#F4F1EA]'
              }`}
            >
              {t.categories.all}
            </button>
            {categories.map((cat) => {
              const active = category === cat.slug || category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => updateParam('category', cat.slug)}
                  className={`rounded-sm px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#C8A464] text-[#0B0B0D]'
                      : 'text-[#9C978E] hover:bg-white/[0.06] hover:text-[#F4F1EA]'
                  }`}
                >
                  {loc(cat.name)}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-4">
            <label className="inline-flex items-center gap-2 text-xs text-[#9C978E] cursor-pointer select-none whitespace-nowrap">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => updateParam('stock', e.target.checked ? '1' : null)}
                className="h-3.5 w-3.5 rounded-sm border-white/20 bg-[#131317] accent-[#C8A464]"
              />
              <span>{t.catalog.inStockOnly}</span>
            </label>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#C8A464] hover:text-[#D8B77C] whitespace-nowrap cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
                <span>{t.catalog.clearFilters}</span>
              </button>
            )}
          </div>
        </div>

        {/* Active collection notice if filtering by collection */}
        {activeCollection && (
          <div className="mt-6 flex items-center justify-between border border-white/[0.08] bg-[#131317] px-4 py-3 text-xs rounded-sm">
            <div className="flex items-center gap-2 text-[#9C978E]">
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#C8A464]" />
              <span>
                {t.catalog.browsingCollection}:{' '}
                <strong className="font-medium text-[#F4F1EA]">
                  {loc(activeCollection.title)}
                </strong>
              </span>
            </div>
            <button
              type="button"
              onClick={() => updateParam('collection', null)}
              className="text-[#C8A464] hover:underline cursor-pointer"
            >
              {t.catalog.clearFilters}
            </button>
          </div>
        )}

        {/* Catalog Grid or Empty State */}
        {filteredBooks.length === 0 ? (
          <div className="mt-14 border border-white/[0.08] bg-[#131317] px-6 py-16 text-center rounded-sm">
            <h2 className="font-editorial text-2xl font-semibold text-[#F4F1EA]">
              {t.catalog.noResultsTitle}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#9C978E]">
              {t.catalog.noResultsBody}
            </p>
            <button
              type="button"
              onClick={clearAllFilters}
              className="mt-6 rounded-sm bg-[#C8A464] px-5 py-2.5 text-xs font-semibold text-[#0B0B0D] hover:bg-[#D8B77C] transition-colors cursor-pointer"
            >
              {t.catalog.clearFilters}
            </button>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
            {filteredBooks.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
