import { ArrowRight, Minus, Plus, ShoppingBag, Tag, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookCover } from '../components/BookCover';
import { useLocale } from '../context/LocaleContext';
import { useStore } from '../context/StoreContext';
import { FREE_SHIPPING_THRESHOLD, PROMO_CODES, getDefaultEdition } from '../data/books';

export function CartPage() {
  const { t, loc, formatPrice } = useLocale();
  const {
    getBookById,
    cart,
    savedIds,
    subtotal,
    discountAmount,
    appliedPromo,
    isFreeShippingByPromo,
    updateQuantity,
    removeFromCart,
    addToCart,
    applyPromoCode,
    removePromoCode,
    showToast,
  } = useStore();

  const [promoInput, setPromoInput] = useState('');
  const [promoError, setPromoError] = useState('');

  const standardShipping =
    cart.length === 0 || isFreeShippingByPromo || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : 8;
  const total = Math.max(0, subtotal - discountAmount + standardShipping);
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  const savedBooks = savedIds
    .map((id) => getBookById(id))
    .filter((b): b is NonNullable<typeof b> => Boolean(b));

  const handlePromoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyPromoCode(promoInput);
    if (res.ok) {
      setPromoError('');
      setPromoInput('');
    } else {
      setPromoError(t.cart.promoInvalid);
    }
  };

  return (
    <div className="bg-[#0B0B0D] py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <header className="border-b border-white/[0.08] pb-8">
          <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#F4F1EA]">
            {t.cart.pageTitle}
          </h1>
          <p className="mt-3 text-sm text-[#9C978E]">{t.cart.pageSubtitle}</p>
        </header>

        {cart.length === 0 ? (
          <div className="mt-12 border border-white/[0.08] bg-[#131317] px-6 py-16 text-center rounded-sm">
            <ShoppingBag className="mx-auto h-10 w-10 text-[#6E6A63]" strokeWidth={1.5} />
            <h2 className="mt-4 font-editorial text-3xl font-semibold text-[#F4F1EA]">
              {t.cart.emptyTitle}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#9C978E]">{t.cart.emptyBody}</p>
            <Link
              to="/catalog"
              className="mt-7 inline-flex items-center gap-2 rounded-sm bg-[#C8A464] px-6 py-3 text-xs font-semibold text-[#0B0B0D] hover:bg-[#D8B77C] transition-colors"
            >
              <span>{t.cart.continueShopping}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* Cart Items Column */}
            <div className="lg:col-span-8">
              <div className="mb-6 border border-white/[0.08] bg-[#131317] px-5 py-4 rounded-sm">
                <p className="text-xs text-[#9C978E]">
                  {remainingForFreeShipping === 0 || isFreeShippingByPromo ? (
                    <span className="text-[#C8A464]">{t.cart.freeShippingUnlocked}</span>
                  ) : (
                    <>
                      <span className="font-mono font-medium text-[#F4F1EA] tabular-nums">
                        {formatPrice(remainingForFreeShipping)}
                      </span>{' '}
                      {t.cart.freeShippingRemaining}
                    </>
                  )}
                </p>
              </div>

              <ul className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
                {cart.map((item) => {
                  const book = getBookById(item.bookId);
                  if (!book) return null;
                  const edition =
                    book.editions.find((e) => e.format === item.format) ?? getDefaultEdition(book);
                  const title = loc(book.title);
                  const author = loc(book.author);

                  return (
                    <li
                      key={`${item.bookId}-${item.format}`}
                      className="flex flex-col gap-5 py-6 sm:flex-row sm:items-center"
                    >
                      <Link to={`/book/${book.slug}`} className="w-24 shrink-0">
                        <BookCover
                          title={title}
                          author={author}
                          coverImage={book.coverImage}
                          coverStyle={book.coverStyle}
                          compact
                        />
                      </Link>

                      <div className="flex-1 min-w-0">
                        <Link
                          to={`/book/${book.slug}`}
                          className="font-editorial text-2xl font-semibold text-[#F4F1EA] hover:text-[#D8B77C]"
                        >
                          {title}
                        </Link>
                        <p className="mt-1 text-sm text-[#9C978E]">{author}</p>
                        <p className="mt-1.5 text-xs text-[#6E6A63]">
                          {t.formats[item.format]} · ISBN{' '}
                          <span className="font-mono">{edition.isbn}</span>
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-6 sm:justify-end">
                        <div className="inline-flex items-center rounded-sm border border-white/[0.12] bg-[#131317]">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.bookId, item.format, item.quantity - 1)}
                            aria-label="Decrease quantity"
                            className="p-2 text-[#9C978E] hover:text-[#F4F1EA] cursor-pointer"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-9 text-center font-mono text-sm tabular-nums text-[#F4F1EA]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            disabled={
                              item.format !== 'ebook' &&
                              edition.stockCount > 0 &&
                              item.quantity >= Math.min(20, edition.stockCount)
                            }
                            onClick={() => updateQuantity(item.bookId, item.format, item.quantity + 1)}
                            aria-label="Increase quantity"
                            className="p-2 text-[#9C978E] hover:text-[#F4F1EA] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div className="w-24 text-right">
                          <p className="font-mono text-base font-medium tabular-nums text-[#F4F1EA]">
                            {formatPrice(edition.price * item.quantity)}
                          </p>
                          <p className="font-mono text-[11px] text-[#6E6A63] tabular-nums">
                            {formatPrice(edition.price)} × {item.quantity}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            removeFromCart(item.bookId, item.format);
                            showToast(t.toast.removedFromBag);
                          }}
                          aria-label={t.cart.remove}
                          className="p-2 text-[#6E6A63] hover:text-[#F4F1EA] cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Order Summary & Promo Code Column */}
            <aside className="lg:col-span-4">
              <div className="border border-white/[0.08] bg-[#131317] p-6 sm:p-7 rounded-sm lg:sticky lg:top-24">
                <h2 className="font-editorial text-2xl font-semibold text-[#F4F1EA]">
                  {t.cart.orderSummary}
                </h2>

                {/* Promo Code Form */}
                <div className="mt-6 border-b border-white/[0.08] pb-6">
                  <label htmlFor="cart-promo" className="block text-xs text-[#9C978E]">
                    {t.cart.promoLabel}
                  </label>
                  {appliedPromo ? (
                    <div className="mt-2 flex items-center justify-between border border-[#C8A464]/40 bg-[#C8A464]/10 px-3 py-2 rounded-sm text-xs">
                      <div className="flex items-center gap-2 text-[#C8A464]">
                        <Tag className="h-3.5 w-3.5" />
                        <span className="font-mono font-medium">{appliedPromo}</span>
                        <span>· {loc(PROMO_CODES[appliedPromo].description)}</span>
                      </div>
                      <button
                        type="button"
                        onClick={removePromoCode}
                        className="ml-2 text-[#F4F1EA] hover:underline cursor-pointer shrink-0"
                      >
                        {t.cart.removePromo}
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handlePromoSubmit} className="mt-2 flex gap-2">
                      <input
                        id="cart-promo"
                        type="text"
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value)}
                        placeholder={t.cart.promoPlaceholder}
                        className="flex-1 min-w-0 rounded-sm border border-white/[0.12] bg-[#0B0B0D] px-3 py-2 text-xs text-[#F4F1EA] placeholder:text-[#6E6A63] focus:border-[#C8A464] focus:outline-none"
                      />
                      <button
                        type="submit"
                        className="rounded-sm border border-white/[0.14] px-3.5 py-2 text-xs font-medium text-[#F4F1EA] hover:bg-white/[0.06] whitespace-nowrap cursor-pointer"
                      >
                        {t.cart.applyPromo}
                      </button>
                    </form>
                  )}
                  {promoError && <p className="mt-2 text-xs text-amber-400">{promoError}</p>}
                  <p className="mt-2 text-[11px] text-[#6E6A63]">{t.cart.promoHint}</p>
                </div>

                {/* Totals */}
                <dl className="mt-6 space-y-3 text-sm">
                  <div className="flex items-center justify-between text-[#9C978E]">
                    <dt>{t.cart.subtotal}</dt>
                    <dd className="font-mono tabular-nums text-[#F4F1EA]">
                      {formatPrice(subtotal)}
                    </dd>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex items-center justify-between text-[#C8A464]">
                      <dt>{t.cart.discount}</dt>
                      <dd className="font-mono tabular-nums">−{formatPrice(discountAmount)}</dd>
                    </div>
                  )}
                  <div className="flex items-center justify-between text-[#9C978E]">
                    <dt>{t.cart.shipping}</dt>
                    <dd className="font-mono tabular-nums text-[#F4F1EA]">
                      {standardShipping === 0 ? t.cart.shippingFree : formatPrice(standardShipping)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between border-t border-white/[0.08] pt-4 text-base font-semibold text-[#F4F1EA]">
                    <dt>{t.cart.total}</dt>
                    <dd className="font-mono tabular-nums">{formatPrice(total)}</dd>
                  </div>
                </dl>

                <Link
                  to="/checkout"
                  className="mt-7 flex w-full items-center justify-center gap-2 rounded-sm bg-[#C8A464] px-5 py-3 text-xs font-semibold text-[#0B0B0D] hover:bg-[#D8B77C] transition-colors"
                >
                  <span>{t.cart.checkout}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>

                <Link
                  to="/catalog"
                  className="mt-3 block text-center text-xs text-[#9C978E] hover:text-[#F4F1EA]"
                >
                  {t.cart.continueShopping}
                </Link>
              </div>
            </aside>
          </div>
        )}

        {/* Saved Reading List Quick Move */}
        {savedBooks.length > 0 && (
          <section className="mt-16 border-t border-white/[0.08] pt-12">
            <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#F4F1EA]">
              {t.cart.savedListHeading}
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {savedBooks.map((book) => {
                const ed = getDefaultEdition(book);
                return (
                  <div
                    key={book.id}
                    className="flex items-center gap-4 border border-white/[0.08] bg-[#131317] p-4 rounded-sm"
                  >
                    <Link to={`/book/${book.slug}`} className="w-16 shrink-0">
                      <BookCover
                        title={loc(book.title)}
                        author={loc(book.author)}
                        coverImage={book.coverImage}
                        coverStyle={book.coverStyle}
                        compact
                      />
                    </Link>
                    <div className="flex-1 min-w-0">
                      <Link
                        to={`/book/${book.slug}`}
                        className="font-editorial text-lg font-semibold text-[#F4F1EA] hover:text-[#D8B77C] line-clamp-1"
                      >
                        {loc(book.title)}
                      </Link>
                      <p className="text-xs text-[#9C978E] truncate">{loc(book.author)}</p>
                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <span className="font-mono text-xs tabular-nums text-[#F4F1EA]">
                          {formatPrice(ed.price)}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            addToCart(book.id, ed.format, 1, false);
                            showToast(`${t.toast.addedToBag}: ${loc(book.title)}`);
                          }}
                          className="rounded-sm border border-white/[0.14] px-2.5 py-1 text-[11px] font-medium text-[#F4F1EA] hover:border-[#C8A464] hover:text-[#C8A464] cursor-pointer"
                        >
                          {t.cart.moveToBag}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
