import { Edit3, Plus, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { useLocale } from '../../context/LocaleContext';
import { useStore } from '../../context/StoreContext';
import { ADMIN_TRANSLATIONS } from '../../data/adminTranslations';
import { apiRequest } from '../../lib/apiClient';
import { deleteCategoryAdmin, saveCategoryAdmin } from '../../lib/firestoreService';
import type { Book, CategoryEntity } from '../../types/book';

interface AdminCategoriesTabProps {
  categories: CategoryEntity[];
  books: Book[];
  onChanged: () => Promise<void>;
}

function createBlankCategory(nextOrder: number): CategoryEntity {
  return {
    id: `cat-${Date.now()}`,
    slug: '',
    name: { en: '', ru: '', uz: '' },
    description: { en: '', ru: '', uz: '' },
    displayOrder: nextOrder,
    published: true,
  };
}

export function AdminCategoriesTab({
  categories,
  books,
  onChanged,
}: AdminCategoriesTabProps) {
  const { locale, loc } = useLocale();
  const { showToast } = useStore();
  const at = ADMIN_TRANSLATIONS[locale].admin.categories;
  const bookLabels = ADMIN_TRANSLATIONS[locale].admin.books;

  const [editing, setEditing] = useState<CategoryEntity | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState('');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setModalError('');

    const slug =
      editing.slug
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, '-')
        .replace(/^-+|-+$/g, '') || `category-${Date.now()}`;

    const fallbackName = editing.name.en.trim() || editing.name.ru.trim() || editing.name.uz.trim();
    const fallbackDesc =
      editing.description.en.trim() ||
      editing.description.ru.trim() ||
      editing.description.uz.trim() ||
      fallbackName;

    const prepared: CategoryEntity = {
      ...editing,
      id: isNew ? `cat-${slug}` : editing.id,
      slug,
      displayOrder: Math.max(0, Math.round(Number(editing.displayOrder))),
      name: {
        en: editing.name.en.trim() || fallbackName,
        ru: editing.name.ru.trim() || fallbackName,
        uz: editing.name.uz.trim() || fallbackName,
      },
      description: {
        en: editing.description.en.trim() || fallbackDesc,
        ru: editing.description.ru.trim() || fallbackDesc,
        uz: editing.description.uz.trim() || fallbackDesc,
      },
    };

    try {
      await apiRequest('/api/admin/validate/category', {
        method: 'POST',
        body: {
          slug: prepared.slug,
          name: prepared.name,
          description: prepared.description,
          displayOrder: prepared.displayOrder,
        },
      });
      await saveCategoryAdmin(prepared, isNew);
      await onChanged();
      setEditing(null);
      showToast(at.categorySaved);
    } catch (err) {
      setModalError(err instanceof Error ? err.message : 'Failed to save category.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (cat: CategoryEntity) => {
    if (!window.confirm(at.deleteConfirm)) return;
    try {
      await deleteCategoryAdmin(cat.id);
      await onChanged();
      showToast(at.categoryDeleted);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-editorial text-2xl font-semibold text-[#F4F1EA]">{at.heading}</h2>
        <button
          type="button"
          onClick={() => {
            setEditing(createBlankCategory(categories.length + 1));
            setIsNew(true);
            setModalError('');
          }}
          className="inline-flex items-center gap-2 rounded-sm bg-[#C8A464] px-4 py-2.5 text-xs font-semibold text-[#0B0B0D] hover:bg-[#D8B77C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>{at.addCategory}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {categories.map((cat) => {
          const count = books.filter(
            (b) => b.category === cat.slug || b.categoryId === cat.id
          ).length;
          return (
            <div
              key={cat.id}
              className="flex flex-col justify-between border border-white/[0.08] bg-[#131317] p-5 rounded-sm"
            >
              <div>
                <div className="flex items-center justify-between text-xs text-[#6E6A63]">
                  <span className="font-mono">
                    #{cat.displayOrder} · {cat.slug}
                  </span>
                  <span className={cat.published ? 'text-[#C8A464]' : 'text-[#6E6A63]'}>
                    {cat.published ? bookLabels.published : bookLabels.draft}
                  </span>
                </div>
                <h3 className="mt-2 font-editorial text-2xl font-semibold text-[#F4F1EA]">
                  {loc(cat.name)}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#9C978E]">
                  {loc(cat.description)}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-white/[0.07] pt-3.5 text-xs">
                <span className="font-mono tabular-nums text-[#9C978E]">
                  {count} {at.booksCount}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(structuredClone(cat));
                      setIsNew(false);
                      setModalError('');
                    }}
                    className="rounded-sm border border-white/[0.1] p-1.5 text-[#9C978E] hover:border-[#C8A464] hover:text-[#F4F1EA] cursor-pointer"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(cat)}
                    className="rounded-sm border border-white/[0.1] p-1.5 text-[#9C978E] hover:border-red-400 hover:text-red-400 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Category Modal */}
      {editing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-sm border border-white/[0.12] bg-[#131317] p-6 sm:p-8">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
              <h2 className="font-editorial text-2xl font-semibold text-[#F4F1EA]">
                {isNew ? at.addCategory : at.editCategory}
              </h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="p-1.5 text-[#9C978E] hover:text-[#F4F1EA] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-6 space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs text-[#9C978E]">{at.slugLabel} *</label>
                  <input
                    type="text"
                    required
                    value={editing.slug}
                    onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                    placeholder="poetry"
                    className="mt-1 w-full rounded-sm border border-white/[0.12] bg-[#0B0B0D] px-3 py-2 text-xs font-mono text-[#F4F1EA] focus:border-[#C8A464] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#9C978E]">{at.orderLabel}</label>
                  <input
                    type="number"
                    min="0"
                    value={editing.displayOrder}
                    onChange={(e) =>
                      setEditing({ ...editing, displayOrder: Number(e.target.value) })
                    }
                    className="mt-1 w-full rounded-sm border border-white/[0.12] bg-[#0B0B0D] px-3 py-2 text-xs font-mono text-[#F4F1EA] focus:border-[#C8A464] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="block text-xs text-[#9C978E]">{at.nameEn} *</label>
                  <input
                    type="text"
                    required
                    value={editing.name.en}
                    onChange={(e) =>
                      setEditing({ ...editing, name: { ...editing.name, en: e.target.value } })
                    }
                    className="mt-1 w-full rounded-sm border border-white/[0.12] bg-[#0B0B0D] px-3 py-2 text-xs text-[#F4F1EA] focus:border-[#C8A464] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#9C978E]">{at.nameRu}</label>
                  <input
                    type="text"
                    value={editing.name.ru}
                    onChange={(e) =>
                      setEditing({ ...editing, name: { ...editing.name, ru: e.target.value } })
                    }
                    className="mt-1 w-full rounded-sm border border-white/[0.12] bg-[#0B0B0D] px-3 py-2 text-xs text-[#F4F1EA] focus:border-[#C8A464] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#9C978E]">{at.nameUz}</label>
                  <input
                    type="text"
                    value={editing.name.uz}
                    onChange={(e) =>
                      setEditing({ ...editing, name: { ...editing.name, uz: e.target.value } })
                    }
                    className="mt-1 w-full rounded-sm border border-white/[0.12] bg-[#0B0B0D] px-3 py-2 text-xs text-[#F4F1EA] focus:border-[#C8A464] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="block text-xs text-[#9C978E]">{at.descEn}</label>
                  <textarea
                    rows={3}
                    value={editing.description.en}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        description: { ...editing.description, en: e.target.value },
                      })
                    }
                    className="mt-1 w-full rounded-sm border border-white/[0.12] bg-[#0B0B0D] px-3 py-2 text-xs text-[#F4F1EA] focus:border-[#C8A464] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#9C978E]">{at.descRu}</label>
                  <textarea
                    rows={3}
                    value={editing.description.ru}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        description: { ...editing.description, ru: e.target.value },
                      })
                    }
                    className="mt-1 w-full rounded-sm border border-white/[0.12] bg-[#0B0B0D] px-3 py-2 text-xs text-[#F4F1EA] focus:border-[#C8A464] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#9C978E]">{at.descUz}</label>
                  <textarea
                    rows={3}
                    value={editing.description.uz}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        description: { ...editing.description, uz: e.target.value },
                      })
                    }
                    className="mt-1 w-full rounded-sm border border-white/[0.12] bg-[#0B0B0D] px-3 py-2 text-xs text-[#F4F1EA] focus:border-[#C8A464] focus:outline-none"
                  />
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-xs text-[#F4F1EA] cursor-pointer">
                <input
                  type="checkbox"
                  checked={editing.published}
                  onChange={(e) => setEditing({ ...editing, published: e.target.checked })}
                  className="h-4 w-4 accent-[#C8A464]"
                />
                <span>{at.publishedToggle}</span>
              </label>

              {modalError && (
                <div className="rounded-sm border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-300">
                  {modalError}
                </div>
              )}

              <div className="flex items-center justify-end gap-3 border-t border-white/[0.08] pt-4">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="rounded-sm border border-white/[0.14] px-4 py-2 text-xs text-[#9C978E] hover:text-[#F4F1EA] cursor-pointer"
                >
                  {bookLabels.cancel}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-sm bg-[#C8A464] px-5 py-2 text-xs font-semibold text-[#0B0B0D] hover:bg-[#D8B77C] transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {saving ? '…' : at.saveCategory}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
