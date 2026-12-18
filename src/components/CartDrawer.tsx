import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLocale } from '../context/LocaleContext';
import { useStore } from '../context/StoreContext';
import { FREE_SHIPPING_THRESHOLD, getDefaultEdition } from '../data/books';
import { BookCover } from './BookCover';

export function CartDrawer() {
  const { t, loc, formatPrice } = useLocale();
  const {
    getBookById,
    cart,
    isCartDrawerOpen,
    setCartDrawerOpen,
    updateQuantity,
    removeFromCart,
    subtotal,
    discountAmount,
    totalCartCount,
    showToast,
  } = useStore();
  const navigate = useNavigate();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isCartDrawerOpen) {
        setCartDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isCartDrawerOpen, setCartDrawerOpen]);

  if (!isCartDrawerOpen) return null;

  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progressPercent = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={t.cart.drawerTitle}
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-xs transition-opacity"
        onClick={() => setCartDrawerOpen(false)}
      />

      {/* Drawer Panel */}
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-white/[0.1] bg-[#111115] shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-5">
          <div className="flex items-baseline gap-2">
            <h2 className="font-editorial text-2xl font-semibold text-[#F4F1EA]">
              {t.cart.drawerTitle}
            </h2>
            <span className="font-mono text-xs text-[#9C978E] tabular-nums">
              ({totalCartCount})
            </span>
          </div>
          <button
            type="button"
            onClick={() => setCartDrawerOpen(false)}
            aria-label={t.nav.close}
            className="rounded-sm p-2 text-[#9C978E] hover:bg-white/[0.06] hover:text-[#F4F1EA] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Free shipping meter */}
        {cart.length > 0 && (
          <div className="border-b border-white/[0.07] bg-[#15151A] px-6 py-3.5">
            <p className="text-xs text-[#9C978E]">
              {remainingForFreeShipping === 0 ? (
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
            <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-white/[0.08]">
              <div
                className="h-full bg-[#C8A464] transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        )}

        {/* Item list */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="h-9 w-9 text-[#6E6A63]" strokeWidth={1.5} />
              <p className="mt-4 font-editorial text-2xl text-[#F4F1EA]">{t.cart.emptyTitle}</p>
              <p className="mt-2 max-w-xs text-sm text-[#9C978E]">{t.cart.emptyBody}</p>
              <button
                type="button"
                onClick={() => {
                  setCartDrawerOpen(false);
                  navigate('/catalog');
                }}
                className="mt-6 rounded-sm bg-[#C8A464] px-5 py-2.5 text-xs font-semibold text-[#0B0B0D] hover:bg-[#D8B77C] transition-colors cursor-pointer"
              >
                {t.cart.continueShopping}
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-white/[0.07]">
              {cart.map((item) => {
                const book = getBookById(item.bookId);
                if (!book) return null;
                const edition =
                  book.editions.find((e) => e.format === item.format) ?? getDefaultEdition(book);
                const title = loc(book.title);
                const author = loc(book.author);

                return (
                  <li key={`${item.bookId}-${item.format}`} className="flex gap-4 py-4 first:pt-0">
                    <Link
                      to={`/book/${book.slug}`}
                      onClick={() => setCartDrawerOpen(false)}
                      className="w-16 shrink-0"
                    >
                      <BookCover
                        title={title}
                        author={author}
                        coverImage={book.coverImage}
                        coverStyle={book.coverStyle}
                        compact
                      />
                    </Link>

                    <div className="flex flex-1 flex-col justify-between min-w-0">
                      <div>
                        <Link
                          to={`/book/${book.slug}`}
                          onClick={() => setCartDrawerOpen(false)}
                          className="font-editorial text-lg font-semibold leading-tight text-[#F4F1EA] hover:text-[#D8B77C] line-clamp-1"
                        >
                          {title}
                        </Link>
                        <p className="mt-0.5 text-xs text-[#9C978E] truncate">
                          {author} · {t.formats[item.format]}
                        </p>
                      </div>

                      <div className="mt-3 flex items-center justify-between gap-2">
                        <div className="inline-flex items-center border border-white/[0.1] rounded-sm">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.bookId, item.format, item.quantity - 1)}
                            aria-label="Decrease quantity"
                            className="p-1.5 text-[#9C978E] hover:text-[#F4F1EA] cursor-pointer"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="px-2.5 font-mono text-xs tabular-nums text-[#F4F1EA]">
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
                            className="p-1.5 text-[#9C978E] hover:text-[#F4F1EA] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="font-mono text-sm tabular-nums text-[#F4F1EA]">
                            {formatPrice(edition.price * item.quantity)}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              removeFromCart(item.bookId, item.format);
                              showToast(t.toast.removedFromBag);
                            }}
                            aria-label={t.cart.remove}
                            className="p-1 text-[#6E6A63] hover:text-[#F4F1EA] cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer Actions */}
        {cart.length > 0 && (
          <div className="border-t border-white/[0.08] bg-[#131317] px-6 py-5">
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between text-[#9C978E]">
                <span>{t.cart.subtotal}</span>
                <span className="font-mono tabular-nums text-[#F4F1EA]">
                  {formatPrice(subtotal)}
                </span>
              </div>
              {discountAmount > 0 && (
                <div className="flex items-center justify-between text-[#C8A464]">
                  <span>{t.cart.discount}</span>
                  <span className="font-mono tabular-nums">−{formatPrice(discountAmount)}</span>
                </div>
              )}
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setCartDrawerOpen(false);
                  navigate('/cart');
                }}
                className="rounded-sm border border-white/[0.14] px-4 py-2.5 text-xs font-semibold text-[#F4F1EA] hover:bg-white/[0.06] transition-colors cursor-pointer whitespace-nowrap"
              >
                {t.cart.viewBag}
              </button>
              <button
                type="button"
                onClick={() => {
                  setCartDrawerOpen(false);
                  navigate('/checkout');
                }}
                className="inline-flex items-center justify-center gap-1.5 rounded-sm bg-[#C8A464] px-4 py-2.5 text-xs font-semibold text-[#0B0B0D] hover:bg-[#D8B77C] transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>{t.cart.checkout}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
