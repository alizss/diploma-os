import {
  BookOpen,
  Download,
  FileText,
  GitCompare,
  History,
  Moon,
  PanelLeft,
  PanelRight,
  PenLine,
  Search,
  Settings,
  Sun,
} from 'lucide-react';
import type { Lang, Theme } from '../types';
import { t } from '../lib/i18n';

interface TopBarProps {
  lang: Lang;
  onLangChange: (l: Lang) => void;
  theme: Theme;
  onToggleTheme: () => void;
  leftOpen: boolean;
  onToggleLeft: () => void;
  rightOpen: boolean;
  onToggleRight: () => void;
  chapterTitle: string;
  saveState: 'saved' | 'saving' | 'unsaved';
  wordCount: number;
  mode: 'write' | 'word' | 'compare';
  onModeChange: (m: 'write' | 'word' | 'compare') => void;
  hasSnapshots: boolean;
  onQuickSnapshot: () => void;
  onOpenExport: () => void;
  onOpenSettings: () => void;
  onOpenCommand: () => void;
}

export function TopBar(props: TopBarProps) {
  const s = t(props.lang);

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          className={`icon-btn ${props.leftOpen ? 'is-active' : ''}`}
          onClick={props.onToggleLeft}
          title="Sidebar (Cmd+\)"
          aria-label="Toggle sidebar"
        >
          <PanelLeft size={16} strokeWidth={1.6} />
        </button>

        <div className="brand-mark">
          <span className="brand-glyph">
            <BookOpen size={13} strokeWidth={2} />
          </span>
          <span>{s.appName}</span>
        </div>

        <span className="divider-v" />

        {props.chapterTitle && (
          <div className="doc-crumb">
            <span className="doc-crumb-title">{props.chapterTitle}</span>
            <span className="save-status">
              <span className={`save-dot ${props.saveState !== 'saved' ? 'is-saving' : ''}`} />
              <span>{props.saveState === 'saved' ? s.saved : props.saveState === 'saving' ? s.saving : s.unsaved}</span>
            </span>
          </div>
        )}
      </div>

      <div className="topbar-center">
        <div className="segmented" role="tablist">
          <button
            className={`segmented-btn ${props.mode === 'write' ? 'is-active' : ''}`}
            onClick={() => props.onModeChange('write')}
            role="tab"
            aria-selected={props.mode === 'write'}
          >
            <PenLine size={14} strokeWidth={1.6} />
            <span>{s.write}</span>
          </button>
          <button
            className={`segmented-btn ${props.mode === 'word' ? 'is-active' : ''}`}
            onClick={() => props.onModeChange('word')}
            role="tab"
            aria-selected={props.mode === 'word'}
          >
            <FileText size={14} strokeWidth={1.6} />
            <span>{s.wordView}</span>
          </button>
          <button
            className={`segmented-btn ${props.mode === 'compare' ? 'is-active' : ''}`}
            onClick={() => props.onModeChange('compare')}
            role="tab"
            aria-selected={props.mode === 'compare'}
            disabled={!props.hasSnapshots}
          >
            <GitCompare size={14} strokeWidth={1.6} />
            <span>{s.compare}</span>
          </button>
        </div>

        <button className="btn btn-ghost btn-sm" onClick={props.onOpenCommand} title="Quick jump (Cmd+K)">
          <Search size={14} strokeWidth={1.6} />
          <span className="kbd">⌘K</span>
        </button>
      </div>

      <div className="topbar-right">
        <button className="btn btn-secondary btn-sm" onClick={props.onQuickSnapshot}>
          <History size={14} strokeWidth={1.6} />
          <span>{s.saveVersion}</span>
        </button>

        <button className="btn btn-primary btn-sm" onClick={props.onOpenExport}>
          <Download size={14} strokeWidth={1.7} />
          <span>{s.exportWord}</span>
        </button>

        <span className="divider-v" />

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

        <button className="icon-btn" onClick={props.onOpenSettings} aria-label="Settings">
          <Settings size={16} strokeWidth={1.6} />
        </button>

        <button
          className={`icon-btn ${props.rightOpen ? 'is-active' : ''}`}
          onClick={props.onToggleRight}
          title="Inspector (Cmd+/)"
          aria-label="Toggle inspector"
        >
          <PanelRight size={16} strokeWidth={1.6} />
        </button>
      </div>
    </header>
  );
}
