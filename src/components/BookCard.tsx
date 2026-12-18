import { Check, Plus } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLocale } from '../context/LocaleContext';
import { useStore } from '../context/StoreContext';
import { getDefaultEdition } from '../data/books';
import type { Book } from '../types/book';
import { BookCover } from './BookCover';

interface BookCardProps {
  book: Book;
}

export function BookCard({ book }: BookCardProps) {
  const { t, loc, formatPrice } = useLocale();
  const { addToCart, showToast, categories } = useStore();
  const [justAdded, setJustAdded] = useState(false);

  const defaultEdition = getDefaultEdition(book);
  const title = loc(book.title);
  const author = loc(book.author);
  const categoryObj = categories.find(
    (c) => c.slug === book.category || c.id === book.categoryId
  );
  const categoryLabel = categoryObj
    ? loc(categoryObj.name)
    : (t.categories as Record<string, string>)[book.category] ?? book.category;

  const subtleTag = book.bestseller
    ? t.catalog.bestseller
    : book.newRelease
    ? t.catalog.newEdition
    : null;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!defaultEdition.inStock) return;
    addToCart(book.id, defaultEdition.format, 1, false);
    showToast(`${t.toast.addedToBag}: ${title}`);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <article className="group flex flex-col bg-[#131317] border border-white/[0.07] rounded-sm overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:border-white/[0.16]">
      <Link to={`/book/${book.slug}`} className="block focus-visible:outline-none">
        <BookCover
          title={title}
          author={author}
          coverImage={book.coverImage}
          coverStyle={book.coverStyle}
        />
      </Link>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          {/* Unboxed clean metadata with typographic separator */}
          <div className="flex items-center justify-between gap-2 text-xs text-[#9C978E]">
            <div className="flex items-center gap-1.5 truncate">
              <span className="truncate">{categoryLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono uppercase text-[11px]">{book.editionLanguage}</span>
            </div>
            {subtleTag && (
              <span className="text-[11px] text-[#C8A464] whitespace-nowrap shrink-0">
                {subtleTag}
              </span>
            )}
          </div>

          <Link
            to={`/book/${book.slug}`}
            className="mt-2 block font-editorial text-[21px] font-semibold leading-snug text-[#F4F1EA] transition-colors group-hover:text-[#D8B77C] line-clamp-2"
          >
            {title}
          </Link>

          <p className="mt-1 text-sm text-[#9C978E] truncate">{author}</p>
        </div>

        <div className="mt-5 flex items-center justify-between gap-3 pt-4 border-t border-white/[0.07]">
          <div>
            <p className="font-mono text-[15px] font-medium tabular-nums text-[#F4F1EA]">
              {formatPrice(defaultEdition.price)}
            </p>
            <p className="text-[11px] text-[#6E6A63]">{t.formats[defaultEdition.format]}</p>
          </div>

          <button
            type="button"
            onClick={handleQuickAdd}
            disabled={!defaultEdition.inStock}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              justAdded
                ? 'bg-[#C8A464] text-[#0B0B0D]'
                : defaultEdition.inStock
                ? 'bg-white/[0.06] text-[#F4F1EA] hover:bg-[#C8A464] hover:text-[#0B0B0D]'
                : 'bg-white/[0.03] text-[#6E6A63] cursor-not-allowed'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>{t.catalog.added}</span>
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" />
                <span>{defaultEdition.inStock ? t.catalog.quickAdd : t.catalog.outOfStock}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
