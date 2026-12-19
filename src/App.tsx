import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useMatch } from 'react-router-dom';
import { AppHeader } from '@/src/components/AppHeader';
import { FullscreenGate } from '@/src/components/FullscreenGate';
import { AttemptPage } from '@/src/pages/AttemptPage';
import { BookmarksPage } from '@/src/pages/BookmarksPage';
import { HistoryPage } from '@/src/pages/HistoryPage';
import { HomePage } from '@/src/pages/HomePage';
import { InstructionsPage } from '@/src/pages/InstructionsPage';
import { NotFoundPage } from '@/src/pages/NotFoundPage';
import { ResultPage } from '@/src/pages/ResultPage';
import { useAttemptStore } from '@/src/store/useAttemptStore';
import { useLanguageStore } from '@/src/store/useLanguageStore';

function AppShell() {
  const isAttemptRoute = useMatch('/test/:id/attempt') !== null;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {!isAttemptRoute && <AppHeader />}
      <div className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/bookmarks" element={<BookmarksPage />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/test/:id/instructions" element={<InstructionsPage />} />
          <Route path="/test/:id/attempt" element={<AttemptPage />} />
          <Route path="/test/:id/result" element={<ResultPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </div>
    </div>
  );
}

export default function App() {
  const ensureSessionId = useAttemptStore((state) => state.ensureSessionId);
  const language = useLanguageStore((state) => state.language);

  useEffect(() => {
    ensureSessionId();
  }, [ensureSessionId]);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  return (
    <BrowserRouter
      future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
    >
      <FullscreenGate>
        <AppShell />
      </FullscreenGate>
    </BrowserRouter>
  );
}
