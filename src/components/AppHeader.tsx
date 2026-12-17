// src/components/AppHeader.tsx
import { useLanguage } from '../i18n/LanguageContext';

interface AppHeaderProps {
  version?: string;
  githubUrl?: string;
  profileUrl?: string;
  onToggleSidebar?: () => void;
  sidebarOpen?: boolean;
}

export function AppHeader({
  version,
  githubUrl = 'https://github.com/sara-sarsh/digicomm-studio',
  profileUrl = 'https://github.com/sara-sarsh',
  onToggleSidebar,
  sidebarOpen,
}: AppHeaderProps) {
  const { locale, toggleLocale, t } = useLanguage();

  return (
    <header className="app-header" role="banner">
      <div className="header-brand">
        {onToggleSidebar && (
          <button
            type="button"
            className="sidebar-mobile-btn"
            onClick={onToggleSidebar}
            aria-expanded={sidebarOpen}
            aria-label={t({ fa: 'فهرست فصول', en: 'Chapters menu' })}
          >
            ☰ {t({ fa: 'فصول', en: 'Chapters' })}
          </button>
        )}
        <span className="brand-icon" aria-hidden="true">📡</span>
        <div className="brand-text">
          <h1 className="brand-title">
            DigiComm Studio
            {version && (
              <span
                style={{
                  fontSize: '0.68rem',
                  opacity: 0.6,
                  marginInlineStart: 6,
                  fontWeight: 500,
                }}
              >
                v{version}
              </span>
            )}
          </h1>
          <p className="brand-sub">
            {t({
              fa: 'پنل تعاملی آموزشی مخابرات دیجیتال • مرجع کامل ۱۶ فصل پروآکیس و صالحی',
              en: 'Interactive Digital Communications Lab • Proakis & Salehi (5th Ed., Ch. 1–16)',
            })}
          </p>
        </div>
      </div>

      <nav className="header-links" aria-label="Header controls">
        <button
          type="button"
          onClick={toggleLocale}
          className="lang-toggle-btn"
          title={t({ fa: 'تغییر زبان به انگلیسی', en: 'Switch language to Persian' })}
        >
          <span>🌐</span>
          <span>{locale === 'fa' ? 'EN English' : 'FA فارسی'}</span>
        </button>

        <a
          href={githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="header-link"
          aria-label="GitHub repository"
        >
          <GitHubIcon />
          <span>GitHub</span>
        </a>
        <a
          href={profileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="header-link"
          aria-label="Sara's profile"
        >
          <PersonIcon />
          <span>Sara</span>
        </a>
      </nav>
    </header>
  );
}

function GitHubIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" focusable="false">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
    </svg>
  );
}

function PersonIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
    </svg>
  );
}
