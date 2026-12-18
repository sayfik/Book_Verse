import { Edit3, Eye, EyeOff, Plus, Search, Trash2, Upload, X } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { BookCover } from '../../components/BookCover';
import { useLocale } from '../../context/LocaleContext';
import { useStore } from '../../context/StoreContext';
import { ADMIN_TRANSLATIONS } from '../../data/adminTranslations';
import { apiRequest } from '../../lib/apiClient';
import { deleteBookAdmin, saveBookAdmin } from '../../lib/firestoreService';
import { uploadBookCoverImage } from '../../lib/storageService';
import type { Book, CategoryEntity, EditionLanguage } from '../../types/book';

interface AdminBooksTabProps {
  books: Book[];
  categories: CategoryEntity[];
  onChanged: () => Promise<void>;
}

function createBlankBook(defaultCategory: CategoryEntity | undefined): Book {
  const id = `book-${Date.now()}`;
  const catSlug = defaultCategory?.slug || 'fiction';
  const catId = defaultCategory?.id || 'cat-fiction';
  return {
    id,
    slug: '',
    title: { en: '', ru: '', uz: '' },
    subtitle: { en: '', ru: '', uz: '' },
    author: { en: '', ru: '', uz: '' },
    category: catSlug,
    categoryId: catId,
    collectionIds: [],
    editionLanguage: 'en',
    availableLanguages: ['en', 'ru', 'uz'],
    publishedYear: new Date().getFullYear(),
    pages: 320,
    publisher: {
      en: 'BookVerse Press · Tashkent',
      ru: 'Издательство BookVerse · Ташкент',
      uz: 'BookVerse nashriyoti · Toshkent',
    },
    dimensions: '150 × 225 mm',
    paperStock: {
      en: '110 gsm Munken Cream, Smyth-sewn',
      ru: 'Бумага Munken Cream 110 г/м², шитьё нитками',
      uz: '110 g/m² Munken Cream qog‘oz, ip bilan tikilgan',
    },
    rating: 4.9,
    reviewCount: 0,
    featured: false,
    bestseller: false,
    newRelease: true,
    published: true,
    price: 34,
    stock: 20,
    isbn: `978-9943-${Math.floor(1000 + Math.random() * 9000)}-0`,
    coverImage: '',
    coverStyle: {
      bgFrom: '#161B26',
      bgTo: '#0B0D14',
      foilColor: '#C8A464',
      motif: 'arch',
      imprint: 'BOOKVERSE PRESS',
    },
    editions: [
      {
        format: 'hardcover',
        price: 34,
        isbn: '978-9943-8800-0',
        inStock: true,
        stockCount: 20,
        weightGrams: 540,
      },
      {
        format: 'paperback',
        price: 22,
        isbn: '978-9943-8800-1',
        inStock: true,
        stockCount: 25,
        weightGrams: 340,
      },
    ],
    synopsis: { en: '', ru: '', uz: '' },
    editorialNote: {
      en: 'Curated by the BookVerse Editorial Desk.',
      ru: 'Рекомендовано редакцией BookVerse.',
      uz: 'BookVerse tahririyati tomonidan tanlangan.',
    },
    excerptChapterTitle: {
      en: 'Opening Passage',
      ru: 'Вступительный фрагмент',
      uz: 'Kirish parchasi',
    },
    excerpt: {
      en: 'An excerpt from this edition will be added soon.',
      ru: 'Отрывок из этого издания будет добавлен в ближайшее время.',
      uz: 'Ushbu nashrdan parcha tez orada qo‘shiladi.',
    },
    reviews: [],
  };
}

