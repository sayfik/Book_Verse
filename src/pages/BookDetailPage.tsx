import { ArrowLeft, Bookmark, Check, Minus, Plus, ShoppingBag, Star } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { BookCard } from '../components/BookCard';
import { BookCover } from '../components/BookCover';
import { useLocale } from '../context/LocaleContext';
import { useStore } from '../context/StoreContext';
import { getDefaultEdition } from '../data/books';
import type { BookFormat } from '../types/book';

type DetailTab = 'overview' | 'excerpt' | 'specs' | 'reviews';

export function BookDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { t, loc, formatPrice } = useLocale();
  const {
    books,
    categories,
    getBookBySlug,
    addToCart,
    isSaved,
    toggleSaved,
    getReviewsForBook,
    loadReviewsForBook,
    addReview,
    showToast,
  } = useStore();

  const book = slug ? getBookBySlug(slug) : undefined;

  const [selectedFormat, setSelectedFormat] = useState<BookFormat>(() =>
    book ? getDefaultEdition(book).format : 'hardcover'
  );
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<DetailTab>('overview');

  // Review form state
  const [reviewName, setReviewName] = useState('');
  const [reviewLocation, setReviewLocation] = useState('');
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewSuccess, setReviewSuccess] = useState(false);

  useEffect(() => {
    if (book) {
      setSelectedFormat(getDefaultEdition(book).format);
      setQuantity(1);
      setActiveTab('overview');
      setReviewSuccess(false);
      void loadReviewsForBook(book.id);
    }
  }, [book?.id, loadReviewsForBook]);

  const relatedBooks = useMemo(() => {
    if (!book) return [];
    return books
      .filter(
        (candidate) =>
          candidate.id !== book.id &&
          (candidate.category === book.category ||
            candidate.collectionIds.some((c) => book.collectionIds.includes(c)))
      )
      .slice(0, 3);
  }, [book, books]);

  if (!book) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <h1 className="font-editorial text-4xl font-semibold text-[#F4F1EA]">
          {t.bookDetail.notFoundTitle}
        </h1>
        <p className="mt-3 text-sm text-[#9C978E]">{t.bookDetail.notFoundBody}</p>
        <Link
          to="/catalog"
          className="mt-8 inline-flex items-center gap-2 rounded-sm bg-[#C8A464] px-5 py-2.5 text-xs font-semibold text-[#0B0B0D]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{t.bookDetail.backToCatalog}</span>
        </Link>
      </div>
    );
  }

  const activeEdition =
    book.editions.find((e) => e.format === selectedFormat) ?? getDefaultEdition(book);
  const title = loc(book.title);
  const subtitle = loc(book.subtitle);
  const author = loc(book.author);
  const saved = isSaved(book.id);
  const reviews = getReviewsForBook(book.id);

  const handleAddToBag = () => {
    if (!activeEdition.inStock) return;
    addToCart(book.id, activeEdition.format, quantity, true);
    showToast(`${t.toast.addedToBag}: ${title}`);
  };

  const handleToggleSave = () => {
    const added = toggleSaved(book.id);
    showToast(added ? t.toast.savedBook : t.toast.removedSaved);
  };

  const categoryObj = categories.find(
    (c) => c.slug === book.category || c.id === book.categoryId
  );
  const categoryLabel = categoryObj
    ? loc(categoryObj.name)
    : (t.categories as Record<string, string>)[book.category] ?? book.category;

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewName.trim() || !reviewTitle.trim() || !reviewComment.trim()) return;
    await addReview(book.id, {
      author: reviewName.trim(),
      location: reviewLocation.trim() || 'Tashkent',
      rating: reviewRating,
      title: {
        en: reviewTitle.trim(),
        ru: reviewTitle.trim(),
        uz: reviewTitle.trim(),
      },
      comment: {
        en: reviewComment.trim(),
        ru: reviewComment.trim(),
        uz: reviewComment.trim(),
      },
    });
    setReviewName('');
    setReviewLocation('');
    setReviewTitle('');
    setReviewComment('');
    setReviewRating(5);
    setReviewSuccess(true);
  };

  return (
    <div className="bg-[#0B0B0D] pb-24 lg:pb-16">
      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#9C978E]">
          <Link to="/catalog" className="inline-flex items-center gap-1.5 hover:text-[#F4F1EA]">
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{t.bookDetail.backToCatalog}</span>
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            to={`/catalog?category=${book.category}`}
            className="hover:text-[#F4F1EA] transition-colors"
          >
            {categoryLabel}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="truncate text-[#F4F1EA]">{title}</span>
        </nav>

        {/* Main 2-Column Sticky Product Module */}
        <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Left: Cover Presentation */}
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-24">
              <div className="overflow-hidden rounded-sm border border-white/[0.08] bg-[#131317]">
                <BookCover
                  title={title}
                  author={author}
                  coverImage={book.coverImage}
                  coverStyle={book.coverStyle}
                />
              </div>
              <div className="mt-4 flex items-center justify-between text-xs text-[#9C978E] px-1">
                <span>{loc(book.paperStock)}</span>
                <span className="font-mono tabular-nums">{book.pages} pp.</span>
              </div>
            </div>
          </div>

          {/* Right: Contiguous Purchase Module */}
          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#9C978E]">
              <span>{categoryLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{t.languages[book.editionLanguage]}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{book.publishedYear}</span>
            </div>

            <h1 className="mt-3 font-editorial text-4xl sm:text-5xl font-semibold leading-[1.08] text-[#F4F1EA]">
              {title}
            </h1>
            <p className="mt-2 text-base text-[#9C978E]">{subtitle}</p>
            <p className="mt-3 text-sm font-medium text-[#F4F1EA]">{author}</p>

            {/* Rating Line */}
            <div className="mt-4 flex items-center gap-2 text-xs text-[#9C978E]">
              <div className="flex items-center gap-0.5 text-[#C8A464]" aria-hidden="true">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`h-3.5 w-3.5 ${
                      i < Math.round(book.rating) ? 'fill-[#C8A464]' : 'text-white/20'
                    }`}
                  />
                ))}
              </div>
              <span className="font-mono tabular-nums text-[#F4F1EA]">
                {book.rating.toFixed(1)}
              </span>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => setActiveTab('reviews')}
                className="hover:text-[#F4F1EA] underline-offset-4 hover:underline cursor-pointer"
              >
                {reviews.length} {t.bookDetail.tabReviews}
              </button>
            </div>

            {/* Price & Stock */}
            <div className="mt-7 border-y border-white/[0.08] py-6">
              <div className="flex items-baseline gap-4">
                <span className="font-mono text-3xl font-medium tabular-nums text-[#F4F1EA]">
                  {formatPrice(activeEdition.price)}
                </span>
                <span className="font-mono text-xs text-[#6E6A63]">
                  ISBN {activeEdition.isbn}
                </span>
              </div>

              <p
                className={`mt-2 text-xs ${
                  !activeEdition.inStock
                    ? 'text-red-400'
                    : activeEdition.stockCount <= 6
                    ? 'text-amber-400'
                    : 'text-[#9C978E]'
                }`}
              >
                {!activeEdition.inStock
                  ? t.bookDetail.outOfStock
                  : activeEdition.stockCount <= 6
                  ? `${t.bookDetail.lowStock} (${activeEdition.stockCount})`
                  : t.bookDetail.inStock}
              </p>

              {/* Format / Binding Selector */}
              <div className="mt-6">
                <p className="text-xs font-medium text-[#9C978E]">{t.bookDetail.selectEdition}</p>
                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  {book.editions.map((ed) => {
                    const selected = ed.format === activeEdition.format;
                    return (
                      <button
                        key={ed.format}
                        type="button"
                        onClick={() => setSelectedFormat(ed.format)}
                        className={`flex flex-col items-start rounded-sm border p-3.5 text-left transition-colors cursor-pointer ${
                          selected
                            ? 'border-[#C8A464] bg-[#C8A464]/10'
                            : 'border-white/[0.1] bg-[#131317] hover:border-white/25'
                        }`}
                      >
                        <span className="text-xs font-medium text-[#F4F1EA]">
                          {t.formats[ed.format]}
                        </span>
                        <span className="mt-1 font-mono text-sm tabular-nums text-[#C8A464]">
                          {formatPrice(ed.price)}
                        </span>
                        {!ed.inStock && (
                          <span className="mt-1 text-[11px] text-[#6E6A63]">
                            {t.catalog.outOfStock}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quantity & Purchase Controls */}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center rounded-sm border border-white/[0.14] bg-[#131317]">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="p-3 text-[#9C978E] hover:text-[#F4F1EA] cursor-pointer"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-10 text-center font-mono text-sm tabular-nums text-[#F4F1EA]">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                    aria-label="Increase quantity"
                    className="p-3 text-[#9C978E] hover:text-[#F4F1EA] cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleAddToBag}
                  disabled={!activeEdition.inStock}
                  className={`flex-1 min-w-[200px] inline-flex items-center justify-center gap-2 rounded-sm px-6 py-3 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    activeEdition.inStock
                      ? 'bg-[#C8A464] text-[#0B0B0D] hover:bg-[#D8B77C]'
                      : 'bg-white/[0.06] text-[#6E6A63] cursor-not-allowed'
                  }`}
                >
                  <ShoppingBag className="h-4 w-4" />
                  <span>
                    {activeEdition.inStock
                      ? `${t.bookDetail.addToBag} · ${formatPrice(activeEdition.price * quantity)}`
                      : t.catalog.outOfStock}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleToggleSave}
                  className={`inline-flex items-center gap-2 rounded-sm border px-4 py-3 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    saved
                      ? 'border-[#C8A464] text-[#C8A464] bg-[#C8A464]/10'
                      : 'border-white/[0.14] text-[#F4F1EA] hover:bg-white/[0.06]'
                  }`}
                >
                  <Bookmark className={`h-3.5 w-3.5 ${saved ? 'fill-[#C8A464]' : ''}`} />
                  <span>{saved ? t.bookDetail.savedToList : t.bookDetail.saveToList}</span>
                </button>
              </div>

              <p className="mt-4 text-xs text-[#6E6A63]">{t.bookDetail.freeDeliveryNote}</p>
            </div>

            {/* Editorial Detail Tabs */}
            <div className="mt-8">
              <div
                className="flex flex-wrap gap-1 border-b border-white/[0.08]"
                role="tablist"
                aria-label="Book information sections"
              >
                {(
                  [
                    ['overview', t.bookDetail.tabOverview],
                    ['excerpt', t.bookDetail.tabExcerpt],
                    ['specs', t.bookDetail.tabSpecs],
                    ['reviews', `${t.bookDetail.tabReviews} (${reviews.length})`],
                  ] as const
                ).map(([tabKey, label]) => {
                  const active = activeTab === tabKey;
                  return (
                    <button
                      key={tabKey}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveTab(tabKey)}
                      className={`px-4 py-3 text-xs font-medium border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                        active
                          ? 'border-[#C8A464] text-[#F4F1EA]'
                          : 'border-transparent text-[#9C978E] hover:text-[#F4F1EA]'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>

              <div className="pt-6">
                {activeTab === 'overview' && (
                  <div className="space-y-6">
                    <p className="text-[15px] leading-relaxed text-[#F4F1EA]/90 max-w-2xl">
                      {loc(book.synopsis)}
                    </p>
                    <div className="border border-white/[0.08] bg-[#131317] p-6 rounded-sm">
                      <p className="text-xs font-medium text-[#C8A464]">
                        {t.bookDetail.editorialNote}
                      </p>
                      <p className="mt-2 text-sm leading-relaxed text-[#9C978E]">
                        {loc(book.editorialNote)}
                      </p>
                    </div>
                  </div>
                )}

                {activeTab === 'excerpt' && (
                  <article className="border border-white/[0.08] bg-[#131317] p-7 sm:p-9 rounded-sm">
                    <p className="text-xs tracking-[0.12em] text-[#C8A464]">
                      {t.bookDetail.readExcerpt}
                    </p>
                    <h2 className="mt-2 font-editorial text-2xl font-semibold text-[#F4F1EA]">
                      {loc(book.excerptChapterTitle)}
                    </h2>
                    <p className="mt-5 font-editorial text-xl italic leading-relaxed text-[#F4F1EA]/90">
                      “{loc(book.excerpt)}”
                    </p>
                  </article>
                )}

                {activeTab === 'specs' && (
                  <dl className="divide-y divide-white/[0.08] border-y border-white/[0.08] text-sm">
                    {[
                      [t.bookDetail.specsPublisher, loc(book.publisher)],
                      [t.bookDetail.specsYear, String(book.publishedYear)],
                      [t.bookDetail.specsPages, `${book.pages}`],
                      [t.bookDetail.specsDimensions, book.dimensions],
                      [t.bookDetail.specsPaper, loc(book.paperStock)],
                      [t.bookDetail.specsLanguage, t.languages[book.editionLanguage]],
                      [t.bookDetail.specsBinding, t.formats[activeEdition.format]],
                      [t.bookDetail.specsIsbn, activeEdition.isbn],
                    ].map(([label, value]) => (
                      <div key={label} className="grid grid-cols-3 gap-4 py-3.5">
                        <dt className="text-xs text-[#9C978E]">{label}</dt>
                        <dd className="col-span-2 text-sm text-[#F4F1EA] font-mono tabular-nums">
                          {value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                )}

                {activeTab === 'reviews' && (
                  <div className="space-y-8">
                    {reviews.length > 0 && (
                      <div className="space-y-4">
                        {reviews.map((rev) => (
                          <div
                            key={rev.id}
                            className="border border-white/[0.08] bg-[#131317] p-5 rounded-sm"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#9C978E]">
                              <div>
                                <span className="font-medium text-[#F4F1EA]">{rev.author}</span>
                                <span className="mx-1.5" aria-hidden="true">
                                  ·
                                </span>
                                <span>{rev.location}</span>
                                {rev.verified && (
                                  <>
                                    <span className="mx-1.5" aria-hidden="true">
                                      ·
                                    </span>
                                    <span className="text-[#C8A464]">
                                      {t.bookDetail.verifiedReader}
                                    </span>
                                  </>
                                )}
                              </div>
                              <span className="font-mono tabular-nums">{rev.date}</span>
                            </div>
                            <h3 className="mt-3 font-editorial text-xl font-semibold text-[#F4F1EA]">
                              {loc(rev.title)}
                            </h3>
                            <p className="mt-2 text-sm leading-relaxed text-[#9C978E]">
                              {loc(rev.comment)}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Add Review Form */}
                    <form
                      onSubmit={handleReviewSubmit}
                      className="border border-white/[0.08] bg-[#131317] p-6 rounded-sm space-y-4"
                    >
                      <h3 className="font-editorial text-2xl font-semibold text-[#F4F1EA]">
                        {t.bookDetail.writeReview}
                      </h3>

                      {reviewSuccess && (
                        <div className="flex items-center gap-2 text-xs text-[#C8A464]">
                          <Check className="h-4 w-4" />
                          <span>{t.bookDetail.reviewSubmitted}</span>
                        </div>
                      )}

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label htmlFor="rev-name" className="block text-xs text-[#9C978E]">
                            {t.bookDetail.reviewName}
                          </label>
                          <input
                            id="rev-name"
                            type="text"
                            required
                            value={reviewName}
                            onChange={(e) => setReviewName(e.target.value)}
                            className="mt-1.5 w-full rounded-sm border border-white/[0.12] bg-[#0B0B0D] px-3 py-2 text-sm text-[#F4F1EA] focus:border-[#C8A464] focus:outline-none"
                          />
                        </div>
                        <div>
                          <label htmlFor="rev-city" className="block text-xs text-[#9C978E]">
                            {t.bookDetail.reviewLocation}
                          </label>
                          <input
                            id="rev-city"
                            type="text"
                            value={reviewLocation}
                            onChange={(e) => setReviewLocation(e.target.value)}
                            className="mt-1.5 w-full rounded-sm border border-white/[0.12] bg-[#0B0B0D] px-3 py-2 text-sm text-[#F4F1EA] focus:border-[#C8A464] focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="text-xs text-[#9C978E]">{t.bookDetail.reviewRating}</span>
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((starVal) => (
                            <button
                              key={starVal}
                              type="button"
                              onClick={() => setReviewRating(starVal)}
                              aria-label={`${starVal} stars`}
                              className="p-1 cursor-pointer"
                            >
                              <Star
                                className={`h-4 w-4 ${
                                  starVal <= reviewRating
                                    ? 'fill-[#C8A464] text-[#C8A464]'
                                    : 'text-white/25'
                                }`}
                              />
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label htmlFor="rev-title" className="block text-xs text-[#9C978E]">
                          {t.bookDetail.reviewTitle}
                        </label>
                        <input
                          id="rev-title"
                          type="text"
                          required
                          value={reviewTitle}
                          onChange={(e) => setReviewTitle(e.target.value)}
                          className="mt-1.5 w-full rounded-sm border border-white/[0.12] bg-[#0B0B0D] px-3 py-2 text-sm text-[#F4F1EA] focus:border-[#C8A464] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label htmlFor="rev-comment" className="block text-xs text-[#9C978E]">
                          {t.bookDetail.reviewComment}
                        </label>
                        <textarea
                          id="rev-comment"
                          rows={3}
                          required
                          value={reviewComment}
                          onChange={(e) => setReviewComment(e.target.value)}
                          className="mt-1.5 w-full rounded-sm border border-white/[0.12] bg-[#0B0B0D] px-3 py-2 text-sm text-[#F4F1EA] focus:border-[#C8A464] focus:outline-none"
                        />
                      </div>

                      <button
                        type="submit"
                        className="rounded-sm bg-[#C8A464] px-5 py-2.5 text-xs font-semibold text-[#0B0B0D] hover:bg-[#D8B77C] transition-colors cursor-pointer"
                      >
                        {t.bookDetail.submitReview}
                      </button>
                    </form>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Companion / Related Volumes */}
        {relatedBooks.length > 0 && (
          <section className="mt-20 border-t border-white/[0.08] pt-14">
            <h2 className="font-editorial text-3xl font-semibold text-[#F4F1EA]">
              {t.bookDetail.relatedHeading}
            </h2>
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {relatedBooks.map((item) => (
                <BookCard key={item.id} book={item} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Mobile Sticky Bottom Buy Bar (compact, <= 10% viewport height) */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-4 border-t border-white/[0.1] bg-[#111115]/95 px-4 py-3 backdrop-blur-md lg:hidden">
        <div className="min-w-0">
          <p className="truncate text-xs text-[#9C978E]">{t.formats[activeEdition.format]}</p>
          <p className="font-mono text-base font-medium tabular-nums text-[#F4F1EA]">
            {formatPrice(activeEdition.price * quantity)}
          </p>
        </div>
        <button
          type="button"
          onClick={handleAddToBag}
          disabled={!activeEdition.inStock}
          className="rounded-sm bg-[#C8A464] px-5 py-2.5 text-xs font-semibold text-[#0B0B0D] hover:bg-[#D8B77C] whitespace-nowrap shrink-0 cursor-pointer"
        >
          {activeEdition.inStock ? t.bookDetail.addToBag : t.catalog.outOfStock}
        </button>
      </div>
    </div>
  );
}
