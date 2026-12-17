// src/components/App.tsx
import React, { useEffect, useState } from 'react';
import '../styles/brand.css';
import { LanguageProvider, useLanguage } from '../i18n/LanguageContext';
import {
  PROAKIS_CHAPTERS,
  getChapterById,
  getDefaultParamsForChapter,
  LabPreset,
} from '../curriculum';
import { AppHeader } from './AppHeader';
import { AppFooter } from './AppFooter';
import { ChapterSidebar } from './navigation/ChapterSidebar';
import { SignalChainExplorer } from './lab/SignalChainExplorer';
import { LessonPanel } from './lesson/LessonPanel';
import { InteractiveLabWorkspace } from './lab/InteractiveLabWorkspace';

const APP_VERSION = '2.0.0';
const ACTIVE_CH_KEY = 'digicomm-active-chapter';

function loadInitialChapterId(): string {
  try {
    const saved = localStorage.getItem(ACTIVE_CH_KEY);
    if (saved && PROAKIS_CHAPTERS.some((c) => c.id === saved)) return saved;
  } catch {
    // Ignore storage issues
  }
  return 'ch03'; // Default to Modulation & PSD or Ch. 1
}

const DigiCommEduShell: React.FC = () => {
  const { t } = useLanguage();
  const [activeChapterId, setActiveChapterId] = useState<string>(loadInitialChapterId);
  const [visitedIds, setVisitedIds] = useState<Set<string>>(() => new Set([loadInitialChapterId()]));
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);

  const activeChapter = getChapterById(activeChapterId);
  const [params, setParams] = useState<Record<string, number | string | boolean>>(() =>
    getDefaultParamsForChapter(activeChapter)
  );
  const [activeNodeId, setActiveNodeId] = useState<string>(
    activeChapter.signalChain[0]?.id || ''
  );

  useEffect(() => {
    try {
      localStorage.setItem(ACTIVE_CH_KEY, activeChapterId);
    } catch {
      // Ignore storage issues
    }
  }, [activeChapterId]);

  const handleSelectChapter = (chapterId: string) => {
    const nextChapter = getChapterById(chapterId);
    setActiveChapterId(chapterId);
    setParams(getDefaultParamsForChapter(nextChapter));
    setActiveNodeId(nextChapter.signalChain[0]?.id || '');
    setVisitedIds((prev) => {
      const next = new Set(prev);
      next.add(chapterId);
      return next;
    });
    setMobileSidebarOpen(false);
  };

  const handleChangeParam = (key: string, value: number | string | boolean) => {
    setParams((prev) => ({ ...prev, [key]: value }));
  };

  const handleApplyPreset = (preset: LabPreset) => {
    setParams((prev) => ({ ...prev, ...preset.params }));
    if (preset.highlightNodeId) {
      setActiveNodeId(preset.highlightNodeId);
    }
    showNotification(
      t({
        fa: `آزمایش «${preset.title.fa}» اعمال شد.`,
        en: `Applied preset: ${preset.title.en}`,
      })
    );
  };

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3200);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <AppHeader
        version={APP_VERSION}
        onToggleSidebar={() => setMobileSidebarOpen((v) => !v)}
        sidebarOpen={mobileSidebarOpen}
      />

      <main className="edu-shell">
        <ChapterSidebar
          chapters={PROAKIS_CHAPTERS}
          activeChapterId={activeChapter.id}
          visitedIds={visitedIds}
          onSelectChapter={handleSelectChapter}
          mobileOpen={mobileSidebarOpen}
        />

        <div className="edu-main">
          {notification && (
            <div
              role="status"
              style={{
                backgroundColor: 'oklch(28% 0.14 145)',
                border: '1px solid oklch(52% 0.16 145)',
                color: '#fff',
                padding: '10px 14px',
                borderRadius: '8px',
                fontSize: '0.86rem',
              }}
            >
              {notification}
            </div>
          )}

          <SignalChainExplorer
            chapter={activeChapter}
            activeNodeId={activeNodeId}
            onSelectNode={setActiveNodeId}
            params={params}
          />

          <div className="edu-split-grid">
            <LessonPanel chapter={activeChapter} onApplyPreset={handleApplyPreset} />
            <InteractiveLabWorkspace
              chapter={activeChapter}
              params={params}
              onChangeParam={handleChangeParam}
              onNotify={showNotification}
            />
          </div>
        </div>
      </main>

      <AppFooter />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <LanguageProvider>
      <DigiCommEduShell />
    </LanguageProvider>
  );
};

export default App;
