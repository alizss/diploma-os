import { useState } from 'react';
import { Check, Download, FileText, History, Search, ShieldCheck, X } from 'lucide-react';
import type { ChapterSummary, Lang, ProjectMeta, StudioSettings } from '../types';
import { t } from '../lib/i18n';

interface ProjectModalProps {
  lang: Lang;
  meta: ProjectMeta;
  onSave: (meta: Partial<ProjectMeta>) => Promise<void>;
  onClose: () => void;
}

export function ProjectModal({ lang, meta, onSave, onClose }: ProjectModalProps) {
  const s = t(lang);
  const [form, setForm] = useState({
    university: meta.university,
    program: meta.program,
    titleLocal: meta.titleLocal,
    titleEn: meta.titleEn,
    advisor: meta.advisor,
    thesisType: meta.thesisType,
    deadline: meta.deadline,
  });
  const [saving, setSaving] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave({ ...form, status: 'IN_PROGRESS' });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <form className="modal-sheet" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
        <div className="modal-header">
          <div>
            <h3 className="modal-title">{s.projectModalTitle}</h3>
            <p className="modal-sub">{s.projectModalSub}</p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose}>
            <X size={16} strokeWidth={1.6} />
          </button>
        </div>

        <div className="field-group">
          <label className="field-label">{s.fieldUniversity}</label>
          <input className="input" value={form.university} onChange={(e) => setForm({ ...form, university: e.target.value })} placeholder="UM FOV" />
        </div>
        <div className="field-group">
          <label className="field-label">{s.fieldProgram}</label>
          <input className="input" value={form.program} onChange={(e) => setForm({ ...form, program: e.target.value })} placeholder="VS Organizacija in management informacijskih sistemov" />
        </div>
        <div className="field-group">
          <label className="field-label">{s.fieldTitleLocal}</label>
          <input className="input" value={form.titleLocal} onChange={(e) => setForm({ ...form, titleLocal: e.target.value })} />
        </div>
        <div className="field-group">
          <label className="field-label">{s.fieldTitleEn}</label>
          <input className="input" value={form.titleEn} onChange={(e) => setForm({ ...form, titleEn: e.target.value })} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div className="field-group">
            <label className="field-label">{s.fieldAdvisor}</label>
            <input className="input" value={form.advisor} onChange={(e) => setForm({ ...form, advisor: e.target.value })} />
          </div>
          <div className="field-group">
            <label className="field-label">{s.fieldDeadline}</label>
            <input className="input" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} placeholder="2026-06-30" />
          </div>
        </div>
        <div className="field-group">
          <label className="field-label">{s.fieldType}</label>
          <input className="input" value={form.thesisType} onChange={(e) => setForm({ ...form, thesisType: e.target.value })} placeholder="Študija primera / Anketa / Teoretična" />
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            {s.cancel}
          </button>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {s.save}
          </button>
        </div>
      </form>
    </div>
  );
}

interface ExportModalProps {
  lang: Lang;
  activeFile: string | null;
  settings: StudioSettings;
  onExport: (opts: { font: string; fontSize: number; lineSpacing: number; chapterFile: string | null }) => Promise<{
    fileName: string;
    downloadUrl: string;
  }>;
  onClose: () => void;
}

