import { useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  Copy,
  ExternalLink,
  FilePlus,
  FileText,
  FolderOpen,
  HelpCircle,
  Pencil,
  Trash2,
  Upload,
} from 'lucide-react';
import type { AssetReadiness, ChapterSummary, FolderInfo, Lang, ProjectMeta } from '../types';
import { t } from '../lib/i18n';

interface HomeViewProps {
  lang: Lang;
  meta: ProjectMeta;
  chapters: ChapterSummary[];
  folders: FolderInfo[];
  readiness: AssetReadiness;
  onOpenProjectSetup: () => void;
  onSeedDefaults: () => void;
  onGoToChapters: () => void;
  onUploadFiles: (folderId: string, files: FileList | File[]) => Promise<void>;
  onDeleteFile: (folderId: string, fileName: string) => Promise<void>;
  onPreviewFile: (folder: FolderInfo, file: { name: string; ext: string; size: number }) => void;
  onRevealFolder: (dir?: string) => void;
  onToast: (msg: string) => void;
}

export function HomeView(props: HomeViewProps) {
  const s = t(props.lang);
  const [showGuide, setShowGuide] = useState<boolean>(() => localStorage.getItem('diploma-os-hide-guide') !== '1');
  const [dragFolder, setDragFolder] = useState<string | null>(null);
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const uploadTargetRef = useRef<string>('rules');

  const totalWords = props.chapters.reduce((sum, c) => sum + c.words, 0);
  const totalPages = Math.round((totalWords / 300) * 10) / 10;
  const thesisTitle = props.meta.titleLocal || props.meta.titleEn || s.untitledThesis;
  const thesisMetaLine =
    [props.meta.university, props.meta.program, props.meta.advisor].filter(Boolean).join(' · ') || s.noUniversity;

  const missing = props.lang === 'en' ? props.readiness.missingEn : props.readiness.missingSl;
  const foldersById = new Map(props.folders.map((f) => [f.id, f]));

  const toggleGuide = () => {
    const next = !showGuide;
    setShowGuide(next);
    localStorage.setItem('diploma-os-hide-guide', next ? '0' : '1');
  };

  const triggerUpload = (folderId: string) => {
    uploadTargetRef.current = folderId;
    fileInputRef.current?.click();
  };

  const copyAiAnalysisPrompt = async () => {
    const haveLines = props.readiness.items
      .filter((i) => i.files.length > 0)
      .map((i) => `- ${i.dir}/: ${i.files.map((f) => f.name).join(', ')}`);

    const prompt =
      props.lang === 'en'
        ? [
            'Analyze my Diploma OS workspace and tell me what is still missing or needs attention:',
            '',
            `Thesis: ${props.meta.titleLocal || props.meta.titleEn || '[not set]'}`,
            `University / Program: ${props.meta.university || '[not set]'} / ${props.meta.program || '[not set]'}`,
            `Advisor: ${props.meta.advisor || '[not set]'}`,
            '',
            'Uploaded assets:',
            ...(haveLines.length ? haveLines : ['- None uploaded yet']),
            '',
            'Detected gaps:',
            ...(missing.length ? missing.map((m) => `- ${m}`) : ['- All core assets are present']),
            '',
            'Please inspect my uploaded files, verify if the faculty rules/template and mentor theses are current and relevant, help me find any missing rules/DKUM links/sources, and tell me the next exact step.',
          ].join('\n')
        : [
            'Preglej moj Diploma OS projekt, analiziraj naložena gradiva in povej, kaj še manjka:',
            '',
            `Naslov: ${props.meta.titleLocal || props.meta.titleEn || '[še ni vneseno]'}`,
            `Fakulteta / Smer: ${props.meta.university || '[še ni vneseno]'} / ${props.meta.program || '[še ni vneseno]'}`,
            `Mentor: ${props.meta.advisor || '[še ni vneseno]'}`,
            '',
            'Že naložene datoteke:',
            ...(haveLines.length ? haveLines : ['- Še brez naloženih datotek']),
            '',
            'Zaznane vrzeli (kaj še manjka):',
            ...(missing.length ? missing.map((m) => `- ${m}`) : ['- Vsa ključna gradiva so pripravljena']),
            '',
            'Prosim preberi naložene datoteke, preveri ali so pravila/predloga in primeri mentorja ustrezni, pomagaj poiskati manjkajoče vire ali DKUM linke in predlagaj naslednji konkreten korak.',
          ].join('\n');

    await navigator.clipboard.writeText(prompt);
    setCopiedPrompt(true);
    props.onToast(
      props.lang === 'en'
        ? 'Analysis prompt copied — paste into Antigravity, Cursor, or Claude'
        : 'Analiza kopirana — prilepi v Antigravity, Cursor ali Claude'
    );
    window.setTimeout(() => setCopiedPrompt(false), 2000);
  };

  const badgeText = (status: string) => {
    if (props.lang === 'en') {
      if (status === 'have') return 'Ready';
      if (status === 'partial') return 'Partial';
      if (status === 'missing') return 'Missing';
      return 'Optional';
    }
    if (status === 'have') return 'Imam';
    if (status === 'partial') return 'Dopolni';
    if (status === 'missing') return 'Manjka';
    return 'Neobvezno';
  };

  return (
    <main className="page-scroll">
      <input
        ref={fileInputRef}
        type="file"
        multiple
        style={{ display: 'none' }}
        onChange={async (e) => {
          if (e.target.files && e.target.files.length > 0) {
            await props.onUploadFiles(uploadTargetRef.current, e.target.files);
            e.target.value = '';
          }
        }}
      />

      <div className="page-container">
        {/* Hero Header */}
        <section className="home-hero">
          <div style={{ minWidth: 0, flex: 1 }}>
            <h1 className="home-title">{thesisTitle}</h1>
            <p className="home-sub">{thesisMetaLine}</p>
          </div>
          <div className="home-hero-actions">
            <button className="btn btn-secondary" onClick={props.onOpenProjectSetup}>
              <Pencil size={14} strokeWidth={1.6} />
              <span>{s.editThesisInfo}</span>
            </button>
            <button className="btn btn-ghost" onClick={toggleGuide}>
              <HelpCircle size={15} strokeWidth={1.6} />
              <span>{showGuide ? s.howItWorksHide : s.howItWorksShow}</span>
            </button>
          </div>
        </section>

        {/* Collapsible 3-step How It Works */}
        {showGuide && (
          <section className="guide-strip">
            <div className="guide-strip-head">
              <span className="section-heading">{s.howItWorksTitle}</span>
              <button className="btn btn-ghost btn-sm" onClick={() => props.onRevealFolder()}>
                <FolderOpen size={13} strokeWidth={1.6} />
                <span>{s.openWorkspaceFolder}</span>
              </button>
            </div>
            <div className="guide-grid">
              <div className="guide-card">
                <div className="guide-card-title">{s.howStep1Title}</div>
                <p className="guide-card-desc">{s.howStep1Desc}</p>
              </div>
              <div className="guide-card">
                <div className="guide-card-title">{s.howStep2Title}</div>
                <p className="guide-card-desc">{s.howStep2Desc}</p>
              </div>
              <div className="guide-card">
                <div className="guide-card-title">{s.howStep3Title}</div>
                <p className="guide-card-desc">{s.howStep3Desc}</p>
              </div>
            </div>
          </section>
        )}

        {/* Smart Readiness Summary + 1-Click AI Gap Analysis */}
        <section className="surface-section">
          <div className="readiness-header">
            <div style={{ flex: 1, minWidth: 240 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <h2 className="section-heading">
                  {props.lang === 'en' ? 'Readiness & what is missing' : 'Pripravljenost in kaj še manjka'}
                </h2>
                <span className="mono-num panel-muted" style={{ fontSize: 12 }}>
                  {props.readiness.doneRequired}/{props.readiness.totalRequired} · {props.readiness.pct}%
                </span>
              </div>
              <div className="progress-track" style={{ marginTop: 10, maxWidth: 420 }}>
                <div className="progress-fill" style={{ width: `${Math.max(5, props.readiness.pct)}%` }} />
              </div>
            </div>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button className="btn btn-primary" onClick={copyAiAnalysisPrompt}>
                {copiedPrompt ? <Check size={14} strokeWidth={2} /> : <Copy size={14} strokeWidth={1.7} />}
                <span>
                  {props.lang === 'en' ? 'Copy gap analysis for AI' : 'Kopiraj analizo za AI'}
                </span>
              </button>

              {props.chapters.length === 0 ? (
                <button className="btn btn-secondary" onClick={props.onSeedDefaults}>
                  <FilePlus size={14} strokeWidth={1.6} />
                  <span>{s.create8Chapters}</span>
                </button>
              ) : (
                <button className="btn btn-secondary" onClick={props.onGoToChapters}>
                  <span>
                    {s.openChapters} ({totalWords.toLocaleString()} {s.words} · {totalPages} {s.pages})
                  </span>
                  <ArrowRight size={14} strokeWidth={1.6} />
                </button>
              )}
            </div>
          </div>

          {missing.length > 0 ? (
            <div className="missing-box">
              <div className="missing-box-title">
                <AlertCircle size={14} strokeWidth={1.7} style={{ color: 'var(--warn)', flex: 'none' }} />
                <span>
                  {props.lang === 'en'
                    ? `${missing.length} items still needed before full drafting`
                    : `Še ${missing.length} stvari manjka za celoten začetek`}
                </span>
              </div>
              <ul className="missing-list">
                {missing.map((m, idx) => (
                  <li key={idx}>{m}</li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="missing-box is-complete">
              <div className="missing-box-title">
                <Check size={15} strokeWidth={2.2} style={{ color: 'var(--ok)', flex: 'none' }} />
                <span>
                  {props.lang === 'en'
                    ? 'All core assets are ready — paste the analysis into your AI tool or open Chapters.'
                    : 'Vsa ključna gradiva so zbrana — prilepi analizo v AI orodje ali odpri Poglavja.'}
                </span>
              </div>
            </div>
          )}
        </section>

        {/* Unified Asset Inventory (Drop Files + Inspect Status + Click PDF to Preview) */}
        <section className="surface-section">
          <div className="section-header-row" style={{ marginBottom: 14 }}>
            <div>
              <h2 className="section-heading">
                {props.lang === 'en' ? 'All thesis assets' : 'Vsa gradiva na enem mestu'}
              </h2>
              <p className="panel-muted" style={{ margin: '2px 0 0' }}>{s.materialsSub}</p>
            </div>
          </div>

          <div className="asset-table">
            {props.readiness.items.map((item) => {
              const folder = foldersById.get(item.folderId);
              const label = props.lang === 'en' ? item.labelEn : item.labelSl;
              const hint = props.lang === 'en' ? item.hintEn : item.hintSl;
              const isOver = dragFolder === item.folderId;

              return (
                <div
                  key={item.id}
                  className={`asset-row ${isOver ? 'is-dragover' : ''}`}
                  onDragOver={(e) => {
                    e.preventDefault();
                    if (dragFolder !== item.folderId) setDragFolder(item.folderId);
                  }}
                  onDragLeave={() => setDragFolder((c) => (c === item.folderId ? null : c))}
                  onDrop={async (e) => {
                    e.preventDefault();
                    setDragFolder(null);
                    if (e.dataTransfer.files?.length) {
                      await props.onUploadFiles(item.folderId, e.dataTransfer.files);
                    }
                  }}
                >
                  <div className="asset-row-main">
                    <span className={`asset-badge is-${item.status}`}>{badgeText(item.status)}</span>
                    <div className="asset-row-info">
                      <div className="asset-row-title">{label}</div>
                      <div className="asset-row-hint">{hint}</div>
                    </div>
                    <div className="asset-row-actions">
                      <button className="btn btn-secondary btn-sm" onClick={() => triggerUpload(item.folderId)}>
                        <Upload size={13} strokeWidth={1.6} />
                        <span>{props.lang === 'en' ? 'Add' : 'Dodaj'}</span>
                      </button>
                      <button
                        className="icon-btn"
                        style={{ width: 28, height: 28 }}
                        title={s.openWorkspaceFolder}
                        onClick={() => props.onRevealFolder(item.dir)}
                      >
                        <ExternalLink size={14} strokeWidth={1.6} />
                      </button>
                    </div>
                  </div>

                  {item.files.length > 0 && folder && (
                    <div className="asset-file-chips">
                      {item.files.map((f) => (
                        <div
                          key={f.name}
                          className="asset-file-chip"
                          onClick={() => props.onPreviewFile(folder, f)}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              props.onPreviewFile(folder, f);
                            }
                          }}
                        >
                          <FileText size={13} strokeWidth={1.6} style={{ color: 'var(--accent-ink)', flex: 'none' }} />
                          <span className="asset-file-chip-name" title={f.name}>{f.name}</span>
                          <button
                            className="asset-file-chip-del"
                            onClick={(e) => {
                              e.stopPropagation();
                              props.onDeleteFile(item.folderId, f.name);
                            }}
                            aria-label={`Remove ${f.name}`}
                          >
                            <Trash2 size={11} strokeWidth={1.7} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
}
