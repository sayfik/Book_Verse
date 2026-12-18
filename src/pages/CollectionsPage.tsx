import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BookCard } from '../components/BookCard';
import { useLocale } from '../context/LocaleContext';
import { useStore } from '../context/StoreContext';
import { COLLECTIONS } from '../data/books';

export function CollectionsPage() {
  const { t, loc } = useLocale();
  const { books } = useStore();

  return (
    <div className="bg-[#0B0B0D] py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <header className="max-w-3xl border-b border-white/[0.08] pb-10">
          <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#F4F1EA]">
            {t.collections.title}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#9C978E]">
            {t.collections.subtitle}
          </p>
        </header>

        <div className="mt-14 space-y-20">
          {COLLECTIONS.map((col) => {
            const shelfBooks = books.filter((b) => b.collectionIds.includes(col.id));
            return (
              <section
                key={col.id}
                className="border-b border-white/[0.08] pb-16 last:border-b-0 last:pb-0"
              >
                <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
                  <div className="max-w-2xl">
                    <div className="flex items-center gap-3 text-xs text-[#9C978E]">
                      <span className="font-mono text-[#C8A464]">{col.number}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {t.collections.curatedBy} {loc(col.curator)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {shelfBooks.length} {t.collections.editionsCount}
                      </span>
                    </div>
                    <h2 className="mt-3 font-editorial text-3xl sm:text-4xl font-semibold text-[#F4F1EA]">
                      {loc(col.title)}
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-[#9C978E]">
                      {loc(col.description)}
                    </p>
                  </div>

                  <Link
                    to={`/catalog?collection=${col.id}`}
                    className="inline-flex items-center gap-2 rounded-sm border border-white/[0.14] px-5 py-2.5 text-xs font-semibold text-[#F4F1EA] hover:border-[#C8A464] hover:text-[#C8A464] transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>{t.collections.openShelf}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {shelfBooks.slice(0, 3).map((book) => (
                    <BookCard key={book.id} book={book} />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