export function AdminBooksTab({ books, categories, onChanged }: AdminBooksTabProps) {
  const { locale, loc, formatPrice } = useLocale();
  const { showToast } = useStore();
  const at = ADMIN_TRANSLATIONS[locale].admin.books;

  const [queryText, setQueryText] = useState('');
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [modalError, setModalError] = useState('');
  const coverInputRef = useRef<HTMLInputElement>(null);

  const filteredBooks = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    if (!q) return books;
    return books.filter((b) =>
      [b.title.en, b.title.ru, b.title.uz, b.author.en, b.author.ru, b.author.uz, b.isbn, b.slug]
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }, [books, queryText]);

  const openCreate = () => {
    setEditingBook(createBlankBook(categories[0]));
    setIsNew(true);
    setModalError('');
  };

  const openEdit = (book: Book) => {
    setEditingBook(structuredClone(book));
    setIsNew(false);
    setModalError('');
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingBook) return;
    setUploadingCover(true);
    setModalError('');
    try {
      const url = await uploadBookCoverImage(editingBook.id, file);
      setEditingBook((prev) => (prev ? { ...prev, coverImage: url } : prev));
    } catch (err) {
      setModalError(err instanceof Error ? err.message : 'Cover upload failed.');
    } finally {
      setUploadingCover(false);
      if (coverInputRef.current) coverInputRef.current.value = '';
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBook) return;
    setSaving(true);
    setModalError('');

    const normalizedSlug =
      editingBook.slug
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, '-')
        .replace(/^-+|-+$/g, '') || `edition-${Date.now()}`;

    const basePrice = Number(editingBook.price);
    const stockInt = Math.max(0, Math.round(Number(editingBook.stock)));

    // Keep editions synchronized with base price, stock, and ISBN
    const updatedEditions =
      editingBook.editions.length > 0
        ? editingBook.editions.map((ed, idx) =>
            idx === 0
              ? {
                  ...ed,
                  price: basePrice,
                  isbn: editingBook.isbn.trim(),
                  stockCount: stockInt,
                  inStock: stockInt > 0,
                }
              : ed
          )
        : [
            {
              format: 'hardcover' as const,
              price: basePrice,
              isbn: editingBook.isbn.trim(),
              inStock: stockInt > 0,
              stockCount: stockInt,
            },
          ];

    const fallbackTitle =
      editingBook.title.en.trim() || editingBook.title.ru.trim() || editingBook.title.uz.trim();
    const fallbackAuthor =
      editingBook.author.en.trim() || editingBook.author.ru.trim() || editingBook.author.uz.trim();
    const fallbackSubtitle =
      editingBook.subtitle.en.trim() ||
      editingBook.subtitle.ru.trim() ||
      editingBook.subtitle.uz.trim() ||
      fallbackTitle;
    const fallbackSynopsis =
      editingBook.synopsis.en.trim() ||
      editingBook.synopsis.ru.trim() ||
      editingBook.synopsis.uz.trim() ||
      fallbackSubtitle;

    const preparedBook: Book = {
      ...editingBook,
      slug: normalizedSlug,
      price: basePrice,
      stock: stockInt,
      isbn: editingBook.isbn.trim(),
      title: {
        en: editingBook.title.en.trim() || fallbackTitle,
        ru: editingBook.title.ru.trim() || fallbackTitle,
        uz: editingBook.title.uz.trim() || fallbackTitle,
      },
      subtitle: {
        en: editingBook.subtitle.en.trim() || fallbackSubtitle,
        ru: editingBook.subtitle.ru.trim() || fallbackSubtitle,
        uz: editingBook.subtitle.uz.trim() || fallbackSubtitle,
      },
      author: {
        en: editingBook.author.en.trim() || fallbackAuthor,
        ru: editingBook.author.ru.trim() || fallbackAuthor,
        uz: editingBook.author.uz.trim() || fallbackAuthor,
      },
      synopsis: {
        en: editingBook.synopsis.en.trim() || fallbackSynopsis,
        ru: editingBook.synopsis.ru.trim() || fallbackSynopsis,
        uz: editingBook.synopsis.uz.trim() || fallbackSynopsis,
      },
      editions: updatedEditions,
    };

    try {
      // Backend Firebase Admin SDK verification & schema validation gate
      await apiRequest('/api/admin/validate/book', {
        method: 'POST',
        body: {
          slug: preparedBook.slug,
          title: preparedBook.title,
          author: preparedBook.author,
          price: preparedBook.price,
          stock: preparedBook.stock,
          isbn: preparedBook.isbn,
        },
      });

      await saveBookAdmin(preparedBook, isNew);
      await onChanged();
      setEditingBook(null);
      showToast(at.bookSaved);
    } catch (err) {
      setModalError(err instanceof Error ? err.message : 'Failed to save book.');
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublished = async (book: Book) => {
    try {
      await saveBookAdmin({ ...book, published: !book.published }, false);
      await onChanged();
      showToast(at.bookSaved);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const handleDelete = async (book: Book) => {
    if (!window.confirm(at.deleteConfirm)) return;
    try {
      await deleteBookAdmin(book.id);
      await onChanged();
      showToast(at.bookDeleted);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  const getCategoryName = (book: Book) => {
    const found = categories.find((c) => c.slug === book.category || c.id === book.categoryId);
    return found ? loc(found.name) : book.category;
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E6A63]" />
          <input
            type="search"
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder={at.searchPlaceholder}
            className="w-full rounded-sm border border-white/[0.12] bg-[#131317] py-2.5 pl-9 pr-3 text-xs text-[#F4F1EA] placeholder:text-[#6E6A63] focus:border-[#C8A464] focus:outline-none"
          />
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-sm bg-[#C8A464] px-4 py-2.5 text-xs font-semibold text-[#0B0B0D] hover:bg-[#D8B77C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>{at.addBook}</span>
        </button>
      </div>

      {/* Books Table */}
      <div className="border border-white/[0.08] bg-[#131317] rounded-sm overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-white/[0.08] text-[#6E6A63]">
            <tr>
              <th className="px-4 py-3 font-medium">{at.tableTitle}</th>
              <th className="px-4 py-3 font-medium">{at.tableCategory}</th>
              <th className="px-4 py-3 font-medium text-right">{at.tablePrice}</th>
              <th className="px-4 py-3 font-medium text-right">{at.tableStock}</th>
              <th className="px-4 py-3 font-medium">{at.tableStatus}</th>
              <th className="px-4 py-3 font-medium text-right">{at.tableActions}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.06]">
            {filteredBooks.map((book) => (
              <tr key={book.id} className="hover:bg-white/[0.02]">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3 min-w-[220px]">
                    <div className="w-9 shrink-0">
                      <BookCover
                        title={loc(book.title)}
                        author={loc(book.author)}
                        coverImage={book.coverImage}
                        coverStyle={book.coverStyle}
                        compact
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-[#F4F1EA] truncate max-w-[260px]">
                        {loc(book.title)}
                      </p>
                      <p className="text-[11px] text-[#9C978E] truncate max-w-[260px]">
                        {loc(book.author)} · <span className="font-mono">{book.isbn}</span>
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-[#9C978E] whitespace-nowrap">
                  {getCategoryName(book)} · <span className="font-mono uppercase">{book.editionLanguage}</span>
                </td>
                <td className="px-4 py-3 text-right font-mono tabular-nums text-[#F4F1EA] whitespace-nowrap">
                  {formatPrice(book.price)}
                </td>
                <td className="px-4 py-3 text-right font-mono tabular-nums whitespace-nowrap">
                  <span className={book.stock > 0 ? 'text-[#F4F1EA]' : 'text-amber-400'}>
                    {book.stock}
                  </span>
                </td>
                <td className="px-4 py-3 whitespace-nowrap">
                  <span className={book.published ? 'text-[#C8A464]' : 'text-[#6E6A63]'}>
                    {book.published ? at.published : at.draft}
                  </span>
                  {book.featured && (
                    <span className="text-[#9C978E]"> · {at.featured}</span>
                  )}
                </td>
                <td className="px-4 py-3 text-right whitespace-nowrap">
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleTogglePublished(book)}
                      title={book.published ? at.draft : at.published}
                      className="rounded-sm border border-white/[0.1] p-1.5 text-[#9C978E] hover:border-[#C8A464] hover:text-[#F4F1EA] cursor-pointer"
                    >
                      {book.published ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(book)}
                      title={at.editBook}
                      className="rounded-sm border border-white/[0.1] p-1.5 text-[#9C978E] hover:border-[#C8A464] hover:text-[#F4F1EA] cursor-pointer"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(book)}
                      title="Delete"
                      className="rounded-sm border border-white/[0.1] p-1.5 text-[#9C978E] hover:border-red-400 hover:text-red-400 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Create / Edit Book Modal */}
      {editingBook && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-sm border border-white/[0.12] bg-[#131317] p-6 sm:p-8">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
              <h2 className="font-editorial text-2xl font-semibold text-[#F4F1EA]">
                {isNew ? at.addBook : at.editBook}
              </h2>
              <button
                type="button"
                onClick={() => setEditingBook(null)}
                className="p-1.5 text-[#9C978E] hover:text-[#F4F1EA] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-6 space-y-6">
              {/* Cover Upload (Firebase Storage) */}
              <div className="flex flex-col gap-5 border border-white/[0.08] bg-[#0B0B0D] p-4 rounded-sm sm:flex-row sm:items-center">
                <div className="w-24 shrink-0">
                  <BookCover
                    title={editingBook.title.en || 'BookVerse'}
                    author={editingBook.author.en || 'Author'}
                    coverImage={editingBook.coverImage}
                    coverStyle={editingBook.coverStyle}
                    compact
                  />
                </div>
                <div className="flex-1 space-y-2.5">
                  <p className="text-xs font-medium text-[#F4F1EA]">{at.coverUploadLabel}</p>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <input
                      ref={coverInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleCoverUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={uploadingCover}
                      onClick={() => coverInputRef.current?.click()}
                      className="inline-flex items-center gap-2 rounded-sm border border-[#C8A464]/50 px-3.5 py-2 text-xs font-medium text-[#C8A464] hover:bg-[#C8A464]/10 cursor-pointer"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      <span>{uploadingCover ? at.uploadingCover : at.uploadCoverBtn}</span>
                    </button>
                    <span className="text-[11px] text-[#6E6A63]">{at.coverUploadHint}</span>
                  </div>
                  <input
                    type="text"
                    value={editingBook.coverImage ?? ''}
                    onChange={(e) =>
                      setEditingBook({ ...editingBook, coverImage: e.target.value })
                    }
                    placeholder={at.coverUrlLabel}
                    className="w-full rounded-sm border border-white/[0.1] bg-[#131317] px-3 py-1.5 text-xs text-[#F4F1EA] placeholder:text-[#6E6A63] focus:border-[#C8A464] focus:outline-none"
                  />
                </div>
              </div>

              {/* Core Metadata */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs text-[#9C978E]">{at.slugLabel} *</label>
                  <input
                    type="text"
                    required
                    value={editingBook.slug}
                    onChange={(e) => setEditingBook({ ...editingBook, slug: e.target.value })}
                    placeholder="samarkand-chronicles"
                    className="mt-1 w-full rounded-sm border border-white/[0.12] bg-[#0B0B0D] px-3 py-2 text-xs font-mono text-[#F4F1EA] focus:border-[#C8A464] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs text-[#9C978E]">{at.categoryLabel}</label>
                  <select
                    value={editingBook.category}
                    onChange={(e) => {
                      const found = categories.find((c) => c.slug === e.target.value);
                      setEditingBook({
                        ...editingBook,
                        category: e.target.value,
                        categoryId: found?.id ?? `cat-${e.target.value}`,
                      });
                    }}
                    className="mt-1 w-full rounded-sm border border-white/[0.12] bg-[#0B0B0D] px-3 py-2 text-xs text-[#F4F1EA] focus:border-[#C8A464] focus:outline-none"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.slug}>
                        {loc(cat.name)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-[#9C978E]">{at.languageLabel}</label>
                  <select
                    value={editingBook.editionLanguage}
                    onChange={(e) =>
                      setEditingBook({
                        ...editingBook,
                        editionLanguage: e.target.value as EditionLanguage,
                      })
                    }
                    className="mt-1 w-full rounded-sm border border-white/[0.12] bg-[#0B0B0D] px-3 py-2 text-xs text-[#F4F1EA] focus:border-[#C8A464] focus:outline-none"
                  >
                    <option value="en">EN</option>
                    <option value="ru">RU</option>
                    <option value="uz">UZ</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-[#9C978E]">{at.priceLabel} *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={editingBook.price}
                    onChange={(e) =>
                      setEditingBook({ ...editingBook, price: Number(e.target.value) })
                    }
                    className="mt-1 w-full rounded-sm border border-white/[0.12] bg-[#0B0B0D] px-3 py-2 text-xs font-mono text-[#F4F1EA] focus:border-[#C8A464] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs text-[#9C978E]">{at.stockLabel} *</label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    required
                    value={editingBook.stock}
                    onChange={(e) =>
                      setEditingBook({ ...editingBook, stock: Number(e.target.value) })
                    }
                    className="mt-1 w-full rounded-sm border border-white/[0.12] bg-[#0B0B0D] px-3 py-2 text-xs font-mono text-[#F4F1EA] focus:border-[#C8A464] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs text-[#9C978E]">{at.isbnLabel} *</label>
                  <input
                    type="text"
                    required
                    value={editingBook.isbn}
                    onChange={(e) => setEditingBook({ ...editingBook, isbn: e.target.value })}
                    className="mt-1 w-full rounded-sm border border-white/[0.12] bg-[#0B0B0D] px-3 py-2 text-xs font-mono text-[#F4F1EA] focus:border-[#C8A464] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs text-[#9C978E]">{at.yearLabel}</label>
                  <input
                    type="number"
                    value={editingBook.publishedYear}
                    onChange={(e) =>
                      setEditingBook({ ...editingBook, publishedYear: Number(e.target.value) })
                    }
                    className="mt-1 w-full rounded-sm border border-white/[0.12] bg-[#0B0B0D] px-3 py-2 text-xs font-mono text-[#F4F1EA] focus:border-[#C8A464] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs text-[#9C978E]">{at.pagesLabel}</label>
                  <input
                    type="number"
                    value={editingBook.pages}
                    onChange={(e) =>
                      setEditingBook({ ...editingBook, pages: Number(e.target.value) })
                    }
                    className="mt-1 w-full rounded-sm border border-white/[0.12] bg-[#0B0B0D] px-3 py-2 text-xs font-mono text-[#F4F1EA] focus:border-[#C8A464] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs text-[#9C978E]">{at.dimensionsLabel}</label>
                  <input
                    type="text"
                    value={editingBook.dimensions}
                    onChange={(e) =>
                      setEditingBook({ ...editingBook, dimensions: e.target.value })
                    }
                    className="mt-1 w-full rounded-sm border border-white/[0.12] bg-[#0B0B0D] px-3 py-2 text-xs font-mono text-[#F4F1EA] focus:border-[#C8A464] focus:outline-none"
                  />
                </div>
              </div>

              {/* Multilingual Titles */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="block text-xs text-[#9C978E]">{at.titleEn} *</label>
                  <input
                    type="text"
                    required
                    value={editingBook.title.en}
                    onChange={(e) =>
                      setEditingBook({
                        ...editingBook,
                        title: { ...editingBook.title, en: e.target.value },
                      })
                    }
                    className="mt-1 w-full rounded-sm border border-white/[0.12] bg-[#0B0B0D] px-3 py-2 text-xs text-[#F4F1EA] focus:border-[#C8A464] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#9C978E]">{at.titleRu}</label>
                  <input
                    type="text"
                    value={editingBook.title.ru}
                    onChange={(e) =>
                      setEditingBook({
                        ...editingBook,
                        title: { ...editingBook.title, ru: e.target.value },
                      })
                    }
                    className="mt-1 w-full rounded-sm border border-white/[0.12] bg-[#0B0B0D] px-3 py-2 text-xs text-[#F4F1EA] focus:border-[#C8A464] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#9C978E]">{at.titleUz}</label>
                  <input
                    type="text"
                    value={editingBook.title.uz}
                    onChange={(e) =>
                      setEditingBook({
                        ...editingBook,
                        title: { ...editingBook.title, uz: e.target.value },
                      })
                    }
                    className="mt-1 w-full rounded-sm border border-white/[0.12] bg-[#0B0B0D] px-3 py-2 text-xs text-[#F4F1EA] focus:border-[#C8A464] focus:outline-none"
                  />
                </div>
              </div>

              {/* Multilingual Authors */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="block text-xs text-[#9C978E]">{at.authorEn} *</label>
                  <input
                    type="text"
                    required
                    value={editingBook.author.en}
                    onChange={(e) =>
                      setEditingBook({
                        ...editingBook,
                        author: { ...editingBook.author, en: e.target.value },
                      })
                    }
                    className="mt-1 w-full rounded-sm border border-white/[0.12] bg-[#0B0B0D] px-3 py-2 text-xs text-[#F4F1EA] focus:border-[#C8A464] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#9C978E]">{at.authorRu}</label>
                  <input
                    type="text"
                    value={editingBook.author.ru}
                    onChange={(e) =>
                      setEditingBook({
                        ...editingBook,
                        author: { ...editingBook.author, ru: e.target.value },
                      })
                    }
                    className="mt-1 w-full rounded-sm border border-white/[0.12] bg-[#0B0B0D] px-3 py-2 text-xs text-[#F4F1EA] focus:border-[#C8A464] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#9C978E]">{at.authorUz}</label>
                  <input
                    type="text"
                    value={editingBook.author.uz}
                    onChange={(e) =>
                      setEditingBook({
                        ...editingBook,
                        author: { ...editingBook.author, uz: e.target.value },
                      })
                    }
                    className="mt-1 w-full rounded-sm border border-white/[0.12] bg-[#0B0B0D] px-3 py-2 text-xs text-[#F4F1EA] focus:border-[#C8A464] focus:outline-none"
                  />
                </div>
              </div>

              {/* Multilingual Subtitles */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="block text-xs text-[#9C978E]">{at.subtitleEn}</label>
                  <input
                    type="text"
                    value={editingBook.subtitle.en}
                    onChange={(e) =>
                      setEditingBook({
                        ...editingBook,
                        subtitle: { ...editingBook.subtitle, en: e.target.value },
                      })
                    }
                    className="mt-1 w-full rounded-sm border border-white/[0.12] bg-[#0B0B0D] px-3 py-2 text-xs text-[#F4F1EA] focus:border-[#C8A464] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#9C978E]">{at.subtitleRu}</label>
                  <input
                    type="text"
                    value={editingBook.subtitle.ru}
                    onChange={(e) =>
                      setEditingBook({
                        ...editingBook,
                        subtitle: { ...editingBook.subtitle, ru: e.target.value },
                      })
                    }
                    className="mt-1 w-full rounded-sm border border-white/[0.12] bg-[#0B0B0D] px-3 py-2 text-xs text-[#F4F1EA] focus:border-[#C8A464] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#9C978E]">{at.subtitleUz}</label>
                  <input
                    type="text"
                    value={editingBook.subtitle.uz}
                    onChange={(e) =>
                      setEditingBook({
                        ...editingBook,
                        subtitle: { ...editingBook.subtitle, uz: e.target.value },
                      })
                    }
                    className="mt-1 w-full rounded-sm border border-white/[0.12] bg-[#0B0B0D] px-3 py-2 text-xs text-[#F4F1EA] focus:border-[#C8A464] focus:outline-none"
                  />
                </div>
              </div>

              {/* Multilingual Synopsis */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="block text-xs text-[#9C978E]">{at.synopsisEn}</label>
                  <textarea
                    rows={3}
                    value={editingBook.synopsis.en}
                    onChange={(e) =>
                      setEditingBook({
                        ...editingBook,
                        synopsis: { ...editingBook.synopsis, en: e.target.value },
                      })
                    }
                    className="mt-1 w-full rounded-sm border border-white/[0.12] bg-[#0B0B0D] px-3 py-2 text-xs text-[#F4F1EA] focus:border-[#C8A464] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#9C978E]">{at.synopsisRu}</label>
                  <textarea
                    rows={3}
                    value={editingBook.synopsis.ru}
                    onChange={(e) =>
                      setEditingBook({
                        ...editingBook,
                        synopsis: { ...editingBook.synopsis, ru: e.target.value },
                      })
                    }
                    className="mt-1 w-full rounded-sm border border-white/[0.12] bg-[#0B0B0D] px-3 py-2 text-xs text-[#F4F1EA] focus:border-[#C8A464] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#9C978E]">{at.synopsisUz}</label>
                  <textarea
                    rows={3}
                    value={editingBook.synopsis.uz}
                    onChange={(e) =>
                      setEditingBook({
                        ...editingBook,
                        synopsis: { ...editingBook.synopsis, uz: e.target.value },
                      })
                    }
                    className="mt-1 w-full rounded-sm border border-white/[0.12] bg-[#0B0B0D] px-3 py-2 text-xs text-[#F4F1EA] focus:border-[#C8A464] focus:outline-none"
                  />
                </div>
              </div>

              {/* Toggles */}
              <div className="flex flex-wrap items-center gap-6 border-t border-white/[0.08] pt-4 text-xs text-[#F4F1EA]">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingBook.published}
                    onChange={(e) =>
                      setEditingBook({ ...editingBook, published: e.target.checked })
                    }
                    className="h-4 w-4 accent-[#C8A464]"
                  />
                  <span>{at.publishToggle}</span>
                </label>

                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingBook.featured}
                    onChange={(e) =>
                      setEditingBook({ ...editingBook, featured: e.target.checked })
                    }
                    className="h-4 w-4 accent-[#C8A464]"
                  />
                  <span>{at.featuredToggle}</span>
                </label>
              </div>

              {modalError && (
                <div className="rounded-sm border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-300">
                  {modalError}
                </div>
              )}

              <div className="flex items-center justify-end gap-3 border-t border-white/[0.08] pt-4">
                <button
                  type="button"
                  onClick={() => setEditingBook(null)}
                  className="rounded-sm border border-white/[0.14] px-4 py-2 text-xs text-[#9C978E] hover:text-[#F4F1EA] cursor-pointer"
                >
                  {at.cancel}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-sm bg-[#C8A464] px-5 py-2 text-xs font-semibold text-[#0B0B0D] hover:bg-[#D8B77C] transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {saving ? '…' : at.saveBook}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
