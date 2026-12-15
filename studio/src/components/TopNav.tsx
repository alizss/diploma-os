import {
  BookOpen,
  FileText,
  GitCompare,
  Moon,
  PanelLeft,
  PanelRight,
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
  showChaptersPane: boolean;
  onToggleChaptersPane: () => void;
  showFilesPane: boolean;
  onToggleFilesPane: () => void;
  onOpenWizard: () => void;
}

export function TopNav(props: TopNavProps) {
  const s = t(props.lang);
  const isEn = props.lang === 'en';

  return (
    <header className="topbar">
      <div className="topbar-left">
        {props.activeTab === 'chapters' && (
          <button
            className={`icon-btn ${props.showChaptersPane ? 'is-active' : ''}`}
            onClick={props.onToggleChaptersPane}
            title={isEn ? 'Toggle Chapters sidebar' : 'Pokaži / skrij Poglavja'}
            aria-label="Toggle chapters sidebar"
          >
            <PanelLeft size={16} strokeWidth={1.6} />
          </button>
        )}

        <button className="brand-mark" onClick={() => props.onTabChange('chapters')}>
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
        </div>
      </nav>

      <div className="topbar-right">
        <button className="btn btn-ghost btn-sm" onClick={props.onOpenWizard}>
          <span>{isEn ? 'AI guide' : 'Vodič za AI'}</span>
        </button>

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

        {props.activeTab === 'chapters' && (
          <button
            className={`icon-btn ${props.showFilesPane ? 'is-active' : ''}`}
            onClick={props.onToggleFilesPane}
            title={isEn ? 'Toggle Files sidebar' : 'Pokaži / skrij Datoteke'}
            aria-label="Toggle files sidebar"
          >
            <PanelRight size={16} strokeWidth={1.6} />
          </button>
        )}
      </div>
    </header>
  );
}
