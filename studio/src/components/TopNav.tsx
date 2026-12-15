import {
  BookOpen,
  FileText,
  GitCompare,
  Home,
  Moon,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import type { AppTab, Lang, Theme } from '../types';
import { t } from '../lib/i18n';

interface TopNavProps {
  lang: Lang;
  onLangChange: (l: Lang) => void;
  theme: Theme;
  onToggleTheme: () => void;
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  saveState: 'saved' | 'saving' | 'unsaved';
  openTicketCount: number;
}

export function TopNav(props: TopNavProps) {
  const s = t(props.lang);

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button className="brand-mark" onClick={() => props.onTabChange('home')}>
          <span className="brand-glyph">
            <BookOpen size={13} strokeWidth={2} />
          </span>
          <span>{s.appName}</span>
        </button>

        {props.activeTab === 'chapters' && (
          <>
            <span className="divider-v" />
            <span className="save-status">
              <span className={`save-dot ${props.saveState !== 'saved' ? 'is-saving' : ''}`} />
              <span>{props.saveState === 'saved' ? s.saved : props.saveState === 'saving' ? s.saving : s.unsaved}</span>
            </span>
          </>
        )}
      </div>

      <nav className="topbar-center" role="tablist">
        <div className="segmented top-tabs">
          <button
            className={`segmented-btn ${props.activeTab === 'home' ? 'is-active' : ''}`}
            onClick={() => props.onTabChange('home')}
            role="tab"
            aria-selected={props.activeTab === 'home'}
          >
            <Home size={14} strokeWidth={1.6} />
            <span>{s.tabHome}</span>
          </button>
          <button
            className={`segmented-btn ${props.activeTab === 'chapters' ? 'is-active' : ''}`}
            onClick={() => props.onTabChange('chapters')}
            role="tab"
            aria-selected={props.activeTab === 'chapters'}
          >
            <FileText size={14} strokeWidth={1.6} />
            <span>{s.tabChapters}</span>
          </button>
          <button
            className={`segmented-btn ${props.activeTab === 'revisions' ? 'is-active' : ''}`}
            onClick={() => props.onTabChange('revisions')}
            role="tab"
            aria-selected={props.activeTab === 'revisions'}
          >
            <GitCompare size={14} strokeWidth={1.6} />
            <span>{s.tabRevisions}</span>
            {props.openTicketCount > 0 && (
              <span className="tab-pill mono-num">{props.openTicketCount}</span>
            )}
          </button>
          <button
            className={`segmented-btn ${props.activeTab === 'checks' ? 'is-active' : ''}`}
            onClick={() => props.onTabChange('checks')}
            role="tab"
            aria-selected={props.activeTab === 'checks'}
          >
            <ShieldCheck size={14} strokeWidth={1.6} />
            <span>{s.tabChecks}</span>
          </button>
        </div>
      </nav>

      <div className="topbar-right">
        <div className="segmented">
          <button
            className={`segmented-btn ${props.lang === 'sl' ? 'is-active' : ''}`}
            onClick={() => props.onLangChange('sl')}
            style={{ padding: '0 8px' }}
          >
            SLO
          </button>
          <button
            className={`segmented-btn ${props.lang === 'en' ? 'is-active' : ''}`}
            onClick={() => props.onLangChange('en')}
            style={{ padding: '0 8px' }}
          >
            ENG
          </button>
        </div>

        <button className="icon-btn" onClick={props.onToggleTheme} aria-label="Toggle theme">
          {props.theme === 'dark' ? <Sun size={16} strokeWidth={1.6} /> : <Moon size={16} strokeWidth={1.6} />}
        </button>
      </div>
    </header>
  );
}
