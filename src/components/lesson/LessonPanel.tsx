// src/components/lesson/LessonPanel.tsx
import React, { useState } from 'react';
import { ChapterModule, LabPreset } from '../../curriculum/types';
import { useLanguage } from '../../i18n/LanguageContext';
import { MathFormula } from '../common/MathFormula';

interface LessonPanelProps {
  chapter: ChapterModule;
  onApplyPreset: (preset: LabPreset) => void;
}

type LessonTab = 'lesson' | 'formulas' | 'presets';

export const LessonPanel: React.FC<LessonPanelProps> = ({ chapter, onApplyPreset }) => {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<LessonTab>('lesson');

  return (
    <section className="panel-card" aria-label={t(chapter.title)}>
      {/* Chapter Header */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
          <span
            style={{
              fontSize: '0.74rem',
              fontWeight: 700,
              padding: '2px 8px',
              borderRadius: '999px',
              background: 'var(--clr-accent-bg)',
              color: 'var(--clr-accent)',
              border: '1px solid var(--clr-accent-dim)',
            }}
          >
            {t({
              fa: `فصل ${chapter.chapterNumber} پروآکیس و صالحی (${chapter.reference.sections})`,
              en: `Proakis & Salehi Ch. ${chapter.chapterNumber} (${chapter.reference.sections})`,
            })}
          </span>
          <span style={{ fontSize: '0.75rem', color: 'var(--clr-muted)', fontFamily: 'var(--font-mono)' }}>
            {chapter.reference.pages}
          </span>
        </div>

        <h2 style={{ margin: '4px 0 0', fontSize: '1.12rem', color: 'var(--clr-heading)', lineHeight: 1.4 }}>
          {t(chapter.title)}
        </h2>
        <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--clr-muted)' }}>
          {t(chapter.subtitle)}
        </p>
      </div>

      {/* Tabs */}
      <div className="tab-bar" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'lesson'}
          className={`tab-btn ${activeTab === 'lesson' ? 'active' : ''}`}
          onClick={() => setActiveTab('lesson')}
        >
          📖 {t({ fa: 'درس‌نامه و شهود', en: 'Lesson & Intuition' })}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'formulas'}
          className={`tab-btn ${activeTab === 'formulas' ? 'active' : ''}`}
          onClick={() => setActiveTab('formulas')}
        >
          📐 {t({ fa: 'فرمول‌های کتاب', en: 'Key Formulas' })} ({chapter.formulas.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'presets'}
          className={`tab-btn ${activeTab === 'presets' ? 'active' : ''}`}
          onClick={() => setActiveTab('presets')}
        >
          🧪 {t({ fa: 'آزمایش‌های هدایت‌شده', en: 'Guided Labs' })} ({chapter.presets.length})
        </button>
      </div>

      {/* Tab 1: Overview & Intuition */}
      {activeTab === 'lesson' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <p style={{ margin: 0, fontSize: '0.88rem', lineHeight: 1.75, color: 'var(--clr-body)' }}>
            {t(chapter.overview)}
          </p>

          <div
            style={{
              background: 'var(--clr-surface-2)',
              border: '1px solid var(--clr-border)',
              borderRadius: '8px',
              padding: '12px',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
            }}
          >
            <strong style={{ fontSize: '0.84rem', color: 'var(--clr-star)' }}>
              💡 {t({ fa: 'شهود مهندسی و نکات کلیدی', en: 'Engineering Intuition' })}
            </strong>
            <ul style={{ margin: 0, paddingInlineStart: '20px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {chapter.intuition.map((item, idx) => (
                <li key={idx} style={{ fontSize: '0.83rem', lineHeight: 1.65, color: 'var(--clr-body)' }}>
                  {t(item)}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Tab 2: KaTeX Formulas */}
      {activeTab === 'formulas' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {chapter.formulas.map((f, idx) => (
            <div key={idx} className="formula-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <strong style={{ fontSize: '0.85rem', color: 'var(--clr-accent)' }}>
                  {t(f.title)}
                </strong>
                <span style={{ fontSize: '0.72rem', color: 'var(--clr-muted)', fontFamily: 'var(--font-mono)' }}>
                  {f.equationRef}
                </span>
              </div>
              <MathFormula latex={f.latex} displayMode />
              <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--clr-muted)', lineHeight: 1.55 }}>
                {t(f.explanation)}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Tab 3: Guided Interactive Presets */}
      {activeTab === 'presets' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {chapter.presets.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className="preset-btn"
              onClick={() => onApplyPreset(preset)}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                <strong style={{ fontSize: '0.86rem', color: 'var(--clr-heading)' }}>
                  ▶ {t(preset.title)}
                </strong>
                <span style={{ fontSize: '0.72rem', color: 'var(--clr-accent)' }}>
                  {t({ fa: 'اعمال روی آزمایشگاه', en: 'Apply' })}
                </span>
              </div>
              <span style={{ fontSize: '0.79rem', color: 'var(--clr-muted)', lineHeight: 1.5 }}>
                {t(preset.description)}
              </span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
};
