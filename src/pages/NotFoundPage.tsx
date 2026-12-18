import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLocale } from '../context/LocaleContext';

export function NotFoundPage() {
  const { t } = useLocale();

  return (
    <div className="flex min-h-[60vh] items-center justify-center bg-[#0B0B0D] px-4 py-20">
      <div className="max-w-md text-center">
        <p className="font-mono text-xs text-[#C8A464]">404</p>
        <h1 className="mt-3 font-editorial text-4xl font-semibold text-[#F4F1EA]">
          {t.notFound.title}
        </h1>
        <p className="mt-3 text-sm text-[#9C978E]">{t.notFound.body}</p>
        <Link
          to="/"
          className="mt-8 inline-flex items-center gap-2 rounded-sm bg-[#C8A464] px-5 py-2.5 text-xs font-semibold text-[#0B0B0D] hover:bg-[#D8B77C] transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{t.notFound.backHome}</span>
        </Link>
      </div>
    </div>
  );
}
