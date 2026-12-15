import { useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  ExternalLink,
  FileText,
  Folder,
  FolderOpen,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import type { ChapterFull, ChapterSummary, FolderInfo, Lang, ProjectMeta } from '../types';
import { t } from '../lib/i18n';

interface LeftSidebarProps {
  lang: Lang;
  meta: ProjectMeta;
  chapters: ChapterSummary[];
  chaptersFull: ChapterFull[];
  activeFile: string | null;
  activePreviewKey: string | null;
  folders: FolderInfo[];
  onSelectChapter: (file: string) => void;
  onJumpToOutline: (file: string, heading?: string) => void;
  onPreviewFile: (folder: FolderInfo, file: { name: string; ext: string; size: number }) => void;
  onCreateChapter: () => void;
  onOpenProjectSetup: () => void;
  onUploadFiles: (folderId: string, files: FileList | File[]) => Promise<void>;
  onDeleteFile: (folderId: string, fileName: string) => Promise<void>;
  onRevealFolder: (dir: string) => void;
}

export function LeftSidebar(props: LeftSidebarProps) {
  const s = t(props.lang);
  const [sidebarTab, setSidebarTab] = useState<'chapters' | 'outline'>(() =>
    new URLSearchParams(window.location.search).get('sidebar') === 'outline' ? 'outline' : 'chapters'
  );
  const [openFolders, setOpenFolders] = useState<Record<string, boolean>>({ rules: false, literature: false });
  const [dragFolder, setDragFolder] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const uploadTargetRef = useRef<string>('rules');

  const totalWords = props.chapters.reduce((sum, c) => sum + c.words, 0);
  const targetWords = 15000;
  const pct = Math.min(100, Math.round((totalWords / targetWords) * 100));

  const thesisTitle = props.meta.titleLocal || props.meta.titleEn || s.untitledThesis;
  const thesisSub = [props.meta.university, props.meta.advisor].filter(Boolean).join(' · ') || s.noUniversity;

  const toggleFolder = (id: string) => {
    setOpenFolders((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const triggerFilePicker = (folderId: string) => {
    uploadTargetRef.current = folderId;
    fileInputRef.current?.click();
  };

  const handleDragOver = (e: React.DragEvent, folderId: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (dragFolder !== folderId) setDragFolder(folderId);
  };

  const handleDrop = async (e: React.DragEvent, folderId: string) => {
    e.preventDefault();
    e.stopPropagation();
    setDragFolder(null);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      await props.onUploadFiles(folderId, e.dataTransfer.files);
      setOpenFolders((prev) => ({ ...prev, [folderId]: true }));
    }
  };

  return (
    <aside className="sidebar-left">
      <input
        ref={fileInputRef}
        type="file"
        multiple
        style={{ display: 'none' }}
        onChange={async (e) => {
          if (e.target.files && e.target.files.length > 0) {
            await props.onUploadFiles(uploadTargetRef.current, e.target.files);
            setOpenFolders((prev) => ({ ...prev, [uploadTargetRef.current]: true }));
            e.target.value = '';
          }
        }}
      />

      {/* Thesis Identity Card */}
      <button className="thesis-card" onClick={props.onOpenProjectSetup}>
        <div className="thesis-card-title">{thesisTitle}</div>
        <div className="thesis-card-sub">{thesisSub}</div>
        <div className="thesis-progress-row">
          <span className="mono-num">
            {totalWords.toLocaleString()} {s.words}
          </span>
          <span className="mono-num">{pct}%</span>
        </div>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${Math.max(4, pct)}%` }} />
        </div>
      </button>

      {/* Sidebar View Switcher: Chapters vs. Word Document Outline */}
      <div className="segmented" style={{ width: '100%' }}>
        <button
          className={`segmented-btn ${sidebarTab === 'chapters' ? 'is-active' : ''}`}
          style={{ flex: 1, justifyContent: 'center' }}
          onClick={() => setSidebarTab('chapters')}
        >
          {s.sidebarChapters}
        </button>
        <button
          className={`segmented-btn ${sidebarTab === 'outline' ? 'is-active' : ''}`}
          style={{ flex: 1, justifyContent: 'center' }}
          onClick={() => setSidebarTab('outline')}
        >
          {s.sidebarOutline}
        </button>
      </div>

      {sidebarTab === 'outline' ? (
        <section className="sidebar-section">
          {props.chaptersFull.length === 0 ? (
            <div className="panel-muted" style={{ padding: '12px 8px' }}>
              {s.outlineEmpty}
            </div>
          ) : (
            (() => {
              let runningPage = 3;
              return props.chaptersFull.map((ch) => {
                const startPage = runningPage;
                runningPage += Math.max(1, Math.ceil(ch.words / 300));
                const active = ch.file === props.activeFile;
                return (
                  <div key={ch.file} style={{ display: 'flex', flexDirection: 'column', gap: 2, marginBottom: 6 }}>
                    <button
                      className={`nav-row ${active ? 'is-active' : ''}`}
                      onClick={() => props.onJumpToOutline(ch.file)}
                    >
                      <span className="nav-row-title" style={{ fontWeight: 600 }}>
                        {ch.title}
                      </span>
                      <span className="nav-row-meta mono-num">
                        {s.pages} {startPage}
                      </span>
                    </button>
                    {ch.headings
                      .filter((h) => h.level >= 2)
                      .map((h, idx) => (
                        <button
                          key={idx}
                          className="nav-row"
                          style={{
                            minHeight: 28,
                            paddingLeft: h.level === 2 ? 18 : 28,
                            fontSize: 12,
                          }}
                          onClick={() => props.onJumpToOutline(ch.file, h.text)}
                        >
                          <span className="nav-row-title" style={{ fontWeight: 400, fontSize: 12 }}>
                            {h.text}
                          </span>
                        </button>
                      ))}
                  </div>
                );
              });
            })()
          )}
        </section>
      ) : (
        <>
          {/* Chapters Section */}
          <section className="sidebar-section">
            <div className="sidebar-section-header">
              <span className="sidebar-section-label">{s.chapters}</span>
              <button className="btn btn-ghost btn-sm" style={{ height: 24, padding: '0 6px' }} onClick={props.onCreateChapter}>
                <Plus size={14} strokeWidth={1.6} />
                <span>{s.newChapter}</span>
              </button>
            </div>

            {props.chapters.map((ch) => {
              const active = ch.file === props.activeFile;
              const dotClass =
                ch.status === '[★]' || ch.status === '[✓]'
                  ? 'is-done'
                  : ch.words > 120
                    ? 'is-active'
                    : '';

              return (
                <button
                  key={ch.file}
                  className={`nav-row ${active ? 'is-active' : ''}`}
                  onClick={() => props.onSelectChapter(ch.file)}
                >
                  <span className={`status-dot ${dotClass}`} />
                  <span className="nav-row-title">{ch.title}</span>
                  <span className="nav-row-meta mono-num">{ch.words}</span>
                </button>
              );
            })}
          </section>

          {/* Materials & Drag-and-Drop Folders */}
          <section className="sidebar-section">
            <div className="sidebar-section-header">
              <span className="sidebar-section-label">{s.materials}</span>
            </div>

            {props.folders.map((folder) => {
              const isOpen = Boolean(openFolders[folder.id]);
              const isOver = dragFolder === folder.id;
              const label = props.lang === 'en' ? folder.labelEn : folder.labelSl;
              const desc = props.lang === 'en' ? folder.descEn : folder.descSl;

              return (
                <div
                  key={folder.id}
                  className={`drop-card ${isOver ? 'is-dragover' : ''}`}
                  onDragOver={(e) => handleDragOver(e, folder.id)}
                  onDragLeave={() => setDragFolder((cur) => (cur === folder.id ? null : cur))}
                  onDrop={(e) => handleDrop(e, folder.id)}
                >
                  <button className="nav-row" onClick={() => toggleFolder(folder.id)} title={desc}>
                    {isOpen ? (
                      <ChevronDown size={14} strokeWidth={1.6} style={{ flex: 'none' }} />
                    ) : (
                      <ChevronRight size={14} strokeWidth={1.6} style={{ flex: 'none' }} />
                    )}
                    {isOpen ? (
                      <FolderOpen size={15} strokeWidth={1.6} style={{ flex: 'none' }} />
                    ) : (
                      <Folder size={15} strokeWidth={1.6} style={{ flex: 'none' }} />
                    )}
                    <span className="nav-row-title">{label}</span>
                    <span className="nav-row-meta mono-num">{folder.files.length}</span>
                  </button>

                  {isOpen && (
                    <div className="drop-files-list">
                      {folder.files.length === 0 ? (
                        <div className="panel-muted" style={{ fontSize: 11, padding: '2px 4px' }}>
                          {desc}
                        </div>
                      ) : (
                        folder.files.map((f) => {
                          const key = `${folder.id}/${f.name}`;
                          const isViewing = props.activePreviewKey === key;
                          return (
                            <div
                              key={f.name}
                              className={`drop-file-row ${isViewing ? 'is-viewing' : ''}`}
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
                              <FileText size={13} strokeWidth={1.6} style={{ flex: 'none', color: isViewing ? 'var(--accent-ink)' : 'var(--ink-muted)' }} />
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
                          );
                        })
                      )}

                      <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
                        <button
                          className="drop-zone-cta"
                          style={{ flex: 1, marginTop: 0, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 5 }}
                          onClick={() => triggerFilePicker(folder.id)}
                        >
                          <Upload size={12} strokeWidth={1.6} />
                          <span>{s.dropHere}</span>
                        </button>
                        <button
                          className="icon-btn"
                          style={{ width: 28, height: 28 }}
                          title={s.openFolder}
                          onClick={() => props.onRevealFolder(folder.dir)}
                        >
                          <ExternalLink size={13} strokeWidth={1.6} />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </section>
        </>
      )}
    </aside>
  );
}