export function ExportModal({ lang, activeFile, settings, onExport, onClose }: ExportModalProps) {
  const s = t(lang);
  const [scope, setScope] = useState<'all' | 'current'>('all');
  const [font, setFont] = useState(settings.exportFont || 'Times New Roman');
  const [fontSize, setFontSize] = useState(settings.exportFontSize || 12);
  const [lineSpacing, setLineSpacing] = useState(settings.exportLineSpacing || 1.5);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ fileName: string; downloadUrl: string } | null>(null);

  const run = async () => {
    setLoading(true);
    try {
      const res = await onExport({
        font,
        fontSize,
        lineSpacing,
        chapterFile: scope === 'current' ? activeFile : null,
      });
      setResult(res);
      const a = document.createElement('a');
      a.href = res.downloadUrl;
      a.download = res.fileName;
      a.click();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h3 className="modal-title">{s.exportModalTitle}</h3>
            <p className="modal-sub">{s.exportModalSub}</p>
          </div>
          <button className="icon-btn" onClick={onClose}>
            <X size={16} strokeWidth={1.6} />
          </button>
        </div>

        <div className="field-group">
          <label className="field-label">{s.exportScope}</label>
          <select className="select" value={scope} onChange={(e) => setScope(e.target.value as 'all' | 'current')}>
            <option value="all">{s.exportAll}</option>
            {activeFile && <option value="current">{s.exportCurrent} ({activeFile})</option>}
          </select>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
          <div className="field-group">
            <label className="field-label">{s.exportFont}</label>
            <select className="select" value={font} onChange={(e) => setFont(e.target.value)}>
              <option value="Times New Roman">Times New Roman</option>
              <option value="Arial">Arial</option>
              <option value="Calibri">Calibri</option>
            </select>
          </div>
          <div className="field-group">
            <label className="field-label">{s.exportSize}</label>
            <select className="select" value={fontSize} onChange={(e) => setFontSize(Number(e.target.value))}>
              <option value={11}>11 pt</option>
              <option value={12}>12 pt</option>
            </select>
          </div>
          <div className="field-group">
            <label className="field-label">{s.exportSpacing}</label>
            <select className="select" value={lineSpacing} onChange={(e) => setLineSpacing(Number(e.target.value))}>
              <option value={1.15}>1.15</option>
              <option value={1.5}>1.5</option>
              <option value={2}>2.0</option>
            </select>
          </div>
        </div>

        {result && (
          <div className="panel-card" style={{ borderColor: 'var(--ok)', flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Check size={16} strokeWidth={2} style={{ color: 'var(--ok)', flex: 'none' }} />
            <div style={{ fontSize: 12.5 }}>
              <div style={{ fontWeight: 600 }}>{result.fileName}</div>
              <div className="panel-muted">{s.exportSuccess}</div>
            </div>
          </div>
        )}

        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>
            {s.cancel}
          </button>
          <button className="btn btn-primary" onClick={run} disabled={loading}>
            <Download size={14} strokeWidth={1.7} />
            <span>{s.exportNow}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

interface SettingsModalProps {
  lang: Lang;
  settings: StudioSettings;
  onSave: (patch: Partial<StudioSettings> & { apiKey?: string }) => Promise<void>;
  onClose: () => void;
}

export function SettingsModal({ lang, settings, onSave, onClose }: SettingsModalProps) {
  const s = t(lang);
  const [provider, setProvider] = useState(settings.provider);
  const [model, setModel] = useState(settings.model);
  const [apiKey, setApiKey] = useState('');
  const [saving, setSaving] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave({
        provider,
        model,
        ...(apiKey.trim() ? { apiKey: apiKey.trim() } : {}),
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <form className="modal-sheet" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
        <div className="modal-header">
          <h3 className="modal-title">{s.settingsTitle}</h3>
          <button type="button" className="icon-btn" onClick={onClose}>
            <X size={16} strokeWidth={1.6} />
          </button>
        </div>

        <div className="field-group">
          <label className="field-label">{s.settingsProvider}</label>
          <select
            className="select"
            value={provider}
            onChange={(e) => setProvider(e.target.value as StudioSettings['provider'])}
          >
            <option value="sync">{s.providerSync}</option>
            <option value="anthropic">{s.providerAnthropic}</option>
            <option value="gemini">{s.providerGemini}</option>
            <option value="openai">{s.providerOpenAI}</option>
          </select>
        </div>

        {provider !== 'sync' && (
          <>
            <div className="field-group">
              <label className="field-label">{s.apiKeyLabel}</label>
              <input
                type="password"
                className="input"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder={settings.apiKeyMasked || 'sk-...'}
              />
            </div>
            <div className="field-group">
              <label className="field-label">{s.modelLabel}</label>
              <input
                className="input"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                placeholder={
                  provider === 'anthropic'
                    ? 'claude-sonnet-4-20250514'
                    : provider === 'gemini'
                      ? 'gemini-2.5-pro'
                      : 'gpt-4.1'
                }
              />
            </div>
          </>
        )}

        <div className="modal-footer">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            {s.cancel}
          </button>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {s.save}
          </button>
        </div>
      </form>
    </div>
  );
}

interface CommandPaletteProps {
  lang: Lang;
  chapters: ChapterSummary[];
  onSelectChapter: (file: string) => void;
  onAction: (action: 'snapshot' | 'export' | 'checks' | 'setup') => void;
  onClose: () => void;
}

export function CommandPalette({ lang, chapters, onSelectChapter, onAction, onClose }: CommandPaletteProps) {
  const s = t(lang);
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();

  const filteredChapters = chapters.filter(
    (c) => !q || c.title.toLowerCase().includes(q) || c.file.toLowerCase().includes(q)
  );

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-sheet" style={{ padding: 14, gap: 10 }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '0 4px' }}>
          <Search size={16} strokeWidth={1.6} style={{ color: 'var(--ink-muted)' }} />
          <input
            autoFocus
            className="input"
            style={{ border: 'none', padding: '4px 0', outline: 'none' }}
            placeholder={s.commandPlaceholder}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <span className="kbd">ESC</span>
        </div>

        <div style={{ borderTop: '1px solid var(--border)', paddingTop: 8, display: 'flex', flexDirection: 'column', gap: 2 }}>
          {filteredChapters.map((c) => (
            <button
              key={c.file}
              className="nav-row"
              onClick={() => {
                onSelectChapter(c.file);
                onClose();
              }}
            >
              <FileText size={15} strokeWidth={1.6} />
              <span className="nav-row-title">{c.title}</span>
              <span className="nav-row-meta mono-num">{c.words}</span>
            </button>
          ))}

          <button
            className="nav-row"
            onClick={() => {
              onAction('snapshot');
              onClose();
            }}
          >
            <History size={15} strokeWidth={1.6} />
            <span className="nav-row-title">{s.saveVersion}</span>
          </button>
          <button
            className="nav-row"
            onClick={() => {
              onAction('export');
              onClose();
            }}
          >
            <Download size={15} strokeWidth={1.6} />
            <span className="nav-row-title">{s.exportWord}</span>
          </button>
          <button
            className="nav-row"
            onClick={() => {
              onAction('checks');
              onClose();
            }}
          >
            <ShieldCheck size={15} strokeWidth={1.6} />
            <span className="nav-row-title">{s.runChecks}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
