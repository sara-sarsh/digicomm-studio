// src/components/navigation/ChapterSidebar.tsx
import React, { useMemo, useState } from 'react';
import { BOOK_PARTS, ChapterModule } from '../../curriculum/types';
import { useLanguage } from '../../i18n/LanguageContext';

interface ChapterSidebarProps {
  chapters: ChapterModule[];
  activeChapterId: string;
  visitedIds: Set<string>;
  onSelectChapter: (chapterId: string) => void;
  mobileOpen: boolean;
}

export const ChapterSidebar: React.FC<ChapterSidebarProps> = ({
  chapters,
  activeChapterId,
  visitedIds,
  onSelectChapter,
  mobileOpen,
}) => {
  const { t, locale } = useLanguage();
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return chapters;
    return chapters.filter(
      (ch) =>
        ch.title.fa.toLowerCase().includes(q) ||
        ch.title.en.toLowerCase().includes(q) ||
        ch.subtitle.fa.toLowerCase().includes(q) ||
        ch.subtitle.en.toLowerCase().includes(q) ||
        String(ch.chapterNumber) === q
    );
  }, [chapters, query]);

  return (
    <aside
      className={`chapter-sidebar ${mobileOpen ? '' : 'mobile-hidden'}`}
      aria-label={t({ fa: 'فهرست ۱۶ فصل کتاب پروآکیس', en: '16 Proakis Chapters' })}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <strong style={{ fontSize: '0.92rem', color: 'var(--clr-heading)' }}>
          {t({ fa: 'سرفصل‌های کتاب پروآکیس', en: 'Proakis 5th Ed. Curriculum' })}
        </strong>
        <span
          style={{
            fontSize: '0.74rem',
            color: 'var(--clr-accent)',
            fontFamily: 'var(--font-mono)',
          }}
        >
          {visitedIds.size}/16
        </span>
      </div>

      <input
        type="search"
        className="sidebar-search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={t({
          fa: 'جستجو در فصول (مثلاً OFDM، ویتربی، ۸)...',
          en: 'Search chapters (e.g. OFDM, Viterbi, 8)...',
        })}
      />

      {BOOK_PARTS.map((partSpec) => {
        const partChapters = filtered.filter((c) => c.part === partSpec.part);
        if (partChapters.length === 0) return null;

        return (
          <div key={partSpec.part}>
            <div className="part-group-title">{t(partSpec.title)}</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {partChapters.map((ch) => {
                const isActive = ch.id === activeChapterId;
                const isVisited = visitedIds.has(ch.id);
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => onSelectChapter(ch.id)}
                    className={`chapter-btn ${isActive ? 'active' : ''}`}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    <span className="chapter-num-badge">
                      {locale === 'fa' ? `ف${ch.chapterNumber}` : `C${ch.chapterNumber}`}
                    </span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div
                        style={{
                          fontSize: '0.82rem',
                          fontWeight: isActive ? 700 : 500,
                          lineHeight: 1.35,
                        }}
                      >
                        {t(ch.title)}
                      </div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--clr-muted)' }}>
                        {ch.reference.sections} • {ch.reference.pages}
                      </div>
                    </div>
                    {isVisited && !isActive && (
                      <span
                        title={t({ fa: 'مشاهده‌شده', en: 'Explored' })}
                        style={{ color: 'var(--clr-success)', fontSize: '0.8rem' }}
                      >
                        ✓
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </aside>
  );
};
