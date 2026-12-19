import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { getTranslations } from '@/src/lib/i18n';
import { useLanguageStore } from '@/src/store/useLanguageStore';

export function NotFoundPage() {
  const language = useLanguageStore((state) => state.language);
  const t = getTranslations(language);

  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 py-16 space-y-5">
      <p className="text-sm font-mono font-semibold text-slate-500">404</p>
      <h1 className="text-3xl font-bold tracking-tight text-slate-900">
        {t.notFound.heading}
      </h1>
      <p className="text-base text-slate-600">{t.notFound.description}</p>
      <div className="pt-2">
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors min-h-[44px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>{t.notFound.returnHome}</span>
        </Link>
      </div>
    </main>
  );
}
