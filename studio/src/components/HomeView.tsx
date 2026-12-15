import { useRef, useState } from 'react';
import {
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
import type { ChapterSummary, FolderInfo, Lang, ProjectMeta, SnapshotRecord } from '../types';
import { t } from '../lib/i18n';

interface HomeViewProps {
  lang: Lang;
  meta: ProjectMeta;
  chapters: ChapterSummary[];
  folders: FolderInfo[];
  snapshots: SnapshotRecord[];
  onOpenProjectSetup: () => void;
  onSeedDefaults: () => void;
  onGoToChapters: () => void;
  onGoToRevisions: () => void;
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
  const fileInputRef = useRef<HTMLInputElement>(null);
  const uploadTargetRef = useRef<string>('rules');

  const totalWords = props.chapters.reduce((sum, c) => sum + c.words, 0);
  const totalPages = Math.round((totalWords / 300) * 10) / 10;
  const totalFiles = props.folders.reduce((sum, f) => sum + f.files.length, 0);

  const step1Done = Boolean(props.meta.titleLocal || props.meta.titleEn) && Boolean(props.meta.university);
  const step2Done = totalFiles > 0;
  const step3Done = props.chapters.length > 0;
  const step4Done = props.snapshots.length > 0;
  const completedSteps = [step1Done, step2Done, step3Done, step4Done].filter(Boolean).length;

  const thesisTitle = props.meta.titleLocal || props.meta.titleEn || s.untitledThesis;
  const thesisMetaLine = [props.meta.university, props.meta.program, props.meta.advisor].filter(Boolean).join(' · ') || s.noUniversity;

  const toggleGuide = () => {
    const next = !showGuide;
    setShowGuide(next);
    localStorage.setItem('diploma-os-hide-guide', next ? '0' : '1');
  };

  const triggerUpload = (folderId: string) => {
    uploadTargetRef.current = folderId;
    fileInputRef.current?.click();
  };

  const copyStartCommand = async () => {
    const cmd = props.lang === 'en' ? 'start' : 'začni';
    await navigator.clipboard.writeText(cmd);
    props.onToast(`${s.copied}: "${cmd}"`);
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
        {/* Hero Thesis Header */}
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

        {/* Quiet 3-Card Visual Onboarding Walkthrough */}
        {showGuide && (
          <section className="guide-strip">
            <div className="guide-strip-head">
              <span className="section-heading">{s.howItWorksTitle}</span>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-secondary btn-sm" onClick={copyStartCommand}>
                  <Copy size={13} strokeWidth={1.6} />
                  <span>{s.copyStartCmd}</span>
                </button>
                <button className="btn btn-ghost btn-sm" onClick={() => props.onRevealFolder()}>
                  <FolderOpen size={13} strokeWidth={1.6} />
                  <span>{s.openWorkspaceFolder}</span>
                </button>
              </div>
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

        {/* Guided A -> Z Checklist */}
        <section className="surface-section">
          <div className="section-header-row">
            <div>
              <h2 className="section-heading">{s.checklistTitle}</h2>
            </div>
            <div className="mono-num panel-muted" style={{ fontSize: 12 }}>
              {completedSteps}/4 · {totalWords.toLocaleString()} {s.words} ({totalPages} {s.pages})
            </div>
          </div>

          <div className="progress-track" style={{ marginBottom: 14 }}>
            <div className="progress-fill" style={{ width: `${Math.max(6, (completedSteps / 4) * 100)}%` }} />
          </div>

          <div className="checklist-stack">
            {/* Step 1 */}
            <div className={`step-row ${step1Done ? 'is-done' : ''}`}>
              <span className={`step-num ${step1Done ? 'is-done' : ''}`}>
                {step1Done ? <Check size={13} strokeWidth={2.4} /> : '1'}
              </span>
              <div className="step-body">
                <div className="step-title">{s.step1Title}</div>
                <div className="step-desc">{s.step1Desc}</div>
              </div>
              <button className="btn btn-secondary btn-sm" onClick={props.onOpenProjectSetup}>
                {step1Done ? s.editThesisInfo : s.editThesisInfo}
              </button>
            </div>

            {/* Step 2 */}
            <div className={`step-row ${step2Done ? 'is-done' : ''}`}>
              <span className={`step-num ${step2Done ? 'is-done' : ''}`}>
                {step2Done ? <Check size={13} strokeWidth={2.4} /> : '2'}
              </span>
              <div className="step-body">
                <div className="step-title">{s.step2Title}</div>
                <div className="step-desc">{s.step2Desc}</div>
              </div>
              <a className="btn btn-secondary btn-sm" href="#materials-section">
                {step2Done ? `${totalFiles} dat.` : s.openMaterials}
              </a>
            </div>

            {/* Step 3 */}
            <div className={`step-row ${step3Done ? 'is-done' : ''}`}>
              <span className={`step-num ${step3Done ? 'is-done' : ''}`}>
                {step3Done ? <Check size={13} strokeWidth={2.4} /> : '3'}
              </span>
              <div className="step-body">
                <div className="step-title">{s.step3Title}</div>
                <div className="step-desc">{s.step3Desc}</div>
              </div>
              {props.chapters.length === 0 ? (
                <button className="btn btn-primary btn-sm" onClick={props.onSeedDefaults}>
                  <FilePlus size={14} strokeWidth={1.7} />
                  <span>{s.create8Chapters}</span>
                </button>
              ) : (
                <button className="btn btn-primary btn-sm" onClick={props.onGoToChapters}>
                  <span>{s.openChapters}</span>
                  <ArrowRight size={14} strokeWidth={1.7} />
                </button>
              )}
            </div>

            {/* Step 4 */}
            <div className={`step-row ${step4Done ? 'is-done' : ''}`}>
              <span className={`step-num ${step4Done ? 'is-done' : ''}`}>
                {step4Done ? <Check size={13} strokeWidth={2.4} /> : '4'}
              </span>
              <div className="step-body">
                <div className="step-title">{s.step4Title}</div>
                <div className="step-desc">{s.step4Desc}</div>
              </div>
              <button className="btn btn-secondary btn-sm" onClick={props.onGoToRevisions}>
                <span>{step4Done ? props.snapshots[0].label : s.tabRevisions}</span>
                <ArrowRight size={13} strokeWidth={1.6} />
              </button>
            </div>
          </div>
        </section>

        {/* Clean 2x3 Materials Drag-and-Drop Grid */}
        <section id="materials-section" className="surface-section">
          <div className="section-header-row" style={{ marginBottom: 14 }}>
            <div>
              <h2 className="section-heading">{s.materialsTitle}</h2>
              <p className="panel-muted" style={{ margin: '2px 0 0' }}>{s.materialsSub}</p>
            </div>
          </div>

          <div className="materials-grid">
            {props.folders.map((folder) => {
              const label = props.lang === 'en' ? folder.labelEn : folder.labelSl;
              const desc = props.lang === 'en' ? folder.descEn : folder.descSl;
              const isOver = dragFolder === folder.id;

              return (
                <div
                  key={folder.id}
                  className={`material-card ${isOver ? 'is-dragover' : ''}`}
                  onDragOver={(e) => {
                    e.preventDefault();
                    if (dragFolder !== folder.id) setDragFolder(folder.id);
                  }}
                  onDragLeave={() => setDragFolder((c) => (c === folder.id ? null : c))}
                  onDrop={async (e) => {
                    e.preventDefault();
                    setDragFolder(null);
                    if (e.dataTransfer.files?.length) {
                      await props.onUploadFiles(folder.id, e.dataTransfer.files);
                    }
                  }}
                >
                  <div className="material-card-head">
                    <div style={{ minWidth: 0 }}>
                      <div className="material-card-title">{label}</div>
                      <div className="material-card-desc">{desc}</div>
                    </div>
                    <button
                      className="icon-btn"
                      style={{ width: 28, height: 28 }}
                      title={s.openWorkspaceFolder}
                      onClick={() => props.onRevealFolder(folder.dir)}
                    >
                      <ExternalLink size={14} strokeWidth={1.6} />
                    </button>
                  </div>

                  {folder.files.length > 0 && (
                    <div className="material-files">
                      {folder.files.map((f) => (
                        <div
                          key={f.name}
                          className="drop-file-row"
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
                          <FileText size={14} strokeWidth={1.6} style={{ flex: 'none', color: 'var(--accent-ink)' }} />
                          <span className="drop-file-name" title={f.name}>
                            {f.name}
                          </span>
                          <button
                            className="icon-btn"
                            style={{ width: 22, height: 22 }}
                            onClick={(e) => {
                              e.stopPropagation();
                              props.onDeleteFile(folder.id, f.name);
                            }}
                            aria-label={`Remove ${f.name}`}
                          >
                            <Trash2 size={12} strokeWidth={1.6} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  <button className="drop-zone-cta" onClick={() => triggerUpload(folder.id)}>
                    <Upload size={13} strokeWidth={1.6} />
                    <span>{s.dropOrClick}</span>
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
}
