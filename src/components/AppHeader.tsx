import { Link, NavLink } from 'react-router-dom';
import { EXAM_CONFIG } from '@/src/config/exam';
import { getTranslations } from '@/src/lib/i18n';
import { useLanguageStore } from '@/src/store/useLanguageStore';

export function AppHeader() {
  const language = useLanguageStore((state) => state.language);
  const toggleLanguage = useLanguageStore((state) => state.toggleLanguage);
  const t = getTranslations(language);
  const defaultId = EXAM_CONFIG.defaultTestId;

  const navLinkClass = ({ isActive }: { isActive: boolean }): string =>
    `whitespace-nowrap shrink-0 text-sm font-medium transition-colors py-1 border-b-2 ${
      isActive
        ? 'text-blue-700 border-blue-700'
        : 'text-slate-600 border-transparent hover:text-slate-900 hover:border-slate-300'
    }`;

  return (
    <header className="bg-white border-b border-slate-200 print:hidden">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        <Link
          to="/"
          className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700 rounded-sm"
        >
          {t.brandName}
        </Link>

        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-5"
        >
          <NavLink to="/" end className={navLinkClass}>
            {t.nav.home}
          </NavLink>
          <NavLink
            to={`/test/${defaultId}/instructions`}
            className={navLinkClass}
          >
            {t.nav.instructions}
          </NavLink>
          <NavLink to={`/test/${defaultId}/result`} className={navLinkClass}>
            {t.nav.result}
          </NavLink>
          <NavLink to="/bookmarks" className={navLinkClass}>
            {t.nav.bookmarks}
          </NavLink>
          <NavLink to="/history" className={navLinkClass}>
            {t.nav.history}
          </NavLink>
        </nav>

        <button
          type="button"
          onClick={toggleLanguage}
          aria-label={t.languageToggle.ariaLabel}
          className="whitespace-nowrap shrink-0 px-3.5 py-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 min-h-[40px]"
        >
          {language === 'en' ? t.languageToggle.hi : t.languageToggle.en}
        </button>
      </div>

      <nav
        aria-label="Mobile"
        className="md:hidden border-t border-slate-100 px-4 flex items-center gap-5 overflow-x-auto bg-slate-50/70"
      >
        <NavLink to="/" end className={navLinkClass}>
          {t.nav.home}
        </NavLink>
        <NavLink
          to={`/test/${defaultId}/instructions`}
          className={navLinkClass}
        >
          {t.nav.instructions}
        </NavLink>
        <NavLink to={`/test/${defaultId}/result`} className={navLinkClass}>
          {t.nav.result}
        </NavLink>
        <NavLink to="/bookmarks" className={navLinkClass}>
          {t.nav.bookmarks}
        </NavLink>
        <NavLink to="/history" className={navLinkClass}>
          {t.nav.history}
        </NavLink>
      </nav>
    </header>
  );
}
