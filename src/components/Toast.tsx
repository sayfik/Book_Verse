import { Check } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function Toast() {
  const { toast } = useStore();
  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-sm border border-[#C8A464]/35 bg-[#16161B] px-4 py-3 text-sm text-[#F4F1EA] shadow-2xl"
    >
      <Check className="h-4 w-4 text-[#C8A464] shrink-0" />
      <span className="max-w-xs truncate">{toast.text}</span>
    </div>
  );
}
