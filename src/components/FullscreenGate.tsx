import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { Maximize2 } from 'lucide-react';
import { getTranslations } from '@/src/lib/i18n';
import { useLanguageStore } from '@/src/store/useLanguageStore';

interface FullscreenGateProps {
  readonly children: ReactNode;
}

interface FullscreenDocument extends Document {
  readonly webkitFullscreenElement?: Element | null;
  readonly webkitFullscreenEnabled?: boolean;
}

interface FullscreenElement extends HTMLElement {
  webkitRequestFullscreen?: () => Promise<void> | void;
}

function getIsFullscreen(): boolean {
  if (typeof document === 'undefined') {
    return false;
  }
  const doc = document as FullscreenDocument;
  return Boolean(doc.fullscreenElement || doc.webkitFullscreenElement);
}

function isFullscreenSupported(): boolean {
  if (typeof document === 'undefined') {
    return false;
  }
  const doc = document as FullscreenDocument;
  const root = document.documentElement as FullscreenElement;
  const hasApi =
    typeof root.requestFullscreen === 'function' ||
    typeof root.webkitRequestFullscreen === 'function';
  const enabled =
    doc.fullscreenEnabled !== false && doc.webkitFullscreenEnabled !== false;
  return hasApi && enabled;
}

export function FullscreenGate({ children }: FullscreenGateProps) {
  const language = useLanguageStore((state) => state.language);
  const toggleLanguage = useLanguageStore((state) => state.toggleLanguage);
  const t = getTranslations(language);

  const [isFullscreen, setIsFullscreen] = useState<boolean>(() =>
    getIsFullscreen(),
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const syncFullscreen = (): void => {
      const active = getIsFullscreen();
      setIsFullscreen(active);
      if (active) {
        setErrorMessage(null);
      }
    };

    syncFullscreen();
    document.addEventListener('fullscreenchange', syncFullscreen);
    document.addEventListener('webkitfullscreenchange', syncFullscreen);
    return () => {
      document.removeEventListener('fullscreenchange', syncFullscreen);
      document.removeEventListener('webkitfullscreenchange', syncFullscreen);
    };
  }, []);

  const handleEnterFullscreen = useCallback(async () => {
    if (!isFullscreenSupported()) {
      setErrorMessage(t.fullscreenGate.unsupportedError);
      return;
    }

    const root = document.documentElement as FullscreenElement;
    try {
      setErrorMessage(null);
      if (typeof root.requestFullscreen === 'function') {
        await root.requestFullscreen();
      } else if (typeof root.webkitRequestFullscreen === 'function') {
        await root.webkitRequestFullscreen();
      }
      setIsFullscreen(getIsFullscreen());
    } catch {
      setErrorMessage(t.fullscreenGate.failedError);
    }
  }, [t.fullscreenGate.failedError, t.fullscreenGate.unsupportedError]);

  return (
    <>
      {children}
      {!isFullscreen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="fullscreen-gate-title"
          aria-describedby="fullscreen-gate-desc"
          className="fixed inset-0 z-[100] bg-white text-slate-900 flex flex-col items-center justify-center px-6 py-10 select-none"
        >
          <button
            type="button"
            onClick={toggleLanguage}
            aria-label={t.languageToggle.ariaLabel}
            className="absolute top-5 right-5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-sm transition-colors min-h-[36px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          >
            {language === 'en' ? t.languageToggle.hi : t.languageToggle.en}
          </button>

          <div className="max-w-md w-full text-center space-y-6">
            <div className="mx-auto w-14 h-14 rounded-md bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-700">
              <Maximize2 className="w-7 h-7" aria-hidden="true" />
            </div>

            <div className="space-y-2">
              <h1
                id="fullscreen-gate-title"
                className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900"
              >
                {t.fullscreenGate.title}
              </h1>
              <p
                id="fullscreen-gate-desc"
                className="text-sm sm:text-base text-slate-600 leading-relaxed"
              >
                {t.fullscreenGate.description}
              </p>
            </div>

            {errorMessage && (
              <p
                role="alert"
                className="text-xs sm:text-sm font-medium text-red-800 bg-red-50 border border-red-200 rounded-sm px-4 py-2.5"
              >
                {errorMessage}
              </p>
            )}

            <div>
              <button
                type="button"
                onClick={() => void handleEnterFullscreen()}
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3 text-sm sm:text-base font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-sm transition-colors min-h-[48px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
              >
                <Maximize2 className="w-4 h-4" aria-hidden="true" />
                <span>{t.fullscreenGate.button}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
