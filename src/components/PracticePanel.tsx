// src/components/PracticePanel.tsx
import React, { useState, useEffect, useMemo } from 'react';
import { SimConfig } from '../core/types';
import { PRACTICE_MODULES, SimTypeKey } from '../data/practice-modules';

interface PracticePanelProps {
  simType?: SimConfig['simType'];
  isRunning: boolean;
  onRunPreset: (preset: Partial<SimConfig>) => void;
}

const MASTERY_STORAGE_KEY = 'digicomm-practice-mastery-v1';

type MasteryMap = Record<string, boolean>;

function loadMastery(): MasteryMap {
  try {
    const raw = localStorage.getItem(MASTERY_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export const PracticePanel: React.FC<PracticePanelProps> = ({
  simType = 'awgn',
  isRunning,
  onRunPreset,
}) => {
  const activeKey: SimTypeKey = simType ?? 'awgn';
  const moduleData = PRACTICE_MODULES[activeKey] ?? PRACTICE_MODULES.awgn;

  const [tab, setTab] = useState<'review' | 'labs' | 'quiz'>('review');
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [mastery, setMastery] = useState<MasteryMap>(() => loadMastery());

  useEffect(() => {
    try {
      localStorage.setItem(MASTERY_STORAGE_KEY, JSON.stringify(mastery));
    } catch {
      // ignore storage quota errors
    }
  }, [mastery]);

  const totalQuestions = useMemo(
    () =>
      Object.values(PRACTICE_MODULES).reduce(
        (sum, mod) => sum + mod.questions.length,
        0
      ),
    []
  );

  const solvedTotal = useMemo(
    () => Object.values(mastery).filter(Boolean).length,
    [mastery]
  );

  const solvedInModule = useMemo(
    () => moduleData.questions.filter((q) => mastery[q.id]).length,
    [moduleData, mastery]
  );

  const masteryPercent = Math.round((solvedTotal / totalQuestions) * 100);

  const handleSelectOption = (questionId: string, optionIndex: number, isCorrect: boolean) => {
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
    if (isCorrect) {
      setMastery((prev) => ({ ...prev, [questionId]: true }));
    }
  };

  const handleResetProgress = () => {
    setSelectedAnswers({});
    setMastery({});
  };

  return (
    <section
      dir="rtl"
      aria-label="پنل تمرین و تسلط مخابرات دیجیتال"
      style={{
        backgroundColor: 'var(--clr-surface, var(--color-surface, #161b26))',
        border: '1px solid var(--clr-border, var(--color-border, #2a3346))',
        borderRight: '4px solid #38bdf8',
        borderRadius: '12px',
        padding: '20px',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        textAlign: 'right',
        fontFamily: 'Vazirmatn, system-ui, -apple-system, sans-serif',
      }}
    >
      {/* Header & Mastery Progress */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '12px',
          borderBottom: '1px solid var(--clr-border, #2a3346)',
          paddingBottom: '12px',
        }}
      >
        <div>
          <div style={{ fontSize: '0.75rem', color: '#38bdf8', fontWeight: 700 }}>
            پنل تمرین و تسلط سریع · {moduleData.reference}
          </div>
          <h3 style={{ margin: '4px 0 0', fontSize: '1.1rem', color: '#f8fafc' }}>
            {moduleData.titleFa}
          </h3>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ textAlign: 'left', fontSize: '0.78rem', color: '#cbd5e1' }}>
            <div>
              تسلط کل: <strong style={{ color: '#38bdf8' }}>{solvedTotal}/{totalQuestions}</strong> ({masteryPercent}%)
            </div>
            <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>
              این ماژول: {solvedInModule}/{moduleData.questions.length}
              {masteryPercent >= 80 ? ' · آماده انتشار در لینکدین!' : ''}
            </div>
          </div>
          {solvedTotal > 0 && (
            <button
              type="button"
              onClick={handleResetProgress}
              style={{
                background: 'transparent',
                border: '1px solid #334155',
                color: '#94a3b8',
                borderRadius: '6px',
                padding: '4px 8px',
                fontSize: '0.72rem',
                cursor: 'pointer',
              }}
            >
              ریست
            </button>
          )}
        </div>
      </div>

      {/* Progress Bar */}
      <div
        style={{
          height: '6px',
          borderRadius: '999px',
          backgroundColor: '#0f172a',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            width: `${masteryPercent}%`,
            height: '100%',
            background: 'linear-gradient(90deg, #38bdf8, #34d399)',
            transition: 'width 0.25s ease',
          }}
        />
      </div>

      {/* Mode Tabs */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }} role="tablist">
        {[
          { id: 'review' as const, label: '۱. مرور شهودی و پاسخ مصاحبه' },
          { id: 'labs' as const, label: '۲. آزمایش هدایت‌شده (۱ کلیک)' },
          { id: 'quiz' as const, label: `۳. آزمون خودسنجی (${solvedInModule}/${moduleData.questions.length})` },
        ].map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(item.id)}
              style={{
                padding: '8px 14px',
                borderRadius: '8px',
                border: active ? '1px solid #38bdf8' : '1px solid #2a3346',
                backgroundColor: active ? 'rgba(56, 189, 248, 0.16)' : '#0f172a',
                color: active ? '#e0f2fe' : '#94a3b8',
                fontWeight: active ? 700 : 500,
                fontSize: '0.84rem',
                cursor: 'pointer',
              }}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Tab 1: Intuitive Refresher */}
      {tab === 'review' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div
            style={{
              backgroundColor: '#0f172a',
              border: '1px solid #1e293b',
              borderRadius: '10px',
              padding: '14px',
            }}
          >
            <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#38bdf8', marginBottom: '6px' }}>
              اصل شهودی این ماژول چیست؟
            </div>
            <p style={{ margin: 0, fontSize: '0.9rem', lineHeight: 1.75, color: '#e2e8f0' }}>
              {moduleData.coreIntuition}
            </p>
          </div>

          <div
            style={{
              backgroundColor: 'rgba(16, 185, 129, 0.08)',
              border: '1px solid rgba(16, 185, 129, 0.28)',
              borderRadius: '10px',
              padding: '14px',
            }}
          >
            <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#34d399', marginBottom: '6px' }}>
              جواب طلایی برای کامنت‌های لینکدین و مصاحبه فنی:
            </div>
            <p style={{ margin: 0, fontSize: '0.88rem', lineHeight: 1.75, color: '#d1fae5' }}>
              {moduleData.elevatorPitch}
            </p>
          </div>
        </div>
      )}

      {/* Tab 2: Guided Lab Experiments */}
      {tab === 'labs' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '12px' }}>
          {moduleData.experiments.map((exp) => (
            <div
              key={exp.id}
              style={{
                backgroundColor: '#0f172a',
                border: '1px solid #1e293b',
                borderRadius: '10px',
                padding: '14px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '10px',
              }}
            >
              <div>
                <h4 style={{ margin: '0 0 6px', fontSize: '0.92rem', color: '#f8fafc' }}>
                  {exp.title}
                </h4>
                <p style={{ margin: '0 0 8px', fontSize: '0.83rem', lineHeight: 1.65, color: '#cbd5e1' }}>
                  {exp.goal}
                </p>
                <div
                  style={{
                    fontSize: '0.78rem',
                    color: '#fbbf24',
                    backgroundColor: 'rgba(251, 191, 36, 0.08)',
                    borderRadius: '6px',
                    padding: '6px 8px',
                    lineHeight: 1.6,
                  }}
                >
                  <strong>به چی نگاه کنی:</strong> {exp.whatToWatch}
                </div>
              </div>

              <button
                type="button"
                disabled={isRunning}
                onClick={() => onRunPreset(exp.config)}
                style={{
                  padding: '9px 12px',
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor: isRunning ? '#334155' : '#0284c7',
                  color: '#ffffff',
                  fontWeight: 700,
                  fontSize: '0.82rem',
                  cursor: isRunning ? 'not-allowed' : 'pointer',
                }}
              >
                {isRunning ? 'شبیه‌ساز در حال اجراست...' : 'بارگذاری تنظیمات و اجرای شبیه‌سازی ◀'}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Tab 3: Self-Test Quiz */}
      {tab === 'quiz' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {moduleData.questions.map((q, qIdx) => {
            const picked = selectedAnswers[q.id];
            const answered = picked !== undefined;
            const isCorrect = picked === q.correctIndex;
            const alreadyMastered = Boolean(mastery[q.id]);

            return (
              <div
                key={q.id}
                style={{
                  backgroundColor: '#0f172a',
                  border: alreadyMastered ? '1px solid rgba(52, 211, 153, 0.4)' : '1px solid #1e293b',
                  borderRadius: '10px',
                  padding: '14px',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '8px',
                    marginBottom: '10px',
                  }}
                >
                  <p style={{ margin: 0, fontSize: '0.88rem', fontWeight: 700, color: '#f8fafc', lineHeight: 1.6 }}>
                    {qIdx + 1}. {q.question}
                  </p>
                  {alreadyMastered && (
                    <span style={{ fontSize: '0.72rem', color: '#34d399', whiteSpace: 'nowrap' }}>
                      ✓ تسلط ثبت شد
                    </span>
                  )}
                </div>

                <div style={{ display: 'grid', gap: '6px' }}>
                  {q.options.map((opt, optIdx) => {
                    const isPicked = picked === optIdx;
                    const showRight = answered && optIdx === q.correctIndex;
                    const showWrong = answered && isPicked && !isCorrect;

                    let borderColor = '#2a3346';
                    let bg = '#161f31';
                    if (showRight) {
                      borderColor = '#10b981';
                      bg = 'rgba(16, 185, 129, 0.16)';
                    } else if (showWrong) {
                      borderColor = '#ef4444';
                      bg = 'rgba(239, 68, 68, 0.16)';
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() => handleSelectOption(q.id, optIdx, optIdx === q.correctIndex)}
                        style={{
                          textAlign: 'right',
                          padding: '9px 12px',
                          borderRadius: '8px',
                          border: `1px solid ${borderColor}`,
                          backgroundColor: bg,
                          color: '#e2e8f0',
                          fontSize: '0.82rem',
                          cursor: 'pointer',
                          lineHeight: 1.5,
                        }}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {answered && (
                  <div
                    style={{
                      marginTop: '10px',
                      padding: '10px 12px',
                      borderRadius: '8px',
                      backgroundColor: isCorrect
                        ? 'rgba(16, 185, 129, 0.1)'
                        : 'rgba(245, 158, 11, 0.12)',
                      color: isCorrect ? '#a7f3d0' : '#fde68a',
                      fontSize: '0.8rem',
                      lineHeight: 1.7,
                    }}
                  >
                    <strong>{isCorrect ? 'دقیقاً درست! ' : 'توضیح پاسخ صحیح: '}</strong>
                    {q.explanation}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
